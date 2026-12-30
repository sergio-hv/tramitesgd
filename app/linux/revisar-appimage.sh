#!/bin/bash
# Comprueba si Ubuntu ya corrigió algún fallo de seguridad en las bibliotecas que lleva dentro
# la AppImage. En los otros paquetes las actualiza el sistema; en la AppImage, solo una versión
# nueva de TramiteSGD.
#
#     app/linux/revisar-appimage.sh <AppImage>
#
# Se ejecuta en la misma versión de Ubuntu y el mismo tipo de procesador que la AppImage, después
# de “apt-get update”. Termina con error si falta alguna corrección.
set -euo pipefail

IMAGEN=$(readlink -f "$1")
LISTA=usr/share/doc/bibliotecas.txt
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
cd "$T"

chmod +x "$IMAGEN"
"$IMAGEN" --appimage-extract "$LISTA" >/dev/null 2>&1 || true
if [ ! -s "squashfs-root/$LISTA" ]; then
  echo "::error::$(basename "$IMAGEN") no dice qué bibliotecas lleva."
  exit 1
fi

. /etc/os-release
read -r _ version < "squashfs-root/$LISTA"
if [ "$version" != "$VERSION_ID" ]; then
  echo "::error::Las bibliotecas son de Ubuntu $version y este equipo tiene la $VERSION_ID."
  exit 1
fi
if ! grep -q "a=$VERSION_CODENAME-security" <<<"$(apt-cache policy)"; then
  echo "::error::No se puede consultar la lista de correcciones de Ubuntu."
  exit 1
fi

revisadas=0 pendientes=0
while read -r paquete tiene; do
  revisadas=$((revisadas + 1))
  corregida=$(apt-cache madison "$paquete" | awk -F'|' -v s="$VERSION_CODENAME-security/" \
    '!n && index($3, s) { gsub(/ /, "", $2); print $2; n = 1 }')
  if [ -n "$corregida" ] && dpkg --compare-versions "$tiene" lt "$corregida"; then
    pendientes=$((pendientes + 1))
    echo "::warning title=Corrección de seguridad pendiente::$paquete: lleva la $tiene y Ubuntu la corrigió en la $corregida."
    # Los fallos que corrige, si se puede consultar. No todos afectan a TramiteSGD.
    apt-get changelog "$paquete" 2>/dev/null |
      awk -v v="($tiene)" '/^[a-z0-9]/ && index($0, v) { exit } { print }' |
      grep -oE 'CVE-[0-9]+-[0-9]+' | sort -u | sed 's|^|       https://ubuntu.com/security/|' || true
  fi
done < <(tail -n +2 "squashfs-root/$LISTA")

# Una lista casi vacía daría por buena una AppImage sin revisar.
if [ "$revisadas" -lt 50 ]; then
  echo "::error::La lista solo tiene $revisadas bibliotecas; debe de estar incompleta."
  exit 1
fi
echo "Bibliotecas revisadas: $revisadas. Con una corrección pendiente: $pendientes."
if [ "$pendientes" -gt 0 ]; then
  echo "::error title=Bibliotecas de la AppImage::$pendientes tienen correcciones de seguridad pendientes. Se incorporan al compilar de nuevo."
  exit 1
fi
