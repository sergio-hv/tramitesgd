//! Análisis del enlace `Tramitedoc:` que abre la página del SGD.
//!
//! Formato (no es una URL estándar: los parámetros van separados por `?`):
//!
//! ```text
//! Tramitedoc:accion=TraDoc?ws=wss://sgd.ejemplo.gob.pe/sgdwsserver/chat/<canal>/?urlBase=https://sgd.ejemplo.gob.pe/sgd/?rutaPri=
//! Tramitedoc:accion=VerifConf?browser=<navegador>?ws=<...>
//! ```
//!
//! Se toma lo que sigue al primer `:`, se separa por `?` y cada parte por `=`
//! (clave = primer trozo, valor = segundo trozo).

use crate::error::{Error, Resultado};
use std::collections::HashMap;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Enlace {
    /// Sesión normal de trámite documentario.
    TraDoc {
        ws: String,
        url_base: String,
        ruta_pri: String,
    },
    /// Verificación de instalación (la página comprueba que el programa existe).
    VerifConf { ws: String, navegador: String },
}

impl Enlace {
    pub fn ws(&self) -> &str {
        match self {
            Enlace::TraDoc { ws, .. } | Enlace::VerifConf { ws, .. } => ws,
        }
    }
}

pub fn analizar_enlace(texto: &str) -> Resultado<Enlace> {
    let texto = texto.trim();
    let pos = texto
        .find(':')
        .ok_or_else(|| Error::Enlace("falta ':' tras el nombre del protocolo".into()))?;
    let esquema = &texto[..pos];
    if !esquema.eq_ignore_ascii_case("tramitedoc") {
        return Err(Error::Enlace(format!("protocolo inesperado: {esquema}")));
    }
    // Algunos sistemas entregan “tramitedoc://accion=...”; se tolera.
    let resto = texto[pos + 1..].trim_start_matches('/');

    let mut parametros: HashMap<String, String> = HashMap::new();
    for parte in resto.split('?') {
        let mut trozos = parte.split('=');
        let (Some(clave), Some(valor)) = (trozos.next(), trozos.next()) else {
            continue;
        };
        // Con claves repetidas se conserva la primera.
        parametros
            .entry(clave.to_string())
            .or_insert_with(|| valor.to_string());
    }

    let obtener = |k: &str| parametros.get(k).map(|s| s.trim().to_string());
    match obtener("accion").as_deref() {
        Some("TraDoc") => {
            let ws = obtener("ws").filter(|s| !s.is_empty());
            let url_base = obtener("urlBase").filter(|s| !s.is_empty());
            let ruta_pri = parametros.get("rutaPri").cloned();
            match (ws, url_base, ruta_pri) {
                (Some(ws), Some(url_base), Some(ruta_pri)) => Ok(Enlace::TraDoc {
                    ws,
                    url_base,
                    ruta_pri,
                }),
                _ => Err(Error::Enlace("faltan ws, urlBase o rutaPri".into())),
            }
        }
        Some("VerifConf") => {
            let ws = obtener("ws").filter(|s| !s.is_empty());
            let navegador = parametros.get("browser").cloned();
            match (ws, navegador) {
                (Some(ws), Some(navegador)) => Ok(Enlace::VerifConf { ws, navegador }),
                _ => Err(Error::Enlace("faltan ws o browser".into())),
            }
        }
        Some(otra) => Err(Error::Enlace(format!("acción desconocida: {otra}"))),
        None => Err(Error::Enlace("falta el parámetro accion".into())),
    }
}

#[cfg(test)]
mod pruebas {
    use super::*;

    #[test]
    fn enlace_del_sgd() {
        let e = analizar_enlace(
            "Tramitedoc:accion=TraDoc?ws=wss://sgd.ejemplo.gob.pe/sgdwsserver/chat/0123456789abcdef0123456789ab/?urlBase=https://sgd.ejemplo.gob.pe/sgd/?rutaPri=",
        )
        .unwrap();
        assert_eq!(
            e,
            Enlace::TraDoc {
                ws: "wss://sgd.ejemplo.gob.pe/sgdwsserver/chat/0123456789abcdef0123456789ab/".into(),
                url_base: "https://sgd.ejemplo.gob.pe/sgd/".into(),
                ruta_pri: "".into(),
            }
        );
    }

    #[test]
    fn esquema_en_minusculas_y_con_barras() {
        let e = analizar_enlace("tramitedoc://accion=VerifConf?browser=chrome?ws=wss://x/chat/1/").unwrap();
        assert_eq!(
            e,
            Enlace::VerifConf {
                ws: "wss://x/chat/1/".into(),
                navegador: "chrome".into()
            }
        );
    }

    #[test]
    fn rechaza_otros_protocolos() {
        assert!(analizar_enlace("http:accion=TraDoc").is_err());
        assert!(analizar_enlace("Tramitedoc:accion=TraDoc?ws=x").is_err());
    }
}

#[cfg(test)]
mod pruebas_url {
    use super::*;

    /// El complemento de enlaces de Tauri entrega el enlace como `url::Url`.
    /// Se comprueba que la conversión no altera los parámetros.
    #[test]
    fn sobrevive_a_la_conversion_en_url() {
        let enlace = "Tramitedoc:accion=TraDoc?ws=wss://sgd.ejemplo.gob.pe/sgdwsserver/chat/0123456789abcdef0123456789ab/?urlBase=https://sgd.ejemplo.gob.pe/sgd/?rutaPri=";
        let convertido: url::Url = enlace.parse().unwrap();
        assert_eq!(
            analizar_enlace(convertido.as_str()).unwrap(),
            analizar_enlace(enlace).unwrap()
        );
    }
}
