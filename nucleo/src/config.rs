//! Configuración del programa (archivo `config.toml`).

use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};

/// Qué hacer cuando la página pide firmar (`EJECUTAR_FIRMA`).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize, Serialize, Default)]
#[serde(rename_all = "lowercase")]
pub enum AlFirmar {
    /// Solo descargar el PDF (suficiente para documentos que no requieren firma).
    Nada,
    /// Descargar y abrir el PDF con el visor predeterminado para revisarlo.
    #[default]
    Abrir,
    /// Descargar y ejecutar `comando_firma` (un firmador instalado en el equipo).
    Comando,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(default)]
pub struct Config {
    /// Carpeta de documentos. Por omisión: `<Documentos>/TDOCUMENTOS`.
    pub carpeta_documentos: Option<PathBuf>,
    /// Si es `true`, se usa la ruta `rutaPri` que envía el SGD cuando es una ruta
    /// absoluta válida en este sistema. Por omisión se ignora.
    pub usar_ruta_del_sgd: bool,
    /// Servidores a los que el programa se conecta sin preguntar. `"*"` acepta
    /// cualquiera; `"*.gob.pe"` acepta ese dominio y sus subdominios; otro texto,
    /// solo ese servidor. A esta lista se suman los servidores aprobados por el
    /// usuario (archivo `servidores_aprobados.txt`).
    pub servidores_permitidos: Vec<String>,
    /// Si un servidor no está permitido ni aprobado, preguntar al usuario. Si es
    /// `false`, se rechaza sin preguntar.
    pub confirmar_servidores_nuevos: bool,
    /// Archivo de servidores aprobados (solo para pruebas; por omisión, junto a la
    /// configuración).
    #[serde(skip)]
    pub ruta_aprobados: Option<PathBuf>,
    /// Solo para pruebas: permite `ws://` y `http://` sin cifrar.
    pub permitir_sin_cifrar: bool,
    /// Valor de `swFirma` que se informa al SGD: "O" (FirmaONPE), "R" (ReFirma)
    /// o vacío. El SGD lo usa para generar el nombre del PDF al pulsar “Firmar”:
    /// si va vacío, devuelve el nombre como `null` y no se puede emitir.
    pub sw_firma: Option<String>,
    pub al_firmar: AlFirmar,
    /// Programa y argumentos para firmar. `{parametro}` se reemplaza por la cadena
    /// `tipo@ruta@datos` que recibe el firmador.
    pub comando_firma: Vec<String>,
    /// Minutos sin actividad antes de cerrar una sesión (10 por omisión).
    pub minutos_inactividad: u64,
    /// Mostrar una notificación del sistema cuando una operación falla.
    pub notificar_errores: bool,
    /// Buscar versiones nuevas al iniciar y una vez al día (solo en escritorio y si la
    /// aplicación no viene de una tienda).
    pub buscar_actualizaciones: bool,
}

impl Default for Config {
    fn default() -> Self {
        Config {
            carpeta_documentos: None,
            usar_ruta_del_sgd: false,
            servidores_permitidos: Vec::new(),
            confirmar_servidores_nuevos: true,
            ruta_aprobados: None,
            permitir_sin_cifrar: false,
            sw_firma: Some("O".into()),
            al_firmar: AlFirmar::default(),
            comando_firma: Vec::new(),
            minutos_inactividad: 10,
            notificar_errores: true,
            buscar_actualizaciones: true,
        }
    }
}

pub const PLANTILLA: &str = r#"# Configuración de TramiteSGD
#
# Carpeta donde se guardan los documentos. Si se deja comentado, se usa
# Documentos/TDOCUMENTOS en su carpeta personal. Ejemplo en macOS:
# carpeta_documentos = "/Users/su_usuario/Documents/TDOCUMENTOS"

# Servidores del SGD a los que se permite conectar sin preguntar.
#   []                            -> ninguno: se pregunta por cada servidor nuevo (por omisión)
#   ["*"]                         -> cualquiera, sin preguntar
#   ["*.gob.pe"]                  -> ese dominio y sus subdominios
#   ["sgd.ejemplo.gob.pe", "otro.pe"] -> solo esos servidores
# Los servidores que apruebe desde el aviso se guardan en
# servidores_aprobados.txt (en esta misma carpeta); borre una línea para olvidarlo.
servidores_permitidos = []

# Preguntar antes de conectar con un servidor que no esté en la lista ni aprobado.
# Si es false, esos servidores se rechazan sin preguntar.
confirmar_servidores_nuevos = true

# Valor que se informa al SGD como software de firma instalado.
# "O" = FirmaONPE, "R" = ReFirma. No lo quite: el SGD lo necesita para generar
# el PDF al pulsar "Firmar"; sin él, los documentos no se pueden emitir.
sw_firma = "O"

# Qué hacer cuando la página pide "Firmar":
#   "nada"    -> solo descargar el PDF
#   "abrir"   -> descargarlo y abrirlo para revisarlo (por omisión)
#   "comando" -> descargarlo y ejecutar comando_firma
al_firmar = "abrir"

# Firmador externo (solo si al_firmar = "comando"). {parametro} = "tipo@ruta@datos".
# comando_firma = ["/ruta/al/firmador", "{parametro}"]

# Minutos sin respuesta de la página antes de cerrar la sesión.
minutos_inactividad = 10

# Mostrar una notificación cuando falla una descarga, una subida o la conexión.
notificar_errores = true

# Buscar versiones nuevas de TramiteSGD al iniciar y una vez al día (en GitHub).
# No tiene efecto si la instaló desde una tienda: la actualiza la tienda.
buscar_actualizaciones = true
"#;

/// Valor para [`Config::fijar`].
#[derive(Debug, Clone)]
pub enum Valor {
    Booleano(bool),
    Texto(String),
    /// Quita la clave del archivo (vuelve al valor por omisión).
    Ninguno,
}

impl Config {
    /// Carpeta de configuración: `~/Library/Application Support/TramiteSGD` en macOS,
    /// `%APPDATA%\TramiteSGD` en Windows, `~/.config/TramiteSGD` en Linux.
    pub fn carpeta() -> PathBuf {
        dirs::config_dir()
            .unwrap_or_else(|| PathBuf::from("."))
            .join("TramiteSGD")
    }

    pub fn ruta_archivo() -> PathBuf {
        Self::carpeta().join("config.toml")
    }

    /// Lee la configuración; si no existe, crea el archivo con la plantilla.
    pub fn cargar() -> Self {
        let ruta = Self::ruta_archivo();
        Self::cargar_de(&ruta)
    }

    pub fn cargar_de(ruta: &Path) -> Self {
        match std::fs::read_to_string(ruta) {
            Ok(texto) => match toml::from_str(&texto) {
                Ok(c) => c,
                Err(e) => {
                    crate::registro::escribir(&format!(
                        "Configuración no válida en {}: {e}. Se usan valores por omisión.",
                        ruta.display()
                    ));
                    Config::default()
                }
            },
            Err(_) => {
                if let Some(p) = ruta.parent() {
                    let _ = std::fs::create_dir_all(p);
                }
                let _ = std::fs::write(ruta, PLANTILLA);
                Config::default()
            }
        }
    }

    /// Cambia una clave del archivo de configuración conservando sus comentarios.
    pub fn fijar(clave: &str, valor: Valor) -> std::io::Result<()> {
        Self::fijar_en(&Self::ruta_archivo(), clave, valor)
    }

    pub fn fijar_en(ruta: &Path, clave: &str, valor: Valor) -> std::io::Result<()> {
        use std::io::{Error, ErrorKind};
        let texto = std::fs::read_to_string(ruta).unwrap_or_else(|_| PLANTILLA.to_string());
        let mut doc: toml_edit::DocumentMut = texto
            .parse()
            .map_err(|e| Error::new(ErrorKind::InvalidData, format!("config.toml no válido: {e}")))?;
        let nuevo: Option<toml_edit::Value> = match valor {
            Valor::Booleano(b) => Some(b.into()),
            Valor::Texto(t) => Some(t.into()),
            Valor::Ninguno => None,
        };
        match (nuevo, doc.get_mut(clave).and_then(|i| i.as_value_mut())) {
            // Con los espacios y el comentario que tenga en su línea.
            (Some(mut v), Some(actual)) => {
                *v.decor_mut() = actual.decor().clone();
                *actual = v;
            }
            (Some(v), None) => doc[clave] = toml_edit::value(v),
            (None, _) => {
                doc.remove(clave);
            }
        }
        let nuevo = doc.to_string();
        // Comprueba que el resultado sigue siendo una configuración válida.
        toml::from_str::<Config>(&nuevo)
            .map_err(|e| Error::new(ErrorKind::InvalidData, format!("valor no válido para {clave}: {e}")))?;
        if let Some(p) = ruta.parent() {
            std::fs::create_dir_all(p)?;
        }
        std::fs::write(ruta, nuevo)
    }

    /// Olvida un servidor aprobado: la próxima vez se volverá a preguntar.
    pub fn quitar_servidor_aprobado(&self, host: &str) -> std::io::Result<()> {
        let ruta = self.ruta_servidores_aprobados();
        let host = host.trim().to_ascii_lowercase();
        let texto = match std::fs::read_to_string(&ruta) {
            Ok(t) => t,
            Err(_) => return Ok(()),
        };
        let resto: Vec<&str> = texto
            .lines()
            .filter(|l| l.trim().to_ascii_lowercase() != host)
            .collect();
        let mut salida = resto.join("\n");
        salida.push('\n');
        std::fs::write(&ruta, salida)
    }

    /// Carpeta de documentos efectiva para una sesión.
    pub fn carpeta_documentos(&self, ruta_pri: &str) -> PathBuf {
        if self.usar_ruta_del_sgd && !ruta_pri.trim().is_empty() {
            let decodificada = percent_encoding::percent_decode_str(ruta_pri)
                .decode_utf8_lossy()
                .replace('|', std::path::MAIN_SEPARATOR_STR);
            let p = PathBuf::from(&decodificada);
            if p.is_absolute() {
                return p;
            }
        }
        if let Some(c) = &self.carpeta_documentos {
            return c.clone();
        }
        dirs::document_dir()
            .or_else(|| dirs::home_dir().map(|h| h.join("Documents")))
            .unwrap_or_else(|| PathBuf::from("."))
            .join("TDOCUMENTOS")
    }

    /// `https`/`wss` siempre; `http`/`ws` solo si `permitir_sin_cifrar`.
    pub fn esquema_permitido(&self, url: &url::Url) -> bool {
        match url.scheme() {
            "https" | "wss" => true,
            "http" | "ws" => self.permitir_sin_cifrar,
            _ => false,
        }
    }

    pub fn ruta_servidores_aprobados(&self) -> PathBuf {
        self.ruta_aprobados
            .clone()
            .unwrap_or_else(|| Self::carpeta().join("servidores_aprobados.txt"))
    }

    /// Servidores aprobados por el usuario desde el aviso.
    pub fn servidores_aprobados(&self) -> Vec<String> {
        std::fs::read_to_string(self.ruta_servidores_aprobados())
            .unwrap_or_default()
            .lines()
            .map(|l| l.trim().to_ascii_lowercase())
            .filter(|l| !l.is_empty() && !l.starts_with('#'))
            .collect()
    }

    /// Guarda un servidor como aprobado.
    pub fn aprobar_servidor(&self, host: &str) -> std::io::Result<()> {
        use std::io::Write;
        let ruta = self.ruta_servidores_aprobados();
        if let Some(p) = ruta.parent() {
            std::fs::create_dir_all(p)?;
        }
        let nuevo = !ruta.exists();
        let mut f = std::fs::OpenOptions::new().create(true).append(true).open(&ruta)?;
        if nuevo {
            writeln!(f, "# Servidores aprobados en TramiteSGD. Borre una línea para que vuelva a preguntar.")?;
        }
        writeln!(f, "{}", host.to_ascii_lowercase())
    }

    /// El servidor está en `servidores_permitidos` o fue aprobado.
    pub fn host_permitido(&self, host: &str) -> bool {
        let host = host.to_ascii_lowercase();
        if host.is_empty() {
            return false;
        }
        let coincide = |patron: &str| {
            let patron = patron.trim().to_ascii_lowercase();
            if patron == "*" {
                true
            } else if let Some(dominio) = patron.strip_prefix("*.") {
                host == dominio || host.ends_with(&format!(".{dominio}"))
            } else {
                host == patron
            }
        };
        self.servidores_permitidos.iter().any(|p| coincide(p))
            || self.servidores_aprobados().iter().any(|p| coincide(p))
    }

    pub fn servidor_permitido(&self, url: &url::Url) -> bool {
        self.esquema_permitido(url) && self.host_permitido(url.host_str().unwrap_or(""))
    }
}

#[cfg(test)]
mod pruebas {
    use super::*;

    #[test]
    fn la_plantilla_es_valida() {
        let c: Config = toml::from_str(PLANTILLA).unwrap();
        assert!(c.servidores_permitidos.is_empty());
        assert!(c.confirmar_servidores_nuevos);
        assert_eq!(c.al_firmar, AlFirmar::Abrir);
        assert_eq!(c.minutos_inactividad, 10);
        assert!(c.notificar_errores);
        assert!(c.buscar_actualizaciones);
        assert_eq!(c.sw_firma.as_deref(), Some("O"));
        assert_eq!(Config::default().sw_firma.as_deref(), Some("O"));
    }

    #[test]
    fn asterisco_acepta_cualquier_servidor_cifrado() {
        let c = Config {
            servidores_permitidos: vec!["*".into()],
            ..Config::default()
        };
        assert!(c.servidor_permitido(&"wss://sgd.otra-entidad.gob.pe/chat/1/".parse().unwrap()));
        assert!(c.servidor_permitido(&"https://tramite.municipio.pe/sgd/".parse().unwrap()));
        assert!(!c.servidor_permitido(&"ws://sgd.otra-entidad.gob.pe/".parse().unwrap()));
        assert!(!c.servidor_permitido(&"file:///etc/passwd".parse().unwrap()));
    }

    #[test]
    fn comodin_de_dominio() {
        let c = Config {
            servidores_permitidos: vec!["*.gob.pe".into()],
            ..Config::default()
        };
        assert!(c.servidor_permitido(&"https://sgd.ejemplo.gob.pe/".parse().unwrap()));
        assert!(c.servidor_permitido(&"https://gob.pe/".parse().unwrap()));
        assert!(!c.servidor_permitido(&"https://malogob.pe/".parse().unwrap()));
        assert!(!c.servidor_permitido(&"https://gob.pe.malo.com/".parse().unwrap()));
    }

    #[test]
    fn servidores_aprobados() {
        let dir = std::env::temp_dir().join(format!("td-aprob-{}", std::process::id()));
        let c = Config {
            ruta_aprobados: Some(dir.join("aprobados.txt")),
            ..Config::default()
        };
        let u: url::Url = "https://SGD.Entidad.gob.pe/x".parse().unwrap();
        assert!(!c.servidor_permitido(&u));
        c.aprobar_servidor("sgd.entidad.gob.pe").unwrap();
        assert!(c.servidor_permitido(&u));
        assert!(!c.servidor_permitido(&"https://otra.gob.pe/".parse().unwrap()));
        let _ = std::fs::remove_dir_all(dir);
    }

    #[test]
    fn fijar_conserva_comentarios_y_quitar_servidor() {
        let dir = std::env::temp_dir().join(format!("td-fijar-{}", std::process::id()));
        let ruta = dir.join("config.toml");
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(&ruta, PLANTILLA).unwrap();
        Config::fijar_en(&ruta, "notificar_errores", Valor::Booleano(false)).unwrap();
        Config::fijar_en(&ruta, "carpeta_documentos", Valor::Texto("/tmp/docs".into())).unwrap();
        Config::fijar_en(&ruta, "al_firmar", Valor::Texto("nada".into())).unwrap();
        assert!(Config::fijar_en(&ruta, "al_firmar", Valor::Texto("cualquiera".into())).is_err());
        let c = Config::cargar_de(&ruta);
        assert!(!c.notificar_errores);
        assert_eq!(c.carpeta_documentos.as_deref(), Some(Path::new("/tmp/docs")));
        assert_eq!(c.al_firmar, AlFirmar::Nada);
        let texto = std::fs::read_to_string(&ruta).unwrap();
        assert!(texto.contains("# Servidores del SGD a los que se permite conectar"));
        Config::fijar_en(&ruta, "carpeta_documentos", Valor::Ninguno).unwrap();
        assert!(Config::cargar_de(&ruta).carpeta_documentos.is_none());

        let c = Config { ruta_aprobados: Some(dir.join("aprob.txt")), ..Config::default() };
        c.aprobar_servidor("a.gob.pe").unwrap();
        c.aprobar_servidor("b.gob.pe").unwrap();
        c.quitar_servidor_aprobado("A.gob.pe").unwrap();
        assert_eq!(c.servidores_aprobados(), vec!["b.gob.pe".to_string()]);
        let _ = std::fs::remove_dir_all(dir);
    }

    /// Una configuración escrita a mano en Windows: solo cambia el valor pedido, y lo demás se
    /// lee y se conserva igual.
    #[test]
    fn respeta_lo_que_escribio_el_usuario() {
        let dir = tempfile::tempdir().unwrap();
        let ruta = dir.path().join("config.toml");
        let texto = "# Oficina de Peñaranda\r\n\
            carpeta_documentos = 'C:\\Users\\José Peña\\TDOCUMENTOS'   # la mía\r\n\
            servidores_permitidos = [\r\n  \"sgd.ejemplo.gob.pe\", # principal\r\n  \"*.otro.pe\",\r\n]\r\n\
            minutos_inactividad = 1_0\r\n\
            opcion_de_otra_version = { a = 1 }\r\n\
            al_firmar = \"comando\"\r\n\
            comando_firma = [\"C:\\\\Firma\\\\firmar.exe\", \"{parametro}\"]\r\n\
            notificar_errores = true # avisos\r\n";
        std::fs::write(&ruta, texto).unwrap();
        Config::fijar_en(&ruta, "notificar_errores", Valor::Booleano(false)).unwrap();
        // Al guardar, los finales de línea pasan a ser los de los demás sistemas.
        assert_eq!(
            std::fs::read_to_string(&ruta).unwrap().replace("\r\n", "\n"),
            texto.replace("\r\n", "\n").replace("errores = true #", "errores = false #"),
        );
        let c = Config::cargar_de(&ruta);
        assert_eq!(c.carpeta_documentos.as_deref(), Some(Path::new(r"C:\Users\José Peña\TDOCUMENTOS")));
        assert_eq!(c.servidores_permitidos, ["sgd.ejemplo.gob.pe", "*.otro.pe"]);
        assert_eq!(c.minutos_inactividad, 10);
        assert_eq!(c.al_firmar, AlFirmar::Comando);
        assert_eq!(c.comando_firma, [r"C:\Firma\firmar.exe", "{parametro}"]);
        assert!(!c.notificar_errores);
        assert!(c.buscar_actualizaciones);

        // Una ruta nueva de Windows se escribe de forma que se vuelva a leer igual.
        let nueva = r"D:\nuevo\tramites 'año' 2027";
        Config::fijar_en(&ruta, "carpeta_documentos", Valor::Texto(nueva.into())).unwrap();
        assert_eq!(Config::cargar_de(&ruta).carpeta_documentos.as_deref(), Some(Path::new(nueva)));

        // Un archivo dañado no se toca y se usan los valores por omisión.
        std::fs::write(&ruta, "al_firmar = ").unwrap();
        assert!(Config::fijar_en(&ruta, "notificar_errores", Valor::Booleano(false)).is_err());
        assert_eq!(std::fs::read_to_string(&ruta).unwrap(), "al_firmar = ");
        assert_eq!(Config::cargar_de(&ruta).al_firmar, AlFirmar::Abrir);
    }

    #[test]
    fn servidores() {
        let c = Config {
            servidores_permitidos: vec!["sgd.ejemplo.gob.pe".into()],
            ..Config::default()
        };
        assert!(c.servidor_permitido(&"wss://sgd.ejemplo.gob.pe/x".parse().unwrap()));
        assert!(c.servidor_permitido(&"https://SGD.ejemplo.gob.pe/sgd/".parse().unwrap()));
        assert!(!c.servidor_permitido(&"ws://sgd.ejemplo.gob.pe/x".parse().unwrap()));
        assert!(!c.servidor_permitido(&"https://sgd.ejemplo.gob.pe.malo.com/".parse().unwrap()));
        assert!(!c.servidor_permitido(&"https://otro.gob.pe/".parse().unwrap()));
    }
}
