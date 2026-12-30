//! Prueba de extremo a extremo contra un SGD simulado.
//!
//! El servidor de prueba hace de “página” (lado BROWSER) y de servidor HTTP del SGD.
//! Los mensajes siguen el protocolo del SGD, con datos ficticios: un memorando
//! (generar DOCX, verificar, subir) y una hoja de envío sin firma (EJECUTAR_FIRMA,
//! verificar variantes, subir).

use axum::{
    extract::{ws::Message as WsMsg, Query, State, WebSocketUpgrade},
    http::{header, HeaderMap},
    response::IntoResponse,
    routing::get,
    Router,
};
use nucleo::{acciones::Entorno, config::AlFirmar, Config};
use serde_json::Value;
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tokio::sync::mpsc;

const DOCX: &[u8] = b"PK\x03\x04 contenido docx simulado";
const PDF: &[u8] = b"%PDF-1.4 hoja de envio simulada";

#[derive(Default)]
struct Subidas(Mutex<Vec<(String, String, Vec<u8>)>>);

#[derive(Clone)]
struct Estado {
    // Canal para entregar al test el socket del lado APPCLIENT.
    socket: mpsc::Sender<axum::extract::ws::WebSocket>,
    subidas: Arc<Subidas>,
}

async fn ws_appclient(
    ws: WebSocketUpgrade,
    State(e): State<Estado>,
) -> impl IntoResponse {
    ws.on_upgrade(move |s| async move {
        let _ = e.socket.send(s).await;
    })
}

async fn documento(
    Query(q): Query<HashMap<String, String>>,
    State(e): State<Estado>,
    headers: HeaderMap,
    body: axum::body::Bytes,
) -> axum::response::Response {
    match q.get("accion").map(String::as_str) {
        Some("creaDocx") => DOCX.into_response(),
        Some("cargaDoc") => {
            let nombre = headers
                .get("filename")
                .map(|v| String::from_utf8_lossy(v.as_bytes()).into_owned())
                .unwrap_or_default();
            let tipo = headers
                .get(header::CONTENT_TYPE)
                .and_then(|v| v.to_str().ok())
                .unwrap_or("")
                .to_string();
            e.subidas
                .0
                .lock()
                .unwrap()
                .push((nombre, tipo, body.to_vec()));
            "11112222\r\n".into_response()
        }
        Some("mensaje") => (
            [(header::CONTENT_TYPE, "application/std")],
            "Documento no disponible",
        )
            .into_response(),
        _ => (axum::http::StatusCode::NOT_FOUND, "no").into_response(),
    }
}

/// Manda a la dirección que se le pida, como haría un servidor mal configurado.
async fn redirige(Query(q): Query<HashMap<String, String>>) -> impl IntoResponse {
    axum::response::Redirect::temporary(&q["a"])
}

async fn reporte() -> impl IntoResponse {
    ([(header::CONTENT_TYPE, "application/pdf")], PDF)
}

#[derive(Default)]
struct EntornoPrueba {
    abiertos: Mutex<Vec<PathBuf>>,
    /// Respuesta al aviso de servidor nuevo.
    acepta: bool,
    preguntas: Mutex<Vec<Vec<String>>>,
}

impl Entorno for EntornoPrueba {
    fn abrir(&self, ruta: &Path) -> Result<(), String> {
        self.abiertos.lock().unwrap().push(ruta.to_path_buf());
        Ok(())
    }
    fn ejecutar(&self, _: &str, _: &[String]) -> Result<(), String> {
        Ok(())
    }
    fn confirmar_servidores(&self, servidores: &[String]) -> bool {
        self.preguntas.lock().unwrap().push(servidores.to_vec());
        self.acepta
    }
}

struct Pagina {
    socket: axum::extract::ws::WebSocket,
}

impl Pagina {
    async fn enviar(&mut self, json: &str) {
        self.socket.send(WsMsg::Text(json.into())).await.unwrap();
    }
    async fn recibir(&mut self) -> Value {
        let m = tokio::time::timeout(Duration::from_secs(10), self.socket.recv())
            .await
            .expect("sin respuesta")
            .unwrap()
            .unwrap();
        match m {
            WsMsg::Text(t) => serde_json::from_str(&t).unwrap(),
            otro => panic!("mensaje inesperado {otro:?}"),
        }
    }
    async fn peticion(&mut self, json: &str) -> Value {
        self.enviar(json).await;
        self.recibir().await
    }
}

async fn servidor_simulado() -> (u16, mpsc::Receiver<axum::extract::ws::WebSocket>, Arc<Subidas>) {
    let (tx, rx) = mpsc::channel(4);
    let subidas = Arc::new(Subidas::default());
    let estado = Estado {
        socket: tx,
        subidas: subidas.clone(),
    };
    let app = Router::new()
        .route("/sgdwsserver/chat/{canal}/APPCLIENT", get(ws_appclient))
        .route("/sgd/documento", get(documento).post(documento))
        .route("/sgd/reporte", get(reporte))
        .route("/sgd/redirige", get(redirige))
        .with_state(estado);
    let oyente = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let puerto = oyente.local_addr().unwrap().port();
    tokio::spawn(async move { axum::serve(oyente, app).await.unwrap() });
    (puerto, rx, subidas)
}

#[tokio::test]
async fn flujo_completo() {
    nucleo::registro::fijar_carpeta(None);
    let (puerto, mut rx, subidas) = servidor_simulado().await;

    let carpeta = tempfile::tempdir().unwrap();
    let raiz = carpeta.path().join("TDOCUMENTOS");
    std::fs::create_dir_all(raiz.join("TEMP")).unwrap();
    std::fs::write(raiz.join("TEMP").join("viejo.tmp"), b"x").unwrap();

    let config = Config {
        carpeta_documentos: Some(raiz.clone()),
        servidores_permitidos: vec!["127.0.0.1".into()],
        permitir_sin_cifrar: true,
        al_firmar: AlFirmar::Abrir,
        sw_firma: Some("O".into()),
        ..Config::default()
    };
    let enlace = nucleo::analizar_enlace(&format!(
        "Tramitedoc:accion=TraDoc?ws=ws://127.0.0.1:{puerto}/sgdwsserver/chat/0123456789abcdef0123456789ab/?urlBase=http://127.0.0.1:{puerto}/sgd/?rutaPri="
    ))
    .unwrap();
    let entorno = Arc::new(EntornoPrueba::default());
    let tarea = tokio::spawn(nucleo::ejecutar_enlace(enlace, config, entorno.clone()));

    let socket = tokio::time::timeout(Duration::from_secs(10), rx.recv())
        .await
        .expect("TramiteSGD no se conectó")
        .unwrap();
    let mut pagina = Pagina { socket };

    // TEMP se vacía al iniciar.
    assert!(!raiz.join("TEMP").join("viejo.tmp").exists());

    // 1. CONEXION
    let r = pagina
        .peticion(r#"{"message":null,"sender":"","destination":"APPCLIENT","accion":"CONEXION","nrOperacion":"1000001"}"#)
        .await;
    assert_eq!(r["accion"], "CONEXION");
    assert_eq!(r["error"], "0");
    assert_eq!(r["nrOperacion"], "1000001");
    assert_eq!(r["sender"], "CSHARP");
    assert_eq!(r["destination"], "BROWSER");
    let datos: Value = serde_json::from_str(r["message"].as_str().unwrap()).unwrap();
    assert_eq!(datos["swFirma"], "O");
    assert_eq!(datos["rutaPrincipal"], raiz.to_string_lossy().as_ref());
    for c in ["nombrePC", "usuPC", "ipPC"] {
        assert!(datos[c].is_string(), "{c}");
    }

    // 2. CONTINUE_APP no tiene respuesta. Se comprueba enviando después otra
    //    petición y verificando que la siguiente respuesta es la de esa petición.
    pagina
        .enviar(r#"{"message":"ping","sender":"","destination":"APPCLIENT","accion":"CONTINUE_APP","nrOperacion":"1000001"}"#)
        .await;

    // 3. Memorando: verificar (no existe), generar DOCX, verificar, subir.
    let r = pagina.peticion(r#"{"message":"{\"rutaDoc\": \"2026|MEMORANDO-R00123-2026-OFIC.docx\",\"verBloqueo\": false}","sender":"","destination":"APPCLIENT","accion":"VERIFICAR_EXISTE_DOC","nrOperacion":"1000003"}"#).await;
    assert_eq!(r["accion"], "VERIFICAR_EXISTE_DOC");
    assert_eq!(r["message"], "NO");

    let r = pagina.peticion(r#"{"message":"{\"urlDoc\": \"documento?accion=creaDocx&nuAnn=2026&nuEmi=0000001111&tiCap=03\", \"rutaDoc\": \"2026|MEMORANDO-R00123-2026-OFIC.docx\", \"remplazaArchivo\": false}","sender":"","destination":"APPCLIENT","accion":"GENERAR_DOCUMENTO","nrOperacion":"1000002"}"#).await;
    assert_eq!(r["error"], "0", "{r}");
    assert_eq!(r["message"], "OK");
    let docx = raiz.join("2026").join("MEMORANDO-R00123-2026-OFIC.docx");
    assert_eq!(std::fs::read(&docx).unwrap(), DOCX);
    assert_eq!(entorno.abiertos.lock().unwrap().last().unwrap(), &docx);

    // El usuario edita el borrador; si se vuelve a generar sin reemplazar, se conserva.
    std::fs::write(&docx, b"PK editado").unwrap();
    let r = pagina.peticion(r#"{"message":"{\"urlDoc\": \"documento?accion=creaDocx&nuAnn=2026&nuEmi=0000001111&tiCap=03\", \"rutaDoc\": \"2026|MEMORANDO-R00123-2026-OFIC.docx\", \"remplazaArchivo\": false}","sender":"","destination":"APPCLIENT","accion":"GENERAR_DOCUMENTO","nrOperacion":"1"}"#).await;
    assert_eq!(r["error"], "0");
    assert_eq!(std::fs::read(&docx).unwrap(), b"PK editado");

    let r = pagina.peticion(r#"{"message":"{\"rutaDoc\": \"2026|MEMORANDO-R00123-2026-OFIC.docx\",\"verBloqueo\": false}","sender":"","destination":"APPCLIENT","accion":"VERIFICAR_EXISTE_DOC","nrOperacion":"1000004"}"#).await;
    assert_eq!(r["message"], "SI");
    assert_eq!(r["nrOperacion"], "1000004");

    let r = pagina.peticion(r#"{"message":"{\"urlDoc\": \"documento?accion=cargaDoc&nuAnn=2026&nuEmi=0000001111&nuSec=33334444\", \"rutaDoc\": \"2026|MEMORANDO-R00123-2026-OFIC.docx\"}","sender":"","destination":"APPCLIENT","accion":"CARGAR_DOCUMENTO","nrOperacion":"1000005"}"#).await;
    assert_eq!(r["error"], "0", "{r}");
    assert_eq!(r["message"], "11112222");
    {
        let s = subidas.0.lock().unwrap();
        let (nombre, tipo, cuerpo) = s.last().unwrap();
        assert_eq!(cuerpo, b"PK editado");
        assert_eq!(tipo, "application/octet-stream");
        let n = Path::new(nombre).file_name().unwrap().to_string_lossy().into_owned();
        assert!(n.starts_with("MEMORANDO-R00123-2026-OFIC_") && n.ends_with(".docx"), "{n}");
    }
    // La copia temporal de la subida se borra.
    let restantes: Vec<_> = std::fs::read_dir(raiz.join("2026")).unwrap().flatten().collect();
    assert_eq!(restantes.len(), 1);

    // 4. Hoja de envío sin firma.
    let r = pagina.peticion(r#"{"message":"{\"urlDoc\": \"reporte?coReporte=1000000001.pdf\", \"rutaDoc\": \"TEMP|R00456.12345678$HOJA DE ENVIO$000789-2026-OFIC!ENTIDAD$Lima$2026$01$02$N.pdf\", \"tipoFirma\": \"1\"}","sender":"","destination":"APPCLIENT","accion":"EJECUTAR_FIRMA","nrOperacion":"1000006"}"#).await;
    assert_eq!(r["accion"], "EJECUTAR_FIRMA");
    assert_eq!(r["error"], "0", "{r}");
    let hoja = raiz
        .join("TEMP")
        .join("R00456.12345678$HOJA DE ENVIO$000789-2026-OFIC!ENTIDAD$Lima$2026$01$02$N.pdf");
    assert_eq!(std::fs::read(&hoja).unwrap(), PDF);
    assert_eq!(entorno.abiertos.lock().unwrap().last().unwrap(), &hoja);

    let r = pagina.peticion(r#"{"message":"{\"rutaDoc\": \"TEMP|R00456.12345678$HOJA DE ENVIO$000789-2026-OFIC!ENTIDAD$Lima$2026$01$02$N[NF].pdf\",\"verBloqueo\": false}","sender":"","destination":"APPCLIENT","accion":"VERIFICAR_EXISTE_DOC","nrOperacion":"1000007"}"#).await;
    assert_eq!(r["message"], "NO");
    let r = pagina.peticion(r#"{"message":"{\"rutaDoc\": \"TEMP|R00456.12345678$HOJA DE ENVIO$000789-2026-OFIC!ENTIDAD$Lima$2026$01$02$N.pdf\",\"verBloqueo\": false}","sender":"","destination":"APPCLIENT","accion":"VERIFICAR_EXISTE_DOC","nrOperacion":"1000008"}"#).await;
    assert_eq!(r["message"], "SI");
    let r = pagina.peticion(r#"{"message":"{\"urlDoc\": \"documento?accion=cargaDoc&nuAnn=2026&nuEmi=0000002222&nuSec=11112222&sinGlosa=1\", \"rutaDoc\": \"TEMP|R00456.12345678$HOJA DE ENVIO$000789-2026-OFIC!ENTIDAD$Lima$2026$01$02$N.pdf\"}","sender":"","destination":"APPCLIENT","accion":"CARGAR_DOCUMENTO","nrOperacion":"1000009"}"#).await;
    assert_eq!(r["error"], "0");
    assert_eq!(subidas.0.lock().unwrap().last().unwrap().2, PDF);

    // 5. Verificación con bloqueo.
    let r = pagina.peticion(r#"{"message":"{\"rutaDoc\": \"2026|MEMORANDO-R00123-2026-OFIC.docx\",\"verBloqueo\": true}","accion":"VERIFICAR_EXISTE_DOC","nrOperacion":"5"}"#).await;
    assert_eq!(r["message"], "BNO");

    // 6. Seguridad: rutas fuera de la carpeta.
    let r = pagina.peticion(r#"{"message":"{\"urlDoc\": \"reporte?x=1\", \"rutaDoc\": \"..|..|fuera.pdf\"}","accion":"VER_DOCUMENTO","nrOperacion":"6"}"#).await;
    assert_eq!(r["error"], "1");
    assert!(!carpeta.path().join("fuera.pdf").exists());
    let r = pagina.peticion(r#"{"message":"{\"rutaDoc\": \"..|..|..|etc|hosts\",\"verBloqueo\": false}","accion":"VERIFICAR_EXISTE_DOC","nrOperacion":"7"}"#).await;
    assert_eq!(r["message"], "NO");

    // 7. Abrir desde el equipo: solo tipos de documento.
    std::fs::write(raiz.join("2026").join("malo.command"), b"#!/bin/sh").unwrap();
    let r = pagina.peticion(r#"{"message":"{\"rutaDoc\": \"2026|malo.command\"}","accion":"ABRIR_DOCUMENTO_PC","nrOperacion":"8"}"#).await;
    assert_eq!(r["error"], "1");
    let r = pagina.peticion(r#"{"message":"{\"rutaDoc\": \"2026|MEMORANDO-R00123-2026-OFIC.docx\"}","accion":"ABRIR_DOCUMENTO_PC","nrOperacion":"9"}"#).await;
    assert_eq!(r["error"], "0");
    assert_eq!(r["message"], "OK");

    // 8. Respuesta de texto del servidor (application/std) al generar.
    let r = pagina.peticion(r#"{"message":"{\"urlDoc\": \"documento?accion=mensaje\", \"rutaDoc\": \"2026|NUEVO.docx\", \"remplazaArchivo\": false}","accion":"GENERAR_DOCUMENTO","nrOperacion":"10"}"#).await;
    assert_eq!(r["error"], "1");
    assert_eq!(r["message"], "Documento no disponible");

    // 8b. Ruta "null" (el SGD no generó el nombre): se rechaza y no se crea nada.
    let r = pagina.peticion(r#"{"message":"{\"urlDoc\": \"reporte?coReporte=1000000002.pdf\", \"rutaDoc\": \"null\", \"tipoFirma\": \"1\"}","accion":"EJECUTAR_FIRMA","nrOperacion":"12"}"#).await;
    assert_eq!(r["error"], "1");
    assert_eq!(r["message"], "El SGD no envió el nombre del documento");
    assert!(!raiz.join("null").exists());

    // 9. Subida masiva.
    let r = pagina.peticion(r#"{"messageCD":[{"urlDoc":"documento?accion=cargaDoc&a=1","rutaDoc":"2026|MEMORANDO-R00123-2026-OFIC.docx"},{"urlDoc":"documento?accion=cargaDoc&a=2","rutaDoc":"2026|NO-EXISTE.pdf"}],"sender":"","destination":"APPCLIENT","accion":"CARGAR_DOCUMENTO_MASIVO","message":"CARGAR_DOCUMENTO_MASIVO","nrOperacion":11}"#).await;
    assert_eq!(r["nrOperacion"], "11");
    assert_eq!(r["error"], "1");
    assert_eq!(r["messageMR"][0]["message"], "11112222");
    assert_eq!(r["messageMR"][1]["message"], "ERROR");

    // 10. TERMINATE_APP cierra la sesión.
    pagina
        .enviar(r#"{"message":null,"sender":"","destination":"APPCLIENT","accion":"TERMINATE_APP","nrOperacion":"null"}"#)
        .await;
    tokio::time::timeout(Duration::from_secs(10), tarea)
        .await
        .expect("la sesión no terminó")
        .unwrap()
        .unwrap();
}

#[tokio::test]
async fn rechaza_servidores_fuera_de_la_lista_configurada() {
    nucleo::registro::fijar_carpeta(None);
    let restringida = || Config {
        servidores_permitidos: vec!["sgd.ejemplo.gob.pe".into()],
        confirmar_servidores_nuevos: false,
        ..Config::default()
    };
    let enlace = nucleo::analizar_enlace(
        "Tramitedoc:accion=TraDoc?ws=wss://atacante.example/chat/1/?urlBase=https://sgd.ejemplo.gob.pe/sgd/?rutaPri=",
    )
    .unwrap();
    let r = nucleo::ejecutar_enlace(enlace, restringida(), Arc::new(EntornoPrueba::default())).await;
    assert!(matches!(r, Err(nucleo::Error::NoPermitido(_))), "{r:?}");

    let enlace = nucleo::analizar_enlace(
        "Tramitedoc:accion=TraDoc?ws=wss://sgd.ejemplo.gob.pe/chat/1/?urlBase=https://atacante.example/?rutaPri=",
    )
    .unwrap();
    let r = nucleo::ejecutar_enlace(enlace, restringida(), Arc::new(EntornoPrueba::default())).await;
    assert!(matches!(r, Err(nucleo::Error::NoPermitido(_))), "{r:?}");
}

#[tokio::test]
async fn por_omision_rechaza_conexiones_sin_cifrar() {
    nucleo::registro::fijar_carpeta(None);
    let enlace = nucleo::analizar_enlace(
        "Tramitedoc:accion=TraDoc?ws=ws://sgd.cualquiera.pe/chat/1/?urlBase=https://sgd.cualquiera.pe/sgd/?rutaPri=",
    )
    .unwrap();
    let r = nucleo::ejecutar_enlace(enlace, Config::default(), Arc::new(EntornoPrueba::default())).await;
    assert!(matches!(r, Err(nucleo::Error::NoPermitido(_))), "{r:?}");
}

fn config_con_aviso(carpeta: &Path) -> Config {
    Config {
        carpeta_documentos: Some(carpeta.join("TDOCUMENTOS")),
        ruta_aprobados: Some(carpeta.join("servidores_aprobados.txt")),
        permitir_sin_cifrar: true,
        ..Config::default()
    }
}

#[tokio::test]
async fn servidor_nuevo_aprobado_se_recuerda() {
    nucleo::registro::fijar_carpeta(None);
    let (puerto, mut rx, _) = servidor_simulado().await;
    let carpeta = tempfile::tempdir().unwrap();
    let enlace = format!(
        "Tramitedoc:accion=TraDoc?ws=ws://127.0.0.1:{puerto}/sgdwsserver/chat/abc/?urlBase=http://127.0.0.1:{puerto}/sgd/?rutaPri="
    );
    let entorno = Arc::new(EntornoPrueba {
        acepta: true,
        ..Default::default()
    });

    for _ in 0..2 {
        let tarea = tokio::spawn(nucleo::ejecutar_enlace(
            nucleo::analizar_enlace(&enlace).unwrap(),
            config_con_aviso(carpeta.path()),
            entorno.clone(),
        ));
        let socket = tokio::time::timeout(Duration::from_secs(10), rx.recv())
            .await
            .expect("no se conectó")
            .unwrap();
        let mut pagina = Pagina { socket };
        pagina.enviar(r#"{"message":null,"accion":"TERMINATE_APP","nrOperacion":"x"}"#).await;
        tarea.await.unwrap().unwrap();
    }
    // Se preguntó una sola vez, por el servidor (ws y urlBase comparten servidor).
    assert_eq!(*entorno.preguntas.lock().unwrap(), vec![vec!["127.0.0.1".to_string()]]);
    let guardado = std::fs::read_to_string(carpeta.path().join("servidores_aprobados.txt")).unwrap();
    assert!(guardado.lines().any(|l| l == "127.0.0.1"), "{guardado}");
}

#[tokio::test]
async fn servidor_nuevo_rechazado_no_se_conecta() {
    nucleo::registro::fijar_carpeta(None);
    let (puerto, mut rx, _) = servidor_simulado().await;
    let carpeta = tempfile::tempdir().unwrap();
    let enlace = nucleo::analizar_enlace(&format!(
        "Tramitedoc:accion=TraDoc?ws=ws://127.0.0.1:{puerto}/sgdwsserver/chat/abc/?urlBase=http://127.0.0.1:{puerto}/sgd/?rutaPri="
    ))
    .unwrap();
    let entorno = Arc::new(EntornoPrueba::default()); // rechaza
    let r = nucleo::ejecutar_enlace(enlace, config_con_aviso(carpeta.path()), entorno.clone()).await;
    assert!(matches!(r, Err(nucleo::Error::NoPermitido(_))), "{r:?}");
    assert_eq!(entorno.preguntas.lock().unwrap().len(), 1);
    assert!(rx.try_recv().is_err(), "no debía conectarse");
    assert!(!carpeta.path().join("servidores_aprobados.txt").exists());
    // Tampoco se crea la carpeta de documentos.
    assert!(!carpeta.path().join("TDOCUMENTOS").exists());
}

#[tokio::test]
async fn sin_confirmacion_se_rechaza_sin_preguntar() {
    nucleo::registro::fijar_carpeta(None);
    let carpeta = tempfile::tempdir().unwrap();
    let config = Config {
        confirmar_servidores_nuevos: false,
        ..config_con_aviso(carpeta.path())
    };
    let enlace = nucleo::analizar_enlace(
        "Tramitedoc:accion=TraDoc?ws=wss://sgd.nuevo.gob.pe/chat/1/?urlBase=https://sgd.nuevo.gob.pe/sgd/?rutaPri=",
    )
    .unwrap();
    let entorno = Arc::new(EntornoPrueba {
        acepta: true,
        ..Default::default()
    });
    let r = nucleo::ejecutar_enlace(enlace, config, entorno.clone()).await;
    assert!(matches!(r, Err(nucleo::Error::NoPermitido(_))), "{r:?}");
    assert!(entorno.preguntas.lock().unwrap().is_empty());
}

/// Un servidor permitido no puede desviar una descarga o una subida a otro que no lo está.
#[tokio::test]
async fn no_sigue_redirecciones_a_otros_servidores() {
    use nucleo::http::{ClienteSgd, SiExiste};
    let (puerto, _rx, _) = servidor_simulado().await;
    let carpeta = tempfile::tempdir().unwrap();
    let config = Config {
        servidores_permitidos: vec!["127.0.0.1".into()],
        ruta_aprobados: Some(carpeta.path().join("aprobados.txt")),
        permitir_sin_cifrar: true,
        ..Config::default()
    };
    let cliente = ClienteSgd::nuevo(&format!("http://127.0.0.1:{puerto}/sgd/"), config).unwrap();
    for (servidor, llega) in [("127.0.0.1", true), ("localhost", false)] {
        let destino = carpeta.path().join(format!("{servidor}.pdf"));
        let url = format!("redirige?a=http://{servidor}:{puerto}/sgd/reporte");
        let r = cliente.descargar(&url, &destino, SiExiste::Reemplazar).await;
        assert_eq!((r.es_ok(), destino.exists()), (llega, llega), "{servidor}: {r:?}");
    }
}

/// El corte se induce soltando la conexión sin despedirse, como cuando falla la red.
#[tokio::test]
async fn los_cortes_se_avisan_con_palabras_claras() {
    nucleo::registro::fijar_carpeta(None);
    let (puerto, mut rx, _) = servidor_simulado().await;
    let carpeta = tempfile::tempdir().unwrap();
    let entorno = Arc::new(EntornoPrueba { acepta: true, ..Default::default() });
    let ejecutar = |puerto: u16| {
        let enlace = nucleo::analizar_enlace(&format!(
            "Tramitedoc:accion=TraDoc?ws=ws://127.0.0.1:{puerto}/sgdwsserver/chat/abc/?urlBase=http://127.0.0.1:{puerto}/sgd/?rutaPri="
        ))
        .unwrap();
        tokio::spawn(nucleo::ejecutar_enlace(enlace, config_con_aviso(carpeta.path()), entorno.clone()))
    };

    let tarea = ejecutar(puerto);
    drop(tokio::time::timeout(Duration::from_secs(10), rx.recv()).await.expect("no se conectó"));
    let e = tarea.await.unwrap().unwrap_err();
    assert_eq!(e.aviso().0, "Se perdió la conexión con el SGD", "{e}");
    assert_eq!(e.aviso().1, "Para volver a conectarse, cierre sesión en el SGD y entre de nuevo.");

    // Un puerto donde nadie atiende.
    let libre = std::net::TcpListener::bind("127.0.0.1:0").unwrap().local_addr().unwrap().port();
    let e = ejecutar(libre).await.unwrap().unwrap_err();
    assert_eq!(e.aviso().0, "No se pudo conectar con el SGD", "{e}");
}

/// Plazos cortos, para no esperar los de verdad.
const PLAZOS: nucleo::Plazos = nucleo::Plazos { servidor: Duration::from_secs(1), relevo: Duration::from_secs(1) };

type Sesion = tokio::task::JoinHandle<Result<(), nucleo::Error>>;

async fn abrir_sesion(
    puerto: u16,
    canal: &str,
    carpeta: &Path,
    rx: &mut mpsc::Receiver<axum::extract::ws::WebSocket>,
) -> (Sesion, axum::extract::ws::WebSocket) {
    let enlace = nucleo::analizar_enlace(&format!(
        "Tramitedoc:accion=TraDoc?ws=ws://127.0.0.1:{puerto}/sgdwsserver/chat/{canal}/?urlBase=http://127.0.0.1:{puerto}/sgd/?rutaPri="
    ))
    .unwrap();
    let entorno = Arc::new(EntornoPrueba { acepta: true, ..Default::default() });
    let tarea = tokio::spawn(nucleo::ejecutar_con_plazos(enlace, config_con_aviso(carpeta), entorno, PLAZOS));
    let socket = tokio::time::timeout(Duration::from_secs(10), rx.recv()).await.expect("no se conectó").unwrap();
    (tarea, socket)
}

/// El servidor deja de contestar sin cerrar la conexión: nadie informa del corte.
#[tokio::test]
async fn nota_que_la_conexion_murio_sin_avisar() {
    nucleo::registro::fijar_carpeta(None);
    let (puerto, mut rx, _) = servidor_simulado().await;
    let carpeta = tempfile::tempdir().unwrap();
    let (tarea, mut socket) = abrir_sesion(puerto, "a", carpeta.path(), &mut rx).await;

    // Contesta dos comprobaciones (lo hace la biblioteca al leer) y después deja de leer.
    for _ in 0..3 {
        let m = tokio::time::timeout(Duration::from_secs(10), socket.recv()).await.expect("no comprueba");
        assert!(matches!(m, Some(Ok(WsMsg::Ping(_)))), "{m:?}");
    }
    let e = tokio::time::timeout(Duration::from_secs(10), tarea).await.expect("no lo notó").unwrap().unwrap_err();
    assert!(matches!(e, nucleo::Error::SinRespuesta), "{e}");
    assert_eq!(e.aviso().0, "Se perdió la conexión con el SGD");
    drop(socket);
}

/// Si un servidor nunca contesta a las comprobaciones, no significa que la conexión murió.
#[tokio::test]
async fn conserva_la_conexion_si_el_servidor_no_admite_comprobaciones() {
    nucleo::registro::fijar_carpeta(None);
    let (puerto, mut rx, _) = servidor_simulado().await;
    let carpeta = tempfile::tempdir().unwrap();
    let (tarea, socket) = abrir_sesion(puerto, "a", carpeta.path(), &mut rx).await;
    tokio::time::sleep(PLAZOS.servidor * 5).await;
    assert!(!tarea.is_finished());
    tarea.abort();
    drop(socket);
}

/// Al volver a entrar al SGD, la sesión abandonada se cierra; otra página abierta, no.
#[tokio::test]
async fn una_sesion_nueva_cierra_solo_las_abandonadas() {
    nucleo::registro::fijar_carpeta(None);
    let (puerto, mut rx, _) = servidor_simulado().await;
    let carpeta = tempfile::tempdir().unwrap();

    let (abandonada, mut muda) = abrir_sesion(puerto, "abandonada", carpeta.path(), &mut rx).await;
    let muda = tokio::spawn(async move { while let Some(Ok(_)) = muda.recv().await {} });
    let (abierta, mut otra) = abrir_sesion(puerto, "abierta", carpeta.path(), &mut rx).await;
    let otra = tokio::spawn(async move {
        while let Some(Ok(m)) = otra.recv().await {
            if matches!(&m, WsMsg::Text(t) if t.contains("TERMINATE_APP")) {
                let r = r#"{"message":null,"sender":"","destination":"APPCLIENT","accion":"CONTINUE_APP","nrOperacion":"1"}"#;
                otra.send(WsMsg::Text(r.into())).await.unwrap();
            }
        }
    });
    tokio::time::timeout(Duration::from_secs(10), abandonada).await.expect("no se cerró").unwrap().unwrap();

    let (nueva, mut pagina) = abrir_sesion(puerto, "nueva", carpeta.path(), &mut rx).await;
    let pagina = tokio::spawn(async move { while let Some(Ok(_)) = pagina.recv().await {} });
    tokio::time::sleep(PLAZOS.relevo * 3).await;
    assert!(!abierta.is_finished(), "cerró una página abierta");
    assert!(!nueva.is_finished());
    for t in [abierta, nueva] {
        t.abort();
    }
    for t in [muda, otra, pagina] {
        t.abort();
    }
}
