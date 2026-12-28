#!/bin/bash
# Abre la AppImage en varias distribuciones, dentro de contenedores, y comprueba que
# muestra su ventana.
#
#     dbus-run-session xvfb-run app/linux/probar-appimage.sh <TramiteSGD_….AppImage>
#
# Necesita Docker, Xvfb, D-Bus y xdotool.
set -uo pipefail

IMAGEN=$(readlink -f "$1")
DISTRIBUCIONES="rockylinux:8 rockylinux:9 debian:11 ubuntu:20.04 fedora:latest archlinux:latest alpine:latest"
BUS=$(sed 's/^unix:path=//; s/,.*//' <<<"$DBUS_SESSION_BUS_ADDRESS")
fallas=0
xhost +local: >/dev/null 2>&1 || true

for d in $DISTRIBUCIONES; do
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
