#!/bin/bash
# Instala el APK en el emulador que está abierto, inicia la aplicación y comprueba que
# pide la dirección del SGD.
#
#     android/herramientas/probar-apk.sh <TramiteSGD.apk> <carpeta para las capturas>
set -uo pipefail

APK=$1
CAPTURAS=$2
ID=io.github.sergio_hv.tramitesgd
mkdir -p "$CAPTURAS"

# El APK solo lleva código para ARM de 64 bits: el emulador debe saber traducirlo.
procesadores=$(adb shell getprop ro.product.cpu.abilist | tr -d '\r')
echo "Procesadores del emulador: $procesadores"
case "$procesadores" in
  *arm64-v8a*) ;;
  *) echo "::error::Este emulador no ejecuta aplicaciones ARM64: no se probó el APK."; exit 1 ;;
esac

fallo() {
  echo "FALLA  $1"
  adb logcat -d
  echo "::error::Android: $1"
  exit 1
}

contenido=$(unzip -l "$APK")
grep -q "assets/LICENCIAS.md" <<<"$contenido" || fallo "faltan las licencias en el APK"
echo "bien   incluye las licencias"
# Para notar si la aplicación no usa la hora del teléfono, que aquí sería la universal.
adb shell cmd alarm set-timezone America/Lima
[ "$(adb shell date +%z | tr -d '\r')" = -0500 ] || fallo "no se pudo poner la hora de Lima en el emulador"
# Recién encendido, el emulador está tan ocupado que alguna de sus aplicaciones puede no
# responder. El aviso de Android taparía la nuestra: no se muestra. Si falla la nuestra, se ve
# igual en su registro, más abajo.
adb shell settings put global hide_error_dialogs 1
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null 2>&1
# Y se espera a que se desocupe, hasta dos minutos.
for _ in $(seq 24); do
  carga=$(adb shell cat /proc/loadavg | awk '{ print int($1) }')
  [ "${carga:-99}" -lt 3 ] && break
  sleep 5
done
echo "Carga del emulador: ${carga:-desconocida}"
adb logcat -c
# -g: concede los permisos, para que ningún aviso del sistema tape la aplicación.
adb install -g "$APK" || fallo "no se instala"
echo "bien   se instala"
actividad="$ID/local.tramitedoc.movil.ActividadPrincipal"
inicio=$(adb shell am start -W -n "$actividad")
echo "$inicio"
grep -q "Status: ok" <<<"$inicio" || fallo "no se abre"
sleep 20
adb exec-out screencap -p > "$CAPTURAS/inicio.png"
proceso=$(adb shell pidof "$ID" | tr -d '\r')
[ -n "$proceso" ] || fallo "se cerró al abrirla"
errores=$(adb logcat -d -s AndroidRuntime:E)
if grep -q "Process: $ID" <<<"$errores"; then fallo "se cerró por un error"; fi
bloqueos=$(adb logcat -d -s ActivityManager:E)
if grep -q "ANR in $ID" <<<"$bloqueos"; then fallo "dejó de responder"; fi
visible=$(adb shell dumpsys activity activities | grep -i "resumedactivity")
grep -q "$ID" <<<"$visible" || fallo "no está en pantalla: $visible"
# La primera vez pide la dirección del SGD: si se lee en la pantalla, la aplicación se dibuja.
texto=
for _ in 1 2 3 4 5; do
  adb shell uiautomator dump /sdcard/pantalla.xml >/dev/null 2>&1
  texto=$(adb shell cat /sdcard/pantalla.xml 2>/dev/null)
  grep -q "Dirección del SGD" <<<"$texto" && break
  sleep 3
done
grep -q "Dirección del SGD" <<<"$texto" || {
  echo "En pantalla:"
  grep -oE ' text="[^"]+"' <<<"$texto"
  fallo "no pide la dirección del SGD"
}
echo "bien   se abre, pide la dirección del SGD y sigue funcionando"
# Los registros son privados de la aplicación: solo se pueden leer como administrador.
adb root >/dev/null 2>&1
adb wait-for-device
dia=$(adb shell date +%d_%m_%Y | tr -d '\r')
# La hora actual o la de hace diez minutos, por si cambia mientras se prueba.
hora=$(adb shell 'echo "$(date +%d-%m-%Y) ($(date +%H)|$(date -d @$(($(date +%s) - 600)) +%H)):"' | tr -d '\r')
registro=$(adb shell cat "/data/data/$ID/files/datos/logs/log_$dia.txt" 2>&1)
echo "$registro"
grep -qE "^\[$hora" <<<"$registro" || fallo "no anota la hora del teléfono ($hora)"
echo "bien   anota la hora del teléfono"
