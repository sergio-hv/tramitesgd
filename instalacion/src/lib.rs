//! Instala, actualiza y desinstala TramiteSGD en Windows.
//!
//! Todo se hace para el usuario actual y sin permisos de administrador:
//!
//! - el programa va en `%LOCALAPPDATA%\Programs\TramiteSGD`;
//! - aparece en Configuración > Aplicaciones, desde donde se desinstala;
//! - al desinstalar se quita todo lo que TramiteSGD creó para funcionar, y nunca la
//!   carpeta de documentos ni nada que se llame TDOCUMENTOS.
//!
//! Esta biblioteca no tiene ventanas: las usan el instalador (`instalador/`) y la
//! propia aplicación cuando se abre con `--desinstalar`.

pub mod archivos;
#[cfg(windows)]
mod sistema;
#[cfg(windows)]
pub use sistema::*;
#[cfg(all(windows, feature = "ventanas"))]
pub mod ventanas;

/// Nombre con el que TramiteSGD aparece en Windows (carpeta, registro y accesos directos).
pub const NOMBRE: &str = "TramiteSGD";
/// Identificador de la aplicación; el mismo de `app/tauri.conf.json`.
pub const IDENTIFICADOR: &str = "io.github.sergio-hv.tramitesgd";
/// Archivo del programa.
pub const EJECUTABLE: &str = "tramitesgd.exe";
/// La GPL y los avisos de terceros, que se instalan junto al programa.
pub const LICENCIAS: &str = "LICENCIAS.md";

/// Lo que pide la línea de órdenes del instalador.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq)]
pub struct Modo {
    /// Sin ventanas (`/S`, `/P` o `/UPDATE`).
    pub silencioso: bool,
    /// Es una actualización: no toca el escritorio (`/UPDATE`).
    pub actualizar: bool,
    /// Abrir TramiteSGD al terminar (`/R`).
    pub abrir: bool,
}

impl Modo {
    /// Acepta los mismos argumentos con los que el actualizador de Tauri ejecuta un
    /// instalador de Windows (`/P /R /UPDATE /ARGS …`). Lo que sigue a `/ARGS` no es
    /// para el instalador.
    pub fn de_argumentos<I: IntoIterator<Item = String>>(argumentos: I) -> Modo {
        let mut m = Modo::default();
        for a in argumentos {
            match a.to_ascii_uppercase().as_str() {
                "/ARGS" => break,
                "/S" | "/P" => m.silencioso = true,
                "/UPDATE" => {
                    m.silencioso = true;
                    m.actualizar = true;
                }
                "/R" => m.abrir = true,
                _ => {}
            }
        }
        m
    }
}

#[cfg(test)]
mod pruebas {
    use super::Modo;

    fn modo(a: &[&str]) -> Modo {
        Modo::de_argumentos(a.iter().map(|s| s.to_string()))
    }

    #[test]
    fn argumentos() {
        assert_eq!(modo(&[]), Modo::default());
        assert_eq!(
            modo(&["/P", "/R", "/UPDATE", "/ARGS", "/S"]),
            Modo { silencioso: true, actualizar: true, abrir: true }
        );
        assert_eq!(modo(&["/s"]), Modo { silencioso: true, ..Modo::default() });
        assert!(!modo(&["/ARGS", "/S"]).silencioso);
    }
}
