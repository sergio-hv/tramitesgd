//! TramiteSGD para macOS, Windows y Linux.
//!
//! Aplicación sin ventana principal que vive en la barra de menú (macOS) o en la
//! bandeja del sistema (Windows/Linux). Recibe los enlaces `Tramitedoc:` que abre
//! la página del SGD y atiende cada uno en una sesión del núcleo. Tiene una sola
//! ventana: la de Ajustes.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod ajustes;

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
             de su entidad. La respuesta se recordará; puede cambiarla en Ajustes."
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

/// Notificación del sistema, si el usuario no las desactivó en Ajustes.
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
    if let Some(linea) = estado.linea_estado.lock().unwrap().clone() {
        let _ = linea.set_text(&texto);
    }
    let bandeja = estado.bandeja.lock().unwrap();
    if let Some(b) = bandeja.as_ref() {
        let _ = b.set_tooltip(Some(&format!("TramiteSGD: {}", texto.to_lowercase())));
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
        app2.state::<Estado>().sesiones.lock().unwrap().remove(&clave2);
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
pub(crate) fn abrir_texto(ruta: &Path) {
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
    let resultado = open::that_detached(ruta);
    if let Err(e) = resultado {
        registrar!("No se pudo abrir {}: {e}", ruta.display());
    }
}

pub(crate) fn abrir_carpeta(carpeta: &Path) {
    let _ = std::fs::create_dir_all(carpeta);
    if let Err(e) = open::that_detached(carpeta) {
        registrar!("No se pudo abrir {}: {e}", carpeta.display());
    }
}

fn acerca_de(app: &AppHandle) {
    let version = app.package_info().version.to_string();
    activar(app);
    app.dialog()
        .message(format!(
            "Versión {version}\n\n\
             Cliente local del Sistema de Gestión Documental (SGD). Descarga, abre y \
             sube los documentos que pide la página del SGD.\n\n\
             Documentos: {}\n\n\
             © 2026 Sergio Haro Velasquez. Software libre bajo la licencia \
             GPL-3.0 o posterior. Proyecto independiente, sin relación con la ONPE \
             ni con las entidades que usan el SGD.",
            Config::cargar().carpeta_documentos("").display()
        ))
        .title("TramiteSGD")
        .kind(MessageDialogKind::Info)
        .buttons(MessageDialogButtons::OkCustom("Aceptar".into()))
        .show(|_| {});
}

fn crear_bandeja(app: &AppHandle) -> tauri::Result<TrayIcon> {
    // Orden y textos según las pautas de Apple para extras de la barra de menú:
    // estado arriba (no seleccionable), acciones, Ajustes… (⌘,), ayuda y Salir (⌘Q).
    let linea_estado = MenuItem::with_id(app, "estado", "Sin conexión con el SGD", false, None::<&str>)?;
    let carpeta = MenuItem::with_id(app, "carpeta", "Abrir carpeta de documentos", true, None::<&str>)?;
    let ajustes = MenuItem::with_id(app, "ajustes", "Ajustes…", true, Some("CmdOrCtrl+,"))?;
    let registros = MenuItem::with_id(app, "registros", "Mostrar registros", true, None::<&str>)?;
    let archivo_config = MenuItem::with_id(app, "config", "Mostrar archivo de configuración", true, None::<&str>)?;
    let ayuda = Submenu::with_items(app, "Ayuda", true, &[&registros, &archivo_config])?;
    let acerca = MenuItem::with_id(app, "acerca", "Acerca de TramiteSGD", true, None::<&str>)?;
    let salir = MenuItem::with_id(app, "salir", "Salir de TramiteSGD", true, Some("CmdOrCtrl+Q"))?;
    let menu = Menu::with_items(
        app,
        &[
            &linea_estado,
            &PredefinedMenuItem::separator(app)?,
            &carpeta,
            &PredefinedMenuItem::separator(app)?,
            &ajustes,
            &ayuda,
            &acerca,
            &PredefinedMenuItem::separator(app)?,
            &salir,
        ],
    )?;
    *app.state::<Estado>().linea_estado.lock().unwrap() = Some(linea_estado);

    TrayIconBuilder::with_id("principal")
        .icon(Image::from_bytes(ICONO_DESCONECTADO)?)
        .icon_as_template(ICONO_PLANTILLA)
        .menu(&menu)
        .tooltip("TramiteSGD: sin conexión con el SGD")
        .on_menu_event(|app, evento| match evento.id().as_ref() {
            "carpeta" => abrir_carpeta(&Config::cargar().carpeta_documentos("")),
            "ajustes" => ajustes::abrir_ventana(app),
            "registros" => {
                if let Some(c) = nucleo::registro::carpeta() {
                    abrir_carpeta(&c);
                }
            }
            "config" => {
                let _ = Config::cargar(); // crea el archivo si no existe
                abrir_texto(&Config::ruta_archivo());
            }
            "acerca" => acerca_de(app),
            "salir" => app.exit(0),
            _ => {}
        })
        .build(app)
}

fn main() {
    tauri::Builder::default()
        // Con la opción “deep-link”, si se abre un segundo proceso con un enlace,
        // este se reenvía a la instancia en ejecución (llega por on_open_url).
        .plugin(tauri_plugin_single_instance::init(|_app, _args, _cwd| {}))
        .plugin(tauri_plugin_deep_link::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .manage(Estado::default())
        .invoke_handler(tauri::generate_handler![
            ajustes::leer_ajustes,
            ajustes::fijar_ajuste,
            ajustes::elegir_carpeta,
            ajustes::carpeta_predeterminada,
            ajustes::quitar_servidor,
            ajustes::mostrar_carpeta,
            ajustes::mostrar_configuracion,
        ])
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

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
            registrar!("TramiteSGD iniciado. Configuración: {}", Config::ruta_archivo().display());
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("no se pudo iniciar TramiteSGD")
        .run(|_app, evento| {
            // Sin ventanas, la aplicación debe seguir activa hasta que se elija “Salir”.
            if let RunEvent::ExitRequested { api, code, .. } = evento {
                if code.is_none() {
                    api.prevent_exit();
                }
            }
        });
}
