#!/bin/bash
# Comprueba que una compilación dejó todos sus archivos en salida/, completos.
#
#     herramientas/comprobar-archivos.sh <destino de Rust, android o ios>
set -euo pipefail

version=$(grep -oE '"version": *"[0-9.]+"' app/tauri.conf.json | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')
linux() { echo "Linux-Debian-Ubuntu-$1.deb Linux-Fedora-openSUSE-$1.rpm Linux-Arch-$1.pkg.tar.zst Linux-universal-$1.AppImage"; }
case "$1" in
  universal-apple-darwin) esperados="macOS.dmg NO-INSTALAR" ;;
  x86_64-pc-windows-msvc) esperados="Windows-x64.exe" ;;
  aarch64-pc-windows-msvc) esperados="Windows-ARM64.exe" ;;
  x86_64-unknown-linux-gnu) esperados=$(linux x64) ;;
  aarch64-unknown-linux-gnu) esperados=$(linux ARM64) ;;
  android) esperados="Android.apk" ;;
  ios) esperados="iOS-sin-firmar.ipa" ;;
  *) echo "::error::Destino desconocido: $1"; exit 1 ;;
esac
fallas=0
for e in $esperados; do
  f="salida/TramiteSGD-$version-$e"
  # La copia para el actualizador de macOS no se llama como los instaladores.
  [ "$e" != NO-INSTALAR ] || f="salida/NO-INSTALAR-solo-para-el-actualizador-macOS-$version.tar.gz"
  # El más pequeño pasa de 1 MB: uno menor está incompleto.
  if [ -f "$f" ] && [ "$(wc -c < "$f")" -gt 1048576 ]; then
    echo "bien   $f"
  else
    echo "FALLA  $f falta o está incompleto"
    fallas=$((fallas + 1))
  fi
done
if [ "$fallas" -gt 0 ]; then
  echo "::error::Faltan $fallas archivos de la compilación."
  exit 1
fi
