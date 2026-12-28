//! Ventanas de Configuración, “Acerca de” y actualización, con los controles de cada sistema:
//!
//! - macOS: SwiftUI (`Ventanas.swift`);
//! - Windows: controles de Fluent UI en una ventana web (`ventanas/windows/`);
//! - Linux: GTK 3.
//!
//! Las tres ofrecen lo mismo:
//!
//! - `abrir_ajustes` y `refrescar_ajustes` (esta no hace nada si está cerrada);
//! - `mostrar_actualizacion` (abre la ventana o la pone al día) y `cerrar_actualizacion`;
//! - `abrir_licencias`;
//! - `mostrar_error`, dentro de Configuración (en Windows lo hace la propia página).

#[cfg(target_os = "linux")]
mod linux;
#[cfg(target_os = "linux")]
pub use linux::*;
#[cfg(target_os = "macos")]
mod macos;
#[cfg(target_os = "macos")]
pub use macos::*;
#[cfg(windows)]
mod windows;
#[cfg(windows)]
pub use windows::*;
