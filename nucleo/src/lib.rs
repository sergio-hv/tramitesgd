//! Núcleo de TramiteSGD, común a todas las aplicaciones.
//!
//! Atiende el protocolo con el que el SGD (Sistema de Gestión Documental) se comunica
//! con un programa en el equipo:
//!
//! 1. La página abre un enlace `Tramitedoc:accion=TraDoc?ws=...?urlBase=...?rutaPri=...`.
//! 2. Este programa se conecta por WebSocket a `ws + "APPCLIENT"`; el servidor del SGD
//!    reenvía los mensajes entre la página (`BROWSER`) y este programa (`APPCLIENT`).
//! 3. Cada mensaje es un JSON con `accion`, `message`, `nrOperacion`, etc. El programa
//!    descarga, abre, verifica o sube archivos dentro de la carpeta de documentos y
//!    responde con el formato que espera la página.

pub mod acciones;
pub mod config;
pub mod enlace;
pub mod error;
#[cfg(feature = "escritorio")]
pub mod externo;
pub mod hora;
pub mod http;
pub mod licencias;
pub mod maquina;
pub mod mensajes;
pub mod registro;
pub mod rutas;
pub mod sesion;

pub use config::Config;
pub use enlace::{analizar_enlace, Enlace};
pub use error::Error;
pub use sesion::{ejecutar_con_plazos, ejecutar_enlace, Entorno, Plazos};
#[cfg(feature = "escritorio")]
pub use sesion::EntornoSistema;
