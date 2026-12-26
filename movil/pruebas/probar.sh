#!/bin/bash
# Prueba el puente JNI en Linux o macOS: compila la biblioteca para este equipo y la
# usa desde Java (mismo mecanismo que Android) contra un SGD simulado en Python.
# Requisitos: Java 17+, Python 3 con aiohttp (pip install aiohttp).
set -e
cd "$(dirname "$0")"
RAIZ="$(cd ../.. && pwd)"
(cd "$RAIZ" && cargo build -p tramitedoc-movil)
LIB="$RAIZ/target/debug/libtramitedoc_movil.so"; [ -f "$LIB" ] || LIB="$RAIZ/target/debug/libtramitedoc_movil.dylib"
TMP="$(mktemp -d)"; PUERTO=48$((RANDOM % 900 + 100))
javac -d "$TMP/clases" local/tramitedoc/movil/*.java Prueba.java
python3 sgd_simulado.py "$PUERTO" "$TMP/sgd.json" >/dev/null & sleep 1.5
java -cp "$TMP/clases" Prueba "$LIB" "$TMP/datos" "$TMP/docs" "$PUERTO" 2>/dev/null | grep -v '^\['
wait
python3 - "$TMP/sgd.json" <<'P'
import json, sys
d = json.load(open(sys.argv[1]))
acc = [(r["accion"], r["error"]) for r in d["respuestas"]]
esperado = [("CONEXION","0"),("EJECUTAR_FIRMA","0"),("VERIFICAR_EXISTE_DOC","0"),("CARGAR_DOCUMENTO","0")]
ok = acc == esperado and d["subidas"] and d["subidas"][0]["igual"]
print("PRUEBA", "CORRECTA" if ok else "FALLIDA", acc)
sys.exit(0 if ok else 1)
P
