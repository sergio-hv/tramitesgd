//! Los valores de la ventana de Configuración y lo que se puede hacer desde las ventanas.
//!
//! Cada sistema dibuja sus ventanas con sus propios controles (`ventanas/`), pero todas
//! muestran los mismos datos ([`Ajustes`]) y piden lo mismo ([`ejecutar`]).

use crate::actualizar::{self, Busqueda};
use nucleo::config::{AlFirmar, Valor};
use nucleo::{registrar, Config};
use serde::Serialize;
use serde_json::Value;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};
use tauri_plugin_autostart::ManagerExt;
#[cfg(not(target_os = "linux"))]
use tauri_plugin_dialog::DialogExt;

#[derive(Serialize, Clone)]
pub struct Ajustes {
    pub carpeta: String,
    pub carpeta_personalizada: bool,
    pub al_firmar: &'static str,
    pub confirmar_servidores_nuevos: bool,
    pub notificar_errores: bool,
    pub abrir_al_iniciar: bool,
    /// Servidores aprobados desde el aviso (se pueden quitar).
    pub servidores: Vec<String>,
    /// Servidores fijados en el archivo de configuración (solo se muestran).
    pub servidores_fijos: Vec<String>,
    pub version: String,
    pub actualizaciones: Busqueda,
}

pub fn leer(app: &AppHandle) -> Ajustes {
    let c = Config::cargar();
    Ajustes {
        carpeta: c.carpeta_documentos("").display().to_string(),
        carpeta_personalizada: c.carpeta_documentos.is_some(),
        al_firmar: match c.al_firmar {
            AlFirmar::Nada => "nada",
            AlFirmar::Abrir => "abrir",
            AlFirmar::Comando => "comando",
        },
        confirmar_servidores_nuevos: c.confirmar_servidores_nuevos,
        notificar_errores: c.notificar_errores,
        abrir_al_iniciar: app.autolaunch().is_enabled().unwrap_or(false),
        servidores: c.servidores_aprobados(),
        servidores_fijos: c.servidores_permitidos.clone(),
        version: app.package_info().version.to_string(),
        actualizaciones: actualizar::busqueda(app),
    }
}

fn error<E: std::fmt::Display>(e: E) -> String {
    registrar!("Configuración: {e}");
    e.to_string()
}

/// Atiende lo que se pide desde una ventana. Puede esperar al usuario (elegir una
/// carpeta), así que no se llama desde el hilo principal.
pub fn ejecutar(app: &AppHandle, orden: &str, args: &Value) -> Result<(), String> {
    let texto = |clave: &str| args.get(clave).and_then(Value::as_str).unwrap_or_default();
    match orden {
        "fijar" => fijar(app, texto("clave"), args.get("valor").unwrap_or(&Value::Null))?,
        "elegir_carpeta" => elegir_carpeta(app)?,
        "carpeta_predeterminada" => Config::fijar("carpeta_documentos", Valor::Ninguno).map_err(error)?,
        "quitar_servidor" => {
            Config::cargar().quitar_servidor_aprobado(texto("servidor")).map_err(error)?;
            registrar!("Servidor olvidado: {}", texto("servidor"));
        }
        "mostrar_carpeta" => crate::abrir_carpeta(&Config::cargar().carpeta_documentos("")),
        "abrir_sitio" => crate::licencias::abrir_sitio(texto("direccion"))?,
        "buscar_ahora" => tauri::async_runtime::block_on(actualizar::buscar(app.clone(), true)),
        "descargar" => actualizar::descargar(app),
        "cancelar_descarga" => actualizar::cancelar(app),
        "instalar" => actualizar::instalar(app),
        "ignorar" => actualizar::ignorar(app),
        "mas_tarde" => actualizar::mas_tarde(app),
        _ => return Err(format!("Orden desconocida: {orden}")),
    }
    Ok(())
}

/// Como [`ejecutar`], para las ventanas que no esperan una respuesta: al terminar se
/// vuelven a mostrar los valores guardados y, si algo falló, el motivo.
#[cfg(not(windows))]
pub fn pedir(app: &AppHandle, orden: String, args: Value) {
    let app = app.clone();
    std::thread::spawn(move || {
        let r = ejecutar(&app, &orden, &args);
        crate::ventanas::refrescar_ajustes(&app);
        if let Err(e) = r {
            crate::ventanas::mostrar_error(&app, e);
        }
    });
}

fn fijar(app: &AppHandle, clave: &str, valor: &Value) -> Result<(), String> {
    match (clave, valor) {
        ("abrir_al_iniciar", Value::Bool(b)) => {
            let auto = app.autolaunch();
            if *b { auto.enable() } else { auto.disable() }.map_err(error)?;
            if *b { entrecomillar_inicio(app).map_err(error) } else { Ok(()) }
        }
        ("confirmar_servidores_nuevos" | "notificar_errores" | "buscar_actualizaciones", Value::Bool(b)) => {
            Config::fijar(clave, Valor::Booleano(*b)).map_err(error)
        }
        ("al_firmar", Value::String(t)) if t == "nada" || t == "abrir" => {
            Config::fijar("al_firmar", Valor::Texto(t.clone())).map_err(error)
        }
        _ => Err(format!("Ajuste no válido: {clave}")),
    }
}

/// El complemento de inicio automático escribe la ruta sin comillas: si tiene espacios, el
/// sistema puede no encontrar el programa.
#[cfg(target_os = "linux")]
fn entrecomillar_inicio(app: &AppHandle) -> std::io::Result<()> {
    let personal = app.path().home_dir().map_err(std::io::Error::other)?;
    let archivo = personal.join(".config/autostart").join(format!("{}.desktop", app.package_info().name));
    let nuevo = con_comillas(&std::fs::read_to_string(&archivo)?);
    std::fs::write(archivo, nuevo)
}

/// Escribe la línea `Exec` con las reglas de los archivos `.desktop`.
#[cfg(target_os = "linux")]
fn con_comillas(desktop: &str) -> String {
    let linea = |l: &str| {
        let ruta = l.strip_prefix("Exec=")?.trim_end().strip_suffix(crate::AL_INICIO)?.trim_end();
        if ruta.starts_with('"') {
            return None;
        }
        let mut segura = String::new();
        for c in ruta.chars() {
            match c {
                // Una barra para las comillas y otra para el propio archivo.
                '"' | '`' | '$' | '\\' => segura.push_str(if c == '\\' { "\\\\\\" } else { "\\\\" }),
                '%' => segura.push('%'),
                _ => {}
            }
            segura.push(c);
        }
        Some(format!("Exec=\"{segura}\" {}", crate::AL_INICIO))
    };
    desktop
        .lines()
        .filter(|l| !l.starts_with("Comment="))
        .map(|l| linea(l).unwrap_or_else(|| l.to_string()) + "\n")
        .collect()
}

#[cfg(windows)]
fn entrecomillar_inicio(_: &AppHandle) -> std::io::Result<()> {
    tramitesgd_instalacion::entrecomillar_inicio()
}

#[cfg(target_os = "macos")]
fn entrecomillar_inicio(_: &AppHandle) -> std::io::Result<()> {
    Ok(()) // el archivo de macOS guarda la ruta aparte de los argumentos
}

#[cfg(target_os = "linux")]
fn pedir_carpeta(app: &AppHandle, titulo: &str) -> Option<PathBuf> {
    crate::ventanas::elegir_carpeta(app, titulo, Config::cargar().carpeta_documentos("").parent())
}

#[cfg(not(target_os = "linux"))]
fn pedir_carpeta(app: &AppHandle, titulo: &str) -> Option<PathBuf> {
    let mut dialogo = app
        .dialog()
        .file()
        .set_title(titulo)
        .set_can_create_directories(true);
    if let Some(padre) = Config::cargar().carpeta_documentos("").parent() {
        dialogo = dialogo.set_directory(padre);
    }
    if let Some(v) = app.get_webview_window("ajustes") {
        dialogo = dialogo.set_parent(&v);
    }
    dialogo.blocking_pick_folder().and_then(|c| c.into_path().ok())
}

fn elegir_carpeta(app: &AppHandle) -> Result<(), String> {
    if let Some(carpeta) = pedir_carpeta(app, "Carpeta de documentos de TramiteSGD") {
        Config::fijar("carpeta_documentos", Valor::Texto(carpeta.display().to_string())).map_err(error)?;
        registrar!("Carpeta de documentos cambiada a {}", carpeta.display());
    }
    Ok(())
}

#[cfg(all(test, target_os = "linux"))]
mod pruebas {
    use super::con_comillas;

    #[test]
    fn inicio_con_espacios_en_la_ruta() {
        let antes = "[Desktop Entry]\nName=TramiteSGD\nComment=TramiteSGD startup script\nExec=/home/ana/Mis apps/T$ 100%.AppImage --inicio\nTerminal=false";
        let despues = "[Desktop Entry]\nName=TramiteSGD\nExec=\"/home/ana/Mis apps/T\\\\$ 100%%.AppImage\" --inicio\nTerminal=false\n";
        assert_eq!(con_comillas(antes), despues);
        assert_eq!(con_comillas(despues), despues);
    }
}
