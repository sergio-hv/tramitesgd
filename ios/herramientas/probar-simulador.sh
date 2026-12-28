#!/bin/bash
# Instala la aplicación en un simulador de iPhone, la inicia y comprueba que sigue
# funcionando.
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
# En los Mac con procesador de Apple, también el simulador exige una firma.
codesign --force --sign - "$APP"
xcrun simctl install "$simulador" "$APP"
echo "bien   se instala"
proceso=$(xcrun simctl launch "$simulador" "$ID" | awk '{ print $NF }')
sleep 20
xcrun simctl io "$simulador" screenshot "$CAPTURAS/inicio.png" || true
# Las aplicaciones del simulador son procesos de la Mac.
if ! kill -0 "$proceso" 2>/dev/null; then
  echo "FALLA  se cerró al abrirla"
  sleep 5
  find "$HOME/Library/Logs/DiagnosticReports" -name 'TramiteSGD*' -exec head -c 6000 {} \; || true
  echo "::error::iOS: la aplicación se cerró al abrirla."
  exit 1
fi
echo "bien   se abre y sigue funcionando"
