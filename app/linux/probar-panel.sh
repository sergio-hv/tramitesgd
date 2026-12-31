#!/bin/bash
# Comprueba cómo se muestra el programa según el escritorio: con su ícono si el panel los
# admite o, si no, con la ventana que tiene sus opciones. También al abrirlo por segunda vez.
#
#     xvfb-run -a app/linux/probar-panel.sh <tramitesgd>
#
# Necesita Xvfb, D-Bus, xdotool y python3-gi.
set -uo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)

# Cada caso, en su propia sesión del escritorio.
if [ $# -eq 1 ]; then
  fallas=0
  dbus-run-session "$0" "$1" sin || fallas=1
  dbus-run-session "$0" "$1" con || fallas=1
  exit "$fallas"
fi

PROGRAMA=$1
HOME=$(mktemp -d)
export HOME XDG_CONFIG_HOME="$HOME/.config" NO_AT_BRIDGE=1
fallas=0
panel=
esperar() { # <segundos> <orden...>
  local limite=$((SECONDS + $1))
  shift
  until "$@"; do
    [ "$SECONDS" -lt "$limite" ] || return 1
    sleep 0.5
  done
}
comprobar() { # <qué> <orden...>
  local que=$1
  shift
  if "$@"; then echo "bien   $que"; else echo "FALLA  $que"; fallas=$((fallas + 1)); fi
}
ventana() { xdotool search --onlyvisible --name "^$1\$" >/dev/null 2>&1; }
centrada() { # <nombre>: a no más de 2 puntos del centro de la pantalla
  local X Y WIDTH HEIGHT ancho alto
  eval "$(xdotool search --onlyvisible --name "^$1\$" getwindowgeometry --shell | grep -E '^(X|Y|WIDTH|HEIGHT)=[0-9]+$')"
  read -r ancho alto < <(xdotool getdisplaygeometry)
  local dx=$((2 * X + WIDTH - ancho)) dy=$((2 * Y + HEIGHT - alto))
  [ "${dx#-}" -le 4 ] && [ "${dy#-}" -le 4 ]
}
no() { ! "$@"; }
anotado() { grep -q "$1" "$HOME/panel.txt"; }
cerrado() { ! kill -0 "$programa" 2>/dev/null; }

if [ "$2" = con ]; then
  "${PYTHON:-/usr/bin/python3}" "$AQUI/panel_simulado.py" > "$HOME/panel.txt" 2>&1 &
  panel=$!
  esperar 15 anotado listo || { echo "FALLA  no arrancó el panel simulado:"; cat "$HOME/panel.txt"; exit 1; }
fi
"$PROGRAMA" > "$HOME/salida.txt" 2>&1 &
programa=$!
if [ "$2" = con ]; then
  comprobar "con panel, muestra su ícono" esperar 20 anotado ícono
  sleep 3
  comprobar "con panel, no abre ninguna ventana" no ventana TramiteSGD
  timeout 15 "$PROGRAMA" >/dev/null 2>&1
  comprobar "con panel, al abrirlo otra vez muestra Configuración" esperar 15 ventana 'Configuración de TramiteSGD'
  comprobar "la muestra en el centro de la pantalla" esperar 5 centrada 'Configuración de TramiteSGD'
else
  comprobar "sin panel, abre la ventana con sus opciones" esperar 20 ventana TramiteSGD
  comprobar "la muestra en el centro de la pantalla" esperar 5 centrada TramiteSGD
  timeout 15 "$PROGRAMA" >/dev/null 2>&1
  sleep 2
  comprobar "sin panel, al abrirlo otra vez la mantiene" ventana TramiteSGD
fi
timeout 15 "$PROGRAMA" --salir >/dev/null 2>&1
comprobar "se cierra" esperar 10 cerrado
if [ "$fallas" -gt 0 ]; then cat "$HOME/salida.txt"; fi
[ -n "$panel" ] && kill "$panel"
[ "$fallas" -eq 0 ]
