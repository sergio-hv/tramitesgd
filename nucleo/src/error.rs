use thiserror::Error as ThisError;

#[derive(Debug, ThisError)]
pub enum Error {
    #[error("enlace no válido: {0}")]
    Enlace(String),
    #[error("dirección no permitida: {0}")]
    NoPermitido(String),
    #[error("ruta no válida: {0}")]
    Ruta(String),
    #[error("error de E/S: {0}")]
    Es(#[from] std::io::Error),
    #[error("error HTTP: {0}")]
    Http(#[from] reqwest::Error),
    #[error("error WebSocket: {0}")]
    WebSocket(Box<tokio_tungstenite::tungstenite::Error>),
    #[error("error de JSON: {0}")]
    Json(#[from] serde_json::Error),
    #[error("{0}")]
    Otro(String),
}

pub type Resultado<T> = std::result::Result<T, Error>;

impl From<tokio_tungstenite::tungstenite::Error> for Error {
    fn from(e: tokio_tungstenite::tungstenite::Error) -> Self {
        Error::WebSocket(Box::new(e))
    }
}
