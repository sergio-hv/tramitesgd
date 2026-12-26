"""Tamaños pequeños dibujados sobre la cuadrícula de píxeles (16, 24, 32 y barra de menú).

Cada tamaño tiene su propia geometría en píxeles: bordes de la hoja y líneas caen en
píxeles enteros, y la flecha se dibuja con trazos de 1 o 2 px alineados al centro de la
insignia, para que no se lea como un “+”.
"""
from marca import AZUL1, AZUL2, AZUL_LINEA, CONTORNO, render

GRIS1, GRIS2, GRIS_LINEA = "#A3A8B0", "#6B7079", "#8A9099"

# Geometría por tamaño (píxeles). hoja: x0, y0, x1, y1; pliegue: lado del doblez;
# lineas: (x0, x1, y) con grosor `gl`; insignia: cx, cy, r; aro: grosor del anillo blanco;
# flecha: (x inicial, x punta, semialto de la cabeza, grosor).
GEOM = {
16: dict(hoja=(0, 0, 10, 14), pliegue=3, gl=2, lineas=((2, 7, 4), (2, 5, 7)), curvas=False,
             insignia=(10.5, 10.5, 4.5), aro=1, flecha=(7.5, 13, 2, 1)),
    24: dict(hoja=(2, 1, 16, 21), pliegue=4, gl=2, lineas=((5, 13, 6), (5, 10, 10)),
             insignia=(17, 18, 5), aro=1, flecha=(14.5, 20.5, 2, 2), curvas="esquinas"),
    32: dict(hoja=(3, 1, 22, 28), pliegue=5, gl=2, lineas=((7, 18, 8), (7, 18, 12), (7, 13, 16)),
             insignia=(23, 24, 6), aro=1, flecha=(20, 27, 2.5, 2), curvas=True),
}


def _hoja(x0, y0, x1, y1, p, r=0):
    """Hoja con doblez; `r`: radio de las tres esquinas no dobladas (0 = rectas)."""
    if not r:
        return f"M{x0},{y0} L{x1-p},{y0} L{x1},{y0+p} L{x1},{y1} L{x0},{y1} Z"
    return (f"M{x0+r},{y0} L{x1-p},{y0} L{x1},{y0+p} L{x1},{y1-r} Q{x1},{y1} {x1-r},{y1} "
            f"L{x0+r},{y1} Q{x0},{y1} {x0},{y1-r} L{x0},{y0+r} Q{x0},{y0} {x0+r},{y0} Z")


def objeto_px(n, gris=False, contorno=CONTORNO, op_contorno=0.5, **cambios):
    """Ícono como objeto (Windows, Linux, bandeja en color) en el tamaño `n`.
    Curvas solo donde miden al menos 1 px: `curvas` = False (todo recto, 16 px),
    "esquinas" (esquinas de la hoja redondeadas, 24 px) o True (también extremos
    redondos en líneas y flecha, 32 px)."""
    g = dict(GEOM[n], **cambios)
    curvas = g["curvas"]
    esquinas = curvas in (True, "esquinas")
    x0, y0, x1, y1 = g["hoja"]
    p = g["pliegue"]
    cx, cy, r = g["insignia"]
    i1, i2, lin = (GRIS1, GRIS2, GRIS_LINEA) if gris else (AZUL1, AZUL2, AZUL_LINEA)
    # Contorno de 1 px por dentro del borde (trazo centrado a 0,5 px).
    radio = max(1, round(n * 0.04 * 2) / 2) if esquinas else 0
    h = _hoja(x0 + .5, y0 + .5, x1 - .5, y1 - .5, p, radio)
    pli = f"M{x1-p-.5},{y0+.5} L{x1-p-.5},{y0+p-.5} L{x1-.5},{y0+p-.5}"
    gl = g["gl"]
    if curvas is True:  # extremos redondos: el trazo va por el centro de la franja de píxeles
        lineas = "".join(f'<line x1="{a+gl/2}" y1="{y+gl/2}" x2="{b-gl/2}" y2="{y+gl/2}" stroke="{lin}" stroke-width="{gl}" stroke-linecap="round"/>'
                         for a, b, y in g["lineas"])
    else:
        lineas = "".join(f'<rect x="{a}" y="{y}" width="{b-a}" height="{gl}" fill="{lin}"/>' for a, b, y in g["lineas"])
    fx0, fx1, fa, fg = g["flecha"]
    flecha = (f'<path d="M{fx0},{cy} L{fx1-fg*0.6},{cy} M{fx1-fa-fg*0.3},{cy-fa} L{fx1-fg*0.5},{cy} L{fx1-fa-fg*0.3},{cy+fa}" '
              f'fill="none" stroke="#fff" stroke-width="{fg}" stroke-linecap="{"round" if curvas is True else "square"}" stroke-linejoin="{"round" if curvas is True else "miter"}"/>')
    cuerpo = f'''<defs>
<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EEF3F9"/></linearGradient>
<linearGradient id="i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{i1}"/><stop offset="1" stop-color="{i2}"/></linearGradient>
</defs>
<path d="{h}" fill="url(#h)" stroke="{contorno}" stroke-opacity="{op_contorno}" stroke-width="1" stroke-linejoin="miter"/>
<path d="{pli}" fill="#C9D8EA" stroke="{contorno}" stroke-opacity="{op_contorno}" stroke-width="1"/>
{lineas}
<circle cx="{cx}" cy="{cy}" r="{r + g['aro']}" fill="#fff"/>
<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#i)"/>
{flecha}'''
    return render(f'<svg xmlns="http://www.w3.org/2000/svg" width="{n}" height="{n}" viewBox="0 0 {n} {n}">{cuerpo}</svg>', n)


# Barra de menú de macOS: plantilla de 18 pt a 2× (36 px), la que usa la aplicación. Solo negro + transparencia.
GEOM_PLANTILLA = {
    36: dict(hoja=(4, 2, 26, 34), pliegue=7, t=2, lineas=((9, 20, 13.5), (9, 14, 19.5)), gl=3,
             insignia=(26, 26, 9), hueco=2, flecha=(21.5, 30.5, 3.5, 2.4)),
}


def plantilla(n, relleno=False, color="#000"):
    """Ícono de plantilla: contorno (sin conexión) o relleno (conectado)."""
    g = GEOM_PLANTILLA[n]
    x0, y0, x1, y1 = g["hoja"]
    p, t = g["pliegue"], g["t"]
    cx, cy, r = g["insignia"]
    fx0, fx1, fa, fg = g["flecha"]
    hueco = r + g["hueco"]
    h = _hoja(x0 + t / 2, y0 + t / 2, x1 - t / 2, y1 - t / 2, p)
    lineas = "".join(f'<line x1="{a}" y1="{y}" x2="{b}" y2="{y}"/>' for a, b, y in g["lineas"])
    flecha = (f'<path d="M{fx0},{cy} L{fx1-fg*0.6},{cy} M{fx1-fa-fg*0.3},{cy-fa} L{fx1-fg*0.5},{cy} L{fx1-fa-fg*0.3},{cy+fa}" '
              f'fill="none" stroke="#000" stroke-width="{fg}" stroke-linecap="round" stroke-linejoin="round"/>')
    if relleno:
        hoja = (f'<path d="{h}" fill="{color}" stroke="{color}" stroke-width="{t}" stroke-linejoin="round" mask="url(#k)"/>')
        cal = (f'<g stroke="#000" stroke-width="{g["gl"]}" stroke-linecap="round">{lineas}</g>'
               f'<path d="M{x1-p},{y0} L{x1-p},{y0+p} L{x1},{y0+p}" fill="none" stroke="#000" stroke-width="{t*0.8}"/>')
    else:
        hoja = (f'<g mask="url(#k)" fill="none" stroke="{color}" stroke-width="{t}" stroke-linejoin="round" stroke-linecap="round">'
                f'<path d="{h}"/><path d="M{x1-t/2-p},{y0+t/2} L{x1-t/2-p},{y0+t/2+p} L{x1-t/2},{y0+t/2+p}"/>'
                f'<g stroke-width="{g["gl"]}">{lineas}</g></g>')
        cal = ""
    cuerpo = f'''<defs>
<mask id="k" maskUnits="userSpaceOnUse" x="0" y="0" width="{n}" height="{n}"><rect width="{n}" height="{n}" fill="#fff"/>{cal}
<circle cx="{cx}" cy="{cy}" r="{hueco}" fill="#000"/></mask>
<mask id="f" maskUnits="userSpaceOnUse" x="0" y="0" width="{n}" height="{n}"><rect width="{n}" height="{n}" fill="#fff"/>{flecha}</mask>
</defs>{hoja}<circle cx="{cx}" cy="{cy}" r="{r}" fill="{color}" mask="url(#f)"/>'''
    return render(f'<svg xmlns="http://www.w3.org/2000/svg" width="{n}" height="{n}" viewBox="0 0 {n} {n}">{cuerpo}</svg>', n)


def simbolico(n=16, color="#2E3436"):
    """Ícono simbólico de GNOME (16 px): versión de contorno de la plantilla, en 16 px."""
    g = dict(hoja=(2, 1, 12, 15), pliegue=3, t=1, lineas=((4.5, 9.5, 5.5), (4.5, 6.5, 8.5)), gl=1,
             insignia=(11.5, 11.5, 4.5), hueco=1, flecha=(9, 14, 2, 1))
    GEOM_PLANTILLA[16] = g
    return plantilla(16, False, color)
