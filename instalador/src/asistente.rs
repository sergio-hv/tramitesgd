use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{AppHandle, Emitter, Manager, State, WindowEvent};
use tramitesgd_instalacion::{self as instalacion, ventanas, Modo, Paquete};

static PROGRAMA: &[u8] = include_bytes!(concat!(env!("OUT_DIR"), "/programa.gz"));
const TAMANO: &str = include_str!(concat!(env!("OUT_DIR"), "/tamano.txt"));
const LICENCIAS: &str = include_str!("../../LICENCIAS.md");

const TITULO: &str = "Instalar TramiteSGD";

#[derive(Default)]
struct Estado {
    instalando: AtomicBool,
    cancelado: AtomicBool,
}

pub fn ejecutar() {
    let modo = Modo::de_argumentos(std::env::args().skip(1));
    if modo.silencioso {
        let r = instalar_paquete(env!("CARGO_PKG_VERSION"), false, &mut |_| {}, &|| true);
        if modo.abrir {
            // También si falló: al actualizar, la versión anterior sigue en su sitio.
            let _ = instalacion::abrir_programa();
        }
        if let Err(e) = r {
            eprintln!("{e}");
            std::process::exit(1);
        }
        return;
    }
    if !ventanas::disponibles() {
        instalacion::ofrecer_webview2(TITULO);
        return;
    }

    // WebView2 necesita una carpeta para sus datos: una temporal, que se borra al salir.
    let temporal = std::env::temp_dir().join(format!("TramiteSGD-instalador-{}", std::process::id()));
    let datos = temporal.clone();
    tauri::Builder::default()
        .manage(Estado::default())
        .invoke_handler(tauri::generate_handler![datos_del_paquete, instalar, cancelar, cerrar, abrir_y_cerrar])
        .setup(move |app| {
            abrir_asistente(app.handle(), datos)?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("no se pudo iniciar el instalador")
        .run_return(|_, _| {});
    instalacion::borrar_al_salir(&temporal);
}

fn abrir_asistente(app: &AppHandle, datos: PathBuf) -> tauri::Result<()> {
    let v = ventanas::abrir(app, "instalador", "instalar.html", TITULO, (640.0, 340.0), Some(datos))?;
    let app = app.clone();
    v.on_window_event(move |e| {
        if let WindowEvent::CloseRequested { api, .. } = e {
            // Cerrar la ventana mientras se copia equivale a “Cancelar”.
            let estado = app.state::<Estado>();
            if estado.instalando.load(Ordering::SeqCst) {
                estado.cancelado.store(true, Ordering::SeqCst);
                api.prevent_close();
            }
        }
    });
    Ok(())
}

fn instalar_paquete(
    version: &str,
    escritorio: bool,
    avance: &mut dyn FnMut(u8),
    seguir: &dyn Fn() -> bool,
) -> Result<(), String> {
    let tamano: u64 = TAMANO.parse().unwrap_or(0);
    if tamano == 0 {
        return Err("Este instalador se compiló sin el programa.".into());
    }
    let mut programa = flate2::read::GzDecoder::new(PROGRAMA);
    let paquete = Paquete { version, programa: &mut programa, tamano, licencias: LICENCIAS };
    instalacion::instalar(paquete, escritorio, avance, seguir)
}

#[tauri::command(rename = "datos")]
fn datos_del_paquete(app: AppHandle) -> serde_json::Value {
    serde_json::json!({
        "version": app.package_info().version.to_string(),
        "instalada": instalacion::version_instalada(),
    })
}

/// Devuelve `false` si el usuario canceló.
#[tauri::command]
async fn instalar(app: AppHandle, escritorio: bool) -> Result<bool, String> {
    let estado = app.state::<Estado>();
    if estado.instalando.swap(true, Ordering::SeqCst) {
        return Err("La instalación ya está en curso.".into());
    }
    estado.cancelado.store(false, Ordering::SeqCst);
    let app2 = app.clone();
    let r = tauri::async_runtime::spawn_blocking(move || {
        let estado = app2.state::<Estado>();
        let version = app2.package_info().version.to_string();
        let mut avance = |p: u8| {
            let _ = app2.emit("avance", p);
        };
        instalar_paquete(&version, escritorio, &mut avance, &|| !estado.cancelado.load(Ordering::SeqCst))
    })
    .await
    .map_err(|e| e.to_string());
    estado.instalando.store(false, Ordering::SeqCst);
    match r? {
        Ok(()) => Ok(true),
        Err(_) if estado.cancelado.load(Ordering::SeqCst) => Ok(false),
        Err(e) => Err(e),
    }
}

#[tauri::command]
fn cancelar(estado: State<Estado>) {
    estado.cancelado.store(true, Ordering::SeqCst);
}

#[tauri::command]
fn cerrar(app: AppHandle) {
    app.exit(0);
}

#[tauri::command]
fn abrir_y_cerrar(app: AppHandle) -> Result<(), String> {
    instalacion::abrir_programa()?;
    app.exit(0);
    Ok(())
}
