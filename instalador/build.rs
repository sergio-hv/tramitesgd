//! Mete en el instalador el programa ya compilado, comprimido.
//!
//! `TRAMITESGD_EXE` es la ruta de `tramitesgd.exe`. Sin ella el instalador se compila
//! igual (para revisar el código), pero al abrirlo avisa que no contiene el programa.

use std::io::Write;
use std::path::PathBuf;

fn main() {
    // En los demás sistemas solo se compila un aviso (ver src/main.rs).
    if std::env::var_os("CARGO_CFG_WINDOWS").is_none() {
        return;
    }
    println!("cargo:rerun-if-env-changed=TRAMITESGD_EXE");
    let salida = PathBuf::from(std::env::var_os("OUT_DIR").unwrap());
    let programa = match std::env::var_os("TRAMITESGD_EXE") {
        Some(ruta) => {
            println!("cargo:rerun-if-changed={}", ruta.to_string_lossy());
            std::fs::read(&ruta).unwrap_or_else(|e| panic!("TRAMITESGD_EXE: {}: {e}", ruta.to_string_lossy()))
        }
        None => {
            println!("cargo:warning=Falta TRAMITESGD_EXE: el instalador no contendrá el programa.");
            Vec::new()
        }
    };
    let mut z = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::best());
    z.write_all(&programa).unwrap();
    std::fs::write(salida.join("programa.gz"), z.finish().unwrap()).unwrap();
    std::fs::write(salida.join("tamano.txt"), programa.len().to_string()).unwrap();

    tauri_build::build()
}
