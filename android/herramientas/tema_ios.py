#!/usr/bin/env python3
"""
Genera sgd-ios.css, el tema de iOS de la vista adaptada, a partir de tres fuentes:

  tema-ios/variables.css    colores, esquinas, tipografía y sombras de iOS (a mano).
  sgd-material.css          cada componente que el tema Material viste, con sus mismos
                            selectores, pasado a las medidas de iOS (generado: tamaños
                            de letra de iOS, campos y botones de 44 pt, peso semibold en
                            vez de medium, sin espaciado de letras ni sombras de Material).
                            Así, una regla nueva en el tema Material tiene su versión de
                            iOS al volver a generar, sin escribirla dos veces.
  tema-ios/componentes.css  lo que en iOS tiene otra forma (a mano): campos rellenos,
                            botones en cápsula, menús y avisos translúcidos, etc.

Al final, la sección de íconos con SF Symbols (herramientas/iconos.py, bloque_ios).

Se vuelve a generar cada vez que cambie cualquiera de las fuentes:
    python3 tema_ios.py RUTA/assets/sgd-material.css RUTA/assets/sgd-ios.css
"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import iconos  # noqa: E402
from propiedades_css import leer_hasta, partir_declaraciones  # noqa: E402

AQUI = os.path.dirname(os.path.abspath(__file__))

CABECERA = """/*
 * Vista adaptada del SGD: tema de iOS. GENERADO por herramientas/tema_ios.py: no se
 * edita aquí, sino en sus fuentes (herramientas/tema-ios/ y el tema Material).
 *
 * Cómo se ve en iOS: colores del sistema, SF Pro, medidas de iOS (letra de 17 pt,
 * controles de 44 pt), campos rellenos, botones en cápsula, menús y avisos
 * translúcidos e íconos de SF Symbols. Se carga después de sgd-estructura.css, igual
 * que el tema Material en Android.
 */
"""

# Tamaños de letra de Material → los de los estilos de texto de iOS.
LETRA = {"16px": "17px", "14px": "15px", "12px": "13px"}
# Alturas y anchos de toque de Material (48 y 40) → 44 pt de iOS.
TOQUE = {"48px": "44px", "40px": "44px"}
PROP_TOQUE = {"height", "min-height", "width", "min-width"}


def importante(valor):
    v = valor.strip()
    if v.endswith("!important"):
        return v[: -len("!important")].strip(), " !important"
    return v, ""


def convertir(decl):
    prop, valor = decl.split(":", 1)
    p = prop.strip().lower()
    v, imp = importante(valor)
    if p == "font-size":
        v = LETRA.get(v, v)
    elif p == "font-weight":
        v = "600" if v == "500" else v
    elif p == "letter-spacing":
        v = "normal"
    elif p == "line-height":
        v = "22px" if v == "24px" else v
    elif p in PROP_TOQUE:
        v = TOQUE.get(v, v)
    elif p == "box-shadow":
        v = "none" if v == "var(--sombra-1)" else v
    elif p == "font":
        # [peso] tamaño[/alto] familia
        v = re.sub(r"^500(?=\s)", "600", v)
        v = re.sub(r"(?<![\d.])(16|14|12)px", lambda m: LETRA[m.group(0)], v, count=1)
        v = v.replace("/24px", "/22px")
    return f"{prop.strip()}: {v}{imp}"


def es_variables(prelude):
    return prelude in ("html.td-movil", "html.td-movil.td-oscuro")


def derivar(texto, sangria=""):
    """Reglas del tema Material con las medidas de iOS, sin sus comentarios (son de
    Material) salvo los títulos de sección, y sin las variables (van las de iOS)."""
    salida, i, n = [], 0, len(texto)
    omitir_seccion = False
    while i < n:
        m = re.compile(r"\s*").match(texto, i)
        i = m.end()
        if i >= n:
            break
        if texto.startswith("/*", i):
            j = texto.index("*/", i) + 2
            com = texto[i:j]
            if "-----" in com or "=====" in com:
                # La hoja inferior de los desplegables es solo de Android.
                omitir_seccion = "hoja inferior" in com
                if "variables" not in com and not omitir_seccion:
                    salida.append("")
                    salida.append(sangria + com)
            i = j
            continue
        llave = leer_hasta(texto, i, "{;")
        prelude = texto[i:llave].strip()
        if texto[llave:llave + 1] == ";":
            i = llave + 1
            continue
        cierre = leer_hasta(texto, llave + 1, "}")
        cuerpo = texto[llave + 1:cierre]
        i = cierre + 1
        if omitir_seccion or es_variables(prelude) or "#td-hoja" in prelude:
            continue
        if prelude.startswith("@media"):
            interior = derivar(cuerpo, sangria + "  ")
            if interior.strip():
                salida.append("")
                salida.append(f"{sangria}{prelude} {{\n{interior}\n{sangria}}}")
            continue
        if prelude.startswith("@"):
            salida.append(f"{sangria}{prelude} {{{cuerpo}}}")
            continue
        decls = [convertir(d) for d, p in partir_declaraciones(cuerpo) if p is not None]
        if not decls:
            continue
        linea = f"{sangria}{prelude} {{ " + "; ".join(decls) + "; }"
        salida.append(linea)
    return "\n".join(salida).strip("\n")


def main(material, destino):
    texto = open(material, encoding="utf-8").read()
    texto = re.sub(r"\A\s*/\*.*?\*/\s*", "", texto, count=1, flags=re.S)
    if iconos.INICIO in texto:
        texto = texto[: texto.index(iconos.INICIO)]
    variables = open(os.path.join(AQUI, "tema-ios", "variables.css"), encoding="utf-8").read().strip()
    componentes = open(os.path.join(AQUI, "tema-ios", "componentes.css"), encoding="utf-8").read().strip()
    partes = [
        CABECERA,
        variables,
        "/* ============================================================== derivado del tema Material */\n"
        "/* (generado: los mismos componentes con las medidas de iOS) */",
        derivar(texto),
        componentes,
        iconos.bloque_ios(),
    ]
    with open(destino, "w", encoding="utf-8") as f:
        f.write("\n\n".join(partes) + "\n")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
