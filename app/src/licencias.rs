//! La licencia, el permiso adicional y las licencias de los componentes de terceros, para
//! la ventana “Acerca de TramiteSGD”. Salen de `LICENCIAS.md`, que va dentro de la aplicación.

use nucleo::licencias::{self, Licencias};
use nucleo::registrar;
use tauri::{AppHandle, Manager};

const SISTEMA: &str = if cfg!(target_os = "macos") {
    "macOS"
} else if cfg!(windows) {
    "Windows"
} else {
    "Linux"
};

pub fn leer(app: &AppHandle) -> Licencias {
    let version = app.package_info().version.to_string();
    let archivo = app
        .path()
        .resource_dir()
        .map_err(|e| e.to_string())
        .and_then(|c| std::fs::read_to_string(c.join("LICENCIAS.md")).map_err(|e| e.to_string()));
    match archivo {
        Ok(md) => licencias::leer(&md, SISTEMA, &version),
        Err(e) => {
            registrar!("No se pudieron leer las licencias: {e}");
            licencias::no_encontradas(&version)
        }
    }
}

/// Abre en el navegador el sitio de un componente.
pub fn abrir_sitio(direccion: &str) -> Result<(), String> {
    if !direccion.starts_with("https://") {
        return Err("La dirección no es válida".into());
    }
    nucleo::externo::abrir(direccion).map_err(|e| e.to_string())
}
