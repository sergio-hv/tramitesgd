#!/bin/bash
# Descarga el registro completo de cada tarea de una ejecución de GitHub Actions, con todos
# sus intentos, tal como lo guarda GitHub: un archivo por tarea.
#
#     herramientas/registros.sh <usuario/repositorio> <número de la ejecución> <carpeta>
#
# Necesita gh y permiso para leer las ejecuciones (GH_TOKEN). Falla si no pudo leer alguno.
set -euo pipefail

REPOSITORIO=$1
EJECUCION=$2
CARPETA=$3
API="https://api.github.com/repos/$REPOSITORIO/actions"
TEMPORAL=$(mktemp -d)
trap 'rm -rf "$TEMPORAL"' EXIT
mkdir -p "$CARPETA"

# GitHub corta con un error 502 las respuestas que tarda más de unos 10 segundos en preparar, y
# la lista de tareas crece con cada intento: se pide en páginas cortas y, si falla, más cortas.
consultar() { # <archivo de salida> <dirección> <argumentos de gh api>
  local salida=$1 direccion=$2 pagina
  shift 2
  for pagina in 30 20 10 5 5; do
    # Cada vez empieza de cero: un intento interrumpido puede haber escrito solo una parte.
    if gh api --paginate "$direccion&per_page=$pagina" "$@" > "$salida"; then return 0; fi
    sleep "${ESPERA:-10}"
  done
  return 1
}

# Una línea por tarea terminada: identificador, número de pasos y nombre de archivo.
if ! consultar "$TEMPORAL/tareas" "repos/$REPOSITORIO/actions/runs/$EJECUCION/jobs?filter=all" \
  --jq '.jobs[] | select(.status == "completed" and .conclusion != "skipped")
        | [.id, (.steps | length), "intento-\(.run_attempt)-\(.conclusion)-" + (.name | gsub("[^A-Za-z0-9_.-]+"; "-") | sub("-$"; ""))]
        | @tsv'; then
  echo "::error::GitHub no respondió con la lista de tareas. No es un fallo de la compilación: vuelva a ejecutar esta tarea."
  exit 1
fi

faltan=0
while IFS=$'\t' read -r id pasos nombre; do
  # GitHub responde con otra dirección, a la que no se debe enviar la credencial: curl la
  # quita. El registro puede tardar unos segundos en estar disponible.
  if curl -sSfL --retry 5 --retry-all-errors --retry-delay 5 -H "Authorization: Bearer $GH_TOKEN" \
      -o "$TEMPORAL/registro" "$API/jobs/$id/logs" 2> "$TEMPORAL/error"; then
    mv "$TEMPORAL/registro" "$CARPETA/$nombre.txt"
    echo "bien   $nombre ($(wc -l < "$CARPETA/$nombre.txt") líneas)"
  elif [ "$pasos" -eq 0 ]; then
    # No llegó a empezar: lo único que hay es el motivo que anotó GitHub.
    consultar "$CARPETA/$nombre.txt" "repos/$REPOSITORIO/check-runs/$id/annotations?" --jq '.[].message' || true
    echo "bien   $nombre (no llegó a empezar)"
  else
    echo "FALLA  $nombre: $(tail -1 "$TEMPORAL/error")"
    faltan=$((faltan + 1))
  fi
done < "$TEMPORAL/tareas"

if [ ! -s "$TEMPORAL/tareas" ] || [ "$faltan" -gt 0 ]; then
  echo "::error::No se pudieron descargar $faltan registros."
  exit 1
fi
