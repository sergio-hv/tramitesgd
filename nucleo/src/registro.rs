//! Registro de actividad en archivos diarios `log_DD_MM_AAAA.txt`.

use std::io::Write;
use std::path::PathBuf;
use std::sync::{Mutex, OnceLock};

static CARPETA: OnceLock<Option<PathBuf>> = OnceLock::new();
static CANDADO: Mutex<()> = Mutex::new(());

/// Carpeta de registros por omisión (junto a la configuración).
pub fn carpeta_por_omision() -> PathBuf {
    crate::config::Config::carpeta().join("logs")
}

/// Fija la carpeta de registros (o `None` para no escribir en disco). Solo surte
/// efecto la primera vez.
pub fn fijar_carpeta(carpeta: Option<PathBuf>) {
    let _ = CARPETA.set(carpeta);
}

pub fn carpeta() -> Option<PathBuf> {
    CARPETA.get_or_init(|| Some(carpeta_por_omision())).clone()
}

pub fn escribir(texto: &str) {
    let ahora = chrono::Local::now();
    let linea = format!("[{}] {}", ahora.format("%d-%m-%Y %H:%M:%S"), texto);
    let _g = CANDADO.lock();
    if cfg!(debug_assertions) {
        eprintln!("{linea}");
    }
    if let Some(dir) = carpeta() {
        let _ = std::fs::create_dir_all(&dir);
        let archivo = dir.join(format!("log_{}.txt", ahora.format("%d_%m_%Y")));
        if let Ok(mut f) = std::fs::OpenOptions::new()
            .create(true)
            .append(true)
            .open(archivo)
        {
            let _ = writeln!(f, "{linea}");
        }
    }
}

#[macro_export]
macro_rules! registrar {
    ($($arg:tt)*) => { $crate::registro::escribir(&format!($($arg)*)) };
}
