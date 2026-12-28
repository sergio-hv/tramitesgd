//! Puente entre el núcleo de TramiteSGD y la aplicación iOS.
//!
//! Es el equivalente de `../movil` (JNI, para Android), con una interfaz C que la
//! aplicación en Swift llama directamente. La declaración en C está en
//! `include/tramitedoc_nucleo.h`; si cambia algo aquí, hay que cambiarla también allá.
//!
//! Las retrollamadas (`TdOyente`) se invocan desde hilos de Rust, nunca desde el hilo
//! principal; la aplicación debe pasar a ese hilo para mostrar avisos o abrir
//! pantallas. `confirmar_servidores` puede bloquear: se llama desde un hilo de trabajo
//! que espera la respuesta.

use nucleo::{registrar, Config, Entorno};
use std::collections::HashMap;
use std::ffi::{c_char, c_void, CStr, CString};
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock};
use tokio::runtime::Runtime;
use tokio::task::JoinHandle;

/// Retrollamadas de la aplicación. `contexto` se devuelve tal cual en cada una; la
/// aplicación garantiza que sigue siendo válido mientras haya sesiones.
#[repr(C)]
#[derive(Clone, Copy)]
pub struct TdOyente {
    pub contexto: *mut c_void,
    /// Abrir un documento con otra aplicación. Devuelve si se pudo.
    pub abrir: Option<extern "C" fn(contexto: *mut c_void, ruta: *const c_char) -> bool>,
    /// “¿Permitir este servidor?”: servidores nuevos, uno por línea. Puede bloquear.
    pub confirmar_servidores: Option<extern "C" fn(contexto: *mut c_void, servidores: *const c_char) -> bool>,
    /// Número de sesiones activas con el SGD.
    pub estado: Option<extern "C" fn(contexto: *mut c_void, activas: i32)>,
}

/// El contexto lo maneja la aplicación, que se encarga de que sea seguro usarlo desde
/// cualquier hilo (en Swift, un objeto que pasa al hilo principal lo que necesita).
#[derive(Clone, Copy)]
struct Oyente(TdOyente);
unsafe impl Send for Oyente {}
unsafe impl Sync for Oyente {}

impl Oyente {
    fn abrir(&self, ruta: &str) -> bool {
        let (Some(f), Ok(c)) = (self.0.abrir, CString::new(ruta)) else { return false };
        f(self.0.contexto, c.as_ptr())
    }
    fn confirmar_servidores(&self, servidores: &str) -> bool {
        let (Some(f), Ok(c)) = (self.0.confirmar_servidores, CString::new(servidores)) else { return false };
        f(self.0.contexto, c.as_ptr())
    }
    fn estado(&self, activas: i32) {
        if let Some(f) = self.0.estado {
            f(self.0.contexto, activas);
        }
    }
}

struct Estado {
    runtime: Runtime,
    carpeta_datos: PathBuf,
    /// Sesiones activas, por dirección WebSocket (una por canal del SGD).
    sesiones: Mutex<HashMap<String, JoinHandle<()>>>,
}

static ESTADO: OnceLock<Estado> = OnceLock::new();

/// Texto UTF-8 de un puntero C; `None` si es nulo o no es UTF-8.
fn texto(p: *const c_char) -> Option<String> {
    if p.is_null() {
        return None;
    }
    unsafe { CStr::from_ptr(p) }.to_str().ok().map(str::to_owned)
}

/// Efectos sobre el sistema delegados a la aplicación iOS.
struct EntornoIos {
    oyente: Oyente,
}

impl Entorno for EntornoIos {
    fn abrir(&self, ruta: &Path) -> Result<(), String> {
        if self.oyente.abrir(&ruta.to_string_lossy()) {
            Ok(())
        } else {
            Err("la aplicación no pudo abrir el archivo".into())
        }
    }

    fn ejecutar(&self, _programa: &str, _argumentos: &[String]) -> Result<(), String> {
        Err("en iOS no se ejecutan programas externos".into())
    }

    fn confirmar_servidores(&self, servidores: &[String]) -> bool {
        self.oyente.confirmar_servidores(&servidores.join("\n"))
    }
}

fn activas(estado: &Estado) -> i32 {
    let mut s = estado.sesiones.lock().unwrap();
    s.retain(|_, h| !h.is_finished());
    s.len() as i32
}

fn notificar_estado(oyente: &Oyente) {
    if let Some(estado) = ESTADO.get() {
        oyente.estado(activas(estado));
    }
}

/// Prepara el entorno: carpeta de datos (configuración, registros y servidores
/// aprobados) y el motor asíncrono. Se puede llamar varias veces.
#[no_mangle]
pub extern "C" fn td_inicializar(carpeta_datos: *const c_char) {
    let _ = catch_unwind(|| {
        if ESTADO.get().is_some() {
            return;
        }
        let Some(datos) = texto(carpeta_datos) else { return };
        let datos = PathBuf::from(datos);
        let _ = std::fs::create_dir_all(&datos);
        nucleo::registro::fijar_carpeta(Some(datos.join("logs")));
        let runtime = match tokio::runtime::Builder::new_multi_thread()
            .worker_threads(2)
            .thread_name("tramitedoc")
            .enable_all()
            .build()
        {
            Ok(r) => r,
            Err(e) => {
                registrar!("No se pudo crear el motor asíncrono: {e}");
                return;
            }
        };
        let _ = ESTADO.set(Estado {
            runtime,
            carpeta_datos: datos,
            sesiones: Mutex::new(HashMap::new()),
        });
        registrar!("TramiteSGD (iOS) iniciado");
    });
}

/// Atiende un enlace `Tramitedoc:` en segundo plano. Devuelve `false` si el enlace no
/// es válido o el puente no está inicializado.
#[no_mangle]
pub extern "C" fn td_atender_enlace(
    enlace: *const c_char,
    carpeta_documentos: *const c_char,
    oyente: TdOyente,
) -> bool {
    let r = catch_unwind(AssertUnwindSafe(|| -> bool {
        let Some(estado) = ESTADO.get() else { return false };
        let (Some(enlace_txt), Some(docs)) = (texto(enlace), texto(carpeta_documentos)) else {
            return false;
        };
        let enlace = match nucleo::analizar_enlace(&enlace_txt) {
            Ok(e) => e,
            Err(e) => {
                registrar!("Enlace ignorado ({e}): {enlace_txt}");
                return false;
            }
        };
        let oyente = Oyente(oyente);

        let mut config = Config::cargar_de(&estado.carpeta_datos.join("config.toml"));
        config.carpeta_documentos = Some(PathBuf::from(docs));
        config.usar_ruta_del_sgd = false;
        config.ruta_aprobados = Some(estado.carpeta_datos.join("servidores_aprobados.txt"));

        let clave = enlace.ws().to_string();
        let entorno = Arc::new(EntornoIos { oyente });
        let clave2 = clave.clone();
        let tarea = estado.runtime.spawn(async move {
            if let Err(e) = nucleo::ejecutar_enlace(enlace, config, entorno).await {
                registrar!("Sesión terminada con error: {e}");
            }
            if let Some(estado) = ESTADO.get() {
                // Solo si sigue siendo esta: al recargar la página, otra pudo tomar su lugar.
                let esta = tokio::task::try_id();
                estado.sesiones.lock().unwrap().retain(|c, h| *c != clave2 || Some(h.id()) != esta);
            }
            notificar_estado(&oyente);
        });
        // Si la página vuelve a abrir el enlace del mismo canal, se reemplaza la sesión
        // anterior para no responder dos veces a cada mensaje.
        if let Some(anterior) = estado.sesiones.lock().unwrap().insert(clave, tarea) {
            anterior.abort();
        }
        notificar_estado(&oyente);
        true
    }));
    matches!(r, Ok(true))
}

/// Cierra todas las sesiones.
#[no_mangle]
pub extern "C" fn td_detener_todo() {
    let _ = catch_unwind(|| {
        if let Some(estado) = ESTADO.get() {
            for (_, h) in estado.sesiones.lock().unwrap().drain() {
                h.abort();
            }
        }
    });
}

/// Número de sesiones activas.
#[no_mangle]
pub extern "C" fn td_sesiones_activas() -> i32 {
    catch_unwind(|| ESTADO.get().map(activas).unwrap_or(0)).unwrap_or(0)
}

/// Las licencias (`LICENCIAS.md`) preparadas para mostrarlas, en JSON: véase
/// `nucleo/src/licencias.rs`. Hay que devolver el texto con `td_liberar_texto`.
#[no_mangle]
pub extern "C" fn td_licencias(md: *const c_char, version: *const c_char) -> *mut c_char {
    catch_unwind(|| {
        let version = texto(version).unwrap_or_default();
        let l = match texto(md) {
            Some(md) => nucleo::licencias::leer(&md, "iOS", &version),
            None => nucleo::licencias::no_encontradas(&version),
        };
        nucleo::licencias::json(&l).and_then(|j| CString::new(j).ok()).map_or(std::ptr::null_mut(), CString::into_raw)
    })
    .unwrap_or(std::ptr::null_mut())
}

/// Libera un texto que entregó este puente.
///
/// # Safety
/// `p` tiene que ser nulo o venir de este puente, y no volver a usarse.
#[no_mangle]
pub unsafe extern "C" fn td_liberar_texto(p: *mut c_char) {
    if !p.is_null() {
        drop(unsafe { CString::from_raw(p) });
    }
}

#[cfg(test)]
mod pruebas {
    use super::*;

    #[test]
    fn licencias_en_json() {
        let md = CString::new(include_str!("../../LICENCIAS.md")).unwrap();
        for (p, espera) in [(md.as_ptr(), "\"componentes\":[{"), (std::ptr::null(), "No se pudieron leer")] {
            let r = td_licencias(p, c"0.0.1".as_ptr());
            assert!(unsafe { CStr::from_ptr(r) }.to_str().unwrap().contains(espera));
            unsafe { td_liberar_texto(r) };
        }
    }

    #[test]
    fn enlace_no_valido_se_rechaza() {
        let dir = std::env::temp_dir().join("tramitedoc-ios-prueba");
        let datos = CString::new(dir.to_string_lossy().as_ref()).unwrap();
        td_inicializar(datos.as_ptr());
        let enlace = CString::new("https://no-es-un-enlace").unwrap();
        let docs = CString::new(dir.join("docs").to_string_lossy().as_ref()).unwrap();
        let oyente = TdOyente {
            contexto: std::ptr::null_mut(),
            abrir: None,
            confirmar_servidores: None,
            estado: None,
        };
        assert!(!td_atender_enlace(enlace.as_ptr(), docs.as_ptr(), oyente));
        assert_eq!(td_sesiones_activas(), 0);
        assert!(!td_atender_enlace(std::ptr::null(), docs.as_ptr(), oyente));
    }
}
