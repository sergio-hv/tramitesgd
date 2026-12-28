#!/bin/bash
# Guarda lo que muestra un paso de GitHub Actions y anota si terminó bien. Al final de cada
# tarea, exito.sh comprueba esas anotaciones y se descarga la carpeta registro/.
#
# Al principio de un paso:      . "$GITHUB_WORKSPACE/herramientas/registro.sh" "Nombre del paso"
# Para una orden suelta:        herramientas/registro.sh "Nombre del paso" orden argumentos…
#
# GitHub oculta los secretos en su propio registro, pero no en los archivos: aquí se tapan
# los valores de las variables cuyo nombre indica que lo son.
if [ -z "${EN_REGISTRO:-}" ]; then
  registro_carpeta="${GITHUB_WORKSPACE:-$PWD}/registro"
  registro_nombre=$1
  if [ "${BASH_SOURCE[0]}" = "$0" ]; then
    shift
    registro_orden=("$@")
  else
    # El propio paso, desde el principio: GitHub lo guarda en un archivo.
    registro_orden=("$BASH" --noprofile --norc -eo pipefail "$0")
  fi
  mkdir -p "$registro_carpeta"
  set +e +o pipefail
  printf '\n======== %s (%s)\n' "$registro_nombre" "$(date -u '+%H:%M:%S UTC')" >> "$registro_carpeta/registro.txt"
  EN_REGISTRO=1 "${registro_orden[@]}" 2>&1 | perl -MIO::Handle -e '
    $| = 1;
    open(my $archivo, ">>", $ARGV[0]) or die "registro: $!";
    $archivo->autoflush(1);
    my @secretos = sort { length($b) <=> length($a) } grep { length($_) >= 6 }
      map { split /\r?\n/, $ENV{$_} } grep { /CLAVE|CONTRASENA|PASSWORD|PRIVATE_KEY|TOKEN|BASE64|CERTIFICATE/ } keys %ENV;
    while (my $linea = <STDIN>) {
      for my $s (@secretos) { $linea =~ s/\Q$s\E/***/g }
      print $linea;
      $linea =~ s/\e\[[0-9;]*[A-Za-z]//g;
      print $archivo $linea;
    }' "$registro_carpeta/registro.txt"
  registro_codigo=${PIPESTATUS[0]}
  if [ "$registro_codigo" -eq 0 ]; then
    echo "$registro_nombre" >> "$registro_carpeta/hechos.txt"
  else
    echo "======== FALLA: $registro_nombre (código $registro_codigo)" >> "$registro_carpeta/registro.txt"
  fi
  exit "$registro_codigo"
fi
