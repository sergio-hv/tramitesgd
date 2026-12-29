//! La versión que se descarga de GitHub: busca, comprueba e instala las nuevas.
//!
//! La lista de versiones es `latest.json`, que se publica con cada versión en GitHub.
//! Cada archivo lleva una firma que se comprueba con la clave pública de
//! `tauri.conf.json` antes de instalarlo. Si esa clave está vacía, la función no existe:
//! ni se busca nada ni aparece en Configuración.

use super::{Busqueda, Paso};
use nucleo::{registrar, Config};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager};
use tauri_plugin_updater::{Update, UpdaterExt};

const HORA: u64 = 60 * 60;
const DIA: u64 = 24 * HORA;
/// Espera al iniciar, para no competir con lo que el usuario venía a hacer.
const ESPERA_INICIAL: Duration = Duration::from_secs(20);
const SIN_CONEXION: &str = "No se pudo buscar. Compruebe su conexión a internet.";
const SIN_LISTA: &str = "No se pudo consultar la lista de versiones. Inténtelo más tarde.";

#[derive(Default)]
pub struct Actualizador {
    paso: Mutex<Option<Paso>>,
    encontrada: Mutex<Option<Update>>,
    descargada: Mutex<Option<Vec<u8>>>,
    cancelar: Mutex<Arc<AtomicBool>>,
    buscando: AtomicBool,
    pedida: Mutex<Option<(u64, Instant)>>,
    resultado: Mutex<String>,
}

/// Lo que se recuerda entre sesiones (`actualizaciones.json`, junto a la configuración).
#[derive(Debug, Default, Serialize, Deserialize, PartialEq)]
#[serde(default)]
struct Memoria {
    ignorada: Option<String>,
    /// Momento (segundos desde 1970) desde el que se puede volver a avisar.
    recordar_desde: u64,
    ultima_busqueda: u64,
}

impl Memoria {
    fn ruta() -> PathBuf {
        Config::carpeta().join("actualizaciones.json")
    }
    fn cargar() -> Self {
        std::fs::read(Self::ruta()).ok().and_then(|t| serde_json::from_slice(&t).ok()).unwrap_or_default()
    }
    fn cambiar(cambio: impl FnOnce(&mut Self)) {
        let mut m = Self::cargar();
        cambio(&mut m);
        let _ = std::fs::create_dir_all(Config::carpeta());
        if let Ok(t) = serde_json::to_vec_pretty(&m) {
            let _ = std::fs::write(Self::ruta(), t);
        }
    }
    /// ¿Se avisa sin que el usuario lo pida?
    fn avisar_de(&self, version: &str, ahora: u64) -> bool {
        self.ignorada.as_deref() != Some(version) && ahora >= self.recordar_desde
    }
}

fn ahora() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_secs())
}

/// Hay clave pública: esta copia sabe comprobar las actualizaciones.
pub fn disponible(app: &AppHandle) -> bool {
    app.config()
        .plugins
        .0
        .get("updater")
        .and_then(|u| u.get("pubkey"))
        .and_then(|k| k.as_str())
        .is_some_and(|k| !k.trim().is_empty())
}

pub fn busqueda(app: &AppHandle) -> Busqueda {
    let a = app.state::<Actualizador>();
    let mut resultado = a.resultado.lock().unwrap().clone();
    if resultado.is_empty() {
        resultado = hace(Memoria::cargar().ultima_busqueda, ahora());
    }
    // Unos segundos, por si la ventana tarda en abrirse más que la búsqueda.
    let pedida = a.pedida.lock().unwrap().filter(|p| p.1.elapsed() < Duration::from_secs(10)).map_or(0, |p| p.0);
    Busqueda {
        disponible: disponible(app),
        automatica: Config::cargar().buscar_actualizaciones,
        buscando: a.buscando.load(Ordering::SeqCst),
        pedida,
        resultado,
    }
}

fn hace(cuando: u64, ahora: u64) -> String {
    if cuando == 0 {
        return "Todavía no se ha buscado.".into();
    }
    let t = ahora.saturating_sub(cuando);
    let cuanto = match t {
        0..=119 => "hace un momento".into(),
        120..=7199 => format!("hace {} minutos", t / 60),
        7200..=172_799 => format!("hace {} horas", t / 3600),
        _ => format!("hace {} días", t / DIA),
    };
    format!("Última búsqueda: {cuanto}.")
}

pub fn paso(app: &AppHandle) -> Option<Paso> {
    app.state::<Actualizador>().paso.lock().unwrap().clone()
}

fn mostrar(app: &AppHandle, paso: Paso) {
    *app.state::<Actualizador>().paso.lock().unwrap() = Some(paso);
    crate::ventanas::mostrar_actualizacion(app);
}

/// Busca al iniciar y una vez al día, mientras esté activado en Configuración.
pub fn iniciar(app: &AppHandle) {
    if !disponible(app) {
        return;
    }
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(ESPERA_INICIAL);
        loop {
            let desde = ahora();
            let mut espera = DIA;
            if Config::cargar().buscar_actualizaciones {
                tauri::async_runtime::block_on(buscar(app.clone(), false));
                // Al iniciar la sesión, el equipo puede no tener internet todavía.
                if Memoria::cargar().ultima_busqueda < desde {
                    espera = HORA;
                }
            }
            // Se mira la hora cada tanto en lugar de dormir un día: el equipo puede
            // haber estado suspendido.
            while !toca_buscar(desde, espera, Memoria::cargar().recordar_desde, ahora()) {
                std::thread::sleep(Duration::from_secs(10 * 60));
            }
        }
    });
}

/// Pasó el tiempo desde la última búsqueda o, si el usuario pidió que se le recordara más
/// tarde, llegó ese momento.
fn toca_buscar(desde: u64, espera: u64, recordar: u64, ahora: u64) -> bool {
    ahora >= desde + espera && ahora >= recordar || recordar > desde && ahora >= recordar
}

/// `pedida`: el usuario pulsó “Buscar ahora”. Entonces se muestra aunque la haya
/// ignorado antes, y se le dice si no hay nada nuevo.
pub async fn buscar(app: AppHandle, pedida: bool) {
    let a = app.state::<Actualizador>();
    // No interrumpir una actualización que ya está en pantalla.
    if matches!(paso(&app), Some(p) if !matches!(p, Paso::Fallo { .. })) {
        if pedida {
            crate::ventanas::mostrar_actualizacion(&app);
        }
        return;
    }
    if pedida {
        let mut p = a.pedida.lock().unwrap();
        *p = Some((p.map_or(0, |p| p.0) + 1, Instant::now()));
    }
    if a.buscando.swap(true, Ordering::SeqCst) {
        crate::ventanas::refrescar_ajustes(&app);
        return;
    }
    crate::ventanas::refrescar_ajustes(&app);
    let constructor = app.updater_builder().timeout(Duration::from_secs(30));
    #[cfg(target_os = "linux")]
    let constructor = match arch::instalada() {
        true => constructor.target(format!("linux-{}-arch", std::env::consts::ARCH)),
        false => constructor,
    };
    let encontrada = match constructor.build() {
        Ok(u) => u.check().await,
        Err(e) => Err(e),
    };
    a.buscando.store(false, Ordering::SeqCst);
    let memoria = Memoria::cargar();
    *a.resultado.lock().unwrap() = match &encontrada {
        Ok(Some(u)) => format!("Hay una versión nueva: {}.", u.version),
        Ok(None) => "TramiteSGD está al día.".into(),
        Err(e) => {
            registrar!("No se pudo buscar actualizaciones: {e}");
            aviso_de(e).into()
        }
    };
    if encontrada.is_ok() {
        Memoria::cambiar(|m| m.ultima_busqueda = ahora());
    }
    if let Ok(Some(u)) = encontrada {
        if pedida || memoria.avisar_de(&u.version, ahora()) {
            let nueva = Paso::Nueva {
                version: u.version.clone(),
                actual: u.current_version.clone(),
                novedades: novedades(u.body.as_deref().unwrap_or(""), sistema()),
            };
            *a.encontrada.lock().unwrap() = Some(u);
            mostrar(&app, nueva);
        }
    }
    crate::ventanas::refrescar_ajustes(&app);
}

/// Sin respuesta, lo probable es que falte la conexión. Si GitHub respondió, no lo es.
fn aviso_de(e: &tauri_plugin_updater::Error) -> &'static str {
    match e {
        tauri_plugin_updater::Error::Reqwest(e) if !e.is_decode() => SIN_CONEXION,
        _ => SIN_LISTA,
    }
}

fn sistema() -> &'static str {
    match std::env::consts::OS {
        "macos" => "macOS",
        "windows" => "Windows",
        _ => "Linux",
    }
}

/// Cierra la ventana. La próxima búsqueda empieza de cero.
fn terminar(app: &AppHandle) {
    let a = app.state::<Actualizador>();
    a.cancelar.lock().unwrap().store(true, Ordering::SeqCst);
    *a.paso.lock().unwrap() = None;
    *a.encontrada.lock().unwrap() = None;
    *a.descargada.lock().unwrap() = None;
    crate::ventanas::cerrar_actualizacion(app);
}

/// “Recordar más tarde”, “Más tarde” o cerrar la ventana: vuelve a avisar en un día.
pub fn mas_tarde(app: &AppHandle) {
    match paso(app) {
        // Mientras se instala no hay marcha atrás.
        Some(Paso::Instalando { .. }) => return,
        Some(Paso::Fallo { .. }) | None => {}
        Some(_) => Memoria::cambiar(|m| m.recordar_desde = ahora() + DIA),
    }
    terminar(app);
}

pub fn ignorar(app: &AppHandle) {
    if let Some(Paso::Nueva { version, .. }) = paso(app) {
        Memoria::cambiar(|m| m.ignorada = Some(version));
    }
    terminar(app);
}

pub fn descargar(app: &AppHandle) {
    let a = app.state::<Actualizador>();
    let Some(u) = a.encontrada.lock().unwrap().clone() else { return };
    let cancelada = Arc::new(AtomicBool::new(false));
    *a.cancelar.lock().unwrap() = cancelada.clone();
    let version = u.version.clone();
    mostrar(app, Paso::Descarga { version: version.clone(), porcentaje: 0 });
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        let mut hecho = 0u64;
        let mut ultimo = 0u8;
        let descarga = u.download(
            |n, total| {
                hecho += n as u64;
                let p = (hecho * 100 / total.unwrap_or(hecho).max(1)).min(100) as u8;
                if p != ultimo && !cancelada.load(Ordering::SeqCst) {
                    ultimo = p;
                    mostrar(&app, Paso::Descarga { version: version.clone(), porcentaje: p });
                }
            },
            || {},
        );
        let cancelacion = async {
            while !cancelada.load(Ordering::SeqCst) {
                dormir(Duration::from_millis(150)).await;
            }
        };
        // Al cancelar se abandona la descarga, no solo su resultado.
        let r = primera(descarga, cancelacion).await;
        match r {
            None => {}
            Some(Ok(datos)) => {
                *app.state::<Actualizador>().descargada.lock().unwrap() = Some(datos);
                mostrar(&app, Paso::Lista { version });
            }
            Some(Err(e)) => fallo(&app, "No se pudo descargar la actualización", &e.to_string()),
        }
    });
}

pub fn cancelar(app: &AppHandle) {
    if matches!(paso(app), Some(Paso::Descarga { .. })) {
        terminar(app);
    }
}

pub fn instalar(app: &AppHandle) {
    let a = app.state::<Actualizador>();
    let (Some(u), Some(datos)) = (a.encontrada.lock().unwrap().clone(), a.descargada.lock().unwrap().take()) else {
        return;
    };
    mostrar(app, Paso::Instalando { version: u.version.clone() });
    let app = app.clone();
    std::thread::spawn(move || {
        registrar!("Instalando TramiteSGD {}", u.version);
        // En Windows, `install` abre el instalador y termina este proceso.
        #[cfg(target_os = "linux")]
        let r = if arch::instalada() { arch::instalar(&datos) } else { u.install(&datos).map_err(|e| e.to_string()) };
        #[cfg(not(target_os = "linux"))]
        let r = u.install(&datos).map_err(|e| e.to_string());
        match r {
            Ok(()) => app.restart(),
            Err(e) => {
                *app.state::<Actualizador>().descargada.lock().unwrap() = Some(datos);
                fallo(&app, "No se pudo instalar la actualización", &e);
            }
        }
    });
}

/// El paquete de Arch Linux y sus derivadas. El actualizador de Tauri instala `.deb`, `.rpm`
/// y AppImage, pero no este; la descarga y la comprobación de la firma son las mismas.
#[cfg(target_os = "linux")]
mod arch {
    use std::os::unix::fs::DirBuilderExt;
    use std::process::{Command, Stdio};
    use std::sync::OnceLock;

    /// ¿Lo instaló pacman?
    pub fn instalada() -> bool {
        static R: OnceLock<bool> = OnceLock::new();
        *R.get_or_init(|| {
            tauri::utils::platform::bundle_type().is_none()
                && std::env::current_exe().is_ok_and(|exe| {
                    Command::new("pacman")
                        .arg("-Qo")
                        .arg(exe)
                        .stdout(Stdio::null())
                        .stderr(Stdio::null())
                        .status()
                        .is_ok_and(|s| s.success())
                })
        })
    }

    /// Pide la contraseña con la ventana del sistema, igual que con los otros paquetes.
    pub fn instalar(datos: &[u8]) -> Result<(), String> {
        let carpeta = std::env::temp_dir().join(format!("tramitesgd-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&carpeta);
        std::fs::DirBuilder::new().mode(0o700).create(&carpeta).map_err(|e| e.to_string())?;
        let paquete = carpeta.join("tramitesgd.pkg.tar.zst");
        let r = std::fs::write(&paquete, datos).map_err(|e| e.to_string()).and_then(|()| {
            let s = Command::new("pkexec").args(["pacman", "-U", "--noconfirm"]).arg(&paquete).status();
            match s {
                Ok(s) if s.success() => Ok(()),
                Ok(_) => Err("no se autorizó o pacman no pudo instalar el paquete".into()),
                Err(e) => Err(format!("pkexec: {e}")),
            }
        });
        let _ = std::fs::remove_dir_all(&carpeta);
        r
    }
}

fn fallo(app: &AppHandle, que: &str, detalle: &str) {
    registrar!("{que}: {detalle}");
    mostrar(app, Paso::Fallo { texto: format!("{que}. La versión que usa ahora sigue funcionando. Detalle: {detalle}") });
}

/// Las novedades de `CAMBIOS.md` que interesan en este sistema: las viñetas de las
/// secciones que lo nombran o que valen para todas las versiones.
fn novedades(notas: &str, sistema: &str) -> Vec<String> {
    let mut lista: Vec<String> = Vec::new();
    let mut interesa = true;
    let mut en_vineta = false;
    for linea in notas.lines() {
        let l = linea.trim();
        if let Some(titulo) = l.strip_prefix('#') {
            let t = titulo.trim_start_matches('#').trim();
            interesa = t.contains(sistema) || t.to_lowercase().contains("todas");
            en_vineta = false;
        } else if let Some(v) = l.strip_prefix("- ").or_else(|| l.strip_prefix("* ")) {
            en_vineta = interesa;
            if interesa {
                lista.push(v.to_string());
            }
        } else if l.is_empty() {
            en_vineta = false;
        } else if en_vineta {
            let ultima = lista.last_mut().expect("hay una viñeta abierta");
            ultima.push(' ');
            ultima.push_str(l);
        }
    }
    lista.iter().map(|v| sin_formato(v)).collect()
}

/// Quita las negritas, el código y los enlaces de Markdown.
fn sin_formato(t: &str) -> String {
    let t = t.replace("**", "").replace('`', "");
    let mut salida = String::with_capacity(t.len());
    let mut resto = t.as_str();
    while let Some(i) = resto.find('[') {
        let enlace = resto[i..].find("](").and_then(|m| Some((i + m, i + m + resto[i + m..].find(')')?)));
        let Some((medio, fin)) = enlace else { break };
        salida.push_str(&resto[..i]);
        salida.push_str(&resto[i + 1..medio]);
        resto = &resto[fin + 1..];
    }
    salida.push_str(resto);
    salida
}

async fn dormir(t: Duration) {
    let _ = tauri::async_runtime::spawn_blocking(move || std::thread::sleep(t)).await;
}

/// Espera la primera de dos tareas; `None` si terminó antes la segunda.
async fn primera<T>(a: impl std::future::Future<Output = T>, b: impl std::future::Future<Output = ()>) -> Option<T> {
    use std::future::poll_fn;
    use std::pin::pin;
    use std::task::Poll;
    let (mut a, mut b) = (pin!(a), pin!(b));
    poll_fn(move |c| {
        if b.as_mut().poll(c).is_ready() {
            return Poll::Ready(None);
        }
        a.as_mut().poll(c).map(Some)
    })
    .await
}

#[cfg(test)]
mod pruebas {
    use super::*;

    const NOTAS: &str = "Intro que no es viñeta.\n\n### Windows\n\n- Instalador nuevo,\n  con **dos** líneas.\n\n\
        ### macOS y Linux\n- Ver [INSTALAR.md](https://x.pe/a) y `ajustes`.\n\n### Android\n- Nada.\n\n### Todas las versiones\n- Licencias.\n";

    /// Que GitHub responda sin una lista válida no es un problema de la conexión del usuario.
    #[test]
    fn distingue_la_falta_de_conexion() {
        use std::io::{Read, Write};
        let pedir = |respuesta: Option<&'static str>| {
            let oyente = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
            let direccion = format!("http://{}/latest.json", oyente.local_addr().unwrap());
            // Sin respuesta, el puerto queda cerrado: nadie contesta.
            if let Some(r) = respuesta {
                std::thread::spawn(move || {
                    let (mut c, _) = oyente.accept().unwrap();
                    let _ = c.read(&mut [0; 4096]);
                    let _ = write!(c, "HTTP/1.1 {r}");
                });
            } else {
                drop(oyente);
            }
            let mut contexto = tauri::test::mock_context(tauri::test::noop_assets());
            contexto.config_mut().plugins.0.insert("updater".into(), serde_json::json!({ "pubkey": "" }));
            let app = tauri::test::mock_builder()
                .plugin(tauri_plugin_updater::Builder::new().build())
                .build(contexto)
                .unwrap();
            let u = app.updater_builder().endpoints(vec![direccion.parse().unwrap()]).unwrap().build().unwrap();
            aviso_de(&tauri::async_runtime::block_on(u.check()).err().unwrap())
        };
        assert_eq!(pedir(None), SIN_CONEXION);
        assert_eq!(pedir(Some("404 Not Found\r\nContent-Length: 0\r\n\r\n")), SIN_LISTA);
        assert_eq!(pedir(Some("200 OK\r\nContent-Length: 6\r\n\r\n<html>")), SIN_LISTA);
        assert_eq!(pedir(Some("200 OK\r\nContent-Length: 2\r\n\r\n{}")), SIN_LISTA);
    }

    #[test]
    fn novedades_por_sistema() {
        assert_eq!(novedades(NOTAS, "Windows"), ["Instalador nuevo, con dos líneas.", "Licencias."]);
        assert_eq!(novedades(NOTAS, "Linux"), ["Ver INSTALAR.md y ajustes.", "Licencias."]);
        assert_eq!(novedades("- Sin secciones [a", "Linux"), ["Sin secciones [a"]);
        assert!(novedades("", "macOS").is_empty());
    }

    #[test]
    fn ignorar_y_recordar() {
        let m = Memoria { ignorada: Some("0.2.0".into()), recordar_desde: 100, ultima_busqueda: 0 };
        assert!(!m.avisar_de("0.2.0", 200));
        assert!(!m.avisar_de("0.3.0", 99));
        assert!(m.avisar_de("0.3.0", 100));
    }

    #[test]
    fn cuando_buscar() {
        assert!(!toca_buscar(1000, DIA, 0, 1000 + DIA - 1));
        assert!(toca_buscar(1000, DIA, 0, 1000 + DIA));
        // “Recordar más tarde”, pulsado una hora después: se avisa un día después de pulsarlo.
        let recordar = 1000 + HORA + DIA;
        assert!(!toca_buscar(1000, DIA, recordar, 1000 + DIA));
        assert!(toca_buscar(1000, DIA, recordar, recordar));
        assert!(toca_buscar(recordar, DIA, recordar, recordar + DIA));
    }

    #[test]
    fn ultima_busqueda() {
        assert_eq!(hace(0, 5), "Todavía no se ha buscado.");
        assert_eq!(hace(1000, 1010), "Última búsqueda: hace un momento.");
        assert_eq!(hace(1000, 1000 + 7200), "Última búsqueda: hace 2 horas.");
        assert_eq!(hace(1000, 1000 + 3 * DIA), "Última búsqueda: hace 3 días.");
    }
}
