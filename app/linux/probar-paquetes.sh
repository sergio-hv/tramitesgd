#!/bin/bash
# Instala los paquetes en contenedores de varias distribuciones y comprueba que se resuelven
# las dependencias, que no falta ninguna biblioteca y que el programa muestra su ventana.
#
#     xvfb-run -a -s "-screen 0 1280x1024x24 -noreset" \
#       app/linux/probar-paquetes.sh <carpeta con los paquetes> <carpeta para las capturas>
set -uo pipefail
. "$(dirname "$0")/pantalla.sh"

CARPETA=$(readlink -f "$1")
pruebas=0

probar() { # imagen, final del nombre del paquete, orden de instalación
  local archivo
  pruebas=$((pruebas + 1))
  archivo=$(basename "$CARPETA"/*"$2")
  if ! abrir_contenedor "$1" -v "$CARPETA:/p:ro"; then
    resultado "Paquete $2 en $1: no se pudo crear el contenedor" 1
  # ldd debe terminar bien: si el programa no está, tampoco dice “not found”. “weak version … not
  # found” no cuenta: es lo opcional que falta en esa distribución (glibc-opcional.py).
  elif ! docker exec tsgd sh -c "$3 '/p/$archivo' && b=\$(ldd /usr/bin/tramitesgd) && echo \"\$b\" && ! echo \"\$b\" | grep -v 'weak version' | grep 'not found'" \
      > "$CASA.txt" 2>&1; then
    resultado "Paquete $2 en $1: no se instala o le falta una biblioteca" 1
    cat "$CASA.txt"
  else
    probar_ventana "Paquete $2 en $1" tsgd /usr/bin/tramitesgd
  fi
  cerrar_contenedor
}
for d in ubuntu:22.04 ubuntu:24.04 debian:12 debian:13; do
  probar "$d" .deb "apt-get update -q && DEBIAN_FRONTEND=noninteractive apt-get install -y"
done
probar fedora:latest .rpm "dnf install -y"
# El contenedor no trae ningún tipo de letra; cualquier escritorio sí.
probar opensuse/tumbleweed:latest .rpm "zypper --non-interactive --no-gpg-checks install dejavu-fonts"
# Arch solo publica su imagen para x64.
if [ "$(uname -m)" = x86_64 ]; then
  probar archlinux:latest .pkg.tar.zst "pacman -Sy && pacman -U --noconfirm"
fi
terminar "$pruebas"
