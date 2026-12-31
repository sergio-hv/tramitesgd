#!/bin/bash
# Instala TramiteSGD desde el DMG, lo abre y lo cierra.
#
#     app/macos/probar-dmg.sh <TramiteSGD.dmg> <carpeta para las capturas> <copia para el actualizador .tar.gz>
#
# Copia la aplicación en /Applications: está pensado para las máquinas de GitHub.
set -uo pipefail

DMG=$1
CAPTURAS=$2
ACTUALIZACION=$3
CONF="$(cd "$(dirname "$0")/.." && pwd)/tauri.conf.json"
APP=/Applications/TramiteSGD.app
TEMPORAL=$(mktemp -d)
fallas=0

comprobar() { # descripción, orden…
  local que=$1
  shift
  if "$@" >"$TEMPORAL/salida.txt" 2>&1; then
    echo "bien   $que"
  else
    echo "FALLA  $que"
    cat "$TEMPORAL/salida.txt"
    fallas=$((fallas + 1))
  fi
}
dato() { plutil -extract "$1" raw -o - "$2"; }
esperar() { # segundos, orden…
  local n=$1
  shift
  for _ in $(seq "$n"); do
    "$@" && return 0
    sleep 1
  done
  return 1
}
dos_procesadores() { [ "$(lipo -archs "$1" | tr ' ' '\n' | sort | xargs)" = "arm64 x86_64" ]; }
igual() { [ "$1" = "$2" ] || { echo "“$1” no es “$2”"; return 1; }; }
abierto() { pgrep -xq "$PROGRAMA"; }
cerrado() { ! abierto; }

# Ventana normal de la aplicación visible en pantalla. No lee su título ni su contenido:
# para eso haría falta el permiso de grabar la pantalla.
cat > "$TEMPORAL/ventana.swift" <<'S'
import CoreGraphics
import Foundation
let id = Int32(CommandLine.arguments[1])!
let lista = CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as? [[String: Any]] ?? []
// Todas las del programa, para el registro.
for v in lista where (v[kCGWindowOwnerPID as String] as? NSNumber)?.int32Value == id {
    print("Ventana: capa \(v[kCGWindowLayer as String] ?? "?"), marco \(v[kCGWindowBounds as String] ?? "?")")
}
let hay = lista.contains { v in
    let marco = v[kCGWindowBounds as String] as? [String: Double] ?? [:]
    return (v[kCGWindowOwnerPID as String] as? NSNumber)?.int32Value == id
        && (v[kCGWindowLayer as String] as? NSNumber)?.intValue == 0
        && (marco["Height"] ?? 0) > 120
}
exit(hay ? 0 : 1)
S
ventana() {
  local id
  id=$(pgrep -x "$PROGRAMA" | head -1)
  [ -n "$id" ] && "$TEMPORAL/ventana" "$id"
}
cat > "$TEMPORAL/centrada.swift" <<'S'
import AppKit
// Con 3 puntos de margen, la ventana está en el centro del espacio libre de la pantalla.
let id = Int32(CommandLine.arguments[1])!
let lista = CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as? [[String: Any]] ?? []
var marcos: [CGRect] = []
for v in lista where (v[kCGWindowOwnerPID as String] as? NSNumber)?.int32Value == id
    && (v[kCGWindowLayer as String] as? NSNumber)?.intValue == 0 {
    let m = v[kCGWindowBounds as String] as? [String: Double] ?? [:]
    if let x = m["X"], let y = m["Y"], let ancho = m["Width"], let alto = m["Height"], alto > 120 {
        marcos.append(CGRect(x: x, y: y, width: ancho, height: alto))
    }
}
guard let marco = marcos.first, let pantalla = NSScreen.screens.first else {
    print("sin ventana")
    exit(1)
}
// Aquí el alto se cuenta desde arriba; en `visibleFrame`, desde abajo.
let libre = pantalla.visibleFrame
let dx = marco.midX - libre.midX
let dy = marco.midY - (pantalla.frame.height - libre.midY)
print("distancia al centro: \(dx), \(dy)")
exit(abs(dx) <= 3 && abs(dy) <= 3 ? 0 : 1)
S
centrada() { "$TEMPORAL/centrada" "$(pgrep -x "$PROGRAMA" | head -1)"; }

# ---- instalar
comprobar "se abre el disco" hdiutil attach "$DMG" -nobrowse -readonly -mountpoint "$TEMPORAL/disco"
comprobar "tiene el acceso a Aplicaciones" test -L "$TEMPORAL/disco/Aplicaciones"
rm -rf "$APP"
comprobar "se copia a Aplicaciones" ditto "$TEMPORAL/disco/TramiteSGD.app" "$APP"
hdiutil detach "$TEMPORAL/disco" >/dev/null 2>&1
[ -d "$APP" ] || exit 1
PROGRAMA=$(dato CFBundleExecutable "$APP/Contents/Info.plist")
VERSION=$(dato version "$CONF")
comprobar "la firma es válida" codesign --verify --deep --strict --verbose=2 "$APP"
comprobar "es la versión $VERSION" igual "$(dato CFBundleShortVersionString "$APP/Contents/Info.plist")" "$VERSION"
comprobar "sirve para Apple e Intel" dos_procesadores "$APP/Contents/MacOS/$PROGRAMA"

# macOS 11 no trae la biblioteca de concurrencia de Swift. El sistema no avisa si falta: el
# programa se cierra al usarla.
sin_concurrencia() {
  local simbolos
  simbolos=$(nm -mu "$1") && [ -n "$simbolos" ] || return 1
  # _$sScAMp no se usa al ejecutar: solo aparece en las descripciones para depuradores.
  ! grep "from libswift_Concurrency" <<<"$simbolos" | grep -vF '_$sScAMp '
}
comprobar "no necesita bibliotecas que macOS 11 no tiene" sin_concurrencia "$APP/Contents/MacOS/$PROGRAMA"

# La copia que descarga el actualizador debe ser la misma aplicación.
mkdir "$TEMPORAL/actualizacion"
comprobar "se abre la copia del actualizador" tar xzf "$ACTUALIZACION" -C "$TEMPORAL/actualizacion"
comprobar "su firma es válida" codesign --verify --deep --strict --verbose=2 "$TEMPORAL/actualizacion/TramiteSGD.app"
comprobar "es la misma aplicación" diff -r "$TEMPORAL/actualizacion/TramiteSGD.app" "$APP"

# ---- abrir y cerrar
comprobar "se prepara la comprobación de ventanas" swiftc -o "$TEMPORAL/ventana" "$TEMPORAL/ventana.swift"
comprobar "se prepara la comprobación del centro" swiftc -o "$TEMPORAL/centrada" "$TEMPORAL/centrada.swift"
comprobar "se abre" open "$APP" --args --ajustes
comprobar "muestra una ventana" esperar 60 ventana
sleep 5
mkdir -p "$CAPTURAS"
screencapture -x "$CAPTURAS/configuracion.png" || true
comprobar "sigue abierto" abierto
# Una captura de cada pestaña: se abre en la última que se usó.
for p in general documentos servidores actualizaciones; do
  "$APP/Contents/MacOS/$PROGRAMA" --salir >/dev/null 2>&1
  esperar 15 cerrado
  defaults write "$(dato CFBundleIdentifier "$APP/Contents/Info.plist")" pestana_configuracion "$p"
  open "$APP" --args --ajustes
  comprobar "abre la pestaña $p" esperar 30 ventana
  sleep 3
  comprobar "la muestra en el centro de la pantalla" centrada
  screencapture -x "$CAPTURAS/pestana-$p.png" || true
done
# ---- trabajar con un SGD simulado, desde un enlace como los del navegador
if ! python3 "$(dirname "$0")/../../herramientas/probar-flujo.py"; then fallas=$((fallas + 1)); fi
comprobar "sigue abierto después de trabajar" abierto
"$APP/Contents/MacOS/$PROGRAMA" --salir >/dev/null 2>&1 &
comprobar "se cierra" esperar 15 cerrado

if [ "$fallas" -gt 0 ]; then
  # Sin este permiso, las capturas muestran el escritorio pero no las ventanas.
  echo "======== Permiso para capturar ventanas"
  swift -e 'import CoreGraphics; print(CGPreflightScreenCaptureAccess())'
  echo "======== Al ejecutarlo directamente"
  "$APP/Contents/MacOS/$PROGRAMA" --ajustes 2>&1 &
  directo=$!
  sleep 15
  if kill -0 "$directo" 2>/dev/null; then
    echo "Sigue abierto."
    "$TEMPORAL/ventana" "$directo" || echo "Sin ventana."
    screencapture -x "$CAPTURAS/ejecutado-directamente.png" || true
    sample "$PROGRAMA" 2 -mayDie 2>/dev/null || true
    kill "$directo"
  else
    wait "$directo"
    echo "Se cerró con el código $?."
  fi
  echo "======== Registro del programa"
  find "$HOME/Library/Application Support/TramiteSGD" -name '*.log' -exec cat {} \;
  echo "======== Registro del sistema"
  log show --last 5m --style compact --predicate "process == \"$PROGRAMA\""
fi

# Si se cerró por un error, el sistema deja un informe unos segundos después.
[ "$fallas" -eq 0 ] || sleep 20
for f in "$HOME/Library/Logs/DiagnosticReports/$PROGRAMA"*; do
  [ -e "$f" ] || continue
  echo "FALLA  informe de error: $(basename "$f")"
  cat "$f"
  fallas=$((fallas + 1))
done
pkill -x "$PROGRAMA"
rm -rf "$TEMPORAL"
if [ "$fallas" -gt 0 ]; then
  echo "::error::Fallaron $fallas comprobaciones en macOS."
  exit 1
fi
