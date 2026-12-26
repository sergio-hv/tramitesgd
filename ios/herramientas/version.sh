#!/bin/sh
# Comprueba que la versión de la aplicación (MARKETING_VERSION y
# CURRENT_PROJECT_VERSION del proyecto) sea la del proyecto, la misma del escritorio y
# de Android (app/tauri.conf.json). El número de compilación se calcula igual que en
# Android: 0.1.0 → 100.
set -eu

VERSION=$(sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([0-9]*\.[0-9]*\.[0-9]*\)".*/\1/p' \
    "$PROJECT_DIR/../app/tauri.conf.json" | head -n 1)
if [ -z "$VERSION" ]; then
    echo "warning: No se encontró la versión en app/tauri.conf.json."
    exit 0
fi
CODIGO=$(echo "$VERSION" | awk -F. '{ print $1 * 10000 + $2 * 100 + $3 }')
if [ "$MARKETING_VERSION" != "$VERSION" ] || [ "$CURRENT_PROJECT_VERSION" != "$CODIGO" ]; then
    echo "error: La versión de iOS ($MARKETING_VERSION, $CURRENT_PROJECT_VERSION) no coincide con la del proyecto ($VERSION, $CODIGO). Cámbiela en el proyecto: TramiteSGD › General › Identity (Version: $VERSION, Build: $CODIGO)."
    exit 1
fi
