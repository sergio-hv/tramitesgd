#!/bin/sh
# Compila el núcleo en Rust (carpeta movil-ios) para el destino de la compilación de
# Xcode y deja la biblioteca donde la busca el enlazador. Lo llama la fase “Núcleo en
# Rust” del proyecto.
set -eu

export PATH="$HOME/.cargo/bin:$PATH"
if ! command -v cargo >/dev/null 2>&1; then
    echo "error: No se encontró cargo. Instale Rust con rustup (vea ios/LEEME.md)."
    exit 1
fi

case "$PLATFORM_NAME" in
    iphoneos) DESTINO=aarch64-apple-ios ;;
    iphonesimulator) DESTINO=aarch64-apple-ios-sim ;;
    *) echo "error: Plataforma no compatible: $PLATFORM_NAME"; exit 1 ;;
esac

if [ "$CONFIGURATION" = "Release" ]; then
    PERFIL=release
    set -- --release
else
    PERFIL=debug
    set --
fi

cd "$PROJECT_DIR/.."
# Xcode define SDKROOT con el SDK de iOS; los programas de compilación de las
# dependencias, que se ejecutan en la Mac, necesitan el de macOS.
env -u SDKROOT -u LIBRARY_PATH cargo build -p tramitedoc-ios --target "$DESTINO" "$@"

mkdir -p "$TARGET_TEMP_DIR/rust"
cp "target/$DESTINO/$PERFIL/libtramitedoc_ios.a" "$TARGET_TEMP_DIR/rust/libtramitedoc_ios.a"
