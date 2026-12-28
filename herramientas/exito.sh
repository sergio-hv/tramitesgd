#!/bin/bash
# Último paso de cada tarea: solo la da por buena si terminaron todos los pasos esenciales.
# Así, uno que no llegó a ejecutarse cuenta como un fallo.
#
#     herramientas/exito.sh "Nombre del paso" "Nombre de otro paso" …
set -uo pipefail

CARPETA="${GITHUB_WORKSPACE:-$PWD}/registro"
mkdir -p "$CARPETA"
touch "$CARPETA/hechos.txt"
[ "$#" -gt 0 ] || { echo "::error::No se indicó qué pasos son esenciales."; exit 1; }
faltan=0
{
  printf '\n======== Resultado\n'
  for paso in "$@"; do
    if grep -qxF -- "$paso" "$CARPETA/hechos.txt"; then
      echo "bien   $paso"
    else
      echo "FALLA  $paso: no terminó bien o no llegó a ejecutarse"
      faltan=$((faltan + 1))
    fi
  done
  if [ "$faltan" -eq 0 ]; then
    echo "ÉXITO: $# de $# pasos esenciales."
  else
    echo "SIN ÉXITO: fallan $faltan de $# pasos esenciales."
  fi
} > "$CARPETA/resultado.txt"
cat "$CARPETA/resultado.txt"
cat "$CARPETA/resultado.txt" >> "$CARPETA/registro.txt"
rm -f "$CARPETA/resultado.txt"
if [ "$faltan" -gt 0 ]; then
  echo "::error::Fallan $faltan de $# pasos esenciales."
  exit 1
fi
