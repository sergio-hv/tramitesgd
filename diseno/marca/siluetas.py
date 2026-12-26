"""Siluetas de un solo color como trazados rellenos (sin máscaras ni trazos).

Sirven donde el formato no admite máscaras: ícono temático (monocromo) y de
notificación de Android, y el ícono simbólico de GNOME. La geometría es la misma de
`marca.py` (unidades sobre 100); las operaciones booleanas se hacen con shapely.
"""
from shapely.geometry import Polygon, LineString, Point, LinearRing
from shapely.ops import unary_union
from shapely import affinity
import marca as m

PASOS = 12


def _q(p0, c, p1, n=PASOS):
    return [((1-t)**2*p0[0] + 2*(1-t)*t*c[0] + t*t*p1[0], (1-t)**2*p0[1] + 2*(1-t)*t*c[1] + t*t*p1[1])
            for t in (i / n for i in range(1, n + 1))]


def hoja():
    X0, X1, Y0, Y1, PL, R = m.X0, m.X1, m.Y0, m.Y1, m.PL, m.R
    p = [(X0 + R, Y0), (X1 - PL, Y0), (X1, Y0 + PL), (X1, Y1 - R)]
    p += _q((X1, Y1 - R), (X1, Y1), (X1 - R, Y1))
    p += [(X0 + R, Y1)]
    p += _q((X0 + R, Y1), (X0, Y1), (X0, Y1 - R))
    p += [(X0, Y0 + R)]
    p += _q((X0, Y0 + R), (X0, Y0), (X0 + R, Y0))
    return p


def pliegue():
    X1, Y0, PL = m.X1, m.Y0, m.PL
    return [(X1 - PL, Y0), (X1 - PL, Y0 + PL - 3)] + _q((X1 - PL, Y0 + PL - 3), (X1 - PL, Y0 + PL), (X1 - PL + 3, Y0 + PL)) + [(X1, Y0 + PL)]


def flecha():
    cx, cy, r = m.CX, m.CY, m.RI
    return (LineString([(cx - r * .48, cy), (cx + r * .40, cy)]),
            LineString([(cx + r * .02, cy - r * .38), (cx + r * .42, cy), (cx + r * .02, cy + r * .38)]))


def contorno(simple=False, trazo=6.0):
    """Silueta de contorno (como `marca_mono` sin relleno)."""
    lineas, grosor = (m.LINEAS_SIMPLES, m.GROSOR_SIMPLE) if simple else (m.LINEAS, trazo)
    if simple:
        trazo = m.GROSOR_SIMPLE
    partes = [LinearRing(hoja()).buffer(trazo / 2, join_style="round", quad_segs=8),
              LineString(pliegue()).buffer(trazo / 2, cap_style="round", join_style="round", quad_segs=8)]
    partes += [LineString([(a, y), (b, y)]).buffer(grosor / 2, cap_style="round", quad_segs=8) for a, b, y in lineas]
    cuerpo = unary_union(partes).difference(Point(m.CX, m.CY).buffer(m.RI + 4.5, quad_segs=16))
    ancho = 7 if simple else 5
    f1, f2 = flecha()
    hueco = unary_union([f1.buffer(ancho / 2, cap_style="round", quad_segs=8),
                         f2.buffer(ancho / 2, cap_style="round", join_style="round", quad_segs=8)])
    insignia = Point(m.CX, m.CY).buffer(m.RI, quad_segs=16).difference(hueco)
    return unary_union([cuerpo, insignia])


def transformar(geo, escala, dx, dy):
    return affinity.translate(affinity.scale(geo, escala, escala, origin=(0, 0)), dx, dy)


def a_trazado(geo, dec=2):
    """Trazado SVG/VectorDrawable (usar relleno par-impar)."""
    polis = getattr(geo, "geoms", [geo])
    out = []
    for p in polis:
        for anillo in [p.exterior, *p.interiors]:
            c = list(anillo.coords)[:-1]
            out.append("M" + " L".join(f"{x:.{dec}f},{y:.{dec}f}" for x, y in c) + "Z")
    return "".join(out)


def plantilla_px(g):
    """Contorno sobre la cuadrícula de píxeles a partir de la geometría de `pequenos.plantilla`
    (hoja, pliegue, t, lineas, gl, insignia, hueco, flecha)."""
    x0, y0, x1, y1 = g["hoja"]
    p, t = g["pliegue"], g["t"]
    a, b, c, d = x0 + t / 2, y0 + t / 2, x1 - t / 2, y1 - t / 2
    hoja_p = [(a, b), (c - p, b), (c, b + p), (c, d), (a, d)]
    partes = [LinearRing(hoja_p).buffer(t / 2, join_style="mitre"),
              LineString([(c - p, b), (c - p, b + p), (c, b + p)]).buffer(t / 2, cap_style="flat", join_style="mitre")]
    partes += [LineString([(u, y), (v, y)]).buffer(g["gl"] / 2, cap_style="flat") for u, v, y in g["lineas"]]
    cx, cy, r = g["insignia"]
    cuerpo = unary_union(partes).difference(Point(cx, cy).buffer(r + g["hueco"], quad_segs=16))
    fx0, fx1, fa, fg = g["flecha"]
    hueco = unary_union([
        LineString([(fx0, cy), (fx1 - fg * .6, cy)]).buffer(fg / 2, cap_style="square"),
        LineString([(fx1 - fa - fg * .3, cy - fa), (fx1 - fg * .5, cy), (fx1 - fa - fg * .3, cy + fa)]).buffer(fg / 2, cap_style="square", join_style="mitre")])
    return unary_union([cuerpo, Point(cx, cy).buffer(r, quad_segs=16).difference(hueco)])
