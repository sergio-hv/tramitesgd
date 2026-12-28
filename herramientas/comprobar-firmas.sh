#!/bin/bash
# Comprueba que están todos los archivos del actualizador y que su firma corresponde a la clave
# pública de app/tauri.conf.json: con otra, las aplicaciones instaladas no se actualizarían.
#
#     herramientas/comprobar-firmas.sh <carpeta con los paquetes y sus firmas>
#
# Necesita minisign.
set -euo pipefail

CARPETA=$1
RAIZ=$(cd "$(dirname "$0")/.." && pwd)
TEMPORAL=$(mktemp -d)
trap 'rm -rf "$TEMPORAL"' EXIT

# Tauri guarda la clave y las firmas de minisign codificadas en base64.
python3 -c 'import base64, json, sys
sys.stdout.buffer.write(base64.b64decode(json.load(open(sys.argv[1]))["plugins"]["updater"]["pubkey"]))' \
  "$RAIZ/app/tauri.conf.json" > "$TEMPORAL/clave.pub"

fallas=0
total=0
while IFS= read -r nombre; do
  total=$((total + 1))
  archivo=$(find "$CARPETA" -type f -name "$nombre" -print -quit)
  firma=$(find "$CARPETA" -type f -name "$nombre.sig" -print -quit)
  if [ -z "$archivo" ]; then
    echo "FALLA  falta $nombre"
  elif [ -z "$firma" ]; then
    echo "FALLA  $nombre no está firmado"
  elif base64 -d < "$firma" > "$TEMPORAL/firma" \
     && minisign -V -q -p "$TEMPORAL/clave.pub" -x "$TEMPORAL/firma" -m "$archivo"; then
    echo "bien   $nombre"
    continue
  else
    echo "FALLA  la firma de $nombre no es válida"
  fi
  fallas=$((fallas + 1))
done < <(python3 "$RAIZ/herramientas/actualizaciones.py" --archivos)
if [ "$total" -eq 0 ] || [ "$fallas" -gt 0 ]; then
  echo "::error::Actualizador: $fallas de $total archivos faltan o no tienen una firma válida."
  exit 1
fi
echo "Están los $total archivos y sus firmas corresponden a la clave pública."
