#!/bin/bash
# Pone la hora de Lima en una máquina de GitHub, que usa la universal: así las pruebas notan si
# el programa no usa la hora del equipo.
set -uo pipefail
case "$(uname -s)" in
  Darwin)
    sudo systemsetup -settimezone America/Lima >/dev/null 2>&1
    [ "$(date +%z)" = -0500 ] || sudo ln -sf /var/db/timezone/zoneinfo/America/Lima /etc/localtime ;;
  Linux) sudo timedatectl set-timezone America/Lima ;;
  *) MSYS_NO_PATHCONV=1 tzutil /s "SA Pacific Standard Time" ;;
esac
python=$(command -v python3 || command -v python)
diferencia=$(env -u TZ "$python" -c 'import datetime; print(datetime.datetime.now().astimezone().utcoffset())')
echo "Diferencia con la hora universal: $diferencia"
if [ "$diferencia" != "-1 day, 19:00:00" ]; then
  echo "::error::No se pudo poner la hora de Lima."
  exit 1
fi
