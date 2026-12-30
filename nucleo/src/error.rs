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
    #[error("no se pudo conectar: {0}")]
    Conexion(Box<tokio_tungstenite::tungstenite::Error>),
    #[error("error WebSocket: {0}")]
    WebSocket(Box<tokio_tungstenite::tungstenite::Error>),
    #[error("el servidor dejó de responder")]
    SinRespuesta,
    #[error("error de JSON: {0}")]
    Json(#[from] serde_json::Error),
    #[error("{0}")]
    Otro(String),
}

impl Error {
    /// Título y texto para el usuario. El detalle técnico queda en el registro.
    ///
    /// No basta con recargar la página: el SGD solo pide la conexión al iniciar la sesión.
    pub fn aviso(&self) -> (&'static str, String) {
        match self {
            Error::WebSocket(_) | Error::SinRespuesta => (
                "Se perdió la conexión con el SGD",
                "Para volver a conectarse, cierre sesión en el SGD y entre de nuevo.".into(),
            ),
            Error::Conexion(_) => (
                "No se pudo conectar con el SGD",
                "Compruebe su conexión a internet, cierre sesión en el SGD y entre de nuevo.".into(),
            ),
            otro => ("Se interrumpió la conexión con el SGD", otro.to_string()),
        }
    }
}

pub type Resultado<T> = std::result::Result<T, Error>;

impl From<tokio_tungstenite::tungstenite::Error> for Error {
    fn from(e: tokio_tungstenite::tungstenite::Error) -> Self {
        Error::WebSocket(Box::new(e))
    }
}
