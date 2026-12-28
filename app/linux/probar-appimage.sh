#!/bin/bash
# Abre la AppImage en varias distribuciones, dentro de contenedores, y comprueba que
# muestra su ventana.
#
#     xvfb-run -a -s "-screen 0 1280x1024x24 -noreset" app/linux/probar-appimage.sh <TramiteSGD_….AppImage>
#
# Sin -noreset, la pantalla virtual olvida el permiso que se da a los contenedores.
# Necesita Docker, Xvfb, xhost, D-Bus y xdotool.
set -uo pipefail

IMAGEN=$(readlink -f "$1")
DISTRIBUCIONES="rockylinux:8 rockylinux:9 debian:11 ubuntu:20.04 fedora:latest alpine:latest"
# Arch solo publica su imagen para x64.
[ "$(uname -m)" = x86_64 ] && DISTRIBUCIONES+=" archlinux:latest"
fallas=0

# Bus de sesión propio, en un archivo que los contenedores puedan montar: el de
# `dbus-run-session` puede ser una dirección abstracta, que no se ve desde un contenedor.
BUS=$(mktemp -d)/bus
PID_BUS=$(dbus-daemon --session --fork --print-pid --address="unix:path=$BUS") || exit 1
trap 'kill "$PID_BUS"' EXIT
export DBUS_SESSION_BUS_ADDRESS="unix:path=$BUS"
xhost +local: >/dev/null || exit 1

# Descarga la imagen; reintenta, porque el servidor a veces no responde.
descargar() {
  for _ in 1 2 3; do
    docker pull -q "$1" >/dev/null && return 0
    sleep 15
  done
  return 1
}

for d in $DISTRIBUCIONES; do
  descargar "$d"
  casa=$(mktemp -d)
  docker run -d --name tsgd --user "$(id -u):$(id -g)" \
    -e HOME=/casa -e DISPLAY -e DBUS_SESSION_BUS_ADDRESS -e NO_AT_BRIDGE=1 -e APPIMAGE_EXTRACT_AND_RUN=1 \
    -v /tmp/.X11-unix:/tmp/.X11-unix -v "$BUS:$BUS" -v "$casa:/casa" -v "$IMAGEN:/TramiteSGD.AppImage:ro" \
    "$d" /TramiteSGD.AppImage >/dev/null
  visible=
  for _ in $(seq 40); do
    if xdotool search --onlyvisible --name '^TramiteSGD$' >/dev/null 2>&1; then visible=1; break; fi
    sleep 1
  done
  if [ -n "$visible" ]; then
    echo "bien   $d"
  else
    echo "FALLA  $d"
    docker logs tsgd 2>&1 | tail -20
    fallas=$((fallas + 1))
  fi
  docker rm -f tsgd >/dev/null 2>&1
  sleep 1
done
exit $((fallas > 0))
