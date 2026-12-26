//! Conversión de las rutas que envía el SGD (`2026|NOMBRE.docx`, `TEMP|...pdf`)
//! a rutas locales, siempre dentro de la carpeta de documentos.
//!
//! Se rechaza cualquier ruta absoluta o con `..`, para que el servidor no pueda
//! escribir ni abrir archivos fuera de la carpeta.

use crate::error::{Error, Resultado};
use std::path::{Path, PathBuf};

/// Separadores que usa el SGD: `|` o su forma codificada `%7C`.
fn normalizar(ruta: &str) -> String {
    ruta.replace("%7C", "|")
        .replace("%7c", "|")
        .replace(['\\', '/'], "|")
}

/// Caracteres no admitidos en nombres de archivo de Windows.
#[cfg(windows)]
fn sanear_componente(c: &str) -> String {
    c.chars()
        .map(|ch| match ch {
            '<' | '>' | ':' | '"' | '?' | '*' => '_',
            c if (c as u32) < 32 => '_',
            c => c,
        })
        .collect()
}

#[cfg(not(windows))]
fn sanear_componente(c: &str) -> String {
    c.chars().map(|ch| if ch == '\0' { '_' } else { ch }).collect()
}

/// Devuelve la ruta local de `ruta_sgd` dentro de `raiz`.
pub fn resolver(raiz: &Path, ruta_sgd: &str) -> Resultado<PathBuf> {
    let normal = normalizar(ruta_sgd.trim());
    let mut destino = raiz.to_path_buf();
    let mut partes = 0;
    for componente in normal.split('|') {
        let crudo = componente.trim();
        if crudo == "." || crudo == ".." {
            return Err(Error::Ruta(format!("ruta con '..' no permitida: {ruta_sgd}")));
        }
        let componente = componente.trim_end_matches([' ', '.']).trim_start();
        if componente.is_empty() {
            if partes == 0 {
                // Una ruta que empieza por separador sería absoluta.
                return Err(Error::Ruta(format!("ruta absoluta no permitida: {ruta_sgd}")));
            }
            continue;
        }
        if componente == "." || componente == ".." {
            return Err(Error::Ruta(format!("ruta con '..' no permitida: {ruta_sgd}")));
        }
        if partes == 0 && componente.len() >= 2 && componente.as_bytes()[1] == b':' {
            return Err(Error::Ruta(format!("ruta con unidad no permitida: {ruta_sgd}")));
        }
        destino.push(sanear_componente(componente));
        partes += 1;
    }
    if partes == 0 {
        return Err(Error::Ruta("ruta vacía".into()));
    }
    Ok(destino)
}

/// Ruta para la copia temporal que se sube al servidor:
/// `<carpeta>/<nombre>_<8 dígitos><extensión>`.
pub fn ruta_copia_temporal(original: &Path) -> PathBuf {
    use rand::Rng;
    let numero: u32 = rand::thread_rng().gen_range(0..100_000_000);
    let tallo = original
        .file_stem()
        .map(|s| s.to_string_lossy().into_owned())
        .unwrap_or_default();
    let ext = original
        .extension()
        .map(|e| format!(".{}", e.to_string_lossy()))
        .unwrap_or_default();
    original.with_file_name(format!("{tallo}_{numero}{ext}"))
}

/// Extensiones que se pueden abrir con la aplicación predeterminada del sistema.
/// Evita que el servidor haga abrir ejecutables, guiones, paquetes de aplicación o
/// páginas web (que se abrirían en el navegador y podrían ejecutar JavaScript).
pub const EXTENSIONES_ABRIBLES: &[&str] = &[
    "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "odp", "rtf", "txt",
    "csv", "png", "jpg", "jpeg", "gif", "tif", "tiff", "bmp", "xml", "msg", "eml", "mp3",
    "mp4", "wav",
];

pub fn se_puede_abrir(ruta: &Path) -> bool {
    ruta.extension()
        .map(|e| {
            let e = e.to_string_lossy().to_lowercase();
            EXTENSIONES_ABRIBLES.contains(&e.as_str())
        })
        .unwrap_or(false)
}

#[cfg(test)]
mod pruebas {
    use super::*;

    #[test]
    fn rutas_validas() {
        let raiz = Path::new("/raiz");
        assert_eq!(
            resolver(raiz, "2026|MEMORANDO-R00123-2026-OFIC.docx").unwrap(),
            Path::new("/raiz/2026/MEMORANDO-R00123-2026-OFIC.docx")
        );
        let r = resolver(
            raiz,
            "TEMP|R00456.12345678$HOJA DE ENVIO$000789-2026-OFIC!ENTIDAD$Lima$2026$01$02$N.pdf",
        )
        .unwrap();
        assert_eq!(r.parent().unwrap(), Path::new("/raiz/TEMP"));
        assert!(r.to_string_lossy().ends_with("$N.pdf"));
        assert_eq!(
            resolver(raiz, "2026%7CA.pdf").unwrap(),
            Path::new("/raiz/2026/A.pdf")
        );
    }

    #[test]
    fn rechaza_salidas_de_la_carpeta() {
        let raiz = Path::new("/raiz");
        assert!(resolver(raiz, "..|..|etc|passwd").is_err());
        assert!(resolver(raiz, "|etc|passwd").is_err());
        assert!(resolver(raiz, "/etc/passwd").is_err());
        assert!(resolver(raiz, r"C:\Windows\x.exe").is_err());
        assert!(resolver(raiz, "2026|..|..|x").is_err());
        assert!(resolver(raiz, "").is_err());
    }

    #[test]
    fn extensiones() {
        assert!(se_puede_abrir(Path::new("a/b.PDF")));
        assert!(!se_puede_abrir(Path::new("a/b.app")));
        assert!(!se_puede_abrir(Path::new("a/b.command")));
        assert!(!se_puede_abrir(Path::new("a/b")));
        assert!(!se_puede_abrir(Path::new("a/b.html")));
        assert!(!se_puede_abrir(Path::new("a/b.HTM")));
    }

    #[test]
    fn copia_temporal() {
        let c = ruta_copia_temporal(Path::new("/r/2026/A B.pdf"));
        let n = c.file_name().unwrap().to_string_lossy().into_owned();
        assert!(n.starts_with("A B_") && n.ends_with(".pdf"), "{n}");
        assert_eq!(c.parent().unwrap(), Path::new("/r/2026"));
    }
}
