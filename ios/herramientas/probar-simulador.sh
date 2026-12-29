#!/bin/bash
# Instala la aplicación en un simulador de iPhone, la inicia y comprueba que pide la
# dirección del SGD.
#
#     ios/herramientas/probar-simulador.sh <TramiteSGD.app para el simulador> <carpeta para las capturas>
set -euo pipefail

APP=$1
CAPTURAS=$2
ID=$(plutil -extract CFBundleIdentifier raw -o - "$APP/Info.plist")
mkdir -p "$CAPTURAS"

# El iPhone más reciente de los que trae Xcode.
simulador=$(xcrun simctl list devices available -j | python3 -c '
import json, re, sys
elegidos = []
for sistema, lista in json.load(sys.stdin)["devices"].items():
    m = re.search(r"iOS-(\d+)-(\d+)", sistema)
    if m:
        elegidos += [(int(m[1]), int(m[2]), d["name"], d["udid"]) for d in lista if d["name"].startswith("iPhone")]
if not elegidos:
    sys.exit("No hay simuladores de iPhone.")
print("Simulador: {2} con iOS {0}.{1}".format(*max(elegidos)), file=sys.stderr)
print(max(elegidos)[3])')

xcrun simctl bootstatus "$simulador" -b
trap 'xcrun simctl shutdown "$simulador" || true' EXIT
# Sin la presentación del teclado, que tapa la pantalla la primera vez.
for d in com.apple.Preferences com.apple.keyboard.preferences; do
  xcrun simctl spawn "$simulador" defaults write "$d" DidShowContinuousPathIntroduction -bool true || true
done
# En los Mac con procesador de Apple, también el simulador exige una firma.
codesign --force --sign - "$APP"
xcrun simctl install "$simulador" "$APP"
echo "bien   se instala"
proceso=$(xcrun simctl launch "$simulador" "$ID" | awk '{ print $NF }')
sleep 20
xcrun simctl io "$simulador" screenshot "$CAPTURAS/inicio.png"
# Las aplicaciones del simulador son procesos de la Mac.
if ! kill -0 "$proceso" 2>/dev/null; then
  echo "FALLA  se cerró al abrirla"
  sleep 5
  find "$HOME/Library/Logs/DiagnosticReports" -name 'TramiteSGD*' -exec cat {} \; || true
  echo "::error::iOS: la aplicación se cerró al abrirla."
  exit 1
fi
# Un proceso abierto puede no mostrar nada: se lee el texto de la captura.
texto=$(swift "$(dirname "$0")/leer-imagen.swift" "$CAPTURAS/inicio.png")
echo "Texto en pantalla:"
echo "$texto"
if ! grep -q "del SGD" <<<"$texto"; then
  echo "::error::iOS: la aplicación no pide la dirección del SGD."
  exit 1
fi
echo "bien   se abre, pide la dirección del SGD y sigue funcionando"
datos=$(xcrun simctl get_app_container "$simulador" "$ID" data)
registro="$datos/Library/Application Support/datos/logs/log_$(date +%d_%m_%Y).txt"
cat "$registro" || { ls -R "$datos/Library/Application Support"; echo "::error::iOS: no hay registro de hoy."; exit 1; }
# Unos minutos de margen, por si la hora cambia mientras se prueba.
if ! grep -qE "^\[$(date +%d-%m-%Y) ($(date +%H)|$(date -v-10M +%H)):" "$registro"; then
  echo "::error::iOS: el registro no usa la hora del equipo ($(date))."
  exit 1
fi
echo "bien   anota la hora del equipo"
