"""Láminas de vista previa de los íconos de TramiteSGD en cada sistema."""
from marca import *
from PIL import Image, ImageDraw, ImageFont, ImageFilter

import os


def fuente(archivo, tam):
    """Inter si está instalada; si no, la fuente por omisión de Pillow."""
    for carpeta in ("/usr/share/fonts/opentype/inter/", "/Library/Fonts/",
                    os.path.expanduser("~/Library/Fonts/")):
        try:
            return ImageFont.truetype(os.path.join(carpeta, archivo), tam)
        except OSError:
            pass
    return ImageFont.load_default(tam)


T_TITULO = fuente("Inter-SemiBold.otf", 30)
T_FILA = fuente("Inter-SemiBold.otf", 19)
T_NOTA = fuente("Inter-Regular.otf", 15)
ANCHO = 1500
# Las láminas se guardan en diseno/marca/vista/ (excluida del repositorio).
SAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "vista") + os.sep


# ----------------------------------------------------------------- piezas
def fondo_grad(c1, c2, id_="bg"):
    return f'<defs><linearGradient id="{id_}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>'


def brillo_vidrio(forma):
    """Aproximación del borde especular de Liquid Glass."""
    return (f'<defs><linearGradient id="spec" x1="0" y1="0" x2="1" y2="1">'
            f'<stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.05"/>'
            f'<stop offset="0.7" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0.35"/></linearGradient></defs>'
            f'<path d="{forma}" fill="none" stroke="url(#spec)" stroke-width="1.6"/>')


# Tamaño de la hoja respecto del ícono y forma de centrar (ver `ubicar()` en marca.py).
ALTO_HOJA_APPLE = 0.60
ALTO_HOJA_ANDROID = 0.60
CENTRADO = "intermedio"


def apple(modo, n=240, fondo_img=None):
    """Ícono de Apple (macOS/iOS 26). modo: normal, oscuro, transparente_claro,
    transparente_oscuro, tenido_claro, tenido_oscuro."""
    forma = squircle_path(0, 0, 100, 22.5)
    x, y, t = ubicar(100, ALTO_HOJA_APPLE, CENTRADO)
    if modo == "normal":
        cuerpo = fondo_grad(AZUL1, AZUL2) + f'<path d="{forma}" fill="url(#bg)"/>' + \
            colocar(marca_color(aro="#FFFFFF", sombra=False, contorno=None), x, y, t) + brillo_vidrio(forma)
    elif modo == "oscuro":
        cuerpo = fondo_grad("#2B2D31", "#0E0F11") + f'<path d="{forma}" fill="url(#bg)"/>' + \
            colocar(marca_color(hoja="#EEF1F6", hoja2="#D9E0EA", aro="#1A1B1E",
                                sombra=False, contorno=None, pliegue="#B4C6DC"), x, y, t) + brillo_vidrio(forma)
    elif modo.startswith("tenido"):
        tinte = "#2FB457"
        if modo == "tenido_oscuro":
            cuerpo = fondo_grad("#1E2A22", "#0B0F0C") + f'<path d="{forma}" fill="url(#bg)"/>' + \
                colocar(marca_mono(tinte, relleno=True, id_="t"), x, y, t) + brillo_vidrio(forma)
        else:
            cuerpo = fondo_grad("#E3F6E8", "#C4EBCF") + f'<path d="{forma}" fill="url(#bg)"/>' + \
                colocar(marca_mono("#1D7A3A", relleno=True, id_="t"), x, y, t) + brillo_vidrio(forma)
    else:  # transparente: vidrio sobre el fondo de pantalla
        claro = modo == "transparente_claro"
        velo = "#FFFFFF" if claro else "#000000"
        op = 0.28 if claro else 0.42
        cuerpo = f'<path d="{forma}" fill="{velo}" fill-opacity="{op}"/>' + \
            colocar(marca_mono("#FFFFFF", relleno=True, id_="v"), x, y, t).replace('fill="#FFFFFF"', 'fill="#FFFFFF" fill-opacity="0.92"') + brillo_vidrio(forma)
    img = render(svg(100, 100, cuerpo), n)
    if modo.startswith("transparente") and fondo_img is not None:
        # Desenfoque del fondo detrás del vidrio.
        borroso = fondo_img.resize((n, n)).filter(ImageFilter.GaussianBlur(n / 18))
        mascara = render(svg(100, 100, f'<path d="{forma}" fill="#000"/>'), n).split()[3]
        base = Image.new("RGBA", (n, n), (0, 0, 0, 0))
        base.paste(borroso, (0, 0), mascara)
        base.alpha_composite(img)
        img = base
    return img


def android(forma, modo="normal", n=200):
    """Ícono adaptable de Android con la máscara indicada. modo: normal, tematico_claro, tematico_oscuro."""
    if forma == "circulo":
        f = '<circle cx="50" cy="50" r="50" fill="url(#bg)"/>'
    elif forma == "squircle":
        f = f'<path d="{squircle_path(0,0,100,30)}" fill="url(#bg)"/>'
    else:
        f = '<rect width="100" height="100" rx="16" fill="url(#bg)"/>'
    # Zona segura de Android: círculo de 66 dp dentro del ícono visible de 72 dp.
    x, y, t = ubicar(100, ALTO_HOJA_ANDROID, CENTRADO)
    if modo == "normal":
        cuerpo = fondo_grad(AZUL1, AZUL2) + f + colocar(marca_color(aro="#FFFFFF", sombra=False, contorno=None), x, y, t)
    elif modo == "tematico_claro":
        cuerpo = fondo_grad("#DCE6FA", "#DCE6FA") + f + colocar(marca_mono("#1E3D6E", id_="a"), x, y, t)
    else:
        cuerpo = fondo_grad("#283247", "#283247") + f + colocar(marca_mono("#C9D8F7", id_="a"), x, y, t)
    return render(svg(100, 100, cuerpo), n)


def objeto(n, insignia_gris=False):
    """Marca como objeto (Windows y Linux)."""
    ins = ("#A3A8B0", "#6B7079") if insignia_gris else (AZUL_INSIGNIA1, AZUL_INSIGNIA2)
    pequeno = n <= 32
    caja = RECORTE if pequeno else None
    # Contorno de 1 píxel exacto en cada tamaño, oscuro al 50 %.
    un_px = (RECORTE[2] if pequeno else 100) / n
    return render(svg(100, 100, marca_color(insignia=ins, id_="o", simple=pequeno, sombra=not pequeno, borde=(un_px, 0.5)),
                      caja), n)


def mono(n, color, relleno=False):
    # En tamaños pequeños (barra de menú, bandeja, simbólico) se usa la versión simplificada.
    return render(svg(100, 100, marca_mono(color, relleno=relleno, id_="x", simple=n <= 48), RECORTE if n <= 48 else None), n)


def fondo_pantalla(w, h, oscuro=False):
    """Fondo de pantalla de ejemplo (degradado de colores) para iOS y los modos transparentes."""
    c = ("#F6B37A", "#E36FA0", "#6E7BF2") if not oscuro else ("#3B2A5C", "#1B3A5A", "#0E1B2E")
    return render(svg(100, 100, f'<defs><linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c[0]}"/>'
                                f'<stop offset="0.5" stop-color="{c[1]}"/><stop offset="1" stop-color="{c[2]}"/></linearGradient></defs>'
                                f'<rect width="100" height="100" fill="url(#w)"/>'), w, h)


# ----------------------------------------------------------------- lámina
class Lamina:
    def __init__(self, titulo, nota):
        self.filas = []
        self.titulo, self.nota = titulo, nota

    def fila(self, titulo, celdas, nota="", fondo=(255, 255, 255)):
        """celdas: lista de (imagen, etiqueta)."""
        self.filas.append((titulo, celdas, nota, fondo))

    def guardar(self, nombre):
        bloques = []
        for titulo, celdas, nota, fondo in self.filas:
            alto = max(c[0].height for c in celdas) + 40
            bloques.append(alto + 70 + (22 if nota else 0))
        h = 110 + sum(bloques) + 20
        med = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
        anchos = [40 + sum(max(im.width, int(med.textlength(et, font=T_NOTA))) + 30 for im, et in c) + 10 for _, c, _, _ in self.filas]
        ancho = max([ANCHO] + anchos)
        img = Image.new("RGBA", (ancho, h), (246, 246, 248, 255))
        d = ImageDraw.Draw(img)
        d.text((40, 30), self.titulo, font=T_TITULO, fill=(20, 20, 24))
        d.text((40, 72), self.nota, font=T_NOTA, fill=(90, 90, 100))
        y = 110
        for (titulo, celdas, nota, fondo), alto_b in zip(self.filas, bloques):
            d.text((40, y + 8), titulo, font=T_FILA, fill=(30, 30, 36))
            if nota:
                d.text((40, y + 34), nota, font=T_NOTA, fill=(100, 100, 110))
            yc = y + (60 if nota else 40)
            x = 40
            for im, et in celdas:
                ancho = max(im.width, int(d.textlength(et, font=T_NOTA))) + 30
                img.alpha_composite(im, (x, yc))
                d.text((x, yc + im.height + 8), et, font=T_NOTA, fill=(70, 70, 80))
                x += ancho
            y += alto_b
        os.makedirs(SAL, exist_ok=True)
        img.convert("RGB").save(SAL + nombre, quality=95)
        return SAL + nombre


def panel(contenido, w, h, color):
    """Coloca un elemento centrado en un rectángulo de color (barra de menú, panel, etc.)."""
    p = Image.new("RGBA", (w, h), color + (255,))
    p.alpha_composite(contenido, ((w - contenido.width) // 2, (h - contenido.height) // 2))
    return p


def ampliar(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def sobre(im, color, margen=16):
    p = Image.new("RGBA", (im.width + 2 * margen, im.height + 2 * margen), color + (255,))
    p.alpha_composite(im, (margen, margen))
    return p
