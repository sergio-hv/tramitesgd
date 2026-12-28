//! Puente JNI entre el núcleo de TramiteSGD y la aplicación Android.
//!
//! Lado Java (paquete `local.tramitedoc.movil`):
//!
//! ```java
//! final class Nucleo {
//!     static native void inicializar(String carpetaDatos);
//!     static native boolean atenderEnlace(String enlace, String carpetaDocumentos, OyenteNucleo oyente);
//!     static native void detenerTodo();
//!     static native int sesionesActivas();
//!     static native String licencias(String md, String version);
//! }
//!
//! interface OyenteNucleo {
//!     boolean abrir(String ruta);                    // abrir un documento con otra aplicación
//!     boolean confirmarServidores(String servidores); // aviso “¿permitir este servidor?” (bloqueante)
//!     void estado(int activas);                      // número de sesiones activas
//! }
//! ```
//!
//! Las retrollamadas se invocan desde hilos de Rust, nunca desde el hilo principal
//! de Android; la aplicación debe pasar a ese hilo para mostrar avisos o abrir
//! actividades.

use jni::objects::{GlobalRef, JClass, JObject, JString, JValue};
use jni::sys::{jboolean, jint, jstring, JNI_FALSE, JNI_TRUE};
use jni::{JNIEnv, JavaVM};
use nucleo::{registrar, Config, Entorno};
use std::collections::HashMap;
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock};
use tokio::runtime::Runtime;
use tokio::task::JoinHandle;

struct Estado {
    vm: JavaVM,
    runtime: Runtime,
    carpeta_datos: PathBuf,
    /// Sesiones activas, por dirección WebSocket (una por canal del SGD).
    sesiones: Mutex<HashMap<String, JoinHandle<()>>>,
}

static ESTADO: OnceLock<Estado> = OnceLock::new();

fn texto(env: &mut JNIEnv, s: &JString) -> Option<String> {
    env.get_string(s).ok().map(|s| s.into())
}

/// Llamada a un método del oyente desde cualquier hilo. Si Java lanza una
/// excepción, se registra, se limpia y se devuelve `None`.
fn llamar(vm: &JavaVM, oyente: &GlobalRef, metodo: &str, firma: &str, arg: Arg) -> Option<bool> {
    let mut env = vm.attach_current_thread_as_daemon().ok()?;
    let resultado = match arg {
        Arg::Texto(t) => {
            let js = env.new_string(t).ok()?;
            env.call_method(oyente.as_obj(), metodo, firma, &[JValue::Object(&js)])
        }
        Arg::Entero(n) => env.call_method(oyente.as_obj(), metodo, firma, &[JValue::Int(n)]),
    };
    if env.exception_check().unwrap_or(false) {
        let _ = env.exception_describe();
        let _ = env.exception_clear();
        registrar!("Excepción en Java al llamar a {metodo}");
        return None;
    }
    match resultado {
        Ok(v) => Some(v.z().unwrap_or(false)),
        Err(e) => {
            registrar!("Error JNI al llamar a {metodo}: {e}");
            None
        }
    }
}

enum Arg<'a> {
    Texto(&'a str),
    Entero(i32),
}

/// Efectos sobre el sistema delegados a la aplicación Android.
struct EntornoAndroid {
    oyente: GlobalRef,
}

impl Entorno for EntornoAndroid {
    fn abrir(&self, ruta: &Path) -> Result<(), String> {
        let vm = &ESTADO.get().ok_or("sin inicializar")?.vm;
        match llamar(vm, &self.oyente, "abrir", "(Ljava/lang/String;)Z", Arg::Texto(&ruta.to_string_lossy())) {
            Some(true) => Ok(()),
            _ => Err("la aplicación no pudo abrir el archivo".into()),
        }
    }

    fn ejecutar(&self, _programa: &str, _argumentos: &[String]) -> Result<(), String> {
        Err("en Android no se ejecutan programas externos".into())
    }

    fn confirmar_servidores(&self, servidores: &[String]) -> bool {
        let Some(estado) = ESTADO.get() else { return false };
        llamar(
            &estado.vm,
            &self.oyente,
            "confirmarServidores",
            "(Ljava/lang/String;)Z",
            Arg::Texto(&servidores.join("\n")),
        )
        .unwrap_or(false)
    }
}

fn notificar_estado(oyente: &GlobalRef) {
    let Some(estado) = ESTADO.get() else { return };
    let activas = {
        let mut s = estado.sesiones.lock().unwrap();
        s.retain(|_, h| !h.is_finished());
        s.len() as i32
    };
    let _ = llamar(&estado.vm, oyente, "estado", "(I)V", Arg::Entero(activas));
}

/// Prepara el entorno: carpeta de datos (configuración, registros y servidores
/// aprobados) y el motor asíncrono. Se puede llamar varias veces.
#[no_mangle]
pub extern "system" fn Java_local_tramitedoc_movil_Nucleo_inicializar(
    mut env: JNIEnv,
    _clase: JClass,
    carpeta_datos: JString,
) {
    let _ = catch_unwind(AssertUnwindSafe(|| {
        if ESTADO.get().is_some() {
            return;
        }
        let Some(datos) = texto(&mut env, &carpeta_datos) else { return };
        let datos = PathBuf::from(datos);
        let _ = std::fs::create_dir_all(&datos);
        nucleo::registro::fijar_carpeta(Some(datos.join("logs")));
        let Ok(vm) = env.get_java_vm() else { return };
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
            vm,
            runtime,
            carpeta_datos: datos,
            sesiones: Mutex::new(HashMap::new()),
        });
        registrar!("TramiteSGD (Android) iniciado");
    }));
}

/// Atiende un enlace `Tramitedoc:` en segundo plano. Devuelve `false` si el
/// enlace no es válido o el puente no está inicializado.
#[no_mangle]
pub extern "system" fn Java_local_tramitedoc_movil_Nucleo_atenderEnlace(
    mut env: JNIEnv,
    _clase: JClass,
    enlace: JString,
    carpeta_documentos: JString,
    oyente: JObject,
) -> jboolean {
    let r = catch_unwind(AssertUnwindSafe(|| -> bool {
        let Some(estado) = ESTADO.get() else { return false };
        let (Some(enlace_txt), Some(docs)) = (texto(&mut env, &enlace), texto(&mut env, &carpeta_documentos)) else {
            return false;
        };
        let enlace = match nucleo::analizar_enlace(&enlace_txt) {
            Ok(e) => e,
            Err(e) => {
                registrar!("Enlace ignorado ({e}): {enlace_txt}");
                return false;
            }
        };
        let Ok(oyente) = env.new_global_ref(&oyente) else { return false };

        let mut config = Config::cargar_de(&estado.carpeta_datos.join("config.toml"));
        config.carpeta_documentos = Some(PathBuf::from(docs));
        config.usar_ruta_del_sgd = false;
        config.ruta_aprobados = Some(estado.carpeta_datos.join("servidores_aprobados.txt"));

        let clave = enlace.ws().to_string();
        let entorno = Arc::new(EntornoAndroid { oyente: oyente.clone() });
        let clave2 = clave.clone();
        let oyente2 = oyente.clone();
        let tarea = estado.runtime.spawn(async move {
            if let Err(e) = nucleo::ejecutar_enlace(enlace, config, entorno).await {
                registrar!("Sesión terminada con error: {e}");
            }
            if let Some(estado) = ESTADO.get() {
                // Solo si sigue siendo esta: al recargar la página, otra pudo tomar su lugar.
                let esta = tokio::task::try_id();
                estado.sesiones.lock().unwrap().retain(|c, h| *c != clave2 || Some(h.id()) != esta);
            }
            notificar_estado(&oyente2);
        });
        // Si la página vuelve a abrir el enlace del mismo canal, se reemplaza la
        // sesión anterior para no responder dos veces a cada mensaje.
        if let Some(anterior) = estado.sesiones.lock().unwrap().insert(clave, tarea) {
            anterior.abort();
        }
        notificar_estado(&oyente);
        true
    }));
    if matches!(r, Ok(true)) {
        JNI_TRUE
    } else {
        JNI_FALSE
    }
}

/// Cierra todas las sesiones.
#[no_mangle]
pub extern "system" fn Java_local_tramitedoc_movil_Nucleo_detenerTodo(_env: JNIEnv, _clase: JClass) {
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
pub extern "system" fn Java_local_tramitedoc_movil_Nucleo_sesionesActivas(_env: JNIEnv, _clase: JClass) -> jint {
    catch_unwind(|| {
        ESTADO
            .get()
            .map(|e| {
                let mut s = e.sesiones.lock().unwrap();
                s.retain(|_, h| !h.is_finished());
                s.len() as jint
            })
            .unwrap_or(0)
    })
    .unwrap_or(0)
}

/// Las licencias (`LICENCIAS.md`) preparadas para mostrarlas, en JSON: véase
/// `nucleo/src/licencias.rs`. `md` puede ser nulo si no se pudo leer.
#[no_mangle]
pub extern "system" fn Java_local_tramitedoc_movil_Nucleo_licencias(
    mut env: JNIEnv,
    _clase: JClass,
    md: JString,
    version: JString,
) -> jstring {
    catch_unwind(AssertUnwindSafe(|| {
        let version = texto(&mut env, &version).unwrap_or_default();
        let l = match (!md.is_null()).then(|| texto(&mut env, &md)).flatten() {
            Some(md) => nucleo::licencias::leer(&md, "Android", &version),
            None => nucleo::licencias::no_encontradas(&version),
        };
        let json = nucleo::licencias::json(&l)?;
        env.new_string(json).ok().map(|s| s.into_raw())
    }))
    .ok()
    .flatten()
    .unwrap_or(std::ptr::null_mut())
}
