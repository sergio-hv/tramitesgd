#!/bin/bash
# Ejecuta las pruebas de un paquete de Rust. Falla también si no se ejecutó ninguna, que
# para cargo es un resultado correcto.
#
#     herramientas/pruebas-rust.sh <paquete>
set -euo pipefail

salida=$(mktemp)
cargo test -p "$1" 2>&1 | tee "$salida"
total=$(awk '/^test result: ok\./ { n += $4 } END { print n + 0 }' "$salida")
rm -f "$salida"
if [ "$total" -eq 0 ]; then
  echo "::error::No se ejecutó ninguna prueba de $1."
  exit 1
fi
echo "Pruebas de $1: $total, todas bien."
