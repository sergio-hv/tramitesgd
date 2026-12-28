#!/bin/bash
# Reúne los registros de todas las tareas de una ejecución de GitHub Actions, con todos sus
# intentos: un archivo por tarea, sin las marcas de hora ni los colores, y un resumen con los
# resultados y los avisos.
#
#     herramientas/registros.sh <usuario/repositorio> <número de la ejecución> <carpeta>
#
# Necesita gh, con permiso para leer las ejecuciones (GH_TOKEN).
set -euo pipefail

REPOSITORIO=$1
EJECUCION=$2
CARPETA=$3
mkdir -p "$CARPETA"

gh api --paginate "repos/$REPOSITORIO/actions/runs/$EJECUCION/jobs?filter=all&per_page=100" --jq '.jobs[]' > "$CARPETA/tareas.jsonl"
python3 - "$CARPETA" > "$CARPETA/lista.txt" <<'P'
import json, pathlib, re, sys
NOMBRES = {"success": "bien", "failure": "FALLA", "cancelled": "CANCELADA", "skipped": "omitida",
           "timed_out": "TIEMPO AGOTADO", None: "en curso"}
carpeta = pathlib.Path(sys.argv[1])
texto = (carpeta / "tareas.jsonl").read_text("utf-8")
decodificador, tareas, i = json.JSONDecoder(), [], 0
while texto[i:].strip():
    i += len(texto[i:]) - len(texto[i:].lstrip())
    tarea, i = decodificador.raw_decode(texto, i)
    tareas.append(tarea)
tareas.sort(key=lambda t: t.get("run_attempt") or 1)
resumen, intento = [], None
for t in tareas:
    if (t.get("run_attempt") or 1) != intento:
        intento = t.get("run_attempt") or 1
        resumen.append(f"\nIntento {intento}")
    resumen.append(f"{NOMBRES.get(t['conclusion'], t['conclusion']):15}{t['name']}")
    for paso in t.get("steps") or []:
        if paso["conclusion"] not in ("success", "skipped", None):
            resumen.append(f"{'':15}  - {NOMBRES.get(paso['conclusion'], paso['conclusion'])}: {paso['name']}")
    if t["status"] == "completed" and t["conclusion"] != "skipped":
        print(t["id"], f"{intento}-" + re.sub(r"[^\w.-]+", "-", t["name"]).strip("-"))
(carpeta / "resumen.txt").write_text("\n".join(resumen) + "\n", "utf-8")
P

printf '\nAvisos y errores\n' >> "$CARPETA/resumen.txt"
while read -r id nombre; do
  # Aquí anota GitHub por qué canceló una tarea que no llegó a empezar, que no tiene registro.
  gh api --paginate "repos/$REPOSITORIO/check-runs/$id/annotations" \
    --jq ".[] | \"$nombre: \(.message)\"" >> "$CARPETA/resumen.txt" 2>/dev/null \
    || echo "$nombre: no se pudieron leer sus avisos" >> "$CARPETA/resumen.txt"
  if gh api "repos/$REPOSITORIO/actions/jobs/$id/logs" > "$CARPETA/original" 2>/dev/null; then
    sed -E 's/^\xEF\xBB\xBF//; s/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9:.]+Z //; s/\x1b\[[0-9;]*[A-Za-z]//g; s/\r$//' \
      "$CARPETA/original" > "$CARPETA/$nombre.txt"
  else
    echo "$nombre: no tiene registro (no llegó a empezar)" >> "$CARPETA/resumen.txt"
  fi
done < "$CARPETA/lista.txt"
rm -f "$CARPETA/original" "$CARPETA/tareas.jsonl" "$CARPETA/lista.txt"
cat "$CARPETA/resumen.txt"
