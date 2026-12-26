# Ícono de TramiteSGD en Icon Composer (macOS 26 e iOS 26)

Archivos:
- `1-hoja.svg`: capa de la hoja (hoja blanca, doblez y tres líneas azules).
- `2-insignia.svg`: capa de la insignia (anillo blanco, círculo azul y flecha).
- `referencia.png`: cómo debe verse el ícono normal, sin efectos.

Ambas capas están en un lienzo de 1024 × 1024 y ya vienen en su posición; no hay que moverlas ni cambiarles el tamaño.

La aplicación de macOS usa `app/icons/icon.icns`, y la de iOS, los íconos de `ios/TramiteSGD/Assets.xcassets/`. Estas capas sirven para crear una versión del ícono con Liquid Glass (macOS 26 e iOS 26), que todavía no se incluye en las aplicaciones.

## Pasos

1. Abra Icon Composer (en Xcode: menú Xcode › Open Developer Tool › Icon Composer).
2. Cree un documento nuevo y guárdelo como `TramiteSGD.icon` en esta carpeta.
3. Fondo: en el panel derecho, elija un degradado vertical de `#3C8BE0` (arriba) a `#1452A0` (abajo).
4. Arrastre `1-hoja.svg` al lienzo. Luego arrastre `2-insignia.svg`, que debe quedar en un grupo encima de la hoja.
5. Deje que el sistema aplique Liquid Glass, sombras y brillos; no agregue efectos propios.
6. Revise los modos con los botones de la parte superior: claro, oscuro, transparente y teñido. Si en el modo oscuro la hoja se ve demasiado brillante, baje su opacidad o póngale un gris claro (`#EEF1F6`) desde el panel de la capa.
7. Compruebe que nada quede recortado en la vista de cuadrícula (macOS) ni con las esquinas de iOS.
