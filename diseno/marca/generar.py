from laminas import *

CLARO, OSCURO = (236, 236, 238), (30, 30, 32)
WP_C, WP_O = fondo_pantalla(240, 240), fondo_pantalla(240, 240, oscuro=True)

def en_fondo(im, fondo_img):
    b = fondo_img.copy().resize((im.width + 40, im.height + 40)); b.alpha_composite(im, (20, 20)); return b

# ------------------------------------------------------------------ macOS
L = Lamina("macOS 26 (Tahoe)", "Ícono con capas para Icon Composer. Liquid Glass, transparencia y tinte son aproximaciones: la versión exacta la genera macOS.")
n = 200
L.fila("Ícono de la aplicación: modos del sistema", [
    (sobre(apple("normal", n), CLARO, 20), "Normal"),
    (sobre(apple("oscuro", n), OSCURO, 20), "Oscuro"),
    (en_fondo(apple("transparente_claro", n, WP_C), WP_C), "Transparente (claro)"),
    (en_fondo(apple("transparente_oscuro", n, WP_O), WP_O), "Transparente (oscuro)"),
    (sobre(apple("tenido_claro", n), CLARO, 20), "Teñido (claro)"),
    (sobre(apple("tenido_oscuro", n), OSCURO, 20), "Teñido (oscuro)"),
])
L.fila("Tamaños reales (Finder, Dock, listas)", [
    (sobre(apple("normal", 128), CLARO), "128"), (sobre(apple("normal", 64), CLARO), "64"),
    (sobre(apple("normal", 32), CLARO), "32"), (sobre(apple("normal", 16), CLARO), "16"),
    (sobre(apple("oscuro", 128), OSCURO), "128 oscuro"), (sobre(apple("oscuro", 64), OSCURO), "64 oscuro"),
    (sobre(apple("oscuro", 32), OSCURO), "32 oscuro"), (sobre(apple("oscuro", 16), OSCURO), "16 oscuro"),
])
celdas = []
for nombre, fondo, tinta in (("clara", (230, 230, 233), "#1D1D1F"), ("oscura", (40, 40, 44), "#F5F5F7")):
    for estado, relleno in (("sin conexión", False), ("conectado", True)):
        celdas.append((panel(mono(36, tinta, relleno), 170, 48, fondo), f"Barra {nombre}, {estado}"))
L.fila("Barra de menú, tamaño real (18 pt en pantalla Retina)", celdas,
       "Imagen de plantilla: macOS la pinta de negro o blanco. Contorno sin conexión, relleno con conexión.")
L.fila("Barra de menú, ampliada", [(sobre(ampliar(mono(36, "#1D1D1F", False), 4), (230, 230, 233)), "Sin conexión"),
                                  (sobre(ampliar(mono(36, "#1D1D1F", True), 4), (230, 230, 233)), "Conectado"),
                                  (sobre(ampliar(mono(36, "#F5F5F7", False), 4), (40, 40, 44)), "Sin conexión"),
                                  (sobre(ampliar(mono(36, "#F5F5F7", True), 4), (40, 40, 44)), "Conectado")])
print(L.guardar("1-macos.png"))

# ------------------------------------------------------------------ iOS
L = Lamina("iOS 26", "Mismo archivo de Icon Composer que macOS. Los modos son aproximaciones. iOS no tiene bandeja: el estado de la conexión se muestra dentro de la aplicación.")
n = 180
def inicio(im, wp):
    b = wp.copy().resize((im.width + 60, im.height + 70)); b.alpha_composite(im, (30, 20))
    d = ImageDraw.Draw(b); fnt = fuente("Inter-Medium.otf", 16)
    t = "TramiteSGD"; d.text(((b.width - d.textlength(t, font=fnt)) / 2, im.height + 30), t, font=fnt, fill=(255, 255, 255))
    return b
L.fila("Pantalla de inicio: modos del sistema", [
    (inicio(apple("normal", n), WP_C), "Normal"),
    (inicio(apple("oscuro", n), WP_O), "Oscuro"),
    (inicio(apple("transparente_claro", n, WP_C), WP_C), "Transparente (claro)"),
    (inicio(apple("transparente_oscuro", n, WP_O), WP_O), "Transparente (oscuro)"),
    (inicio(apple("tenido_claro", n), WP_C), "Teñido (claro)"),
    (inicio(apple("tenido_oscuro", n), WP_O), "Teñido (oscuro)"),
])
L.fila("Tamaños reales (Ajustes, Spotlight, notificaciones)", [
    (sobre(apple("normal", 120), CLARO), "120"), (sobre(apple("normal", 80), CLARO), "80"),
    (sobre(apple("normal", 58), CLARO), "58"), (sobre(apple("normal", 40), CLARO), "40"),
    (sobre(apple("oscuro", 120), OSCURO), "120 oscuro"), (sobre(apple("oscuro", 58), OSCURO), "58 oscuro"),
])
print(L.guardar("2-ios.png"))

# ------------------------------------------------------------------ Android
L = Lamina("Android 16", "Ícono adaptable: cada fabricante aplica su forma. Android no cambia el ícono en modo oscuro; los íconos temáticos los activa el usuario.")
n = 170
L.fila("Ícono de la aplicación con distintas formas", [
    (sobre(android("circulo", "normal", n), CLARO, 20), "Círculo (Pixel)"),
    (sobre(android("squircle", "normal", n), CLARO, 20), "Esquinas suaves"),
    (sobre(android("redondeado", "normal", n), CLARO, 20), "Cuadrado redondeado"),
    (sobre(android("circulo", "normal", n), OSCURO, 20), "Círculo, fondo oscuro"),
])
L.fila("Íconos temáticos (colores tomados del fondo de pantalla)", [
    (sobre(android("circulo", "tematico_claro", n), (248, 249, 255), 20), "Temático claro"),
    (sobre(android("squircle", "tematico_claro", n), (248, 249, 255), 20), "Temático claro"),
    (sobre(android("circulo", "tematico_oscuro", n), (18, 20, 26), 20), "Temático oscuro"),
    (sobre(android("squircle", "tematico_oscuro", n), (18, 20, 26), 20), "Temático oscuro"),
])
def barra_estado(fondo, tinta, con_icono):
    p = Image.new("RGBA", (300, 48), fondo + (255,)); d = ImageDraw.Draw(p)
    fnt = fuente("Inter-Medium.otf", 18); d.text((14, 12), "10:24", font=fnt, fill=tinta)
    if con_icono: p.alpha_composite(mono(24, "#%02x%02x%02x" % tinta, relleno=True), (72, 12))
    return p
L.fila("Barra de estado (notificación “Conectado al SGD”)", [
    (barra_estado((246, 246, 248), (30, 30, 34), False), "Clara, sin conexión"),
    (barra_estado((246, 246, 248), (30, 30, 34), True), "Clara, conectado"),
    (barra_estado((16, 16, 20), (240, 240, 245), False), "Oscura, sin conexión"),
    (barra_estado((16, 16, 20), (240, 240, 245), True), "Oscura, conectado"),
], "Android solo muestra el ícono mientras hay una notificación; sin conexión no aparece nada. El sistema lo pinta del color de la barra.")
print(L.guardar("3-android.png"))

# ------------------------------------------------------------------ Windows
L = Lamina("Windows 11", "Ícono como objeto, sin recuadro. La insignia con flecha funciona como el “modificador” que proponen las pautas de Windows.")
L.fila("Ícono de la aplicación (Inicio, barra de tareas, Explorador)", [
    (sobre(objeto(256), (243, 243, 243), 20), "256"),
    (sobre(objeto(48), (243, 243, 243)), "48"), (sobre(objeto(32), (243, 243, 243)), "32"), (sobre(objeto(16), (243, 243, 243)), "16"),
    (sobre(objeto(48), (32, 32, 32)), "48 oscuro"), (sobre(objeto(32), (32, 32, 32)), "32 oscuro"), (sobre(objeto(16), (32, 32, 32)), "16 oscuro"),
])
celdas = []
for nombre, fondo in (("clara", (238, 241, 246)), ("oscura", (28, 28, 30))):
    for estado, gris in (("sin conexión", True), ("conectado", False)):
        celdas.append((panel(objeto(16, gris), 120, 48, fondo), f"Barra {nombre}, {estado}"))
L.fila("Área de notificación, tamaño real (100 %)", celdas, "Sin conexión: insignia gris. Conectado: insignia azul. Visible sobre barra clara y oscura.")
celdas = []
for nombre, fondo in (("clara", (238, 241, 246)), ("oscura", (28, 28, 30))):
    for estado, gris in (("sin conexión", True), ("conectado", False)):
        celdas.append((sobre(ampliar(objeto(32, gris), 3), fondo), f"{nombre.capitalize()}, {estado} (200 %, ×3)"))
L.fila("Área de notificación, ampliada", celdas)
print(L.guardar("4-windows.png"))

# ------------------------------------------------------------------ Linux
L = Lamina("Linux: GNOME, KDE Plasma y elementary OS", "Un mismo ícono como objeto (lo que comparten las tres pautas), contorno fino (elementary), volumen suave (KDE) y versión simbólica (GNOME).")
L.fila("Ícono de la aplicación (menú de aplicaciones, tienda, panel)", [
    (sobre(objeto(128), (250, 250, 250), 20), "GNOME claro"), (sobre(objeto(128), (36, 36, 36), 20), "GNOME oscuro"),
    (sobre(objeto(128), (239, 240, 241), 20), "KDE Brisa claro"), (sobre(objeto(128), (32, 35, 38), 20), "KDE Brisa oscuro"),
    (sobre(objeto(128), (250, 250, 250), 20), "elementary"),
])
L.fila("Tamaños pequeños (16 a 64)", [
    (sobre(objeto(64), (250, 250, 250)), "64"), (sobre(objeto(48), (250, 250, 250)), "48"), (sobre(objeto(32), (250, 250, 250)), "32"),
    (sobre(objeto(24), (250, 250, 250)), "24"), (sobre(objeto(16), (250, 250, 250)), "16"),
    (sobre(objeto(32), (36, 36, 36)), "32 oscuro"), (sobre(objeto(16), (36, 36, 36)), "16 oscuro"),
])
L.fila("Ícono simbólico (GNOME): se tiñe con el color del tema", [
    (sobre(mono(16, "#2E3436"), (250, 250, 250)), "16"), (sobre(mono(32, "#2E3436"), (250, 250, 250)), "32"),
    (sobre(mono(16, "#EEEEEC"), (36, 36, 36)), "16 oscuro"), (sobre(mono(32, "#EEEEEC"), (36, 36, 36)), "32 oscuro"),
    (sobre(ampliar(mono(16, "#2E3436"), 6), (250, 250, 250)), "16 ampliado ×6"),
])
celdas = [(panel(objeto(22, True), 120, 40, (24, 24, 24)), "GNOME, sin conexión"), (panel(objeto(22, False), 120, 40, (24, 24, 24)), "GNOME, conectado"),
          (panel(objeto(22, True), 120, 40, (227, 229, 231)), "KDE claro, sin conexión"), (panel(objeto(22, False), 120, 40, (227, 229, 231)), "KDE claro, conectado"),
          (panel(objeto(22, True), 120, 40, (42, 46, 50)), "KDE oscuro, sin conexión"), (panel(objeto(22, False), 120, 40, (42, 46, 50)), "KDE oscuro, conectado")]
L.fila("Bandeja del sistema, tamaño real (22 px)", celdas,
       "Ícono en color en todos los escritorios: se ve sobre cualquier panel. GNOME necesita la extensión AppIndicator (Ubuntu ya la trae); elementary no muestra íconos de bandeja de terceros.")
print(L.guardar("5-linux.png"))
