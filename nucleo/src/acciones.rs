//! Atención de cada `accion` que envía la página.
//!
//! Cada rama corresponde a una `accion` del protocolo y responde lo que espera la página.

use crate::config::{AlFirmar, Config};
use crate::http::{ClienteSgd, SiExiste};
use crate::mensajes::*;
use crate::registrar;
use crate::rutas;
use std::path::{Path, PathBuf};
use std::sync::Arc;

/// Efectos sobre el sistema que se pueden sustituir en las pruebas.
pub trait Entorno: Send + Sync {
    /// Abre un archivo o carpeta con la aplicación predeterminada.
    fn abrir(&self, ruta: &Path) -> Result<(), String>;
    /// Ejecuta un programa externo sin esperar a que termine.
    fn ejecutar(&self, programa: &str, argumentos: &[String]) -> Result<(), String>;
    /// Pregunta al usuario si permite conectar con servidores nuevos. Se llama
    /// desde un hilo aparte, así que puede bloquear mientras espera la respuesta.
    fn confirmar_servidores(&self, servidores: &[String]) -> bool;
    /// Avisa al usuario que una operación falló (por ejemplo, con una notificación).
    fn avisar_error(&self, _texto: &str) {}
}

/// Qué debe hacer la sesión tras procesar un mensaje.
#[derive(Debug, PartialEq, Eq)]
pub enum Siguiente {
    Responder(Saliente),
    Nada,
    /// La página sigue activa (`CONTINUE_APP`).
    Continuar,
    Cerrar,
}

pub struct Procesador {
    pub config: Config,
    pub raiz: PathBuf,
    pub cliente: ClienteSgd,
    pub entorno: Arc<dyn Entorno>,
}

fn responder(r: Resultado, accion: &str, nr: Option<String>) -> Siguiente {
    Siguiente::Responder(Saliente::nuevo(r.error, Some(r.message), accion, nr))
}

impl Procesador {
    /// `verificaConfiguracion`: crea `<raiz>/<año>` y `<raiz>/TEMP` y vacía TEMP.
    pub fn preparar_carpetas(&self) {
        let anio = crate::hora::anio(&crate::hora::ahora());
        for c in [self.raiz.join(anio), self.raiz.join("TEMP")] {
            if let Err(e) = std::fs::create_dir_all(&c) {
                registrar!("No se pudo crear {}: {e}", c.display());
            }
        }
        if let Ok(entradas) = std::fs::read_dir(self.raiz.join("TEMP")) {
            for e in entradas.flatten() {
                if e.path().is_file() {
                    let _ = std::fs::remove_file(e.path());
                }
            }
        }
    }

    fn ruta(&self, ruta_sgd: &str) -> Result<PathBuf, Resultado> {
        let r = ruta_sgd.trim();
        if r.is_empty() || r.eq_ignore_ascii_case("null") || r.eq_ignore_ascii_case("undefined") {
            registrar!(
                "El SGD no envió el nombre del documento (rutaDoc = {ruta_sgd:?}). \
                 Revise que la configuración tenga sw_firma = \"O\", cierre sesión en el SGD y entre de nuevo."
            );
            return Err(Resultado::fallo("El SGD no envió el nombre del documento"));
        }
        rutas::resolver(&self.raiz, ruta_sgd).map_err(|e| {
            registrar!("{e}");
            Resultado::fallo(format!("Ruta no válida: {ruta_sgd}"))
        })
    }

    fn abrir_documento(&self, ruta: &Path) -> Resultado {
        if !ruta.is_file() {
            return Resultado::fallo(format!("El archivo {} No Existe", ruta.display()));
        }
        if !rutas::se_puede_abrir(ruta) {
            registrar!("Tipo de archivo no permitido para abrir: {}", ruta.display());
            return Resultado::fallo(format!(
                "Tipo de archivo no permitido para abrir: {}",
                ruta.display()
            ));
        }
        match self.entorno.abrir(ruta) {
            Ok(()) => Resultado::ok(),
            Err(e) => {
                registrar!("Error al abrir {}: {e}", ruta.display());
                Resultado::fallo(format!("Error al abrir el archivo {}", ruta.display()))
            }
        }
    }

    pub async fn procesar(&self, msg: &Entrante) -> Siguiente {
        let nr = msg.nr_operacion();
        let accion = msg.accion.clone().unwrap_or_default();
        match accion.as_str() {
            "CONEXION" => {
                let datos = crate::maquina::datos(self.config.sw_firma.clone(), &self.raiz);
                let json = serde_json::to_string(&datos).unwrap_or_default();
                Siguiente::Responder(Saliente::nuevo("0", Some(json), "CONEXION", nr))
            }

            "CONTINUE_APP" => Siguiente::Continuar,

            "TERMINATE_APP" => Siguiente::Cerrar,

            // Abre la carpeta de documentos; la página no espera respuesta.
            "VER_RUTA_PRINCIPAL" => {
                if let Err(e) = self.entorno.abrir(&self.raiz) {
                    registrar!("No se pudo abrir la carpeta de documentos: {e}");
                }
                Siguiente::Nada
            }

            // Sin uso: la página no espera respuesta.
            "SELECCIONAR_DIRECTORIO" => Siguiente::Nada,

            // Descarga (reemplazando) y abre.
            "VER_DOCUMENTO" => {
                let Some(d) = msg.cuerpo::<AbrirDocumento>() else {
                    return responder(Resultado::por_defecto(), "VER_DOCUMENTO", nr);
                };
                let r = match self.ruta(&d.ruta_doc) {
                    Err(r) => r,
                    Ok(ruta) => {
                        let r = self.cliente.descargar(&d.url_doc, &ruta, SiExiste::Reemplazar).await;
                        if r.es_ok() {
                            self.abrir_documento(&ruta)
                        } else {
                            r
                        }
                    }
                };
                responder(r, "VER_DOCUMENTO", nr)
            }

            // Abre un archivo que ya está en la carpeta.
            "ABRIR_DOCUMENTO_PC" => {
                let Some(d) = msg.cuerpo::<AbrirDocumento>() else {
                    return responder(Resultado::por_defecto(), "ABRIR_DOCUMENTO_PC", nr);
                };
                let r = match self.ruta(&d.ruta_doc) {
                    Err(r) => r,
                    Ok(ruta) => self.abrir_documento(&ruta),
                };
                responder(r, "ABRIR_DOCUMENTO_PC", nr)
            }

            // cargarDocumentoURL
            "CARGAR_DOCUMENTO" => {
                let Some(d) = msg.cuerpo::<CargarDocumento>() else {
                    return responder(Resultado::por_defecto(), "CARGAR_DOCUMENTO", nr);
                };
                let r = match self.ruta(&d.ruta_doc) {
                    Err(r) => r,
                    Ok(ruta) => self.cliente.subir(&d.url_doc, &ruta).await,
                };
                responder(r, "CARGAR_DOCUMENTO", nr)
            }

            "CARGAR_DOCUMENTO_MASIVO" => {
                // El error empieza en "O" (letra) y toma el de cada subida distinta de
                // "O": es el valor que espera la página.
                let mut error = String::from("O");
                let mut lista = Vec::new();
                for d in msg.message_cd.clone().unwrap_or_default() {
                    let r = match self.ruta(&d.ruta_doc) {
                        Err(r) => r,
                        Ok(ruta) => self.cliente.subir(&d.url_doc, &ruta).await,
                    };
                    if r.error != "O" {
                        error = r.error.clone();
                    }
                    lista.push(MensajeRespuesta {
                        message: Some(r.message),
                    });
                }
                let mut s = Saliente::nuevo(error, Some(String::new()), "CARGAR_DOCUMENTO_MASIVO", nr);
                s.message_mr = Some(lista);
                Siguiente::Responder(s)
            }

            // Descarga el DOCX generado por el servidor y lo abre.
            "GENERAR_DOCUMENTO" => {
                let Some(d) = msg.cuerpo::<GenerarDocumento>() else {
                    return responder(Resultado::por_defecto(), "GENERAR_DOCUMENTO", nr);
                };
                let modo = if d.remplaza_archivo {
                    SiExiste::ReemplazarOFallar
                } else {
                    SiExiste::Conservar
                };
                let r = match self.ruta(&d.ruta_doc) {
                    Err(r) => r,
                    Ok(ruta) => {
                        let r = self.cliente.descargar(&d.url_doc, &ruta, modo).await;
                        if r.es_ok() {
                            self.abrir_documento(&ruta)
                        } else {
                            r
                        }
                    }
                };
                responder(r, "GENERAR_DOCUMENTO", nr)
            }

            // Responde "SI" / "NO"; con verBloqueo, "BSI" / "BNO".
            "VERIFICAR_EXISTE_DOC" => {
                let Some(d) = msg.cuerpo::<VerificarExisteDoc>() else {
                    return responder(Resultado::por_defecto(), "VERIFICAR_EXISTE_DOC", nr);
                };
                let valor = self.existe(&d);
                Siguiente::Responder(Saliente::nuevo("0", Some(valor), "VERIFICAR_EXISTE_DOC", nr))
            }

            "VERIFICAR_EXISTE_DOC_MASIVO" => {
                let mut valor = String::from("SI");
                for d in msg.message_ve.clone().unwrap_or_default() {
                    let v = self.existe(&d);
                    if v != "SI" {
                        valor = v;
                    }
                }
                Siguiente::Responder(Saliente::nuevo(
                    "0",
                    Some(valor),
                    "VERIFICAR_EXISTE_DOC_MASIVO",
                    nr,
                ))
            }

            // Descarga el PDF y lanza el firmador.
            "EJECUTAR_FIRMA" => {
                let Some(f) = msg.cuerpo::<EjecutarFirma>() else {
                    return responder(Resultado::por_defecto(), "EJECUTAR_FIRMA", nr);
                };
                let r = match self.ruta(&f.ruta_doc) {
                    Err(r) => r,
                    Ok(ruta) => {
                        let r = self.cliente.descargar(&f.url_doc, &ruta, SiExiste::Reemplazar).await;
                        if !r.es_ok() {
                            r
                        } else if !ruta.is_file() {
                            Resultado::fallo(format!("El archivo {} No Existe", ruta.display()))
                        } else {
                            self.firmar(&f, &ruta);
                            r
                        }
                    }
                };
                responder(r, "EJECUTAR_FIRMA", nr)
            }

            // ejecutaFirmaMasiva + guardarJsonFirmaMasiva
            "EJECUTAR_FIRMA_MASIVA" => {
                for f in msg.message_fm.clone().unwrap_or_default() {
                    let r = match self.ruta(&f.ruta_doc) {
                        Err(r) => r,
                        Ok(ruta) => self.cliente.descargar(&f.url_doc, &ruta, SiExiste::Reemplazar).await,
                    };
                    if !r.es_ok() {
                        return responder(r, "EJECUTAR_FIRMA_MASIVA", nr);
                    }
                }
                self.firmar_masivo(msg, nr.as_deref().unwrap_or("0"));
                responder(Resultado::ok(), "EJECUTAR_FIRMA_MASIVA", nr)
            }

            "VERIFICAR_DIRECTORIO" => {
                let d = msg.cuerpo::<VerificarDirectorio>().unwrap_or_default();
                let valor = if !d.ruta_dir.trim().is_empty() && Path::new(&d.ruta_dir).is_dir() {
                    "SI"
                } else {
                    "NO"
                };
                responder(Resultado::con("0", valor), "VERIFICAR_DIRECTORIO", nr)
            }

            otra => {
                // Una acción desconocida cierra la sesión.
                registrar!("Opción no disponible: {otra}");
                Siguiente::Cerrar
            }
        }
    }

    fn existe(&self, d: &VerificarExisteDoc) -> String {
        let Ok(ruta) = rutas::resolver(&self.raiz, &d.ruta_doc) else {
            return "NO".into();
        };
        if !ruta.is_file() {
            return "NO".into();
        }
        if !d.ver_bloqueo {
            return "SI".into();
        }
        match std::fs::OpenOptions::new().append(true).open(&ruta) {
            Ok(_) => "BNO".into(),
            Err(_) => "BSI".into(),
        }
    }

    fn firmar(&self, f: &EjecutarFirma, ruta: &Path) {
        match self.config.al_firmar {
            AlFirmar::Nada => {}
            AlFirmar::Abrir => {
                let r = self.abrir_documento(ruta);
                if !r.es_ok() {
                    registrar!("{}", r.message);
                }
            }
            AlFirmar::Comando => {
                let datos = if f.tipo_firma == "4" {
                    [&f.de_mesa_partes, &f.fono_institucion, &f.anexo, &f.pag_web]
                        .iter()
                        .map(|v| v.as_deref().unwrap_or("").to_string())
                        .collect::<Vec<_>>()
                        .join("&#")
                } else {
                    "&#&#&#".to_string()
                };
                let parametro = format!("{}@{}@{}", f.tipo_firma, ruta.display(), datos);
                self.lanzar_firmador(&parametro);
            }
        }
    }

    fn firmar_masivo(&self, msg: &Entrante, nr: &str) {
        if self.config.al_firmar != AlFirmar::Comando {
            return;
        }
        // El firmador recibe el JSON en TEMP/<nrOperacion>.pdf (pese a la extensión).
        let nombre = format!("{nr}.pdf");
        let json = serde_json::json!({
            "messageFM": msg.message_fm,
            "accion": "EJECUTAR_FIRMA_MASIVA",
            "nrOperacion": nr,
        });
        if let Err(e) = std::fs::write(self.raiz.join("TEMP").join(&nombre), json.to_string()) {
            registrar!("No se pudo guardar la lista de firma masiva: {e}");
            return;
        }
        let parametro = format!("{nombre}@hash@{}", self.raiz.display());
        self.lanzar_firmador(&parametro);
    }

    fn lanzar_firmador(&self, parametro: &str) {
        let Some((programa, resto)) = self.config.comando_firma.split_first() else {
            registrar!("al_firmar = \"comando\" pero comando_firma está vacío");
            return;
        };
        let argumentos: Vec<String> = resto.iter().map(|a| a.replace("{parametro}", parametro)).collect();
        registrar!("Ejecutando firmador: {programa} {argumentos:?}");
        if let Err(e) = self.entorno.ejecutar(programa, &argumentos) {
            registrar!("Error al ejecutar el firmador: {e}");
        }
    }
}
