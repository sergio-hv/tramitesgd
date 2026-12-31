use crate::actualizar::{self, Paso};
use crate::ajustes::{self, Ajustes};
use nucleo::registrar;
use tauri::{AppHandle, Emitter, Manager, WindowEvent};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};
use tramitesgd_instalacion::ventanas;

const AJUSTES: &str = "ajustes";
const LICENCIAS: &str = "licencias";
const ACTUALIZAR: &str = "actualizar";

/// Trae al frente la ventana si ya está abierta.
fn al_frente(app: &AppHandle, nombre: &str) -> bool {
    let Some(v) = app.get_webview_window(nombre) else {
        return false;
    };
    let _ = v.unminimize();
    let _ = v.show();
    let _ = v.set_focus();
    true
}

/// Pregunta con el cuadro del sistema, que Windows centra en la pantalla, y espera la respuesta.
pub fn preguntar(app: &AppHandle, titulo: &str, texto: &str, aceptar: &str, cancelar: Option<&str>) -> bool {
    let botones = match cancelar {
        Some(c) => MessageDialogButtons::OkCancelCustom(aceptar.into(), c.into()),
        None => MessageDialogButtons::OkCustom(aceptar.into()),
    };
    app.dialog().message(texto).title(titulo).kind(MessageDialogKind::Info).buttons(botones).blocking_show()
}

/// Windows no permite crear ventanas web desde el hilo que atiende el menú o una orden.
fn en_otro_hilo(app: &AppHandle, crear: impl FnOnce(&AppHandle) -> tauri::Result<()> + Send + 'static) {
    let app = app.clone();
    std::thread::spawn(move || {
        if let Err(e) = crear(&app) {
            registrar!("No se pudo abrir la ventana: {e}");
        }
    });
}

pub fn abrir_ajustes(app: &AppHandle) {
    if al_frente(app, AJUSTES) {
        return;
    }
    en_otro_hilo(app, |app| {
        ventanas::abrir(app, AJUSTES, "ajustes.html", "Configuración de TramiteSGD", (620.0, 312.0), None).map(|_| ())
    });
}

#[cfg_attr(not(feature = "actualizador"), allow(dead_code))]
pub fn refrescar_ajustes(app: &AppHandle) {
    let _ = app.emit_to(AJUSTES, "ajustes", ajustes::leer(app));
}

/// Tamaño inicial de “Acerca de TramiteSGD”. La página pide luego el alto justo para verse
/// entera, que depende de la letra y del tamaño del texto.
const ACERCA_DE: (f64, f64) = (560.0, 414.0);

pub fn abrir_licencias(app: &AppHandle) {
    if al_frente(app, LICENCIAS) {
        return;
    }
    en_otro_hilo(app, |app| {
        ventanas::abrir(app, LICENCIAS, "licencias.html", "Acerca de TramiteSGD", ACERCA_DE, None).map(|_| ())
    });
}

fn alto(paso: &Paso) -> f64 {
    if matches!(paso, Paso::Nueva { .. }) { 340.0 } else { 236.0 }
}

#[cfg_attr(not(feature = "actualizador"), allow(dead_code))]
pub fn mostrar_actualizacion(app: &AppHandle) {
    let Some(paso) = actualizar::paso(app) else { return };
    let tamano = (640.0, alto(&paso));
    if let Some(v) = app.get_webview_window(ACTUALIZAR) {
        let _ = app.emit_to(ACTUALIZAR, "actualizacion", &paso);
        // Solo cambia de tamaño y pide atención al cambiar de paso, no con cada avance.
        if !matches!(paso, Paso::Descarga { porcentaje: 1.., .. }) {
            ventanas::fijar_tamano(&v, tamano);
            al_frente(app, ACTUALIZAR);
        }
        return;
    }
    en_otro_hilo(app, move |app| {
        let v = ventanas::abrir(app, ACTUALIZAR, "actualizar.html", "Actualizar TramiteSGD", tamano, None)?;
        let app = app.clone();
        v.on_window_event(move |e| {
            if let WindowEvent::CloseRequested { api, .. } = e {
                if matches!(actualizar::paso(&app), Some(Paso::Instalando { .. })) {
                    api.prevent_close();
                } else {
                    actualizar::mas_tarde(&app);
                }
            }
        });
        Ok(())
    });
}

#[cfg_attr(not(feature = "actualizador"), allow(dead_code))]
pub fn cerrar_actualizacion(app: &AppHandle) {
    if let Some(v) = app.get_webview_window(ACTUALIZAR) {
        let _ = v.destroy();
    }
}

#[tauri::command]
pub fn leer_ajustes(app: AppHandle) -> Ajustes {
    ajustes::leer(&app)
}

#[tauri::command]
pub async fn leer_licencias(app: AppHandle) -> nucleo::licencias::Licencias {
    crate::licencias::leer(&app)
}

#[tauri::command]
pub fn leer_actualizacion(app: AppHandle) -> Option<Paso> {
    actualizar::paso(&app)
}

/// Todo lo que piden las páginas. Devuelve los ajustes como quedaron.
#[tauri::command]
pub async fn orden(app: AppHandle, nombre: String, args: Option<serde_json::Value>) -> Result<Ajustes, String> {
    tauri::async_runtime::spawn_blocking(move || {
        if nombre == "alto_licencias" {
            let alto = args.as_ref().and_then(|a| a["alto"].as_f64());
            if let (Some(alto), Some(v)) = (alto, app.get_webview_window(LICENCIAS)) {
                ventanas::fijar_tamano(&v, (ACERCA_DE.0, alto.clamp(200.0, 900.0)));
                // La página lo pide una sola vez, al abrirse: todavía nadie la movió.
                let _ = v.center();
            }
            return Ok(ajustes::leer(&app));
        }
        ajustes::ejecutar(&app, &nombre, &args.unwrap_or_default())?;
        Ok(ajustes::leer(&app))
    })
    .await
    .map_err(|e| e.to_string())?
}
