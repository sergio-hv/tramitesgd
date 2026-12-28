"""Genera los íconos definitivos de TramiteSGD para el proyecto.

Uso: python3 aplicar.py <raíz del proyecto>   (por ejemplo: python3 diseno/marca/aplicar.py .)
Escribe en app/icons/ (macOS, Windows, Linux, bandejas), en android/app/src/main/res/ y en
ios/TramiteSGD/Assets.xcassets/AppIcon.appiconset/.
"""
import sys, os
from PIL import Image, ImageFilter
from marca import *
from laminas import ALTO_HOJA_APPLE, ALTO_HOJA_ANDROID, CENTRADO, objeto, android
from pequenos import objeto_px, plantilla
import siluetas as s

RAIZ = sys.argv[1] if len(sys.argv) > 1 else "salida"
ICONOS = os.path.join(RAIZ, "app/icons")
RES = os.path.join(RAIZ, "android/app/src/main/res")
for d in (ICONOS, os.path.join(ICONOS, "linux"), os.path.join(RES, "drawable"), os.path.join(RES, "mipmap-anydpi-v26")):
    os.makedirs(d, exist_ok=True)


# ------------------------------------------------------------------ macOS
def icono_mac():
    """Plantilla de Apple: cuerpo de 824 px centrado en 1024, con sombra suave."""
    forma = squircle_path(0, 0, 100, 22.5)
    x, y, t = ubicar(100, ALTO_HOJA_APPLE, CENTRADO)
    cuerpo = (f'<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{AZUL1}"/>'
              f'<stop offset="1" stop-color="{AZUL2}"/></linearGradient></defs><path d="{forma}" fill="url(#bg)"/>'
              + colocar(marca_color(aro="#FFFFFF", sombra=False, contorno=None), x, y, t))
    cara = render(svg(100, 100, cuerpo), 824)
    lienzo = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    sombra = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    negro = Image.new("RGBA", cara.size, (0, 0, 0, 77))
    sombra.paste(negro, (100, 112), cara.split()[3])
    lienzo.alpha_composite(sombra.filter(ImageFilter.GaussianBlur(14)))
    lienzo.alpha_composite(cara, (100, 100))
    return lienzo


mac = icono_mac()
mac.save(os.path.join(ICONOS, "icon.icns"))

# ------------------------------------------------------------------ Windows y Linux
def objeto_final(n):
    return objeto_px(n) if n <= 32 else objeto(n)

tam_ico = [16, 24, 32, 48, 64, 128, 256]
imgs = [objeto_final(n) for n in tam_ico]
imgs[-1].save(os.path.join(ICONOS, "icon.ico"), format="ICO", sizes=[(n, n) for n in tam_ico], append_images=imgs[:-1])
objeto_final(32).save(os.path.join(ICONOS, "32x32.png"))
objeto_final(128).save(os.path.join(ICONOS, "128x128.png"))
objeto_final(256).save(os.path.join(ICONOS, "128x128@2x.png"))
objeto_final(512).save(os.path.join(ICONOS, "icon.png"))

# Bandejas: plantilla en macOS; en color en Windows y Linux (gris = sin conexión).
plantilla(36, False).save(os.path.join(ICONOS, "bandeja.png"))
plantilla(36, True).save(os.path.join(ICONOS, "bandeja_conectado.png"))
objeto_px(32, gris=True).save(os.path.join(ICONOS, "bandeja_color.png"))
objeto_px(32).save(os.path.join(ICONOS, "bandeja_color_conectado.png"))


# Ícono simbólico de GNOME (16 × 16, un solo color que el tema vuelve a teñir).
def ajustar(geo, lado, margen):
    x0, y0, x1, y1 = geo.bounds
    k = (lado - 2 * margen) / max(x1 - x0, y1 - y0)
    g = s.transformar(geo, k, 0, 0)
    x0, y0, x1, y1 = g.bounds
    return s.transformar(g, 1, (lado - (x1 - x0)) / 2 - x0, (lado - (y1 - y0)) / 2 - y0)

import pequenos
pequenos.simbolico()  # registra la geometría de 16 px
simb = s.plantilla_px(pequenos.GEOM_PLANTILLA[16])
open(os.path.join(ICONOS, "linux/tramitesgd-symbolic.svg"), "w").write(
    f'<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">'
    f'<path fill="#2e3436" fill-rule="evenodd" d="{s.a_trazado(simb, 3)}"/></svg>\n')

# ------------------------------------------------------------------ Android
VD = ('<?xml version="1.0" encoding="utf-8"?>\n<vector xmlns:android="http://schemas.android.com/apk/res/android"\n'
      '    xmlns:aapt="http://schemas.android.com/aapt"\n    android:width="{w}dp" android:height="{w}dp"\n'
      '    android:viewportWidth="{v}" android:viewportHeight="{v}">\n{cuerpo}</vector>\n')


def degradado(c1, c2, y0, y1, x=0):
    return (f'        <aapt:attr name="android:fillColor">\n            <gradient android:type="linear" android:startX="{x}" '
            f'android:startY="{y0}" android:endX="{x}" android:endY="{y1}" android:startColor="{c1}" android:endColor="{c2}"/>\n'
            f'        </aapt:attr>\n')


def circulo(cx, cy, r):
    return f"M{cx-r},{cy} a{r},{r} 0 1,0 {2*r},0 a{r},{r} 0 1,0 {-2*r},0Z"


# Ícono visible de 72 dp dentro del lienzo adaptable de 108 dp.
x, y, t = ubicar(100, ALTO_HOJA_ANDROID, CENTRADO)
k = 0.72
TX, TY, ESC = 18 + k * x, 18 + k * y, k * t / 100

fondo = (f'    <path android:pathData="M0,0h108v108h-108z">\n{degradado(AZUL1, AZUL2, 0, 108, 54)}    </path>\n')
open(os.path.join(RES, "drawable/ic_launcher_fondo.xml"), "w").write(VD.format(w=108, v=108, cuerpo=fondo))

hoja_d = (f"M{X0+R},{Y0} L{X1-PL},{Y0} L{X1},{Y0+PL} L{X1},{Y1-R} Q{X1},{Y1} {X1-R},{Y1} L{X0+R},{Y1} "
          f"Q{X0},{Y1} {X0},{Y1-R} L{X0},{Y0+R} Q{X0},{Y0} {X0+R},{Y0}Z")
pliegue_d = f"M{X1-PL},{Y0} L{X1-PL},{Y0+PL-3} Q{X1-PL},{Y0+PL} {X1-PL+3},{Y0+PL} L{X1},{Y0+PL}Z"
lineas_d = "".join(f"M{a},{yy} L{b},{yy}" for a, b, yy in LINEAS)
f1 = f"M{CX-RI*0.48},{CY} L{CX+RI*0.40},{CY} M{CX+RI*0.02},{CY-RI*0.38} L{CX+RI*0.42},{CY} L{CX+RI*0.02},{CY+RI*0.38}"
frente = (f'    <group android:translateX="{TX:.4f}" android:translateY="{TY:.4f}" android:scaleX="{ESC:.5f}" android:scaleY="{ESC:.5f}">\n'
          f'    <path android:pathData="{hoja_d}">\n{degradado("#FFFFFF", "#EEF3F9", Y0, Y1)}    </path>\n'
          f'    <path android:fillColor="#C9D8EA" android:pathData="{pliegue_d}"/>\n'
          f'    <path android:strokeColor="{AZUL_LINEA}" android:strokeWidth="{GROSOR_LINEA}" android:strokeLineCap="round" android:pathData="{lineas_d}"/>\n'
          f'    <path android:fillColor="#FFFFFF" android:pathData="{circulo(CX, CY, RI + ARO)}"/>\n'
          f'    <path android:pathData="{circulo(CX, CY, RI)}">\n{degradado(AZUL_INSIGNIA1, AZUL_INSIGNIA2, CY-RI, CY+RI)}    </path>\n'
          f'    <path android:strokeColor="#FFFFFF" android:strokeWidth="4.6" android:strokeLineCap="round" android:strokeLineJoin="round" android:pathData="{f1}"/>\n'
          f'    </group>\n')
open(os.path.join(RES, "drawable/ic_launcher_foreground.xml"), "w").write(VD.format(w=108, v=108, cuerpo=frente))

mono = s.transformar(s.contorno(), ESC, TX, TY)
open(os.path.join(RES, "drawable/ic_launcher_monocromo.xml"), "w").write(VD.format(w=108, v=108, cuerpo=
    f'    <path android:fillColor="#FFFFFF" android:fillType="evenOdd" android:pathData="{s.a_trazado(mono)}"/>\n'))

noti = ajustar(s.contorno(simple=True), 24, 1.5)
open(os.path.join(RES, "drawable/ic_notificacion.xml"), "w").write(VD.format(w=24, v=24, cuerpo=
    f'    <path android:fillColor="#FFFFFF" android:fillType="evenOdd" android:pathData="{s.a_trazado(noti, 3)}"/>\n'))

open(os.path.join(RES, "mipmap-anydpi-v26/ic_launcher.xml"), "w").write(
    '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
    '    <background android:drawable="@drawable/ic_launcher_fondo" />\n'
    '    <foreground android:drawable="@drawable/ic_launcher_foreground" />\n'
    '    <monochrome android:drawable="@drawable/ic_launcher_monocromo" />\n</adaptive-icon>\n')

for carpeta, n in (("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)):
    os.makedirs(os.path.join(RES, f"mipmap-{carpeta}"), exist_ok=True)
    android("circulo", "normal", n).save(os.path.join(RES, f"mipmap-{carpeta}/ic_launcher.png"))
# ------------------------------------------------------------------ iOS
# El mismo dibujo que el ícono de macOS (marca y proporciones), pero a sangre: iOS
# recorta las esquinas y no lleva sombra propia. Tres versiones: normal, oscura y
# teñida (iOS 18 o posterior), con los mismos colores que las de Apple en laminas.py.
def iconos_ios(raiz):
    from laminas import fondo_grad
    destino = os.path.join(raiz, "ios/TramiteSGD/Assets.xcassets/AppIcon.appiconset")
    os.makedirs(destino, exist_ok=True)
    x, y, t = ubicar(100, ALTO_HOJA_APPLE, CENTRADO)
    cuadro = '<rect width="100" height="100" fill="url(#bg)"/>'
    normal = fondo_grad(AZUL1, AZUL2) + cuadro + colocar(marca_color(aro="#FFFFFF", sombra=False, contorno=None), x, y, t)
    oscuro = fondo_grad("#2B2D31", "#0E0F11") + cuadro + colocar(
        marca_color(hoja="#EEF1F6", hoja2="#D9E0EA", aro="#1A1B1E", sombra=False, contorno=None, pliegue="#B4C6DC"), x, y, t)
    # Teñido: en escala de grises; el sistema le aplica el color que elija la persona.
    tenido = fondo_grad("#000000", "#000000") + cuadro + colocar(marca_mono("#FFFFFF", relleno=True, id_="t"), x, y, t)
    for nombre, cuerpo in (("icono.png", normal), ("icono-oscuro.png", oscuro), ("icono-tenido.png", tenido)):
        img = render(svg(100, 100, cuerpo), 1024).convert("RGB")
        if nombre == "icono-tenido.png":
            img = img.convert("L").convert("RGB")
        img.save(os.path.join(destino, nombre))
    open(os.path.join(destino, "Contents.json"), "w").write("""{
  "images" : [
    { "filename" : "icono.png", "idiom" : "universal", "platform" : "ios", "size" : "1024x1024" },
    { "appearances" : [ { "appearance" : "luminosity", "value" : "dark" } ],
      "filename" : "icono-oscuro.png", "idiom" : "universal", "platform" : "ios", "size" : "1024x1024" },
    { "appearances" : [ { "appearance" : "luminosity", "value" : "tinted" } ],
      "filename" : "icono-tenido.png", "idiom" : "universal", "platform" : "ios", "size" : "1024x1024" }
  ],
  "info" : { "author" : "xcode", "version" : 1 }
}
""")

    # El mismo, en pequeño, para “Acerca de TramiteSGD”.
    dentro = os.path.join(raiz, "ios/TramiteSGD/Assets.xcassets/Icono.imageset")
    os.makedirs(dentro, exist_ok=True)
    for nombre, cuerpo in (("icono.png", normal), ("icono-oscuro.png", oscuro)):
        render(svg(100, 100, cuerpo), 252).convert("RGB").save(os.path.join(dentro, nombre))
    open(os.path.join(dentro, "Contents.json"), "w").write("""{
  "images" : [
    { "filename" : "icono.png", "idiom" : "universal" },
    { "appearances" : [ { "appearance" : "luminosity", "value" : "dark" } ],
      "filename" : "icono-oscuro.png", "idiom" : "universal" }
  ],
  "info" : { "author" : "xcode", "version" : 1 }
}
""")


iconos_ios(RAIZ)
print("listo:", RAIZ)
