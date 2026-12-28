#!/bin/bash
# Ejecuta una compilación sin WebKitGTK.
#
#     app/linux/sin-webkit.sh cargo tauri build
#
# Tauri enlaza siempre WebKitGTK, JavaScriptCore y libsoup, pero en Linux ninguna ventana
# de TramiteSGD los usa: son de GTK. Este guion crea, a partir del código de las
# dependencias, una biblioteca con los mismos nombres de función y sin contenido, y hace
# que la compilación use esa. No modifica ninguna dependencia y se genera cada vez, así que
# sigue a la versión de Tauri que haya en Cargo.lock.
#
# Si una versión nueva de Tauri llamara a alguna de esas funciones, el programa se cerraría
# al iniciar e indicaría cuál (lo comprueba probar-arranque.sh). Para volver a WebKitGTK
# basta con compilar sin este guion, o borrarlo: compilar.yml lo usa solo si existe.
set -euo pipefail

RAIZ=$(cd "$(dirname "$0")/../.." && pwd)
DESTINO=${CARGO_TARGET_DIR:-$RAIZ/target}/sin-webkit
mkdir -p "$DESTINO"

carpetas=$(cd "$RAIZ" && cargo metadata --format-version 1 --locked | python3 -c '
import json, os, sys
nombres = {"webkit2gtk-sys", "javascriptcore-rs-sys", "soup3-sys", "wry"}
for p in json.load(sys.stdin)["packages"]:
    if p["name"] in nombres:
        print(os.path.dirname(p["manifest_path"]) + "/src")')

funciones=$(grep -rhoE 'pub fn (webkit|jsc|soup|JS)[A-Za-z0-9_]*' $carpetas | awk '{ print $3 }' | sort -u)
if [ "$(wc -l <<<"$funciones")" -lt 500 ]; then
  echo "sin-webkit.sh: no se encontraron las funciones de WebKitGTK en las dependencias" >&2
  exit 1
fi

{
  echo '#include <stdio.h>'
  echo '#include <stdlib.h>'
  echo '#define VACIA(f) __attribute__((weak)) void f(void) { fputs("TramiteSGD se compiló sin WebKitGTK y algo llamó a " #f "\n", stderr); abort(); }'
  # Tauri pregunta la versión al iniciar: 0 es “no hay”.
  echo '#define VERSION(f) __attribute__((weak)) unsigned f(void) { return 0; }'
  while read -r f; do
    case $f in
      webkit_get_m*_version) echo "VERSION($f)" ;;
      *) echo "VACIA($f)" ;;
    esac
  done <<<"$funciones"
} > "$DESTINO/vacia.c"
${CC:-cc} -O2 -ffunction-sections -c "$DESTINO/vacia.c" -o "$DESTINO/vacia.o"
for b in webkit2gtk-4.1 javascriptcoregtk-4.1 soup-3.0; do
  rm -f "$DESTINO/lib$b.a"
  ar rcs "$DESTINO/lib$b.a" "$DESTINO/vacia.o"
done

# Las variables con las que el paquete system-deps permite indicar otra biblioteca.
usar() {
  export "SYSTEM_DEPS_$1_NO_PKG_CONFIG=1" "SYSTEM_DEPS_$1_LIB=$2" \
    "SYSTEM_DEPS_$1_LINK=static" "SYSTEM_DEPS_$1_SEARCH_NATIVE=$DESTINO"
}
usar WEBKIT2GTK_4_1 webkit2gtk-4.1
usar JAVASCRIPTCOREGTK_4_1 javascriptcoregtk-4.1
usar LIBSOUP_3_0 soup-3.0

exec "$@"
