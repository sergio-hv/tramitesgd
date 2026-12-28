fn main() {
    #[cfg(target_os = "macos")]
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("macos") {
        ventanas_de_macos();
    }
    tauri_build::build()
}

/// Compila las ventanas de SwiftUI (`src/ventanas/Ventanas.swift`) y las une al ejecutable:
/// son parte del mismo programa.
#[cfg(target_os = "macos")]
fn ventanas_de_macos() {
    use std::path::{Path, PathBuf};
    use std::process::Command;

    const FUENTE: &str = "src/ventanas/Ventanas.swift";
    println!("cargo:rerun-if-changed={FUENTE}");
    println!("cargo:rerun-if-env-changed=MACOSX_DEPLOYMENT_TARGET");

    let xcrun = |args: &[&str]| {
        let r = Command::new("xcrun").args(args).output().expect("faltan las herramientas de Xcode");
        assert!(r.status.success(), "xcrun: {}", String::from_utf8_lossy(&r.stderr));
        String::from_utf8(r.stdout).unwrap().trim().to_string()
    };
    let sdk = xcrun(&["--sdk", "macosx", "--show-sdk-path"]);
    let swiftc = xcrun(&["--find", "swiftc"]);
    let procesador = match std::env::var("CARGO_CFG_TARGET_ARCH").unwrap().as_str() {
        "aarch64" => "arm64",
        otro => otro,
    }
    .to_string();
    let minima = std::env::var("MACOSX_DEPLOYMENT_TARGET").unwrap_or_else(|_| "11.0".into());
    let salida = PathBuf::from(std::env::var_os("OUT_DIR").unwrap());

    let estado = Command::new(&swiftc)
        .args(["-parse-as-library", "-emit-library", "-static", "-O", "-swift-version", "5"])
        .args(["-module-name", "Ventanas", "-sdk", &sdk])
        .args(["-target", &format!("{procesador}-apple-macosx{minima}")])
        .arg("-o")
        .arg(salida.join("libventanas.a"))
        .arg(FUENTE)
        .status()
        .expect("no se pudo ejecutar swiftc");
    assert!(estado.success(), "no se compilaron las ventanas de macOS");

    println!("cargo:rustc-link-search=native={}", salida.display());
    println!("cargo:rustc-link-lib=static=ventanas");
    for marco in ["AppKit", "SwiftUI", "Combine"] {
        println!("cargo:rustc-link-lib=framework={marco}");
    }
    // Biblioteca de Swift: la del sistema y las de compatibilidad del compilador.
    println!("cargo:rustc-link-search=native={sdk}/usr/lib/swift");
    if let Some(usr) = Path::new(&swiftc).parent().and_then(Path::parent) {
        println!("cargo:rustc-link-search=native={}", usr.join("lib/swift/macosx").display());
    }
    // Dónde están las bibliotecas de Swift que macOS busca con “@rpath”: sin esto no las
    // encuentra, y el programa se cierra al llamar a una de sus funciones.
    println!("cargo:rustc-link-arg=-Wl,-rpath,/usr/lib/swift");
    // Funciones de apoyo de clang: SwiftUI consulta con ellas la versión del sistema. Rust trae
    // las suyas, pero la optimización final (LTO) las descarta porque solo las usa Swift.
    let recursos = xcrun(&["clang", "-print-resource-dir"]);
    let apoyo = Path::new(&recursos).join("lib/darwin/libclang_rt.osx.a");
    assert!(apoyo.exists(), "no se encontró {}", apoyo.display());
    println!("cargo:rustc-link-arg={}", apoyo.display());
}
