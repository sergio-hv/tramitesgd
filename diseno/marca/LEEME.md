# Íconos de TramiteSGD

Estos programas generan todos los íconos de la aplicación a partir de una sola
definición de la marca (`marca.py`): hoja A4 con líneas y una insignia circular con
flecha.

- `marca.py`: geometría, colores y dibujo de la marca en SVG.
- `pequenos.py`: versiones de 16, 24 y 32 píxeles y de la barra de menú, ajustadas a
  la cuadrícula de píxeles.
- `siluetas.py`: siluetas de un solo color (ícono temático y de notificación de
  Android, ícono simbólico de GNOME).
- `aplicar.py`: escribe los íconos definitivos en `app/icons/`, en
  `android/app/src/main/res/` y en `ios/TramiteSGD/Assets.xcassets/`.
- `laminas.py`, `generar.py` y `lamina_pequenos.py`: láminas de vista previa en
  `vista/` (no se suben al repositorio).

## Requisitos

- Python 3 con Pillow y shapely: `pip install pillow shapely` (en un entorno
  virtual, si su instalación de Python lo exige).
- `rsvg-convert` (librsvg): `brew install librsvg` en macOS o
  `sudo apt install librsvg2-bin` en Debian y Ubuntu.
- Opcional: la fuente Inter, para las láminas.

## Uso

Desde la raíz del proyecto:

```sh
python3 diseno/marca/aplicar.py .
```

Para generar las láminas de vista previa, desde esta carpeta:

```sh
python3 generar.py && python3 lamina_pequenos.py
```
