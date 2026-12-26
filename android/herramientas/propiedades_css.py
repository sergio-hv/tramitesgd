"""
Reparto de propiedades entre las hojas de la vista adaptada, y lectura de CSS.

  sgd-estructura.css  cómo se ordena el contenido (disposición): común a Android e iOS.
  sgd-material.css    cómo se ve (colores, tipografía, tamaños, espacios, formas, íconos).

Cada propiedad va en una sola hoja, para que el orden de carga no altere el resultado.
ESTRUCTURA y PREFIJOS_ESTRUCTURA dicen cuáles van en la primera: una regla con
propiedades de las dos clases se escribe en las dos hojas, con el mismo selector.

Lo usa tema_ios.py.
"""

# Propiedades de disposición (lo demás es tema).
ESTRUCTURA = {
    "display", "position", "top", "right", "bottom", "left", "inset", "z-index",
    "float", "clear", "order", "visibility", "opacity", "box-sizing", "pointer-events",
    "overflow", "overflow-x", "overflow-y", "-webkit-overflow-scrolling", "scrollbar-width",
    "white-space", "word-break", "overflow-wrap", "word-wrap", "text-overflow", "hyphens",
    "text-align", "vertical-align", "table-layout", "border-collapse", "object-fit",
    "resize", "field-sizing", "isolation", "contain", "direction",
}
PREFIJOS_ESTRUCTURA = ("flex", "align-", "justify-", "place-", "grid")


def es_estructura(prop):
    p = prop.strip().lower()
    if p.startswith("--"):
        return False
    return p in ESTRUCTURA or p.startswith(PREFIJOS_ESTRUCTURA)


def leer_hasta(texto, i, cierre):
    """Avanza desde i hasta el carácter `cierre` de primer nivel (respeta comentarios,
    cadenas, paréntesis y llaves). Devuelve el índice del cierre."""
    nivel_par = nivel_llave = 0
    n = len(texto)
    while i < n:
        c = texto[i]
        if texto.startswith("/*", i):
            i = texto.index("*/", i) + 2
            continue
        if c in "\"'":
            j = i + 1
            while texto[j] != c:
                j += 2 if texto[j] == "\\" else 1
            i = j + 1
            continue
        if c == "(":
            nivel_par += 1
        elif c == ")":
            nivel_par -= 1
        elif nivel_par == 0 and nivel_llave == 0 and c in cierre:
            return i
        elif c == "{":
            nivel_llave += 1
        elif c == "}":
            nivel_llave -= 1
        i += 1
    return n


def partir_declaraciones(cuerpo):
    """Lista de (texto_decl, propiedad) y comentarios sueltos como (texto, None)."""
    piezas, i, n = [], 0, len(cuerpo)
    while i < n:
        while i < n and cuerpo[i].isspace():
            i += 1
        if i >= n:
            break
        if cuerpo.startswith("/*", i):
            j = cuerpo.index("*/", i) + 2
            piezas.append((cuerpo[i:j], None))
            i = j
            continue
        j = leer_hasta(cuerpo, i, ";")
        decl = cuerpo[i:j].strip()
        if decl:
            prop = decl.split(":", 1)[0].strip()
            piezas.append((decl, prop))
        i = j + 1
    return piezas
