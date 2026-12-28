//! TramiteSGD para macOS, Windows y Linux.
//!
//! Aplicación sin ventana principal que vive en la barra de menú (macOS) o en la
//! bandeja del sistema (Windows/Linux). Recibe los enlaces `Tramitedoc:` que abre
//! la página del SGD y atiende cada uno en una sesión del núcleo. Sus ventanas
//! son Configuración, “Acerca de” y actualización; en Linux hay una más, para los
//! escritorios que no muestran íconos de bandeja.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod actualizar;
mod licencias;
mod ajustes;
#[cfg(windows)]
mod desinstalar;
#[cfg(target_os = "linux")]
mod requisitos;
mod ventanas;

use nucleo::{acciones::Entorno, registrar, Config, EntornoSistema};
use std::collections::HashMap;
use std::path::Path;
use std::sync::{Arc, Mutex};
use tauri::{
    async_runtime::JoinHandle,
    image::Image,
    menu::{Menu, MenuItem, PredefinedMenuItem, Submenu},
    tray::{TrayIcon, TrayIconBuilder},
    AppHandle, Manager, RunEvent, Wry,
};
use tauri_plugin_deep_link::DeepLinkExt;
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};
use tauri_plugin_notification::NotificationExt;

// Íconos de la barra de menú o la bandeja del sistema.
// - macOS: imagen de plantilla monocroma; el sistema la pinta según el fondo.
// - Windows y Linux: no existen las plantillas y el panel puede ser claro u
//   oscuro, así que se usa un ícono con color propio (gris sin conexión, azul
//   conectado), visible sobre cualquier fondo.
#[cfg(target_os = "macos")]
const ICONO_DESCONECTADO: &[u8] = include_bytes!("../icons/bandeja.png");
#[cfg(target_os = "macos")]
const ICONO_CONECTADO: &[u8] = include_bytes!("../icons/bandeja_conectado.png");
#[cfg(not(target_os = "macos"))]
const ICONO_DESCONECTADO: &[u8] = include_bytes!("../icons/bandeja_color.png");
#[cfg(not(target_os = "macos"))]
const ICONO_CONECTADO: &[u8] = include_bytes!("../icons/bandeja_color_conectado.png");
const ICONO_PLANTILLA: bool = cfg!(target_os = "macos");

/// Trae la aplicación al frente. En macOS, una aplicación de la barra de menú no
/// se activa sola, y sus avisos y ventanas quedarían detrás del navegador.
pub(crate) fn activar(app: &AppHandle) {
    #[cfg(target_os = "macos")]
    {
        let _ = app.show();
    }
    #[cfg(not(target_os = "macos"))]
    let _ = app;
}

/// Entorno de la aplicación: abre archivos con el sistema, pregunta antes de
/// conectar con un servidor nuevo y avisa de los errores con notificaciones.
struct EntornoApp {
    app: AppHandle,
}

impl Entorno for EntornoApp {
    fn abrir(&self, ruta: &Path) -> Result<(), String> {
        EntornoSistema.abrir(ruta)
    }
    fn ejecutar(&self, programa: &str, argumentos: &[String]) -> Result<(), String> {
        EntornoSistema.ejecutar(programa, argumentos)
    }
    fn confirmar_servidores(&self, servidores: &[String]) -> bool {
        let lista = servidores.join("\n");
        let texto = format!(
            "{lista}\n\n\
             Ese sistema podrá descargar, abrir y subir documentos de su carpeta \
             TDOCUMENTOS. Permítalo solo si es el sistema de trámite documentario \
             de su entidad. La respuesta se recordará; puede cambiarla en Configuración."
        );
        activar(&self.app);
        self.app
            .dialog()
            .message(texto)
            .title("¿Permitir que este servidor use TramiteSGD?")
            .kind(MessageDialogKind::Info)
            .buttons(MessageDialogButtons::OkCancelCustom(
                "Permitir".into(),
                "No permitir".into(),
            ))
            .blocking_show()
    }
    fn avisar_error(&self, texto: &str) {
        notificar(&self.app, "No se pudo completar la operación", texto);
    }
}

/// Notificación del sistema, si el usuario no las desactivó en Configuración.
fn notificar(app: &AppHandle, titulo: &str, texto: &str) {
    if !Config::cargar().notificar_errores {
        return;
    }
    if let Err(e) = app.notification().builder().title(titulo).body(texto).show() {
        registrar!("No se pudo mostrar la notificación: {e}");
    }
}

/// Sesiones activas, indexadas por la dirección WebSocket (una por canal del SGD).
#[derive(Default)]
struct Estado {
    sesiones: Mutex<HashMap<String, JoinHandle<()>>>,
    bandeja: Mutex<Option<TrayIcon>>,
    linea_estado: Mutex<Option<MenuItem<Wry>>>,
}

fn actualizar_bandeja(app: &AppHandle) {
    let estado = app.state::<Estado>();
    let activas = {
        let mut s = estado.sesiones.lock().unwrap();
        s.retain(|_, h| !h.inner().is_finished());
        s.len()
    };
    let texto = match activas {
        0 => "Sin conexión con el SGD".to_string(),
        1 => "Conectado al SGD".to_string(),
        n => format!("Conectado al SGD ({n} sesiones)"),
    };
    // “TramiteSGD: conectado al SGD”: solo cambia la primera letra.
    let ayuda = format!("TramiteSGD: {}{}", texto[..1].to_lowercase(), &texto[1..]);
    #[cfg(target_os = "linux")]
    ventanas::refrescar_principal(app, texto.clone(), activas > 0);
    if let Some(linea) = estado.linea_estado.lock().unwrap().clone() {
        let _ = linea.set_text(&texto);
    }
    let bandeja = estado.bandeja.lock().unwrap();
    if let Some(b) = bandeja.as_ref() {
        let _ = b.set_tooltip(Some(&ayuda));
        let bytes = if activas > 0 { ICONO_CONECTADO } else { ICONO_DESCONECTADO };
        if let Ok(icono) = Image::from_bytes(bytes) {
            let _ = b.set_icon(Some(icono));
            let _ = b.set_icon_as_template(ICONO_PLANTILLA);
        }
    }
}

fn atender(app: &AppHandle, enlace_texto: &str) {
    let enlace = match nucleo::analizar_enlace(enlace_texto) {
        Ok(e) => e,
        Err(e) => {
            registrar!("Enlace ignorado ({e}): {enlace_texto}");
            return;
        }
    };
    let clave = enlace.ws().to_string();
    let config = Config::cargar();
    let app2 = app.clone();
    let clave2 = clave.clone();
    let tarea = tauri::async_runtime::spawn(async move {
        let entorno = Arc::new(EntornoApp { app: app2.clone() });
        if let Err(e) = nucleo::ejecutar_enlace(enlace, config, entorno).await {
            registrar!("Sesión terminada con error: {e}");
            let texto = e.to_string();
            // Rechazar un servidor es una decisión del usuario, no un error.
            if !texto.contains("rechazado por el usuario") {
                notificar(&app2, "Se interrumpió la conexión con el SGD", &texto);
            }
        }
        // Solo si sigue siendo esta: al recargar la página, otra pudo tomar su lugar.
        let esta = tokio::task::try_id();
        app2.state::<Estado>().sesiones.lock().unwrap().retain(|c, h| *c != clave2 || Some(h.inner().id()) != esta);
        actualizar_bandeja(&app2);
    });
    // Si la página vuelve a abrir el enlace del mismo canal (p. ej. al recargar),
    // la sesión anterior se reemplaza para no responder dos veces a cada mensaje.
    if let Some(anterior) = app
        .state::<Estado>()
        .sesiones
        .lock()
        .unwrap()
        .insert(clave, tarea)
    {
        anterior.abort();
    }
    actualizar_bandeja(app);
}

/// Abre un archivo de texto con el editor del sistema. Los `.toml` no tienen
/// aplicación asociada en macOS ni en Windows, así que se indica el editor.
fn abrir_texto(ruta: &Path) {
    #[cfg(target_os = "macos")]
    let resultado = std::process::Command::new("open")
        .arg("-t")
        .arg(ruta)
        .spawn()
        .map(|_| ());
    #[cfg(windows)]
    let resultado = std::process::Command::new("notepad.exe")
        .arg(ruta)
        .spawn()
        .map(|_| ());
    #[cfg(not(any(target_os = "macos", windows)))]
    let resultado = nucleo::externo::abrir(ruta);
    if let Err(e) = resultado {
        registrar!("No se pudo abrir {}: {e}", ruta.display());
    }
}

pub(crate) fn abrir_carpeta(carpeta: &Path) {
    let _ = std::fs::create_dir_all(carpeta);
    if let Err(e) = nucleo::externo::abrir(carpeta) {
        registrar!("No se pudo abrir {}: {e}", carpeta.display());
    }
}

/// Hace lo que se eligió en el menú del ícono o, en Linux sin bandeja, en la ventana que
/// lo reemplaza.
pub(crate) fn elegir(app: &AppHandle, opcion: &str) {
    match opcion {
        "carpeta" => abrir_carpeta(&Config::cargar().carpeta_documentos("")),
        "ajustes" => {
            activar(app);
            ventanas::abrir_ajustes(app);
        }
        "buscar" => {
            let app = app.clone();
            tauri::async_runtime::spawn(async move {
                ventanas::abrir_ajustes(&app);
                actualizar::buscar(app, true).await;
            });
        }
        "registros" => {
            if let Some(c) = nucleo::registro::carpeta() {
                abrir_carpeta(&c);
            }
        }
        "config" => {
            let _ = Config::cargar(); // crea el archivo si no existe
            abrir_texto(&Config::ruta_archivo());
        }
        "licencias" => {
            activar(app);
            ventanas::abrir_licencias(app);
        }
        "salir" => app.exit(0),
        _ => {}
    }
}

fn crear_bandeja(app: &AppHandle) -> tauri::Result<TrayIcon> {
    // El mismo orden en los tres sistemas: estado (no seleccionable), acciones,
    // configuración, ayuda y salir. Los puntos suspensivos y los atajos son costumbre solo
    // en macOS: Microsoft y GNOME reservan los puntos para lo que necesita más datos, y en
    // Windows los menús contextuales no muestran atajos.
    let (puntos, atajo_ajustes, atajo_salir) =
        if cfg!(target_os = "macos") { ("…", Some("Cmd+,"), Some("Cmd+Q")) } else { ("", None, None) };
    let linea_estado = MenuItem::with_id(app, "estado", "Sin conexión con el SGD", false, None::<&str>)?;
    let carpeta = MenuItem::with_id(app, "carpeta", "Abrir carpeta de documentos", true, None::<&str>)?;
    let ajustes = MenuItem::with_id(app, "ajustes", format!("Configuración{puntos}"), true, atajo_ajustes)?;
    let registros = MenuItem::with_id(app, "registros", "Mostrar registros", true, None::<&str>)?;
    let archivo_config = MenuItem::with_id(app, "config", "Mostrar archivo de configuración", true, None::<&str>)?;
    let ayuda = Submenu::with_items(app, "Ayuda", true, &[&registros, &archivo_config])?;
    let buscar = MenuItem::with_id(app, "buscar", format!("Buscar actualizaciones{puntos}"), true, None::<&str>)?;
    let licencias = MenuItem::with_id(app, "licencias", "Acerca de TramiteSGD", true, None::<&str>)?;
    let salir = MenuItem::with_id(app, "salir", "Salir de TramiteSGD", true, atajo_salir)?;
    let menu = Menu::with_items(
        app,
        &[
            &linea_estado,
            &PredefinedMenuItem::separator(app)?,
            &carpeta,
            &PredefinedMenuItem::separator(app)?,
            &ajustes,
            &ayuda,
            &licencias,
            &PredefinedMenuItem::separator(app)?,
            &salir,
        ],
    )?;
    if actualizar::disponible(app) {
        // Antes de “Acerca de TramiteSGD”.
        menu.insert(&buscar, 6)?;
    }
    *app.state::<Estado>().linea_estado.lock().unwrap() = Some(linea_estado);

    TrayIconBuilder::with_id("principal")
        .icon(Image::from_bytes(ICONO_DESCONECTADO)?)
        .icon_as_template(ICONO_PLANTILLA)
        .menu(&menu)
        .tooltip("TramiteSGD: sin conexión con el SGD")
        .on_menu_event(|app, evento| elegir(app, evento.id().as_ref()))
        .build(app)
}

/// Argumento con el que se le pide cerrarse a la aplicación que ya está abierta.
const SALIR: &str = "--salir";
/// Abre la configuración (acción del ícono de la aplicación en Linux).
const AJUSTES: &str = "--ajustes";
/// La abrió el sistema al iniciar la sesión, no el usuario.
#[cfg(target_os = "linux")]
const AL_INICIO: &str = "--inicio";

/// El usuario abrió la aplicación: se le muestra algo. En Linux, si no hay bandeja, la
/// ventana que reemplaza al menú del ícono.
fn mostrarse(app: &AppHandle) {
    activar(app);
    #[cfg(target_os = "linux")]
    {
        let app = app.clone();
        std::thread::spawn(move || {
            if requisitos::hay_bandeja() {
                ventanas::abrir_ajustes(&app);
            } else {
                ventanas::abrir_principal(&app);
            }
        });
    }
    #[cfg(not(target_os = "linux"))]
    ventanas::abrir_ajustes(app);
}

/// La aplicación se abrió desde el disco de instalación o sin moverla de la carpeta de
/// descargas (macOS la ejecuta entonces desde una copia temporal de solo lectura). Ahí
/// no puede recibir los enlaces del SGD ni actualizarse.
#[cfg(target_os = "macos")]
fn fuera_de_aplicaciones() -> bool {
    std::env::current_exe().is_ok_and(|p| {
        p.starts_with("/Volumes/") || p.components().any(|c| c.as_os_str() == "AppTranslocation")
    })
}

#[cfg(target_os = "macos")]
fn pedir_mover(app: &AppHandle) {
    let app2 = app.clone();
    activar(app);
    app.dialog()
        .message(
            "Arrastre TramiteSGD a la carpeta Aplicaciones y ábralo desde ahí. Si lo abre \
             desde otro lugar, el SGD no podrá usarlo.",
        )
        .title("Mueva TramiteSGD a la carpeta Aplicaciones")
        .kind(MessageDialogKind::Info)
        .buttons(MessageDialogButtons::OkCustom("Salir".into()))
        .show(move |_| app2.exit(0));
}

fn main() {
    let argumentos: Vec<String> = std::env::args().skip(1).collect();
    let pide = |a: &str| argumentos.iter().any(|b| b == a);
    #[cfg(windows)]
    if pide(desinstalar::ARGUMENTO) {
        return desinstalar::ejecutar(pide("--silencio"));
    }
    let salir = pide(SALIR);
    let ver_ajustes = pide(AJUSTES);
    #[cfg(target_os = "linux")]
    let a_mano = argumentos.is_empty();

    let constructor = tauri::Builder::default();
    #[cfg(feature = "actualizador")]
    let constructor = constructor.plugin(tauri_plugin_updater::Builder::new().build());
    constructor
        // Con la opción “deep-link”, si se abre un segundo proceso con un enlace,
        // este se reenvía a la instancia en ejecución (llega por on_open_url).
        // El instalador pide “--salir” para poder reemplazar el programa.
        .plugin(tauri_plugin_single_instance::init(|app, argumentos, _cwd| {
            if argumentos.iter().any(|a| a == SALIR) {
                app.exit(0);
            } else if argumentos.iter().any(|a| a == AJUSTES) {
                ventanas::abrir_ajustes(app);
            } else if argumentos.len() == 1 {
                // Se abrió otra vez sin un enlace del SGD: el usuario busca la aplicación.
                mostrarse(app);
            }
        }))
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            #[cfg(target_os = "linux")]
            Some(vec![AL_INICIO]),
            #[cfg(not(target_os = "linux"))]
            None,
        ))
        .manage(Estado::default())
        .manage(actualizar::Actualizador::default())
        .invoke_handler(tauri::generate_handler![
            #[cfg(windows)]
            ventanas::leer_ajustes,
            #[cfg(windows)]
            ventanas::leer_actualizacion,
            #[cfg(windows)]
            ventanas::leer_licencias,
            #[cfg(windows)]
            ventanas::orden,
        ])
        .setup(move |app| {
            // Llegó aquí porque no había otra instancia que cerrar.
            if salir {
                std::process::exit(0);
            }
            #[cfg(target_os = "macos")]
            {
                app.set_activation_policy(tauri::ActivationPolicy::Accessory);
                if fuera_de_aplicaciones() {
                    pedir_mover(app.handle());
                    return Ok(());
                }
            }

            // Registra el protocolo para el usuario actual en Windows y, en Linux,
            // solo con AppImage: los paquetes .deb y .rpm ya lo registran al
            // instalarse, y registrarlo de nuevo duplicaría la entrada del menú.
            #[cfg(target_os = "linux")]
            let registrar_protocolo = std::env::var_os("APPIMAGE").is_some();
            #[cfg(windows)]
            let registrar_protocolo = true;
            #[cfg(any(windows, target_os = "linux"))]
            if registrar_protocolo {
                if let Err(e) = app.deep_link().register_all() {
                    registrar!("No se pudo registrar el protocolo Tramitedoc: {e}");
                }
            }

            let bandeja = crear_bandeja(app.handle())?;
            *app.state::<Estado>().bandeja.lock().unwrap() = Some(bandeja);

            let handle = app.handle().clone();
            app.deep_link().on_open_url(move |evento| {
                for url in evento.urls() {
                    atender(&handle, url.as_str());
                }
            });
            // Enlace con el que se lanzó el programa (Windows/Linux).
            if let Ok(Some(urls)) = app.deep_link().get_current() {
                for url in urls {
                    atender(app.handle(), url.as_str());
                }
            }
            if ver_ajustes {
                ventanas::abrir_ajustes(app.handle());
            }
            // Sin bandeja y sin ventana parecería que no se abrió, y no habría cómo cerrarla.
            #[cfg(target_os = "linux")]
            if a_mano {
                let app = app.handle().clone();
                std::thread::spawn(move || {
                    if !requisitos::hay_bandeja() {
                        registrar!("El escritorio no muestra íconos de bandeja.");
                        ventanas::abrir_principal(&app);
                    }
                });
            }
            actualizar::iniciar(app.handle());
            registrar!("TramiteSGD iniciado. Configuración: {}", Config::ruta_archivo().display());
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("no se pudo iniciar TramiteSGD")
        .run(|app, evento| {
            // En macOS, abrir la aplicación otra vez no crea un segundo proceso.
            #[cfg(target_os = "macos")]
            if let RunEvent::Reopen { .. } = evento {
                return mostrarse(app);
            }
            let _ = app;
            // Sin ventanas, la aplicación debe seguir activa hasta que se elija “Salir”.
            if let RunEvent::ExitRequested { api, code, .. } = evento {
                if code.is_none() {
                    api.prevent_exit();
                }
            }
        });
}
