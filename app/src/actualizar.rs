//! Versiones nuevas en el escritorio (macOS, Windows y Linux).
//!
//! Hay dos variantes de la aplicación, según de dónde se instale:
//!
//!   - La que se descarga de GitHub (la normal) se actualiza a sí misma: `github.rs`.
//!   - La de las tiendas y los repositorios de las distribuciones no lleva nada de eso,
//!     porque la actualiza la tienda: `tienda.rs`. Se compila sin la característica
//!     `actualizador` (`cargo tauri build -- --no-default-features`).

use serde::Serialize;

#[cfg(feature = "actualizador")]
mod github;
#[cfg(feature = "actualizador")]
pub use github::*;

#[cfg(not(feature = "actualizador"))]
mod tienda;
#[cfg(not(feature = "actualizador"))]
pub use tienda::*;

/// Lo que muestra la ventana de actualización.
#[derive(Debug, Clone, Serialize, PartialEq)]
#[cfg_attr(not(feature = "actualizador"), allow(dead_code))]
#[serde(tag = "paso", rename_all = "lowercase")]
pub enum Paso {
    Nueva { version: String, actual: String, novedades: Vec<String> },
    Descarga { version: String, porcentaje: u8 },
    Lista { version: String },
    /// Se está instalando (en Linux, puede estar pidiendo la contraseña).
    Instalando { version: String },
    Fallo { texto: String },
}

/// Resultado de “Buscar ahora”, para la ventana de Configuración.
#[derive(Debug, Clone, Serialize, Default, PartialEq)]
pub struct Busqueda {
    /// Se puede actualizar desde la aplicación.
    pub disponible: bool,
    pub automatica: bool,
    pub buscando: bool,
    /// Número de la última búsqueda pedida por el usuario, si es reciente: al cambiar,
    /// Configuración muestra la pestaña con el resultado. 0 si no hay ninguna.
    pub pedida: u64,
    /// “TramiteSGD está al día.”, “Última búsqueda: …” o el error.
    pub resultado: String,
}
