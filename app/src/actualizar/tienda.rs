//! La versión de las tiendas y los repositorios: la actualiza quien la distribuye.

use super::{Busqueda, Paso};
use tauri::AppHandle;

#[derive(Default)]
pub struct Actualizador;

/// Nunca: ni se busca nada ni aparece en el menú o en Configuración.
pub fn disponible(_: &AppHandle) -> bool {
    false
}

pub fn busqueda(_: &AppHandle) -> Busqueda {
    Busqueda::default()
}

pub fn paso(_: &AppHandle) -> Option<Paso> {
    None
}

pub fn iniciar(_: &AppHandle) {}
pub async fn buscar(_: AppHandle, _: bool) {}
pub fn descargar(_: &AppHandle) {}
pub fn cancelar(_: &AppHandle) {}
pub fn instalar(_: &AppHandle) {}
pub fn ignorar(_: &AppHandle) {}
pub fn mas_tarde(_: &AppHandle) {}
