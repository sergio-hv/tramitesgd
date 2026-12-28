#!/bin/sh
# Copia los guiones de la vista adaptada (los mismos de Android) a la aplicación, en
# la carpeta “vista”. La auditoría de diseño solo va en las compilaciones de depuración.
# Copia también las licencias (la GPL y las de terceros), que se ven en Configuración.
set -eu

ORIGEN="$PROJECT_DIR/../android/app/src/main/assets"
DESTINO="$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/vista"
mkdir -p "$DESTINO"
# Lo común a toda página, la estructura, el tema de iOS y el programa.
cp "$ORIGEN/sgd-comun.js" "$ORIGEN/sgd-estructura.css" "$ORIGEN/sgd-ios.css" "$ORIGEN/sgd-movil.js" "$DESTINO/"
rm -f "$DESTINO/sgd-movil.css" "$DESTINO/sgd-material.css"
if [ "$CONFIGURATION" = "Debug" ]; then
    cp "$ORIGEN/sgd-auditoria.js" "$DESTINO/"
else
    rm -f "$DESTINO/sgd-auditoria.js"
fi
cp "$PROJECT_DIR/../LICENCIAS.md" "$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/"
