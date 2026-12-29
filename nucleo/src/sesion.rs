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
use tokio::sync::broadcast;
use tokio::time::{interval_at, sleep_until, Instant, MissedTickBehavior};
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

/// Cada cuánto se comprueba que la conexión sigue viva. Una conexión puede morir sin que
/// nadie avise: sin comprobarlo, se seguiría mostrando “Conectado”.
#[derive(Clone, Copy)]
pub struct Plazos {
    /// Entre una comprobación del servidor y la siguiente; es también lo que se le espera.
    pub servidor: Duration,
    /// Lo que se espera a la página de una sesión cuando empieza otra del mismo SGD.
    pub relevo: Duration,
}

impl Default for Plazos {
    fn default() -> Self {
        Plazos { servidor: Duration::from_secs(30), relevo: Duration::from_secs(15) }
    }
}

/// Anuncia cada sesión que empieza: su canal y la dirección de su SGD.
static SESION_NUEVA: std::sync::LazyLock<broadcast::Sender<(url::Url, url::Url)>> =
    std::sync::LazyLock::new(|| broadcast::channel(16).0);

/// Atiende un enlace `Tramitedoc:` hasta que la sesión termina.
pub async fn ejecutar_enlace(enlace: Enlace, config: Config, entorno: Arc<dyn Entorno>) -> Resultado<()> {
    ejecutar_con_plazos(enlace, config, entorno, Plazos::default()).await
}

/// Como [`ejecutar_enlace`], con otros plazos: para las pruebas.
pub async fn ejecutar_con_plazos(
    enlace: Enlace,
    config: Config,
    entorno: Arc<dyn Entorno>,
    plazos: Plazos,
) -> Resultado<()> {
    match enlace {
        Enlace::TraDoc { ws, url_base, ruta_pri } => {
            sesion_tradoc(&ws, &url_base, &ruta_pri, config, entorno, plazos).await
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
    plazos: Plazos,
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
    let mut reloj = interval_at(Instant::now() + inactividad, inactividad);
    reloj.set_missed_tick_behavior(MissedTickBehavior::Delay);
    let mut sin_respuesta = false;
    let aviso = Saliente::nuevo("0", Some("OK".into()), "TERMINATE_APP", Some("TERMINATE_APP".into())).a_json();

    // Además, se comprueba a menudo que el servidor contesta. Solo se cierra si antes
    // contestó alguna vez: uno que nunca lo hace no permite saber si la conexión murió.
    let mut pulso = interval_at(Instant::now() + plazos.servidor, plazos.servidor);
    pulso.set_missed_tick_behavior(MissedTickBehavior::Delay);
    let mut ultimo_pulso = Instant::now();
    let mut contesta = false;
    let mut pendiente = false;

    // Si empieza otra sesión del mismo SGD, esta pudo quedar abandonada: se le pregunta a
    // su página. Si contesta, son dos páginas abiertas de verdad y siguen las dos.
    let mut nuevas = SESION_NUEVA.subscribe();
    let _ = SESION_NUEVA.send((url.clone(), base.clone()));
    let mut relevo: Option<Instant> = None;

    loop {
        tokio::select! {
            // Primero lo que ya llegó: tras una pausa (el equipo en reposo, una descarga
            // larga), la respuesta puede estar esperando.
            biased;
            mensaje = recepcion.next() => {
                let Some(mensaje) = mensaje else { break };
                let mensaje = mensaje?;
                pendiente = false;
                let texto = match mensaje {
                    Ws::Text(t) => t.to_string(),
                    Ws::Binary(b) => String::from_utf8_lossy(&b).into_owned(),
                    Ws::Close(_) => break,
                    Ws::Pong(_) => {
                        if !contesta {
                            registrar!("El servidor contesta a las comprobaciones de conexión.");
                        }
                        contesta = true;
                        continue;
                    }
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
                // Si escribe, la página sigue ahí.
                sin_respuesta = false;
                relevo = None;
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
                    Siguiente::Nada | Siguiente::Continuar => {}
                    Siguiente::Cerrar => {
                        registrar!("Cierre solicitado ({:?})", entrante.accion);
                        break;
                    }
                }
            }
            _ = pulso.tick() => {
                // Tras una pausa se vuelve a preguntar antes de darla por perdida.
                let a_tiempo = ultimo_pulso.elapsed() < plazos.servidor * 3 / 2;
                if pendiente && contesta && a_tiempo {
                    return Err(Error::SinRespuesta);
                }
                envio.send(Ws::Ping(Vec::new())).await?;
                pendiente = true;
                ultimo_pulso = Instant::now();
            }
            _ = reloj.tick() => {
                if sin_respuesta {
                    registrar!("Sesión sin respuesta de la página; se cierra.");
                    break;
                }
                envio.send(Ws::text(aviso.clone())).await?;
                sin_respuesta = true;
            }
            nueva = nuevas.recv() => {
                if matches!(&nueva, Ok((canal, sgd)) if *canal != url && *sgd == base) {
                    envio.send(Ws::text(aviso.clone())).await?;
                    relevo = Some(Instant::now() + plazos.relevo);
                }
            }
            _ = sleep_until(relevo.unwrap_or_else(Instant::now)), if relevo.is_some() => {
                registrar!("Empezó otra sesión y la página de esta no responde; se cierra.");
                break;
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
