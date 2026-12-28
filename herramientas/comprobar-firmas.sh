#!/bin/bash
# Comprueba que cada archivo del actualizador tiene su firma y que corresponde a la clave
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

if [ -z "$(find "$CARPETA" -name '*.sig' -print -quit)" ]; then
  echo "::warning::Sin firmas del actualizador: no hay nada que comprobar."
  exit 0
fi
# Tauri guarda la clave y las firmas de minisign codificadas en base64.
python3 -c 'import base64, json, sys
sys.stdout.buffer.write(base64.b64decode(json.load(open(sys.argv[1]))["plugins"]["updater"]["pubkey"]))' \
  "$RAIZ/app/tauri.conf.json" > "$TEMPORAL/clave.pub"

fallas=0
total=0
while IFS= read -r -d '' archivo; do
  total=$((total + 1))
  nombre=$(basename "$archivo")
  firma=$(find "$CARPETA" -name "$nombre.sig" -print -quit)
  if [ -n "$firma" ] && base64 -d < "$firma" > "$TEMPORAL/firma" \
     && minisign -V -q -p "$TEMPORAL/clave.pub" -x "$TEMPORAL/firma" -m "$archivo"; then
    echo "bien   $nombre"
  else
    echo "FALLA  $nombre"
    fallas=$((fallas + 1))
  fi
done < <(find "$CARPETA" -type f \( -name '*.exe' -o -name '*.tar.gz' -o -name '*.deb' -o -name '*.rpm' \
  -o -name '*.zst' -o -name '*.AppImage' \) -print0 | sort -z)
if [ "$total" -eq 0 ] || [ "$fallas" -gt 0 ]; then
  echo "::error::$fallas de $total firmas del actualizador no son válidas."
  exit 1
fi
echo "Las $total firmas corresponden a la clave pública."
