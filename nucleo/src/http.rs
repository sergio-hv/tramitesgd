//! Descarga y subida de archivos al servidor del SGD.
//!
//! - Se valida el certificado TLS del servidor.
//! - Si el servidor redirige a otro, ese también tiene que estar permitido.
//! - La descarga se escribe en un archivo provisional y se renombra al terminar,
//!   para no dejar documentos a medias.

use crate::config::Config;
use crate::error::{Error, Resultado as Res};
use crate::mensajes::Resultado;
use crate::registrar;
use futures_util::StreamExt;
use reqwest::header::{HeaderValue, CACHE_CONTROL, CONTENT_TYPE};
use std::path::{Path, PathBuf};
use std::time::Duration;
use tokio::io::AsyncWriteExt;

pub struct ClienteSgd {
    http: reqwest::Client,
    url_base: String,
    config: Config,
}

/// Qué hacer si el archivo de destino ya existe.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum SiExiste {
    /// `bajarDocumentoURL(..., borrarArchivo: true)`: borrarlo y volver a descargar;
    /// si no se puede borrar, se deja el existente y se responde OK.
    Reemplazar,
    /// `bajarGeneraDocURL(..., remplazaArchivo: false)`: conservarlo sin descargar.
    Conservar,
    /// `bajarGeneraDocURL(..., remplazaArchivo: true)`: borrarlo; si está en uso, error.
    ReemplazarOFallar,
}

/// Las que sigue un navegador, pero solo hacia direcciones cifradas de servidores permitidos.
fn redirecciones(config: Config) -> reqwest::redirect::Policy {
    reqwest::redirect::Policy::custom(move |r| {
        if r.previous().len() > 10 {
            r.error("demasiadas redirecciones")
        } else if config.servidor_permitido(r.url()) {
            r.follow()
        } else {
            let destino = r.url().host_str().unwrap_or_default().to_string();
            registrar!("Redirección rechazada a un servidor no permitido o sin cifrar: {destino}");
            r.error("redirección a un servidor no permitido")
        }
    })
}

impl ClienteSgd {
    pub fn nuevo(url_base: &str, config: Config) -> Res<Self> {
        let base: url::Url = url_base
            .parse()
            .map_err(|_| Error::NoPermitido(format!("urlBase no válida: {url_base}")))?;
        if !config.servidor_permitido(&base) {
            return Err(Error::NoPermitido(format!("urlBase: {url_base}")));
        }
        let http = reqwest::Client::builder()
            .connect_timeout(Duration::from_secs(30))
            .timeout(Duration::from_secs(15 * 60))
            .redirect(redirecciones(config.clone()))
            .build()?;
        Ok(ClienteSgd {
            http,
            url_base: url_base.to_string(),
            config,
        })
    }

    /// `urlBase + urlDoc` (concatenación simple) y validación del servidor.
    pub fn url(&self, url_doc: &str) -> Res<url::Url> {
        let texto = format!("{}{}", self.url_base, url_doc).replace(' ', "%20");
        let url: url::Url = texto
            .parse()
            .map_err(|_| Error::NoPermitido(format!("dirección no válida: {texto}")))?;
        if !self.config.servidor_permitido(&url) {
            return Err(Error::NoPermitido(url.to_string()));
        }
        Ok(url)
    }

    /// Descarga `url_doc` en `destino`.
    pub async fn descargar(&self, url_doc: &str, destino: &Path, si_existe: SiExiste) -> Resultado {
        let generar = si_existe != SiExiste::Reemplazar;
        let error_generico = || {
            if generar {
                Resultado::fallo("ERROR")
            } else {
                Resultado::fallo("Error al descargar documento url.")
            }
        };

        if destino.exists() {
            match si_existe {
                SiExiste::Conservar => return Resultado::ok(),
                SiExiste::Reemplazar => {
                    if let Err(e) = std::fs::remove_file(destino) {
                        registrar!("No se pudo reemplazar {}: {e}", destino.display());
                        return Resultado::ok();
                    }
                }
                SiExiste::ReemplazarOFallar => {
                    if let Err(e) = std::fs::remove_file(destino) {
                        registrar!("Documento utilizado por otro proceso {}: {e}", destino.display());
                        return Resultado::fallo("Documento utilizado por otro proceso");
                    }
                }
            }
        }

        let url = match self.url(url_doc) {
            Ok(u) => u,
            Err(e) => {
                registrar!("Descarga rechazada: {e}");
                return error_generico();
            }
        };
        registrar!("Descargando {url} -> {}", destino.display());

        let respuesta = match self
            .http
            .get(url.clone())
            .header(CACHE_CONTROL, "no-cache")
            .send()
            .await
        {
            Ok(r) => r,
            Err(e) => {
                registrar!("Error al descargar {url}: {e}");
                return error_generico();
            }
        };
        let estado = respuesta.status();
        if estado.is_client_error() || estado.is_server_error() {
            let detalle = resumen_error(respuesta).await;
            registrar!("Respuesta {estado} al descargar {url}. Detalle del servidor: {detalle}");
            return error_generico();
        }
        if estado.as_u16() != 200 {
            registrar!("Respuesta {estado} sin contenido al descargar {url}");
            return Resultado::ok();
        }

        let tipo = respuesta
            .headers()
            .get(CONTENT_TYPE)
            .and_then(|v| v.to_str().ok())
            .unwrap_or("")
            .to_string();
        if tipo.contains("application/std") {
            // El servidor responde con un mensaje de texto en lugar del archivo.
            return match respuesta.text().await {
                Ok(t) => {
                    let t: String = t.lines().collect();
                    registrar!("El servidor respondió con texto: {t}");
                    if generar {
                        // Se muestra el texto del servidor, que explica el problema.
                        Resultado::fallo(t)
                    } else {
                        Resultado::con("0", t)
                    }
                }
                Err(_) => Resultado::fallo("ERROR"),
            };
        }

        match guardar(respuesta, destino).await {
            Ok(bytes) => {
                registrar!("Descargado {} ({bytes} bytes)", destino.display());
                Resultado::ok()
            }
            Err(e) => {
                registrar!("Error al grabar {}: {e}", destino.display());
                error_generico()
            }
        }
    }

    /// Sube `origen` a `url_doc` (POST `application/octet-stream`).
    pub async fn subir(&self, url_doc: &str, origen: &Path) -> Resultado {
        if !origen.is_file() {
            registrar!("No existe el archivo a subir: {}", origen.display());
            return Resultado::por_defecto();
        }
        let url = match self.url(url_doc) {
            Ok(u) => u,
            Err(e) => {
                registrar!("Subida rechazada: {e}");
                return Resultado::fallo("Error al cargar archivo: ");
            }
        };
        // Se sube una copia con sufijo aleatorio y luego se borra.
        let copia = crate::rutas::ruta_copia_temporal(origen);
        if let Err(e) = tokio::fs::copy(origen, &copia).await {
            registrar!("Error al copiar archivo temporal: {e}");
            return Resultado::fallo("No se puede acceder al archivo: ");
        }
        let resultado = self.enviar(&url, &copia).await;
        let _ = tokio::fs::remove_file(&copia).await;
        resultado
    }

    async fn enviar(&self, url: &url::Url, archivo: &PathBuf) -> Resultado {
        let datos = match tokio::fs::read(archivo).await {
            Ok(d) => d,
            Err(e) => {
                registrar!("No se puede leer {}: {e}", archivo.display());
                return Resultado::fallo("No se puede acceder al archivo: ");
            }
        };
        let nombre = archivo.to_string_lossy().into_owned();
        let cabecera_nombre = HeaderValue::from_bytes(nombre.as_bytes())
            .unwrap_or_else(|_| HeaderValue::from_static("documento"));
        registrar!("Subiendo {} ({} bytes) a {url}", archivo.display(), datos.len());
        let respuesta = self
            .http
            .post(url.clone())
            .header(CACHE_CONTROL, "no-cache")
            .header(CONTENT_TYPE, "application/octet-stream")
            .header("filename", cabecera_nombre)
            .body(datos)
            .send()
            .await;
        match respuesta {
            Ok(r) if r.status().as_u16() == 200 => {
                let texto = r.text().await.unwrap_or_default();
                let primera = texto.lines().next().unwrap_or("").to_string();
                registrar!("Respuesta del servidor a la subida: {primera}");
                Resultado::con("0", primera)
            }
            Ok(r) if r.status().is_client_error() || r.status().is_server_error() => {
                registrar!("Respuesta {} a la subida", r.status());
                Resultado::fallo("Error al cargar archivo: ")
            }
            Ok(r) => {
                // La página espera error "0" con mensaje "ERROR" en este caso.
                registrar!("Respuesta inesperada {} a la subida", r.status());
                Resultado::con("0", "ERROR")
            }
            Err(e) => {
                registrar!("Error al subir: {e}");
                Resultado::fallo("Error al cargar archivo: ")
            }
        }
    }
}

async fn guardar(respuesta: reqwest::Response, destino: &Path) -> std::io::Result<u64> {
    if let Some(p) = destino.parent() {
        tokio::fs::create_dir_all(p).await?;
    }
    let provisional = destino.with_file_name(format!(
        ".{}.descargando",
        destino.file_name().unwrap_or_default().to_string_lossy()
    ));
    let resultado = escribir_flujo(respuesta, &provisional).await;
    match resultado {
        Ok(total) => {
            tokio::fs::rename(&provisional, destino).await?;
            Ok(total)
        }
        Err(e) => {
            let _ = tokio::fs::remove_file(&provisional).await;
            Err(e)
        }
    }
}

async fn escribir_flujo(respuesta: reqwest::Response, provisional: &Path) -> std::io::Result<u64> {
    let mut archivo = tokio::fs::File::create(provisional).await?;
    let mut flujo = respuesta.bytes_stream();
    let mut total = 0u64;
    while let Some(trozo) = flujo.next().await {
        let trozo = trozo.map_err(std::io::Error::other)?;
        total += trozo.len() as u64;
        archivo.write_all(&trozo).await?;
    }
    archivo.flush().await?;
    Ok(total)
}

/// Texto breve de una respuesta de error del servidor (sin etiquetas HTML),
/// para el registro. Ayuda a distinguir un fallo del SGD de uno nuestro.
async fn resumen_error(respuesta: reqwest::Response) -> String {
    let cuerpo = match respuesta.text().await {
        Ok(t) => t,
        Err(e) => return format!("(no se pudo leer: {e})"),
    };
    let texto = quitar_etiquetas(&cuerpo);
    let mut corto: String = texto.chars().take(600).collect();
    if texto.chars().count() > 600 {
        corto.push('…');
    }
    if corto.is_empty() {
        "(vacío)".into()
    } else {
        corto
    }
}

fn quitar_etiquetas(html: &str) -> String {
    let mut salida = String::with_capacity(html.len());
    let mut en_etiqueta = false;
    let mut en_bloque_oculto = false;
    let minusculas = html.to_ascii_lowercase();
    let mut i = 0;
    let bytes = html.as_bytes();
    while i < bytes.len() {
        if !en_etiqueta && bytes[i] == b'<' {
            let resto = &minusculas[i..];
            if resto.starts_with("<style") || resto.starts_with("<script") {
                en_bloque_oculto = true;
            } else if resto.starts_with("</style") || resto.starts_with("</script") {
                en_bloque_oculto = false;
            }
            en_etiqueta = true;
        } else if en_etiqueta && bytes[i] == b'>' {
            en_etiqueta = false;
            salida.push(' ');
        } else if !en_etiqueta && !en_bloque_oculto {
            let c = html[i..].chars().next().unwrap();
            salida.push(c);
            i += c.len_utf8();
            continue;
        }
        i += 1;
    }
    salida.split_whitespace().collect::<Vec<_>>().join(" ")
}

#[cfg(test)]
mod pruebas_error {
    #[test]
    fn quita_etiquetas_y_estilos() {
        let html = "<html><head><style>b{color:red}</style></head><body><h1>HTTP Status 500 – Error</h1><p>Línea\n  dos</p></body></html>";
        assert_eq!(super::quitar_etiquetas(html), "HTTP Status 500 – Error Línea dos");
    }
}
