#!/usr/bin/env python3
"""
Genera la sección de íconos de sgd-material.css: cambia los íconos del SGD por
Material Symbols (estilo redondeado, peso 400; licencia Apache 2.0).

Las tablas GLYPHICONS y OTROS son lo único que hay que editar: a la izquierda,
el ícono del SGD (la clase de Glyphicons sin el prefijo, o un selector CSS); a la
derecha, el nombre del símbolo de Material. Los íconos que no estén en la tabla quedan como están.

Cada ícono lleva también su nombre en --td-simbolo, para que la barra nativa de la
aplicación (que no usa la hoja) dibuje el mismo símbolo. Con la carpeta res/ de la
aplicación Android como tercer argumento, además genera en res/drawable/ los íconos
vectoriales td_<símbolo>.xml de todos los símbolos de las tablas.

Requiere los SVG de Material Symbols:
    npm i @material-symbols/svg-400
Uso:
    python3 iconos.py RUTA/node_modules/@material-symbols/svg-400 RUTA/sgd-material.css [RUTA/res]
"""
import os
import re
import sys
import urllib.parse

# Símbolos que solo usa la barra nativa (no están en las tablas).
SOLO_BARRA = ["arrow_drop_up", "more_horiz"]

# Íconos de Glyphicons (Bootstrap): clase sin el prefijo “glyphicon-” → símbolo.
GLYPHICONS = {
    # Inicio de sesión
    "log-in": "login",
    "wrench": "build",
    "question-sign": "help",
    "lock": "lock",
    "refresh": "refresh",
    # Encabezado
    "log-out": "logout",          # pareja de “login”: la misma puerta, la flecha sale
    "ban-circle": "block",        # sin conexión con la aplicación
    "ok-circle": "check_circle",  # con conexión
    # Etiquetas de los documentos (icoEtiqueta del SGD)
    "tag": "sell",
    "time": "schedule",
    "flash": "bolt",
    "transfer": "swap_horiz",     # también “Seguimiento”
    # Botones de confirmación y de cierre
    "ok": "check",
    "remove": "close",
    "arrow-left": "arrow_back",   # “Cerrar” (regresar)
    # Bandejas y listas
    "edit": "edit_square",
    "list-alt": "article",        # “Ver Documento” en la barra
    "file": "draft",              # “Ver Documento” en cada fila
    "paperclip": "attach_file",
    "search": "search",
    "filter": "filter_alt",
    "collapse-down": "keyboard_arrow_down",  # “Más datos de búsqueda”
    "collapse-up": "keyboard_arrow_up",
    "calendar": "calendar_today",
    "folder-open": "folder_open", # “Abrir Documento” en Seguimiento
    "floppy-disk": "save",        # “Guardar”
    "saved": "convert_to_text",   # “Generar Doc” (a partir de la plantilla)
    "download": "download",       # “Descargar todos”
    "book": "note_add",           # “Nuevo” (documento nuevo); el SGD usa un libro
    "import": "move_to_inbox",    # “Recibir”
    "hdd": "devices",             # “Recepción de Documento Digital” (Recepción)
    "export": "file_export",      # “Exportar” (consulta a PDF o Excel)
    "trash": "delete",            # “Eliminar documento” (anexos)
    "open": "upload",             # “Cargar anexo”
    "cloud-upload": "cloud_upload",  # “Cargar Documento al Repositorio”
    "pencil": "ink_pen",          # “Firmar Documento para Emisión” y “Firmar documento” (anexos)
    "download-alt": "playlist_add",  # “Agregar Grupo”, “Agregar Indicación” (a la lista)
    # Flechas (paneles plegables como “Vistos Buenos”)
    "chevron-down": "keyboard_arrow_down",
    "chevron-up": "keyboard_arrow_up",
    "chevron-right": "keyboard_arrow_right",
    "chevron-left": "keyboard_arrow_left",
}

# Otros íconos del SGD (imágenes de fondo): selector CSS → símbolo.
OTROS = {
    ".icon_pdf": "picture_as_pdf",  # “Abrir Documento” en Anexos
    # El libro de Glyphicons significa “Nuevo” en la barra, pero “Recepción de Documento
    # Físico” en el menú del tipo de recepción: ahí, una hoja de papel.
    ":is(.dropdown-menu, .dropdown-toggle) .glyphicon-book": "description",
    # Árbol de anexos y de seguimiento (dynatree): carpeta cerrada o abierta y documento.
    "span.dynatree-ico-cf > span.dynatree-icon": "folder",
    "span.dynatree-ico-ef > span.dynatree-icon": "folder_open",
    "span:is(.dynatree-ico-c, .dynatree-ico-e) > span.dynatree-icon": "draft",
    # Flecha para abrir o cerrar una rama.
    "span[class*=dynatree-exp-c] > span.dynatree-expander": "keyboard_arrow_right",
    "span[class*=dynatree-exp-e] > span.dynatree-expander": "keyboard_arrow_down",
    # Íconos de jQuery UI en las tablas editables (referencias, destinatarios…).
    ".ui-icon-search": "search",
    ".ui-icon-circle-triangle-w": "keyboard_arrow_left",   # mes anterior
    ".ui-icon-circle-triangle-e": "keyboard_arrow_right",  # mes siguiente
    ".ui-icon-circle-plus": "add_circle",
    ".ui-icon-circle-minus": "do_not_disturb_on",
    ".ui-icon-check": "check_circle",   # fila correcta (title “OK”)
    ".ui-icon-alert": "error",          # fila con error (title “ERROR”)
}

# Solo el dibujo (variable --td-icono), para elementos que la vista adaptada dibuja a su
# manera: selector CSS → símbolo.
SOLO_DIBUJO = {
    "a.td-ayuda": "help",  # ayudas “(?)” del SGD
    "a.td-marca": "asterisk",  # marcas de obligatorio “(*)” (td-marca)
    # Avisos de Bootstrap del SGD (.alert): ícono del tipo y botón de cerrar.
    ".alert.alert-warning": "warning",
    ".alert.alert-danger": "error",
    ".alert.alert-success": "check_circle",
    ".alert.alert-info": "info",
    ".alert > button.close": "close",
    # Flecha de los botones con lista (en la barra inferior, la lista se abre hacia arriba).
    ".caret": "arrow_drop_down",
    ".td-barra .caret": "arrow_drop_up",
}

INICIO = "/* ------------------------------------------------------------ íconos (generado por herramientas/iconos.py) */"
FIN = "/* ------------------------------------------------------------ fin de íconos */"


def camino(base, nombre):
    with open(f"{base}/rounded/{nombre}.svg", encoding="utf-8") as f:
        return re.search(r'<path d="([^"]+)"', f.read()).group(1)


def vectorial(base, nombre):
    """Ícono vectorial de Android (24 dp; el color lo pone quien lo usa)."""
    return (
        '<?xml version="1.0" encoding="utf-8"?>\n'
        f'<!-- Material Symbols “{nombre}” (redondeado, peso 400; Apache 2.0). Generado por herramientas/iconos.py. -->\n'
        '<vector xmlns:android="http://schemas.android.com/apk/res/android"\n'
        '    android:width="24dp" android:height="24dp"\n'
        '    android:viewportWidth="960" android:viewportHeight="960">\n'
        '    <group android:translateY="960">\n'
        f'        <path android:fillColor="#FF000000" android:pathData="{camino(base, nombre)}" />\n'
        '    </group>\n'
        '</vector>\n'
    )


def svg(base, nombre):
    camino_svg = camino(base, nombre)
    limpio = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 -960 960 960'><path d='{camino_svg}'/></svg>"
    return "url(\"data:image/svg+xml," + urllib.parse.quote(limpio, safe="/:='() -.,") + "\")"


# Equivalencia de cada símbolo de Material con el de SF Symbols (tema de iOS). Los
# dibuja el propio iPhone (UIImage(systemName:)) al iniciar la aplicación: no se copian.
SF = {
    "login": "arrow.right.square", "build": "wrench.and.screwdriver", "help": "questionmark.circle",
    "lock": "lock", "refresh": "arrow.clockwise", "logout": "rectangle.portrait.and.arrow.right",
    "block": "nosign", "check_circle": "checkmark.circle", "sell": "tag", "schedule": "clock",
    "bolt": "bolt", "swap_horiz": "arrow.left.arrow.right", "check": "checkmark", "close": "xmark",
    "arrow_back": "chevron.backward", "edit_square": "square.and.pencil", "article": "doc.text",
    "draft": "doc", "attach_file": "paperclip", "search": "magnifyingglass",
    "filter_alt": "line.3.horizontal.decrease.circle", "keyboard_arrow_down": "chevron.down",
    "keyboard_arrow_up": "chevron.up", "keyboard_arrow_right": "chevron.right",
    "keyboard_arrow_left": "chevron.left", "calendar_today": "calendar", "folder_open": "folder",
    "folder": "folder.fill", "save": "square.and.arrow.down", "download": "arrow.down.circle",
    "note_add": "doc.badge.plus", "move_to_inbox": "tray.and.arrow.down",
    "devices": "laptopcomputer.and.iphone", "file_export": "square.and.arrow.up", "delete": "trash",
    "upload": "arrow.up.doc", "cloud_upload": "icloud.and.arrow.up", "ink_pen": "signature",
    "convert_to_text": "doc.badge.gearshape",
    "playlist_add": "text.badge.plus", "picture_as_pdf": "doc.richtext", "description": "doc.plaintext",
    "add_circle": "plus.circle", "do_not_disturb_on": "minus.circle", "error": "exclamationmark.circle",
    "warning": "exclamationmark.triangle", "info": "info.circle", "asterisk": "asterisk",
    "arrow_drop_down": "chevron.down", "arrow_drop_up": "chevron.up", "more_horiz": "ellipsis.circle",
}


def variable_sf(nombre):
    """Variable CSS con la imagen del símbolo de SF (la define la aplicación de iOS)."""
    return "var(--sf-" + nombre.replace(".", "-") + ")"


def bloque(icono_de, simbolo_de, descripcion, giro):
    """Sección de íconos de un tema. icono_de(m) da el valor de --td-icono para el
    símbolo de Material m; simbolo_de(m), el nombre que va en --td-simbolo."""
    equivalencias = {f".glyphicon-{g}": m for g, m in GLYPHICONS.items()}
    equivalencias.update(OTROS)
    todos = ", ".join(equivalencias)
    reglas = [INICIO] + descripcion + [
        "/* Glyphicons: tamaño de 1em con prioridad baja, para que donde la vista adaptada les da",
        "   otra forma la conserven; el dibujo va centrado. */",
        f"html.td-movil :where({', '.join(f'.glyphicon-{g}' for g in GLYPHICONS)}) {{",
        "  width: 1em; height: 1em; align-items: center; justify-content: center;",
        "}",
        f"html.td-movil :is({todos}) {{",
        "  top: 0 !important; display: inline-flex !important; vertical-align: middle;",
        "  background-image: none !important; text-indent: 0 !important; overflow: visible !important;",
        "}",
        f"html.td-movil :is({', '.join(OTROS)}) {{ width: 1em !important; height: 1em !important; }}",
        f"html.td-movil :is({todos})::before {{",
        "  content: \"\" !important; display: block; width: 1em; height: 1em; background: currentColor;",
        "  -webkit-mask: var(--td-icono) center / contain no-repeat; mask: var(--td-icono) center / contain no-repeat;",
        "}",
        "/* En los árboles: ícono de 20 px y flecha de 24 px, en el color del texto secundario; el",
        "   conector (sin flecha) solo guarda el lugar. */",
        "html.td-movil span.dynatree-node > span.dynatree-icon { font-size: 20px; margin: 0 4px !important; color: var(--c-on-surface-var) !important; }",
        "html.td-movil span.dynatree-node > span.dynatree-expander { font-size: 24px; color: var(--c-on-surface-var) !important; cursor: pointer; }",
        "html.td-movil span.dynatree-node > span.dynatree-connector { width: 24px !important; height: 24px !important; background-image: none !important; }",
        "html.td-movil :is(.btn, a) > :is(.icon_pdf, .ui-icon) { font-size: 18px; margin: 0 !important; float: none !important; }",
        "/* Estado de cada fila en las tablas editables: correcto o con error, en su color. */",
        "html.td-movil .ui-state-highlight-text > .ui-icon { font-size: 20px; color: var(--c-exito) !important; }",
        "html.td-movil .ui-state-error-text > .ui-icon { font-size: 20px; color: var(--c-error) !important; }",
    ]
    for selector, m in list(equivalencias.items()) + list(SOLO_DIBUJO.items()):
        reglas.append(f"html.td-movil {selector} {{ --td-icono: {icono_de(m)}; --td-simbolo: \"{simbolo_de(m)}\"; }}")
    reglas += giro
    reglas.append(FIN)
    return "\n".join(reglas)


def bloque_material(base):
    giro = svg(base, "progress_activity")
    return bloque(lambda m: svg(base, m), lambda m: m, [
        "/* Íconos del SGD (Glyphicons e imágenes) cambiados por Material Symbols (redondeados,",
        "   peso 400, licencia Apache 2.0). Toman el color del texto, así que siguen el modo",
        "   oscuro y el color de acento. Tamaño: el de la letra de donde están (1em). */",
    ], [
        "/* La animación “cargando” del SGD (un GIF) pasa a ser el indicador circular de Material,",
        "   del color de acento: se conserva la imagen y solo cambia lo que dibuja. */",
        "html.td-movil img[src*=\"loading.gif\"] {",
        "  content: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E\");",
        "  width: 48px !important; height: 48px !important; background: var(--c-primary);",
        f"  -webkit-mask: {giro} center / contain no-repeat; mask: {giro} center / contain no-repeat;",
        "  animation: td-girar 1s linear infinite;",
        "}",
        "@keyframes td-girar { to { transform: rotate(360deg); } }",
    ])


def bloque_ios():
    """Sección de íconos del tema de iOS: los mismos lugares, con SF Symbols."""
    faltan = (set(GLYPHICONS.values()) | set(OTROS.values()) | set(SOLO_DIBUJO.values()) | set(SOLO_BARRA)) - set(SF)
    if faltan:
        sys.exit("Faltan en la tabla SF: " + ", ".join(sorted(faltan)))
    return bloque(lambda m: variable_sf(SF[m]), lambda m: SF[m], [
        "/* Íconos del SGD (Glyphicons e imágenes) cambiados por SF Symbols, que la aplicación",
        "   dibuja con el sistema al iniciar (variables --sf-…). Toman el color del texto, así",
        "   que siguen el modo oscuro y el color de acento. Tamaño: el de la letra (1em). */",
    ], [
        "/* La animación “cargando” del SGD (un GIF) pasa a ser el indicador de actividad de",
        "   iOS (sus rayos, girando a saltos), en el color del texto secundario. */",
        "html.td-movil img[src*=\"loading.gif\"] {",
        "  content: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E\");",
        "  width: 36px !important; height: 36px !important; background: var(--c-on-surface-var);",
        f"  -webkit-mask: {variable_sf('rays')} center / contain no-repeat; mask: {variable_sf('rays')} center / contain no-repeat;",
        "  animation: td-girar 1s steps(8) infinite;",
        "}",
        "@keyframes td-girar { to { transform: rotate(360deg); } }",
    ])


def main(base, css, res=None):
    bloque_txt = bloque_material(base)
    with open(css, encoding="utf-8") as f:
        texto = f.read()
    if INICIO in texto:
        texto = re.sub(re.escape(INICIO) + r".*?" + re.escape(FIN), lambda _: bloque_txt, texto, flags=re.S)
    else:
        texto = texto.rstrip("\n") + "\n\n" + bloque_txt + "\n"
    with open(css, "w", encoding="utf-8") as f:
        f.write(texto)

    if res:
        carpeta = os.path.join(res, "drawable")
        os.makedirs(carpeta, exist_ok=True)
        simbolos = set(GLYPHICONS.values()) | set(OTROS.values()) | set(SOLO_DIBUJO.values()) | set(SOLO_BARRA)
        # Se borran los que no se usan.
        for viejo in os.listdir(carpeta):
            if viejo.startswith("td_") and viejo.endswith(".xml") and viejo[3:-4] not in simbolos:
                os.remove(os.path.join(carpeta, viejo))
        for m in sorted(simbolos):
            with open(os.path.join(carpeta, f"td_{m}.xml"), "w", encoding="utf-8") as f:
                f.write(vectorial(base, m))


if __name__ == "__main__":
    main(*sys.argv[1:4])
