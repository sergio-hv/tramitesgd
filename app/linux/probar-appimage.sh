#!/bin/bash
# Abre la AppImage en varias distribuciones, dentro de contenedores, y comprueba que
# muestra su ventana.
#
#     xvfb-run -a -s "-screen 0 1280x1024x24 -noreset" \
#       app/linux/probar-appimage.sh <TramiteSGD_….AppImage> <carpeta para las capturas>
set -uo pipefail
. "$(dirname "$0")/pantalla.sh"

IMAGEN=$(readlink -f "$1")
DISTRIBUCIONES=(rockylinux:8 rockylinux:9 debian:11 ubuntu:20.04 fedora:latest alpine:latest)
# Arch solo publica su imagen para x64.
[ "$(uname -m)" = x86_64 ] && DISTRIBUCIONES+=(archlinux:latest)

for d in "${DISTRIBUCIONES[@]}"; do
  # Los contenedores no traen tipos de letra, que cualquier escritorio tiene: se prestan los
  # de esta máquina. Nada más: si a la AppImage le falta otra cosa, debe fallar.
  if abrir_contenedor "$d" -v "$IMAGEN:/TramiteSGD.AppImage:ro" -v /etc/fonts:/etc/fonts:ro \
    -v /usr/share/fonts:/usr/share/fonts:ro -v /usr/share/fontconfig:/usr/share/fontconfig:ro; then
    probar_ventana "AppImage en $d" -e APPIMAGE_EXTRACT_AND_RUN=1 tsgd /TramiteSGD.AppImage
  else
    resultado "AppImage en $d: no se pudo crear el contenedor" 1
  fi
  cerrar_contenedor
done
terminar "${#DISTRIBUCIONES[@]}"
