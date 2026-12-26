"""Marca de TramiteSGD: hoja con líneas + insignia circular con flecha.

Todas las variantes se dibujan en un cuadro de 100×100 unidades (la "marca") y se
colocan dentro del lienzo de cada sistema con `colocar()`.
"""
import subprocess, tempfile, os
from PIL import Image

# Paleta de un solo azul: el mismo degradado en el fondo y en la insignia; las líneas
# usan su tono medio. La marca es "azul y blanco" en todos los sistemas.
AZUL1, AZUL2 = "#3C8BE0", "#1452A0"
AZUL_LINEA = "#286EC0"
AZUL_INSIGNIA1, AZUL_INSIGNIA2 = AZUL1, AZUL2
CONTORNO = "#4E5D70"

# Geometría de la marca (unidades sobre 100). Hoja con proporción A4 (1 : 1,414).
X0, X1, Y0, Y1, PL, R = 17, 74, 9.5, 90, 16, 4          # 57 × 80,5
# Margen lateral 11; tercera línea corta (alineada a la izquierda).
LINEAS = ((28, 63, 40), (28, 63, 52), (28, 49, 64))     # x inicial, x final, y
GROSOR_LINEA = 6
CX, CY, RI = 73, 79.5, 19                                # insignia (bajada para no tocar la 2.ª línea)
ARO = 3                                                  # anillo de la insignia sobre recuadros
CENTRO_HOJA = ((X0 + X1) / 2, (Y0 + Y1) / 2)
CAJA_CONJUNTO = (X0, Y0, CX + RI + ARO, CY + RI + ARO)   # x0, y0, x1, y1


def _hoja():
    return (f"M{X0+R},{Y0} L{X1-PL},{Y0} L{X1},{Y0+PL} L{X1},{Y1-R} Q{X1},{Y1} {X1-R},{Y1} "
            f"L{X0+R},{Y1} Q{X0},{Y1} {X0},{Y1-R} L{X0},{Y0+R} Q{X0},{Y0} {X0+R},{Y0} Z")


def _pliegue():
    return f"M{X1-PL},{Y0} L{X1-PL},{Y0+PL-3} Q{X1-PL},{Y0+PL} {X1-PL+3},{Y0+PL} L{X1},{Y0+PL} Z"


def _flecha(cx=None, cy=None, r=None):
    cx, cy, r = cx or CX, cy or CY, r or RI
    return (f"M{cx-r*0.48},{cy} L{cx+r*0.40},{cy} M{cx+r*0.02},{cy-r*0.38} "
            f"L{cx+r*0.42},{cy} L{cx+r*0.02},{cy+r*0.38}")


def _lineas(color, simple=False):
    lineas, grosor = (LINEAS_SIMPLES, GROSOR_SIMPLE) if simple else (LINEAS, GROSOR_LINEA)
    return "".join(f'<line x1="{a}" y1="{y}" x2="{b}" y2="{y}" stroke="{color}" stroke-width="{grosor}" stroke-linecap="round"/>'
                   for a, b, y in lineas)


def marca_color(hoja="#FFFFFF", hoja2="#EEF3F9", linea=AZUL_LINEA, insignia=(AZUL_INSIGNIA1, AZUL_INSIGNIA2),
                contorno=CONTORNO, aro=None, sombra=True, pliegue="#C9D8EA", id_="m", simple=False,
                borde=None):
    """Marca a color. `borde`: (ancho en unidades, opacidad) del contorno; None = contorno por omisión según el tamaño. `aro`: color del anillo que separa la insignia del fondo (sobre recuadros)."""
    filtro = (f'<filter id="{id_}s" x="-30%" y="-30%" width="160%" height="160%">'
              f'<feDropShadow dx="0" dy="1.2" stdDeviation="1.4" flood-color="#000" flood-opacity="0.22"/></filter>') if sombra else ""
    fs = f' filter="url(#{id_}s)"' if sombra else ""
    # En tamaños pequeños el contorno es más marcado, para que la hoja no se pierda sobre fondos claros.
    if borde is not None:
        trazo = f' stroke="{contorno}" stroke-opacity="{borde[1]}" stroke-width="{borde[0]}"' if borde[0] > 0 else ""
    else:
        trazo = (f' stroke="{contorno}" stroke-opacity="{0.9 if simple else 0.5}" stroke-width="{4 if simple else 1}"'
                 if contorno else "")
    anillo = f'<circle cx="{CX}" cy="{CY}" r="{RI+ARO}" fill="{aro}"/>' if aro else ""
    return f'''<defs>
 <linearGradient id="{id_}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{hoja}"/><stop offset="1" stop-color="{hoja2}"/></linearGradient>
 <linearGradient id="{id_}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{insignia[0]}"/><stop offset="1" stop-color="{insignia[1]}"/></linearGradient>
 {filtro}
</defs>
<path d="{_hoja()}" fill="url(#{id_}h)"{trazo}{fs}/>
<path d="{_pliegue()}" fill="{pliegue}"{trazo}/>
{_lineas(linea, simple)}
{anillo}
<circle cx="{CX}" cy="{CY}" r="{RI}" fill="url(#{id_}i)"{fs}/>
<path d="{_flecha()}" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>'''


LINEAS_SIMPLES = ((28, 62, 44), (28, 47, 58))
GROSOR_SIMPLE = 8


def marca_mono(color="#000000", relleno=False, id_="mm", trazo=6.0, simple=False):
    """Marca monocroma (plantilla de macOS, simbólica de GNOME, temática de Android,
    notificación). `relleno`: hoja llena con líneas caladas (estado activo)."""
    hueco = RI + 4.5
    lineas = LINEAS_SIMPLES if simple else LINEAS
    if simple:
        trazo = GROSOR_SIMPLE
    if relleno:
        cuerpo = (f'<path d="{_hoja()}" fill="{color}" stroke="{color}" stroke-width="{trazo*0.5}" stroke-linejoin="round" mask="url(#{id_}k)"/>')
        lineas_mask = "".join(f'<line x1="{a}" y1="{y}" x2="{b}" y2="{y}" stroke="#000" stroke-width="{trazo}" stroke-linecap="round"/>' for a, b, y in lineas)
        pliegue_mask = f'<path d="M{X1-PL},{Y0} L{X1-PL},{Y0+PL} L{X1},{Y0+PL}" fill="none" stroke="#000" stroke-width="{trazo*0.8}" stroke-linejoin="round"/>'
    else:
        cuerpo = (f'<g mask="url(#{id_}k)" fill="none" stroke="{color}" stroke-width="{trazo}" stroke-linejoin="round" stroke-linecap="round">'
                  f'<path d="{_hoja()}"/><path d="M{X1-PL},{Y0} L{X1-PL},{Y0+PL-3} Q{X1-PL},{Y0+PL} {X1-PL+3},{Y0+PL} L{X1},{Y0+PL}"/>'
                  + "".join(f'<line x1="{a}" y1="{y}" x2="{b}" y2="{y}"/>' for a, b, y in lineas) + '</g>')
        lineas_mask = pliegue_mask = ""
    return f'''<defs>
 <mask id="{id_}k" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
  <rect width="100" height="100" fill="#fff"/>{lineas_mask}{pliegue_mask}
  <circle cx="{CX}" cy="{CY}" r="{hueco}" fill="#000"/>
 </mask>
 <mask id="{id_}f" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
  <rect width="100" height="100" fill="#fff"/>
  <path d="{_flecha()}" fill="none" stroke="#000" stroke-width="{7 if simple else 5}" stroke-linecap="round" stroke-linejoin="round"/>
 </mask>
</defs>
{cuerpo}
<circle cx="{CX}" cy="{CY}" r="{RI}" fill="{color}" mask="url(#{id_}f)"/>'''


def colocar(contenido, x, y, tam):
    """Coloca la marca (100×100) en (x, y) con lado `tam` (en unidades del lienzo)."""
    k = tam / 100
    return f'<g transform="translate({x} {y}) scale({k})">{contenido}</g>'


def squircle_path(x, y, w, r):
    """Rectángulo de esquinas continuas (forma de los íconos de Apple)."""
    a, b, c, d, e, f, g = 1.52866483, 1.08849296, 0.86840694, 0.66993427, 0.06549600, 0.37282392, 0.16596123
    X1, Y1 = x + w, y + w
    p = [f"M{x+a*r},{y}", f"L{X1-a*r},{y}",
         f"C{X1-b*r},{y} {X1-c*r},{y} {X1-d*r},{y+e*r}", f"C{X1-f*r},{y+g*r} {X1-g*r},{y+f*r} {X1-e*r},{y+d*r}",
         f"C{X1},{y+c*r} {X1},{y+b*r} {X1},{y+a*r}", f"L{X1},{Y1-a*r}",
         f"C{X1},{Y1-b*r} {X1},{Y1-c*r} {X1-e*r},{Y1-d*r}", f"C{X1-g*r},{Y1-f*r} {X1-f*r},{Y1-g*r} {X1-d*r},{Y1-e*r}",
         f"C{X1-c*r},{Y1} {X1-b*r},{Y1} {X1-a*r},{Y1}", f"L{x+a*r},{Y1}",
         f"C{x+b*r},{Y1} {x+c*r},{Y1} {x+d*r},{Y1-e*r}", f"C{x+f*r},{Y1-g*r} {x+g*r},{Y1-f*r} {x+e*r},{Y1-d*r}",
         f"C{x},{Y1-c*r} {x},{Y1-b*r} {x},{Y1-a*r}", f"L{x},{y+a*r}",
         f"C{x},{y+b*r} {x},{y+c*r} {x+e*r},{y+d*r}", f"C{x+g*r},{y+f*r} {x+f*r},{y+g*r} {x+d*r},{y+e*r}",
         f"C{x+c*r},{y} {x+b*r},{y} {x+a*r},{y} Z"]
    return " ".join(p)


def svg(w, h, cuerpo, caja=None):
    """`caja`: viewBox alternativo (x, y, ancho, alto); p. ej. RECORTE para tamaños pequeños."""
    vb = " ".join(str(v) for v in caja) if caja else f"0 0 {w} {h}"
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}">{cuerpo}</svg>'

# Recorte ajustado a la marca: en tamaños pequeños (bandeja, barra de menú, simbólico)
# la marca ocupa todo el cuadro en lugar de dejar márgenes.
RECORTE = (9, 8.5, 91, 91)


def ubicar(lado, alto_hoja, centrar="hoja", desplazar=(0, 0)):
    """Posición (x, y, tamaño) de la marca dentro de un recuadro de `lado`, con la hoja
    ocupando `alto_hoja` (fracción del lado). `centrar`: "hoja" (centra solo la hoja)
    o "conjunto" (centra hoja + insignia)."""
    t = lado * alto_hoja / ((Y1 - Y0) / 100)
    k = t / 100
    x0, y0, x1, y1 = X0, Y0, max(X1, CX + RI + ARO), max(Y1, CY + RI + ARO)
    hx, hy = (X0 + X1) / 2, (Y0 + Y1) / 2
    if centrar == "hoja":
        cx, cy = hx, hy
    elif centrar == "intermedio":
        cx = (hx + (x0 + x1) / 2) / 2
        cy = (hy + (y0 + y1) / 2) / 2
    else:
        x0, y0, x1, y1 = CAJA_CONJUNTO
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    return lado / 2 - cx * k + desplazar[0], lado / 2 - cy * k + desplazar[1], t


def render(svg_texto, w, h=None):
    h = h or w
    with tempfile.TemporaryDirectory() as d:
        e, s = os.path.join(d, "a.svg"), os.path.join(d, "a.png")
        open(e, "w").write(svg_texto)
        subprocess.run(["rsvg-convert", "-w", str(w), "-h", str(h), e, "-o", s], check=True)
        return Image.open(s).convert("RGBA").copy()
