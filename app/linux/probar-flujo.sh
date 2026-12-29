#!/bin/bash
# Prueba el programa instalado con un SGD simulado (vea herramientas/probar-flujo.py): abre el
# enlace como lo haría el navegador y, al terminar, cierra el programa.
#
#     xvfb-run -a dbus-run-session app/linux/probar-flujo.sh <tramitesgd>
set -uo pipefail
AQUI=$(cd "$(dirname "$0")" && pwd)
# Una carpeta con espacios y tildes, como la de muchos usuarios.
HOME="$(mktemp -d)/José Peña"
export HOME XDG_CONFIG_HOME="$HOME/.config" NO_AT_BRIDGE=1
mkdir -p "$HOME"
python3 "$AQUI/../../herramientas/probar-flujo.py"
codigo=$?
"$1" --salir >/dev/null 2>&1
exit "$codigo"
