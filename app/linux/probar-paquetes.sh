#!/bin/bash
# Instala los paquetes en contenedores de varias distribuciones y comprueba que se resuelven
# las dependencias y que al programa no le falta ninguna biblioteca.
#
#     app/linux/probar-paquetes.sh <carpeta con los paquetes>
#
# Necesita Docker.
set -uo pipefail

CARPETA=$(readlink -f "$1")
fallas=0
# Descarga la imagen; reintenta, porque el servidor a veces no responde.
descargar() {
  for _ in 1 2 3; do
    docker pull -q "$1" >/dev/null && return 0
    sleep 15
  done
  return 1
}
probar() { # imagen, paquete, orden de instalación
  local archivo
  archivo=$(basename "$CARPETA"/*"$2")
  descargar "$1"
  if docker run --rm -v "$CARPETA:/p:ro" "$1" sh -c "$3 /p/$archivo && ! ldd /usr/bin/tramitesgd | grep 'not found'" > salida-prueba.txt 2>&1; then
    echo "bien   $1"
  else
    echo "FALLA  $1"
    tail -20 salida-prueba.txt
    fallas=$((fallas + 1))
  fi
  rm -f salida-prueba.txt
}
for d in ubuntu:22.04 ubuntu:24.04 debian:12 debian:13; do
  probar "$d" .deb "apt-get update -q && DEBIAN_FRONTEND=noninteractive apt-get install -y"
done
probar fedora:latest .rpm "dnf install -y"
probar opensuse/tumbleweed:latest .rpm "zypper --non-interactive --no-gpg-checks install"
# Arch solo publica su imagen para x64.
if [ "$(uname -m)" = x86_64 ]; then
  probar archlinux:latest .pkg.tar.zst "pacman -Sy && pacman -U --noconfirm"
fi
exit $((fallas > 0))
