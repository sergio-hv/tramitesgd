#!/bin/bash
# Crea los paquetes de Debian, Fedora y Arch a partir del .deb que hace Tauri.
#
#     app/linux/paquetes.sh <paquete.deb> <carpeta de salida>
#
# Tauri no hace paquetes de Arch, y en los otros dos declara siempre WebKitGTK como
# dependencia, aunque el programa no lo use (sin-webkit.sh). Aquí las dependencias salen
# de lo que el ejecutable necesita de verdad.
#
# Necesita dpkg-dev, rpm, libarchive-tools, zstd y binutils.
set -euo pipefail

ORIGEN=$(readlink -f "$1")
mkdir -p "$2"
SALIDA=$(readlink -f "$2")
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT

VERSION=$(dpkg-deb -f "$ORIGEN" Version)
case $(dpkg-deb -f "$ORIGEN" Architecture) in
  amd64) DEB=amd64 ARQ=x86_64 NOMBRE=x64 ;;
  arm64) DEB=arm64 ARQ=aarch64 NOMBRE=ARM64 ;;
  *) echo "Arquitectura desconocida" >&2; exit 1 ;;
esac
RESUMEN="Cliente independiente del Sistema de Gestión Documental (SGD)"
AUTOR="Sergio Haro Velasquez <sergio-hv@users.noreply.github.com>"
SITIO="https://github.com/sergio-hv/tramitesgd"

dpkg-deb -x "$ORIGEN" "$T/base"
necesita() { objdump -p "$T/base/usr/bin/tramitesgd" | grep -q "NEEDED.*$1"; }
WEBKIT=
if necesita libwebkit2gtk; then
  WEBKIT=si
else
  # Complemento de Tauri para que WebKitGTK reproduzca audio y video.
  rm -rf "$T/base/usr/lib/TramiteSGD/gstreamer-1.0"
fi
# La versión de glibc sin la que no arranca. Las marcadas WEAK son funciones que usa solo si
# están: por ellas no hay que excluir a una distribución anterior a la de compilación.
GLIBC=$(LC_ALL=C readelf -V "$T/base/usr/bin/tramitesgd" | grep 'Flags: none' | grep -oE 'GLIBC_2\.[0-9]+' |
  sort -Vu | tail -1 | cut -d_ -f2)
[ -n "$GLIBC" ] || { echo "No se pudo saber qué glibc necesita" >&2; exit 1; }
find "$T/base" -type d -exec chmod 755 {} +
find "$T/base" -type f -exec chmod 644 {} +
chmod 755 "$T/base/usr/bin/tramitesgd"

# Tauri anota dentro del programa de qué tipo de paquete es: de eso depende cómo se
# actualiza. UNK es “otro”; el de Arch lo reconoce github.rs.
copia() { # carpeta, tipo
  cp -a "$T/base" "$T/$1"
  # La variante de las tiendas no se actualiza sola y puede no llevar la marca.
  grep -q __TAURI_BUNDLE_TYPE_VAR_ "$T/base/usr/bin/tramitesgd" || return 0
  sed -i "s/__TAURI_BUNDLE_TYPE_VAR_DEB/__TAURI_BUNDLE_TYPE_VAR_$2/" "$T/$1/usr/bin/tramitesgd"
  grep -q "__TAURI_BUNDLE_TYPE_VAR_$2" "$T/$1/usr/bin/tramitesgd" || { echo "Falta la marca de Tauri" >&2; exit 1; }
}

# ---- Debian, Ubuntu y derivadas.
copia deb DEB
mkdir -p "$T/deb/DEBIAN" "$T/deb/usr/share/doc/tramite-sgd"
ln -s ../../../lib/TramiteSGD/LICENCIAS.md "$T/deb/usr/share/doc/tramite-sgd/copyright"
cat > "$T/deb/DEBIAN/control" <<FIN
Package: tramite-sgd
Version: $VERSION
Architecture: $DEB
Installed-Size: $(du -sk "$T/deb/usr" | cut -f1)
Maintainer: $AUTOR
Homepage: $SITIO
Section: misc
Priority: optional
Depends: libc6 (>= $GLIBC), libgtk-3-0, libdbus-1-3, libayatana-appindicator3-1${WEBKIT:+, libwebkit2gtk-4.1-0}
Description: $RESUMEN
FIN
dpkg-deb --root-owner-group -Zxz -b "$T/deb" "$SALIDA/TramiteSGD-$VERSION-Linux-Debian-Ubuntu-$NOMBRE.deb" >/dev/null

# ---- Fedora y openSUSE. rpmbuild añade solo las bibliotecas del ejecutable.
copia rpm RPM
cat > "$T/tramitesgd.spec" <<FIN
%define debug_package %{nil}
%define __os_install_post %{nil}
%define _build_id_links none
%define _binary_payload w19.zstdio
Name: tramite-sgd
Version: $VERSION
Release: 1
Summary: $RESUMEN
License: GPL-3.0-or-later
URL: $SITIO
Packager: $AUTOR
AutoProv: no
Requires: libayatana-appindicator3.so.1()(64bit)
# En openSUSE, GTK no lo exige y las ventanas quedarían sin sus íconos.
Requires: adwaita-icon-theme
%description
$RESUMEN
%install
cp -a "$T/rpm/." %{buildroot}/
%files
%defattr(-,root,root,-)
/usr/bin/tramitesgd
/usr/lib/TramiteSGD
/usr/share/applications/TramiteSGD.desktop
/usr/share/icons/hicolor/*/apps/tramitesgd.png
FIN
rpmbuild -bb --quiet --target "$ARQ" --define "_topdir $T/rpmbuild" "$T/tramitesgd.spec"
cp "$T"/rpmbuild/RPMS/"$ARQ"/*.rpm "$SALIDA/TramiteSGD-$VERSION-Linux-Fedora-openSUSE-$NOMBRE.rpm"

# ---- Arch y derivadas.
copia arch UNK
mkdir -p "$T/arch/usr/share/licenses/tramitesgd"
ln -s ../../../lib/TramiteSGD/LICENCIAS.md "$T/arch/usr/share/licenses/tramitesgd/LICENCIAS.md"
FECHA=${SOURCE_DATE_EPOCH:-$(date +%s)}
{
  echo "pkgname = tramitesgd"
  echo "pkgbase = tramitesgd"
  echo "pkgver = $VERSION-1"
  echo "pkgdesc = $RESUMEN"
  echo "url = $SITIO"
  echo "builddate = $FECHA"
  echo "packager = $AUTOR"
  echo "size = $(du -sb "$T/arch/usr" | cut -f1)"
  echo "arch = $ARQ"
  echo "license = GPL-3.0-or-later"
  for d in "glibc>=$GLIBC" gtk3 dbus libayatana-appindicator hicolor-icon-theme polkit ${WEBKIT:+webkit2gtk-4.1}; do
    echo "depend = $d"
  done
} > "$T/arch/.PKGINFO"
(
  cd "$T/arch"
  LANG=C bsdtar -czf .MTREE --format=mtree --uid 0 --gid 0 --uname root --gname root \
    --options='!all,use-set,type,uid,gid,mode,time,size,md5,sha256,link' .PKGINFO usr
  LANG=C bsdtar -cf - --uid 0 --gid 0 --uname root --gname root .MTREE .PKGINFO usr |
    zstd -q -19 -T0 -f -o "$SALIDA/TramiteSGD-$VERSION-Linux-Arch-$NOMBRE.pkg.tar.zst"
)
ls -l "$SALIDA" | awk 'NR > 1 { print $5, $9 }'
