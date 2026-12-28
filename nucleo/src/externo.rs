//! Abre otros programas (el visor de PDF, el editor, el gestor de archivos).

use std::ffi::OsStr;
use std::process::Command;

/// Las variables que cambia `app/linux/AppRun`.
#[cfg(target_os = "linux")]
const CAMBIADAS: [&str; 10] = [
    "GTK_THEME",
    "GTK_DATA_PREFIX",
    "GTK_EXE_PREFIX",
    "GTK_PATH",
    "GTK_IM_MODULE_FILE",
    "GDK_PIXBUF_MODULE_FILE",
    "GSETTINGS_SCHEMA_DIR",
    "GIO_MODULE_DIR",
    "XDG_DATA_DIRS",
    "GDK_GL",
];

/// En una AppImage, le devuelve al programa las variables que tenía el usuario: con las
/// nuestras cargaría complementos que no son de su versión de GTK.
pub fn preparar(orden: &mut Command) -> &mut Command {
    #[cfg(target_os = "linux")]
    if std::env::var_os("APPIMAGE").is_some() {
        for v in CAMBIADAS {
            let antes = format!("TSGD_ANTES_{v}");
            match std::env::var_os(&antes) {
                Some(valor) if !valor.is_empty() => orden.env(v, valor),
                _ => orden.env_remove(v),
            };
            orden.env_remove(antes);
        }
        for v in ["TSGD_DENTRO", "APPIMAGE", "APPDIR", "ARGV0", "OWD"] {
            orden.env_remove(v);
        }
    }
    orden
}

/// Abre un archivo o una carpeta con su programa predeterminado, sin esperar.
pub fn abrir(ruta: impl AsRef<OsStr>) -> std::io::Result<()> {
    #[cfg(target_os = "linux")]
    {
        use std::os::unix::process::CommandExt;
        use std::process::Stdio;
        let mut fallo = std::io::Error::from(std::io::ErrorKind::NotFound);
        for mut orden in open::commands(ruta) {
            preparar(&mut orden).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null()).process_group(0);
            match orden.spawn() {
                Ok(mut hijo) => {
                    // Se recoge al terminar, para no dejar un proceso zombi.
                    std::thread::spawn(move || hijo.wait());
                    return Ok(());
                }
                Err(e) => fallo = e,
            }
        }
        Err(fallo)
    }
    #[cfg(not(target_os = "linux"))]
    open::that_detached(ruta)
}
