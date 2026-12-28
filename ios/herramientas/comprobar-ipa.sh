#!/bin/bash
# Comprueba que el .ipa trae todo lo necesario y que no lleva la firma de nadie.
#
#     ios/herramientas/comprobar-ipa.sh <TramiteSGD.ipa>
set -euo pipefail

TEMPORAL=$(mktemp -d)
trap 'rm -rf "$TEMPORAL"' EXIT
unzip -q "$1" -d "$TEMPORAL"
app="$TEMPORAL/Payload/TramiteSGD.app"
fallas=0

# El perfil incluye los identificadores de los dispositivos registrados.
for f in embedded.mobileprovision _CodeSignature; do
  if [ -e "$app/$f" ]; then
    echo "FALLA  lleva $f: debe publicarse sin firmar"
    fallas=$((fallas + 1))
  fi
done
for f in TramiteSGD Info.plist vista/sgd-comun.js vista/sgd-estructura.css vista/sgd-ios.css vista/sgd-movil.js LICENCIAS.md; do
  if [ -s "$app/$f" ]; then
    echo "bien   $f"
  else
    echo "FALLA  falta $f"
    fallas=$((fallas + 1))
  fi
done
if [ "$fallas" -gt 0 ]; then
  echo "::error::iOS: $fallas problemas en el .ipa."
  exit 1
fi
