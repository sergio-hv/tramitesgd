#!/bin/sh
# Crea el disco de instalación de macOS.
#
#     app/macos/crear-dmg.sh <TramiteSGD.app> <salida.dmg>
#
# Necesita macOS 14 o posterior, las herramientas de Xcode, Python 3.11 o posterior y
# dmgbuild (python3 -m pip install dmgbuild==2.0.0).
set -eu

AQUI=$(cd "$(dirname "$0")" && pwd)
APP=$1
SALIDA=$2
TEMPORAL=$(mktemp -d)
trap 'rm -rf "$TEMPORAL"' EXIT

# Si la app lleva la firma de una cuenta de desarrollador, macOS la abre sin avisos y la
# ventana no necesita explicar cómo permitirla.
FIRMADA=
ALTO=500
if codesign -dv --verbose=2 "$APP" 2>&1 | grep -q "^Authority=Developer ID Application"; then
    FIRMADA=firmada
    ALTO=400
fi

swift "$AQUI/fondo.swift" "$TEMPORAL" $FIRMADA
mkdir -p "$(dirname "$SALIDA")"
rm -f "$SALIDA"
python3 -m dmgbuild -s "$AQUI/disco.py" \
    -D app="$APP" -D fondo="$TEMPORAL/fondo.png" -D alto="$ALTO" \
    "TramiteSGD" "$SALIDA"
