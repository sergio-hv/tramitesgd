# Lo que comparten probar-paquetes.sh y probar-appimage.sh: abrir TramiteSGD dentro de un
# contenedor y comprobar, desde fuera, que muestra su ventana. Se carga con “.”.
#
# Necesita Docker, Xvfb con -noreset (si no, olvida el permiso que se da a los contenedores),
# xhost, D-Bus, xdotool e ImageMagick.

CAPTURAS=$(mkdir -p "$2" && readlink -f "$2")
VENTANA='^TramiteSGD$'
bien=0
fallas=0

# Bus de sesión propio, en un archivo que los contenedores puedan montar: el de
# `dbus-run-session` puede ser una dirección abstracta, que no se ve desde un contenedor.
BUS=$(mktemp -d)/bus
PID_BUS=$(dbus-daemon --session --fork --print-pid --address="unix:path=$BUS") || exit 1
trap 'docker rm -f tsgd >/dev/null 2>&1; kill "$PID_BUS"' EXIT
xhost +local: >/dev/null || exit 1

# Contenedor con la pantalla y el bus de esta máquina, que se queda esperando órdenes.
abrir_contenedor() { # imagen, opciones de docker…
  local imagen=$1
  shift
  # La descarga se reintenta, porque el servidor a veces no responde.
  for _ in 1 2 3; do
    docker pull -q "$imagen" >/dev/null && break
    sleep 15
  done
  CASA=$(mktemp -d)
  # Sin AppArmor: su perfil para contenedores no deja usar el bus de sesión en Ubuntu.
  docker run -d --name tsgd --security-opt apparmor=unconfined -v "$CASA:/casa" \
    -v /tmp/.X11-unix:/tmp/.X11-unix -v "$BUS:$BUS" "$@" --entrypoint sleep "$imagen" infinity >/dev/null
}

mostrar_ventanas() { xdotool search --onlyvisible --name . getwindowname %@ 2>/dev/null; }

# Abre el programa como un usuario normal y espera su ventana.
probar_ventana() { # nombre para el resultado, opciones de docker exec…
  local nombre=$1 visible=
  shift
  docker exec --user "$(id -u):$(id -g)" -e HOME=/casa -e DISPLAY -e NO_AT_BRIDGE=1 \
    -e DBUS_SESSION_BUS_ADDRESS="unix:path=$BUS" "$@" > "$CASA.txt" 2>&1 &
  local proceso=$!
  for _ in $(seq 40); do
    if xdotool search --onlyvisible --name "$VENTANA" >/dev/null 2>&1; then visible=1; break; fi
    kill -0 "$proceso" 2>/dev/null || break
    sleep 1
  done
  sleep 2
  import -window root "$CAPTURAS/$(tr -c 'A-Za-z0-9.\n' - <<<"$nombre").png"
  if [ -n "$visible" ] && kill -0 "$proceso" 2>/dev/null; then
    resultado "$nombre" 0
  else
    resultado "$nombre" 1
    echo "Ventanas en pantalla: $(mostrar_ventanas)"
    echo "Salida del programa:"
    cat "$CASA.txt"
  fi
}

resultado() { # nombre, código
  if [ "$2" -eq 0 ]; then
    echo "bien   $1"
    bien=$((bien + 1))
  else
    echo "FALLA  $1"
    fallas=$((fallas + 1))
  fi
}

# La ventana de esta prueba no debe contarse en la siguiente.
cerrar_contenedor() {
  docker rm -f tsgd >/dev/null 2>&1
  for _ in $(seq 15); do
    xdotool search --onlyvisible --name "$VENTANA" >/dev/null 2>&1 || return 0
    sleep 1
  done
  resultado "la ventana anterior no se cerró" 1
}

terminar() { # cuántas pruebas debían ejecutarse
  echo "Bien: $bien de $1."
  [ "$fallas" -eq 0 ] && [ "$bien" -eq "$1" ]
}
