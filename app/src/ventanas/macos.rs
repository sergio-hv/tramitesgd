//! Llama a las ventanas de SwiftUI de `Ventanas.swift`, que se compilan dentro de este
//! mismo ejecutable (véase `build.rs`). Los datos van como JSON en los dos sentidos.

use crate::{actualizar, ajustes};
use nucleo::registrar;
use std::ffi::{c_char, c_void, CStr, CString};
use std::sync::{mpsc, OnceLock};
use tauri::AppHandle;

type AlPedir = extern "C" fn(orden: *const c_char, argumentos: *const c_char);
type AlResponder = extern "C" fn(contexto: *mut c_void, acepta: bool);

extern "C" {
    fn tsgd_registrar(al_pedir: AlPedir);
    fn tsgd_abrir_ajustes(datos: *const c_char);
    fn tsgd_refrescar_ajustes(datos: *const c_char);
    fn tsgd_abrir_licencias(datos: *const c_char);
    fn tsgd_mostrar_error(texto: *const c_char);
    fn tsgd_mostrar_actualizacion(datos: *const c_char);
    fn tsgd_cerrar_actualizacion();
    fn tsgd_preguntar(
        titulo: *const c_char,
        texto: *const c_char,
        aceptar: *const c_char,
        cancelar: *const c_char,
        responder: AlResponder,
        contexto: *mut c_void,
    );
}

static APLICACION: OnceLock<AppHandle> = OnceLock::new();

/// Lo que pide una ventana: una de las órdenes de `ajustes::ejecutar`.
extern "C" fn al_pedir(orden: *const c_char, argumentos: *const c_char) {
    // Swift pasa textos válidos que duran lo que dura la llamada.
    let texto = |p: *const c_char| unsafe { CStr::from_ptr(p) }.to_string_lossy().into_owned();
    if let Some(app) = APLICACION.get() {
        let argumentos = serde_json::from_str(&texto(argumentos)).unwrap_or_default();
        ajustes::pedir(app, texto(orden), argumentos);
    }
}

/// AppKit solo se usa desde el hilo principal.
fn en_principal(app: &AppHandle, accion: impl FnOnce(&AppHandle) + Send + 'static) {
    let app2 = app.clone();
    let r = app.run_on_main_thread(move || {
        if APLICACION.set(app2.clone()).is_ok() {
            unsafe { tsgd_registrar(al_pedir) };
        }
        accion(&app2);
    });
    if let Err(e) = r {
        registrar!("No se pudo mostrar la ventana: {e}");
    }
}

fn texto_c(t: String) -> CString {
    CString::new(t.replace('\0', "")).expect("sin caracteres nulos")
}

fn json<T: serde::Serialize>(datos: &T) -> CString {
    texto_c(serde_json::to_string(datos).unwrap_or_default())
}

extern "C" fn al_responder(contexto: *mut c_void, acepta: bool) {
    // Es el que se entrega en `preguntar`; Swift lo devuelve una sola vez.
    let respuesta = unsafe { Box::from_raw(contexto.cast::<mpsc::Sender<bool>>()) };
    let _ = respuesta.send(acepta);
}

/// Pregunta o avisa en el centro de la pantalla, y espera la respuesta. No se puede llamar
/// desde el hilo principal.
pub fn preguntar(_: &AppHandle, titulo: &str, texto: &str, aceptar: &str, cancelar: Option<&str>) -> bool {
    let (responder, respuesta) = mpsc::channel::<bool>();
    let c = |t: &str| texto_c(t.to_string());
    let (titulo, texto, aceptar, cancelar) = (c(titulo), c(texto), c(aceptar), c(cancelar.unwrap_or_default()));
    let contexto = Box::into_raw(Box::new(responder)).cast();
    unsafe {
        tsgd_preguntar(titulo.as_ptr(), texto.as_ptr(), aceptar.as_ptr(), cancelar.as_ptr(), al_responder, contexto);
    }
    respuesta.recv().unwrap_or(false)
}

pub fn abrir_ajustes(app: &AppHandle) {
    en_principal(app, |app| unsafe { tsgd_abrir_ajustes(json(&ajustes::leer(app)).as_ptr()) });
}

pub fn refrescar_ajustes(app: &AppHandle) {
    en_principal(app, |app| unsafe { tsgd_refrescar_ajustes(json(&ajustes::leer(app)).as_ptr()) });
}

pub fn abrir_licencias(app: &AppHandle) {
    en_principal(app, |app| unsafe { tsgd_abrir_licencias(json(&crate::licencias::leer(app)).as_ptr()) });
}

pub fn mostrar_error(app: &AppHandle, texto: String) {
    en_principal(app, move |_| unsafe { tsgd_mostrar_error(texto_c(texto).as_ptr()) });
}

#[cfg_attr(not(feature = "actualizador"), allow(dead_code))]
pub fn mostrar_actualizacion(app: &AppHandle) {
    en_principal(app, |app| {
        if let Some(paso) = actualizar::paso(app) {
            unsafe { tsgd_mostrar_actualizacion(json(&paso).as_ptr()) };
        }
    });
}

#[cfg_attr(not(feature = "actualizador"), allow(dead_code))]
pub fn cerrar_actualizacion(app: &AppHandle) {
    en_principal(app, |_| unsafe { tsgd_cerrar_actualizacion() });
}
