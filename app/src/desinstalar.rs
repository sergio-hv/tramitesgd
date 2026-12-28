//! Desinstalación en Windows: el propio programa, abierto con `--desinstalar` desde
//! Configuración > Aplicaciones.
//!
//! Va aparte de la aplicación normal (sin bandeja ni enlaces) y no escribe en el
//! registro de eventos: volvería a crear la carpeta que se está borrando.

use nucleo::Config;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};
use tramitesgd_instalacion::{self as instalacion, ventanas};

pub const ARGUMENTO: &str = "--desinstalar";
const TITULO: &str = "Desinstalar TramiteSGD";

/// Se lee al empezar, antes de borrar la configuración.
struct Datos {
    documentos: PathBuf,
    personalizada: bool,
    temporal: PathBuf,
}

impl Datos {
    fn quitar(&self) -> Result<(), String> {
        instalacion::desinstalar(&Config::carpeta(), &self.documentos, &self.temporal)
    }
}

pub fn ejecutar(silencio: bool) {
    let c = Config::cargar();
    let datos = Datos {
        documentos: c.carpeta_documentos(""),
        personalizada: c.carpeta_documentos.is_some(),
        temporal: std::env::temp_dir().join(format!("TramiteSGD-desinstalar-{}", std::process::id())),
    };
    let temporal = datos.temporal.clone();

    if silencio {
        let r = datos.quitar();
        instalacion::borrar_al_salir(&temporal);
        std::process::exit(if r.is_ok() { 0 } else { 1 });
    }
    if !ventanas::disponibles() {
        sin_ventanas(&datos);
        instalacion::borrar_al_salir(&temporal);
        return;
    }

    let paginas = temporal.join("ventana");
    tauri::Builder::default()
        .manage(datos)
        .invoke_handler(tauri::generate_handler![datos_desinstalar, desinstalar, cerrar])
        .setup(move |app| {
            ventanas::abrir(app, "desinstalador", "desinstalar.html", TITULO, (640.0, 268.0), Some(paginas))?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("no se pudo iniciar el desinstalador")
        .run_return(|_, _| {});
    instalacion::borrar_al_salir(&temporal);
}

/// Con los cuadros básicos de Windows, si falta WebView2.
fn sin_ventanas(datos: &Datos) {
    let pregunta = format!(
        "¿Desinstalar TramiteSGD?\n\n\
         Se quitarán el programa, su configuración y todos los archivos que creó para \
         funcionar.\n\n\
         Su carpeta de documentos “{}” y lo que contiene no se borrarán.",
        datos.documentos.display()
    );
    if instalacion::preguntar(TITULO, &pregunta) {
        match datos.quitar() {
            Ok(()) => instalacion::avisar(TITULO, "TramiteSGD se desinstaló.", false),
            Err(e) => instalacion::avisar(TITULO, &e, true),
        }
    }
}

#[tauri::command]
fn datos_desinstalar(app: AppHandle) -> serde_json::Value {
    let d = app.state::<Datos>();
    serde_json::json!({ "carpeta": d.documentos, "personalizada": d.personalizada })
}

#[tauri::command]
async fn desinstalar(app: AppHandle) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || app.state::<Datos>().quitar())
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
fn cerrar(app: AppHandle) {
    app.exit(0);
}
