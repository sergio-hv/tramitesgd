//! Mensajes JSON intercambiados con la página a través del servidor WebSocket.
//!
//! Los nombres de campo y el orden de serialización son los que espera la página,
//! incluidos los campos nulos.

use serde::{Deserialize, Serialize};
use serde_json::Value;

/// Remitente y destino que espera la página en las respuestas.
pub const REMITENTE: &str = "CSHARP";
pub const DESTINO: &str = "BROWSER";

/// Mensaje recibido desde la página.
#[derive(Debug, Clone, Default, Deserialize)]
#[serde(default)]
pub struct Entrante {
    /// Normalmente una cadena que contiene a su vez un JSON; puede ser `null`.
    pub message: Option<Value>,
    #[serde(rename = "messageFM")]
    pub message_fm: Option<Vec<EjecutarFirma>>,
    #[serde(rename = "messageCD")]
    pub message_cd: Option<Vec<CargarDocumento>>,
    #[serde(rename = "messageVE")]
    pub message_ve: Option<Vec<VerificarExisteDoc>>,
    pub sender: Option<Value>,
    pub destination: Option<Value>,
    pub accion: Option<String>,
    #[serde(rename = "nrOperacion")]
    pub nr_operacion: Option<Value>,
}

impl Entrante {
    /// `nrOperacion` como texto (la página lo envía como cadena o como número).
    pub fn nr_operacion(&self) -> Option<String> {
        match &self.nr_operacion {
            None | Some(Value::Null) => None,
            Some(Value::String(s)) => Some(s.clone()),
            Some(otro) => Some(otro.to_string()),
        }
    }

    /// Interpreta `message` (cadena con JSON dentro) como el tipo indicado.
    pub fn cuerpo<T: for<'de> Deserialize<'de>>(&self) -> Option<T> {
        match &self.message {
            Some(Value::String(s)) => serde_json::from_str(s).ok(),
            Some(v @ Value::Object(_)) => serde_json::from_value(v.clone()).ok(),
            _ => None,
        }
    }
}

#[derive(Debug, Clone, Default, Deserialize, Serialize)]
#[serde(default)]
pub struct EjecutarFirma {
    #[serde(rename = "urlDoc")]
    pub url_doc: String,
    #[serde(rename = "rutaDoc")]
    pub ruta_doc: String,
    #[serde(rename = "tipoFirma")]
    pub tipo_firma: String,
    #[serde(rename = "deMesaPartes")]
    pub de_mesa_partes: Option<String>,
    #[serde(rename = "fonoInstitucion")]
    pub fono_institucion: Option<String>,
    pub anexo: Option<String>,
    #[serde(rename = "pagWeb")]
    pub pag_web: Option<String>,
}

#[derive(Debug, Clone, Default, Deserialize, Serialize)]
#[serde(default)]
pub struct CargarDocumento {
    #[serde(rename = "urlDoc")]
    pub url_doc: String,
    #[serde(rename = "rutaDoc")]
    pub ruta_doc: String,
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(default)]
pub struct AbrirDocumento {
    #[serde(rename = "urlDoc")]
    pub url_doc: String,
    #[serde(rename = "rutaDoc")]
    pub ruta_doc: String,
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(default)]
pub struct GenerarDocumento {
    #[serde(rename = "urlDoc")]
    pub url_doc: String,
    #[serde(rename = "rutaDoc")]
    pub ruta_doc: String,
    #[serde(rename = "remplazaArchivo")]
    pub remplaza_archivo: bool,
}

#[derive(Debug, Clone, Default, Deserialize, Serialize)]
#[serde(default)]
pub struct VerificarExisteDoc {
    #[serde(rename = "rutaDoc")]
    pub ruta_doc: String,
    #[serde(rename = "verBloqueo")]
    pub ver_bloqueo: bool,
}

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(default)]
pub struct VerificarDirectorio {
    #[serde(rename = "rutaDir")]
    pub ruta_dir: String,
}

#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
pub struct MensajeRespuesta {
    pub message: Option<String>,
}

/// Datos del equipo que se envían en la respuesta a `CONEXION`.
#[derive(Debug, Clone, Serialize)]
pub struct DatosMaquina {
    #[serde(rename = "nombrePC")]
    pub nombre_pc: String,
    #[serde(rename = "usuPC")]
    pub usu_pc: String,
    #[serde(rename = "ipPC")]
    pub ip_pc: String,
    #[serde(rename = "swFirma")]
    pub sw_firma: Option<String>,
    #[serde(rename = "rutaPrincipal")]
    pub ruta_principal: String,
}

/// Mensaje enviado a la página, con los campos en el orden que espera.
#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
pub struct Saliente {
    pub message: Option<String>,
    #[serde(rename = "messageFM")]
    pub message_fm: Option<()>,
    #[serde(rename = "messageCD")]
    pub message_cd: Option<()>,
    #[serde(rename = "messageVE")]
    pub message_ve: Option<()>,
    #[serde(rename = "messageMR")]
    pub message_mr: Option<Vec<MensajeRespuesta>>,
    pub sender: String,
    pub destination: String,
    pub accion: String,
    pub error: String,
    #[serde(rename = "nrOperacion")]
    pub nr_operacion: Option<String>,
}

impl Saliente {
    pub fn nuevo(
        error: impl Into<String>,
        message: Option<String>,
        accion: &str,
        nr_operacion: Option<String>,
    ) -> Self {
        Saliente {
            message,
            message_fm: None,
            message_cd: None,
            message_ve: None,
            message_mr: None,
            sender: REMITENTE.into(),
            destination: DESTINO.into(),
            accion: accion.into(),
            error: error.into(),
            nr_operacion,
        }
    }

    pub fn a_json(&self) -> String {
        serde_json::to_string(self).expect("serialización de mensaje")
    }
}

/// Resultado interno de una operación (`error` y `message` de la respuesta).
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Resultado {
    pub error: String,
    pub message: String,
}

impl Resultado {
    pub fn ok() -> Self {
        Self::con("0", "OK")
    }
    pub fn fallo(msg: impl Into<String>) -> Self {
        Self::con("1", msg)
    }
    /// Valor por omisión de una respuesta.
    pub fn por_defecto() -> Self {
        Self::con("1", "ERROR")
    }
    pub fn con(error: &str, msg: impl Into<String>) -> Self {
        Resultado {
            error: error.into(),
            message: msg.into(),
        }
    }
    pub fn es_ok(&self) -> bool {
        self.error == "0"
    }
}

#[cfg(test)]
mod pruebas {
    use super::*;

    #[test]
    fn respuesta_conexion_con_formato_esperado() {
        let datos = DatosMaquina {
            nombre_pc: "EQUIPO".into(),
            usu_pc: "usuario".into(),
            ip_pc: "192.0.2.10".into(),
            sw_firma: Some("O".into()),
            ruta_principal: r"C:\Users\usuario\Documents\TDOCUMENTOS".into(),
        };
        let s = Saliente::nuevo(
            "0",
            Some(serde_json::to_string(&datos).unwrap()),
            "CONEXION",
            Some("1000001".into()),
        );
        let esperado = r#"{"message":"{\"nombrePC\":\"EQUIPO\",\"usuPC\":\"usuario\",\"ipPC\":\"192.0.2.10\",\"swFirma\":\"O\",\"rutaPrincipal\":\"C:\\\\Users\\\\usuario\\\\Documents\\\\TDOCUMENTOS\"}","messageFM":null,"messageCD":null,"messageVE":null,"messageMR":null,"sender":"CSHARP","destination":"BROWSER","accion":"CONEXION","error":"0","nrOperacion":"1000001"}"#;
        assert_eq!(s.a_json(), esperado);
    }

    #[test]
    fn lee_mensaje_con_json_anidado() {
        let e: Entrante = serde_json::from_str(r#"{"message":"{\"urlDoc\": \"documento?accion=creaDocx&nuAnn=2026&nuEmi=0000001111&tiCap=03\", \"rutaDoc\": \"2026|MEMORANDO-R00123-2026-OFIC.docx\", \"remplazaArchivo\": false}","sender":"","destination":"APPCLIENT","accion":"GENERAR_DOCUMENTO","nrOperacion":"1000002"}"#).unwrap();
        let g: GenerarDocumento = e.cuerpo().unwrap();
        assert_eq!(g.ruta_doc, "2026|MEMORANDO-R00123-2026-OFIC.docx");
        assert!(!g.remplaza_archivo);
        assert_eq!(e.nr_operacion().as_deref(), Some("1000002"));
    }

    #[test]
    fn nr_operacion_numerico() {
        let e: Entrante =
            serde_json::from_str(r#"{"messageFM":[],"accion":"EJECUTAR_FIRMA_MASIVA","nrOperacion":123}"#).unwrap();
        assert_eq!(e.nr_operacion().as_deref(), Some("123"));
    }
}
