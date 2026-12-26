//! Ventana de Ajustes y las órdenes que usa su página (`dist/ajustes.html`).

use nucleo::config::{AlFirmar, Valor};
use nucleo::{registrar, Config};
use serde::Serialize;
use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};
use tauri_plugin_autostart::ManagerExt;
use tauri_plugin_dialog::DialogExt;

/// Abre la ventana de Ajustes, o la trae al frente si ya está abierta.
pub fn abrir_ventana(app: &AppHandle) {
    crate::activar(app);
    if let Some(v) = app.get_webview_window("ajustes") {
        let _ = v.unminimize();
        let _ = v.show();
        let _ = v.set_focus();
        return;
    }
    let ventana = WebviewWindowBuilder::new(app, "ajustes", WebviewUrl::App("ajustes.html".into()))
        .title("Ajustes de TramiteSGD")
        .inner_size(560.0, 540.0)
        .resizable(false)
        .maximizable(false)
        .minimizable(false)
        .center()
        .focused(true)
        .build();
    match ventana {
        Ok(v) => {
            let _ = v.set_focus();
        }
        Err(e) => registrar!("No se pudo abrir la ventana de Ajustes: {e}"),
    }
}

#[derive(Serialize)]
pub struct Ajustes {
    carpeta: String,
    carpeta_personalizada: bool,
    al_firmar: &'static str,
    confirmar_servidores_nuevos: bool,
    notificar_errores: bool,
    abrir_al_iniciar: bool,
    /// Servidores aprobados desde el aviso (se pueden quitar).
    servidores: Vec<String>,
    /// Servidores fijados en el archivo de configuración (solo se muestran).
    servidores_fijos: Vec<String>,
    version: String,
    sistema: &'static str,
}

fn ajustes(app: &AppHandle) -> Ajustes {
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
        sistema: std::env::consts::OS,
    }
}

fn error<E: std::fmt::Display>(e: E) -> String {
    registrar!("Ajustes: {e}");
    e.to_string()
}

#[tauri::command]
pub fn leer_ajustes(app: AppHandle) -> Ajustes {
    ajustes(&app)
}

#[tauri::command]
pub fn fijar_ajuste(app: AppHandle, clave: String, valor: serde_json::Value) -> Result<Ajustes, String> {
    match (clave.as_str(), &valor) {
        ("abrir_al_iniciar", serde_json::Value::Bool(b)) => {
            let auto = app.autolaunch();
            if *b { auto.enable() } else { auto.disable() }.map_err(error)?;
        }
        ("confirmar_servidores_nuevos" | "notificar_errores", serde_json::Value::Bool(b)) => {
            Config::fijar(&clave, Valor::Booleano(*b)).map_err(error)?;
        }
        ("al_firmar", serde_json::Value::String(t)) if t == "nada" || t == "abrir" => {
            Config::fijar("al_firmar", Valor::Texto(t.clone())).map_err(error)?;
        }
        _ => return Err(format!("Ajuste no válido: {clave}")),
    }
    Ok(ajustes(&app))
}

#[tauri::command]
pub async fn elegir_carpeta(app: AppHandle) -> Result<Ajustes, String> {
    let inicial = Config::cargar().carpeta_documentos("");
    let app2 = app.clone();
    let elegida = tauri::async_runtime::spawn_blocking(move || {
        let mut dialogo = app2
            .dialog()
            .file()
            .set_title("Carpeta de documentos de TramiteSGD")
            .set_can_create_directories(true);
        if let Some(padre) = inicial.parent() {
            dialogo = dialogo.set_directory(padre);
        }
        if let Some(v) = app2.get_webview_window("ajustes") {
            dialogo = dialogo.set_parent(&v);
        }
        dialogo.blocking_pick_folder()
    })
    .await
    .map_err(error)?;
    if let Some(carpeta) = elegida.and_then(|c| c.into_path().ok()) {
        Config::fijar("carpeta_documentos", Valor::Texto(carpeta.display().to_string())).map_err(error)?;
        registrar!("Carpeta de documentos cambiada a {}", carpeta.display());
    }
    Ok(ajustes(&app))
}

#[tauri::command]
pub fn carpeta_predeterminada(app: AppHandle) -> Result<Ajustes, String> {
    Config::fijar("carpeta_documentos", Valor::Ninguno).map_err(error)?;
    Ok(ajustes(&app))
}

#[tauri::command]
pub fn quitar_servidor(app: AppHandle, servidor: String) -> Result<Ajustes, String> {
    Config::cargar().quitar_servidor_aprobado(&servidor).map_err(error)?;
    registrar!("Servidor olvidado: {servidor}");
    Ok(ajustes(&app))
}

#[tauri::command]
pub fn mostrar_carpeta() {
    crate::abrir_carpeta(&Config::cargar().carpeta_documentos(""));
}

#[tauri::command]
pub fn mostrar_configuracion() {
    let _ = Config::cargar();
    crate::abrir_texto(&Config::ruta_archivo());
}
