//! Sesión WebSocket con el servidor del SGD.

use crate::acciones::{Procesador, Siguiente};
use crate::config::Config;
use crate::enlace::Enlace;
use crate::error::{Error, Resultado};
use crate::http::ClienteSgd;
use crate::mensajes::{Entrante, Saliente};
use crate::registrar;
use futures_util::{SinkExt, StreamExt};
#[cfg(feature = "escritorio")]
use std::path::Path;
use std::sync::Arc;
use std::time::Duration;
use tokio::net::TcpStream;
use tokio_tungstenite::{MaybeTlsStream, WebSocketStream};
use tokio_tungstenite::tungstenite::Message as Ws;

pub use crate::acciones::Entorno;

/// Entorno real de escritorio: abre archivos con la aplicación predeterminada del sistema.
#[cfg(feature = "escritorio")]
pub struct EntornoSistema;

#[cfg(feature = "escritorio")]
impl Entorno for EntornoSistema {
    fn abrir(&self, ruta: &Path) -> Result<(), String> {
        crate::externo::abrir(ruta).map_err(|e| e.to_string())
    }
    fn ejecutar(&self, programa: &str, argumentos: &[String]) -> Result<(), String> {
        crate::externo::preparar(std::process::Command::new(programa).args(argumentos))
            .spawn()
            .map(|_| ())
            .map_err(|e| e.to_string())
    }
    /// Sin interfaz gráfica no se puede preguntar: se rechaza.
    fn confirmar_servidores(&self, _servidores: &[String]) -> bool {
        false
    }
}

fn url_ws(ws: &str) -> Resultado<url::Url> {
    let texto = format!("{ws}APPCLIENT");
    texto
        .parse()
        .map_err(|_| Error::NoPermitido(format!("ws no válida: {texto}")))
}

/// Evita mostrar dos avisos a la vez (p. ej. VerifConf y TraDoc al cargar la página).
static CONFIRMACION: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

/// Comprueba que las direcciones usan conexión cifrada y que sus servidores están
/// permitidos o aprobados. Si hay servidores nuevos, pregunta al usuario y, si
/// acepta, los guarda como aprobados.
async fn autorizar(urls: &[&url::Url], config: &Config, entorno: &Arc<dyn Entorno>) -> Resultado<()> {
    for u in urls {
        if !config.esquema_permitido(u) {
            return Err(Error::NoPermitido(format!("conexión sin cifrar: {u}")));
        }
    }
    let pendientes = |config: &Config| {
        let mut v: Vec<String> = urls
            .iter()
            .map(|u| u.host_str().unwrap_or("").to_ascii_lowercase())
            .filter(|h| !config.host_permitido(h))
            .collect();
        v.sort();
        v.dedup();
        v
    };
    if pendientes(config).is_empty() {
        return Ok(());
    }
    if !config.confirmar_servidores_nuevos {
        return Err(Error::NoPermitido(format!("servidor no permitido: {}", pendientes(config).join(", "))));
    }
    let _turno = CONFIRMACION.lock().await;
    // Otro aviso pudo aprobarlo mientras se esperaba el turno.
    let hosts = pendientes(config);
    if hosts.is_empty() {
        return Ok(());
    }
    registrar!("Solicitando confirmación para conectar con: {}", hosts.join(", "));
    let entorno = entorno.clone();
    let consulta = hosts.clone();
    let aceptado = tokio::task::spawn_blocking(move || entorno.confirmar_servidores(&consulta))
        .await
        .unwrap_or(false);
    if !aceptado {
        registrar!("El usuario rechazó la conexión con: {}", hosts.join(", "));
        return Err(Error::NoPermitido(format!("rechazado por el usuario: {}", hosts.join(", "))));
    }
    for h in &hosts {
        config.aprobar_servidor(h)?;
    }
    registrar!("Servidores aprobados: {}", hosts.join(", "));
    Ok(())
}

async fn conectar(
    url: &url::Url,
) -> Resultado<(WebSocketStream<MaybeTlsStream<TcpStream>>, tokio_tungstenite::tungstenite::handshake::client::Response)> {
    tokio_tungstenite::connect_async(url.as_str()).await.map_err(|e| Error::Conexion(Box::new(e)))
}

/// Atiende un enlace `Tramitedoc:` hasta que la sesión termina.
pub async fn ejecutar_enlace(enlace: Enlace, config: Config, entorno: Arc<dyn Entorno>) -> Resultado<()> {
    match enlace {
        Enlace::TraDoc { ws, url_base, ruta_pri } => {
            sesion_tradoc(&ws, &url_base, &ruta_pri, config, entorno).await
        }
        Enlace::VerifConf { ws, .. } => sesion_verificacion(&ws, config, entorno).await,
    }
}

async fn sesion_tradoc(
    ws: &str,
    url_base: &str,
    ruta_pri: &str,
    config: Config,
    entorno: Arc<dyn Entorno>,
) -> Resultado<()> {
    let url = url_ws(ws)?;
    let base: url::Url = url_base
        .parse()
        .map_err(|_| Error::NoPermitido(format!("urlBase no válida: {url_base}")))?;
    autorizar(&[&url, &base], &config, &entorno).await?;
    let cliente = ClienteSgd::nuevo(url_base, config.clone())?;
    let raiz = config.carpeta_documentos(ruta_pri);
    let inactividad = Duration::from_secs(config.minutos_inactividad.max(1) * 60);
    let procesador = Procesador {
        config,
        raiz,
        cliente,
        entorno,
    };
    procesador.preparar_carpetas();
    registrar!(
        "Url base : {url_base} Ruta documentos : {}",
        procesador.raiz.display()
    );

    let (conexion, _) = conectar(&url).await?;
    registrar!("Conexion websocket OK -- {url}");
    let (mut envio, mut recepcion) = conexion.split();

    // Cada 10 minutos se pregunta a la página si sigue
    // activa (TERMINATE_APP); si no contesta con CONTINUE_APP antes del siguiente
    // aviso, se cierra la sesión.
    let mut reloj = tokio::time::interval_at(tokio::time::Instant::now() + inactividad, inactividad);
    let mut sin_respuesta = false;

    loop {
        tokio::select! {
            _ = reloj.tick() => {
                if sin_respuesta {
                    registrar!("Sesión sin respuesta de la página; se cierra.");
                    break;
                }
                let aviso = Saliente::nuevo("0", Some("OK".into()), "TERMINATE_APP", Some("TERMINATE_APP".into()));
                envio.send(Ws::text(aviso.a_json())).await?;
                sin_respuesta = true;
            }
            mensaje = recepcion.next() => {
                let Some(mensaje) = mensaje else { break };
                let texto = match mensaje? {
                    Ws::Text(t) => t.to_string(),
                    Ws::Binary(b) => String::from_utf8_lossy(&b).into_owned(),
                    Ws::Close(_) => break,
                    _ => continue,
                };
                let entrante: Entrante = match serde_json::from_str(&texto) {
                    Ok(e) => e,
                    Err(e) => {
                        registrar!("Mensaje no válido ({e}): {texto}");
                        continue;
                    }
                };
                if entrante.accion.as_deref() != Some("CONTINUE_APP") {
                    registrar!("message: {texto}");
                }
                match procesador.procesar(&entrante).await {
                    Siguiente::Responder(s) => {
                        let json = s.a_json();
                        if s.accion != "CONEXION" {
                            registrar!("respuesta: {json}");
                        }
                        if s.error == "1" {
                            let detalle = s.message.as_deref().unwrap_or("").trim();
                            procesador.entorno.avisar_error(if detalle.is_empty() {
                                "Una operación del SGD no se pudo completar."
                            } else {
                                detalle
                            });
                        }
                        envio.send(Ws::text(json)).await?;
                    }
                    Siguiente::Nada => {}
                    Siguiente::Continuar => sin_respuesta = false,
                    Siguiente::Cerrar => {
                        registrar!("Cierre solicitado ({:?})", entrante.accion);
                        break;
                    }
                }
            }
        }
    }
    let _ = envio.send(Ws::Close(None)).await;
    registrar!("Conexion cerrada websocket {url}");
    Ok(())
}

/// Modo `VerifConf`: la página comprueba que el programa está instalado.
async fn sesion_verificacion(ws: &str, config: Config, entorno: Arc<dyn Entorno>) -> Resultado<()> {
    let url = url_ws(ws)?;
    autorizar(&[&url], &config, &entorno).await?;
    let (conexion, _) = conectar(&url).await?;
    let (mut envio, mut recepcion) = conexion.split();
    let limite = tokio::time::sleep(Duration::from_secs(600));
    tokio::pin!(limite);
    loop {
        tokio::select! {
            _ = &mut limite => break,
            mensaje = recepcion.next() => {
                let Some(mensaje) = mensaje else { break };
                let Ws::Text(t) = mensaje? else { continue };
                let entrante: Entrante = serde_json::from_str(&t).unwrap_or_default();
                if entrante.accion.as_deref() == Some("APP_INSTALL") {
                    let r = Saliente::nuevo("0", Some("OK".into()), "APP_INSTALL", None);
                    envio.send(Ws::text(r.a_json())).await?;
                } else {
                    break;
                }
            }
        }
    }
    let _ = envio.send(Ws::Close(None)).await;
    Ok(())
}
