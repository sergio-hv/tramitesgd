#!/bin/bash
# Comprueba que el programa abre su ventana de configuración y sigue funcionando.
#
#     dbus-run-session xvfb-run -a app/linux/probar-arranque.sh <tramitesgd>
#
# Necesita Xvfb, D-Bus y xdotool.
set -uo pipefail

HOME=$(mktemp -d)
export HOME XDG_CONFIG_HOME="$HOME/.config" NO_AT_BRIDGE=1
"$1" --ajustes > "$HOME/salida.txt" 2>&1 &
programa=$!
for _ in $(seq 30); do
  if xdotool search --onlyvisible --name '^Configuración de TramiteSGD$' >/dev/null 2>&1; then
    sleep 2
    if kill -0 "$programa" 2>/dev/null; then
      echo "bien   el programa se abre"
      "$1" --salir
      for _ in $(seq 10); do
        kill -0 "$programa" 2>/dev/null || { echo "bien   el programa se cierra"; exit 0; }
        sleep 1
      done
      echo "FALLA  el programa no se cierra" >&2
      kill "$programa"
      exit 1
    fi
  fi
  kill -0 "$programa" 2>/dev/null || break
  sleep 1
done
echo "FALLA  el programa no se abre:" >&2
cat "$HOME/salida.txt" >&2
kill "$programa" 2>/dev/null
exit 1
