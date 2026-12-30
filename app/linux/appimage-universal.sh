#!/bin/bash
# Convierte la AppImage que crea Tauri en una que no usa ninguna biblioteca del equipo.
#
#     app/linux/appimage-universal.sh <TramiteSGD_….AppImage>
#
# La de Tauri toma del sistema glibc y otras bibliotecas básicas, así que no funciona en
# distribuciones más antiguas que aquella donde se compila. Esta las lleva todas dentro,
# incluido el cargador de programas, y reemplaza a la original. Necesita squashfs-tools.
set -euo pipefail

AQUI=$(cd "$(dirname "$0")" && pwd)
IMAGEN=$(readlink -f "$1")
TRABAJO=$(mktemp -d)
trap 'rm -rf "$TRABAJO"' EXIT
cd "$TRABAJO"

chmod +x "$IMAGEN"
INICIO=$("$IMAGEN" --appimage-offset)
"$IMAGEN" --appimage-extract >/dev/null
D="$TRABAJO/squashfs-root"
L="$D/usr/lib"

# Si el programa se compiló sin WebKitGTK (sin-webkit.sh), sobra lo que Tauri copia para él.
if ! grep -q 'NEEDED.*libwebkit2gtk' <<<"$(objdump -p "$D/usr/bin/tramitesgd")"; then
  find "$D/usr" -depth \( -name 'webkit2gtk-4.1' -o -name 'gstreamer-1.0' -o -name 'libwebkit2gtk*' \
    -o -name 'libjavascriptcoregtk*' \) -exec rm -rf {} +
fi

# ---- Bibliotecas: todo lo que necesita cada archivo y todavía no está dentro.
elfs() { find "$D/usr" -type f \( -name '*.so' -o -name '*.so.*' -o -path '*/bin/*' \); }
agregar() {
  local lista
  lista=$(elfs | while read -r f; do LD_LIBRARY_PATH="$L" ldd "$f" 2>/dev/null || true; done |
    awk '$2 == "=>" && $3 ~ /^\// { print $3 }' | grep -v "^$D" | sort -u)
  [ -n "$lista" ] || return 1
  while read -r b; do cp -Lf "$b" "$L/"; done <<<"$lista"
}
while agregar; do :; done
# Los que busca glibc por su cuenta para resolver nombres de servidores.
for b in libnss_dns.so.2 libnss_files.so.2 libresolv.so.2; do
  r=$(ldconfig -p | awk -v b="$b" -v m="$(uname -m)" '$1 == b && index($NF, m) { print $NF; exit }')
  if [ -n "$r" ]; then cp -Lf "$r" "$L/"; fi
done
CARGADOR=$(ldd "$D/usr/bin/tramitesgd" | grep -oE '/[^ ]*/ld-linux[^ ]*' | head -1)
cp -Lf "$CARGADOR" "$L/cargador.so"
chmod 755 "$L"/*.so*

faltan=$(elfs | while read -r f; do "$L/cargador.so" --inhibit-cache --library-path "$L" --list "$f" 2>/dev/null || true; done |
  grep "not found" | sort -u || true)
if [ -n "$faltan" ]; then echo "Faltan bibliotecas:" "$faltan" >&2; exit 1; fi
fuera=$("$L/cargador.so" --inhibit-cache --library-path "$L" --list "$D/usr/bin/tramitesgd" | awk '$3 ~ /^\// { print $3 }' | grep -v "^$L" || true)
if [ -n "$fuera" ]; then echo "Se tomarían del equipo:" "$fuera" >&2; exit 1; fi

# ---- Íconos de las ventanas: el equipo puede no tener los de GNOME.
ORIGEN=/usr/share/icons/Adwaita
ICONOS="folder emblem-system software-update-available view-list document-edit help-about go-next go-previous
  window-close window-minimize window-maximize window-restore pan-down object-select dialog-information
  dialog-error dialog-warning dialog-question image-missing process-working"
mkdir -p "$D/usr/share/icons/Adwaita"
cp "$ORIGEN/index.theme" "$D/usr/share/icons/Adwaita/"
for i in $ICONOS; do
  (cd "$ORIGEN" && find . \( -name "$i-symbolic.*" -o -name "$i.svg" \) \( -path './scalable*' -o -path './symbolic*' -o -path './16x16*' -o -path './24x24*' \) \
    -exec cp -L --parents {} "$D/usr/share/icons/Adwaita/" \;)
done

# ---- Tipos de archivo: sin esta lista, GTK no reconoce sus propias imágenes y se cierra. Los
# escritorios la traen, pero no todos los equipos.
mkdir -p "$D/usr/share/mime"
cp -L /usr/share/mime/mime.cache "$D/usr/share/mime/"

# ---- Avisos de copyright de lo que se agregó (los demás ya los puso Tauri).
for b in "$L"/*.so*; do
  p=$(dpkg-query -S "*/$(basename "$b")" 2>/dev/null | head -1 | cut -d: -f1 || true)
  if [ -n "$p" ] && [ -e "/usr/share/doc/$p/copyright" ] && [ ! -e "$D/usr/share/doc/$p" ]; then
    mkdir -p "$D/usr/share/doc/$p"
    cp -L "/usr/share/doc/$p/copyright" "$D/usr/share/doc/$p/"
  fi
done
for p in adwaita-icon-theme shared-mime-info; do
  mkdir -p "$D/usr/share/doc/$p"
  cp -L "/usr/share/doc/$p/copyright" "$D/usr/share/doc/$p/"
done

# ---- De qué paquetes salieron las bibliotecas, para saber cuándo les falta una corrección de
# seguridad (revisar-appimage.sh).
. /etc/os-release
{
  echo "$NAME $VERSION_ID"
  { echo "$(basename "$CARGADOR")"; find "$L" -type f -name '*.so*' ! -name cargador.so -printf '%f\n'; } | sort -u |
    while read -r b; do
      p=$(dpkg-query -S "*/$b" 2>/dev/null | head -1 | cut -d: -f1 || true)
      [ -n "$p" ] || { echo "No se sabe de qué paquete es $b" >&2; exit 1; }
      # Puede estar instalado para dos tipos de procesador, siempre con la misma versión.
      dpkg-query -W -f '${Package} ${Version}\n' "$p"
    done | sort -u
} > "$D/usr/share/doc/bibliotecas.txt"

# ---- Arranque.
rm -rf "$D/AppRun" "$D/AppRun.wrapped" "$D/apprun-hooks"
cp "$AQUI/AppRun" "$D/AppRun"
chmod 755 "$D/AppRun"

head -c "$INICIO" "$IMAGEN" > nueva
mksquashfs "$D" contenido.squashfs -root-owned -noappend -no-progress -comp zstd -Xcompression-level 19 -b 256K >/dev/null
cat contenido.squashfs >> nueva
chmod 755 nueva
mv -f nueva "$IMAGEN"
echo "$(basename "$IMAGEN"): $(du -h "$IMAGEN" | cut -f1)"
