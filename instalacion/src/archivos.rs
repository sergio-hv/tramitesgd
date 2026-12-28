//! Borrado y copia de archivos, separados del sistema para poder probarlos.

use std::io::{self, Read, Write};
use std::path::{Path, PathBuf};

/// Carpeta de documentos predeterminada. No se borra nunca, esté donde esté.
const DOCUMENTOS: &str = "TDOCUMENTOS";

/// Copia `origen` en `destino` avisando del avance (0 a 100). `seguir` devuelve `false`
/// para cancelar: en ese caso no queda ningún archivo a medias.
///
/// Se escribe con otro nombre y se cambia al final, así que `destino` está siempre
/// completo: es el anterior o el nuevo. `antes` se llama justo antes de ese cambio,
/// cuando ya no se puede cancelar.
pub fn copiar(
    origen: &mut dyn Read,
    total: u64,
    destino: &Path,
    avance: &mut dyn FnMut(u8),
    seguir: &dyn Fn() -> bool,
    antes: &mut dyn FnMut(),
) -> io::Result<()> {
    let parcial = destino.with_extension("nuevo");
    let r = (|| {
        let mut f = std::fs::File::create(&parcial)?;
        let mut bloque = vec![0u8; 256 * 1024];
        let mut hecho = 0u64;
        loop {
            if !seguir() {
                return Err(io::Error::new(io::ErrorKind::Interrupted, "cancelado"));
            }
            let n = origen.read(&mut bloque)?;
            if n == 0 {
                break;
            }
            f.write_all(&bloque[..n])?;
            hecho += n as u64;
            avance((hecho.min(total) * 100 / total.max(1)) as u8);
        }
        if hecho != total {
            return Err(io::Error::new(io::ErrorKind::UnexpectedEof, "el instalador está incompleto"));
        }
        f.sync_all()?;
        drop(f);
        antes();
        std::fs::rename(&parcial, destino)
    })();
    if r.is_err() {
        let _ = std::fs::remove_file(&parcial);
    }
    r
}

/// Borra `carpeta` con su contenido, salvo la carpeta de documentos.
///
/// Conserva `documentos` y cualquier carpeta llamada TDOCUMENTOS, con todo lo que
/// tengan dentro. No entra en enlaces a otras carpetas: quita el enlace, no su destino.
/// Devuelve `true` si no quedó nada.
pub fn borrar_arbol(carpeta: &Path, documentos: Option<&Path>) -> bool {
    if es_protegida(carpeta, documentos) {
        return false;
    }
    let Ok(lista) = std::fs::read_dir(carpeta) else {
        return !carpeta.exists();
    };
    let mut vacia = true;
    for e in lista.flatten() {
        let ruta = e.path();
        let quitado = match std::fs::symlink_metadata(&ruta) {
            Ok(m) if es_enlace(&m) => {
                std::fs::remove_file(&ruta).or_else(|_| std::fs::remove_dir(&ruta)).is_ok()
            }
            Ok(m) if m.is_dir() => borrar_arbol(&ruta, documentos),
            // Un documento suelto en la carpeta elegida ya está protegido por su carpeta.
            Ok(_) => std::fs::remove_file(&ruta).is_ok(),
            Err(_) => false,
        };
        vacia &= quitado;
    }
    vacia && std::fs::remove_dir(carpeta).is_ok()
}

fn es_enlace(m: &std::fs::Metadata) -> bool {
    #[cfg(windows)]
    {
        // Incluye los puntos de unión (junctions), que `is_symlink` no detecta.
        use std::os::windows::fs::MetadataExt;
        m.file_attributes() & 0x400 != 0
    }
    #[cfg(not(windows))]
    m.file_type().is_symlink()
}

fn es_protegida(carpeta: &Path, documentos: Option<&Path>) -> bool {
    let llamada = carpeta
        .file_name()
        .is_some_and(|n| n.to_string_lossy().eq_ignore_ascii_case(DOCUMENTOS));
    llamada || documentos.is_some_and(|d| normal(d) == normal(carpeta))
}

fn normal(p: &Path) -> PathBuf {
    let p = std::fs::canonicalize(p).unwrap_or_else(|_| p.to_path_buf());
    if cfg!(windows) {
        PathBuf::from(p.to_string_lossy().to_lowercase())
    } else {
        p
    }
}

#[cfg(test)]
mod pruebas {
    use super::*;

    fn carpeta(nombre: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!("tsgd-{nombre}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(&d).unwrap();
        d
    }

    fn escribir(p: PathBuf) -> PathBuf {
        std::fs::create_dir_all(p.parent().unwrap()).unwrap();
        std::fs::write(&p, "x").unwrap();
        p
    }

    #[test]
    fn borra_todo_lo_que_no_es_de_documentos() {
        let d = carpeta("todo");
        escribir(d.join("config.toml"));
        escribir(d.join("logs/a/b.log"));
        assert!(borrar_arbol(&d, None));
        assert!(!d.exists());
        assert!(borrar_arbol(&d, None), "una carpeta que no existe ya está borrada");
    }

    #[test]
    fn conserva_la_carpeta_de_documentos() {
        let d = carpeta("docs");
        escribir(d.join("config.toml"));
        let normal = escribir(d.join("x/TDocumentos/TEMP/carta.docx"));
        let elegida = escribir(d.join("Mis papeles/informe.pdf"));
        assert!(!borrar_arbol(&d, Some(&d.join("Mis papeles"))));
        assert!(normal.exists() && elegida.exists());
        assert!(!d.join("config.toml").exists());
        let _ = std::fs::remove_dir_all(d);
    }

    #[test]
    fn si_la_carpeta_elegida_es_la_que_se_borra_no_toca_nada() {
        let d = carpeta("misma");
        let f = escribir(d.join("informe.pdf"));
        assert!(!borrar_arbol(&d, Some(&d)));
        assert!(f.exists());
        let _ = std::fs::remove_dir_all(d);
    }

    #[cfg(unix)]
    #[test]
    fn no_sigue_enlaces() {
        let d = carpeta("enlace");
        let fuera = carpeta("fuera");
        let f = escribir(fuera.join("importante.txt"));
        std::os::unix::fs::symlink(&fuera, d.join("enlace")).unwrap();
        assert!(borrar_arbol(&d, None));
        assert!(f.exists());
        let _ = std::fs::remove_dir_all(fuera);
    }

    #[test]
    fn copiar_completo_cancelado_e_incompleto() {
        let d = carpeta("copiar");
        let destino = d.join("p.exe");
        std::fs::write(&destino, "anterior").unwrap();
        let datos = vec![7u8; 700_000];

        assert!(copiar(&mut &datos[..], 700_000, &destino, &mut |_| {}, &|| false, &mut || {}).is_err());
        assert!(copiar(&mut &datos[..9], 700_000, &destino, &mut |_| {}, &|| true, &mut || {}).is_err());
        assert_eq!(std::fs::read(&destino).unwrap(), b"anterior");
        assert!(!d.join("p.nuevo").exists());

        let mut ultimo = 0;
        copiar(&mut &datos[..], 700_000, &destino, &mut |p| ultimo = p, &|| true, &mut || {}).unwrap();
        assert_eq!(ultimo, 100);
        assert_eq!(std::fs::read(&destino).unwrap(), datos);
        let _ = std::fs::remove_dir_all(d);
    }
}
