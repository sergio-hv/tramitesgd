from laminas import *
from pequenos import *

L = Lamina("Tamaños pequeños ajustados a los píxeles",
           "Izquierda: reducción automática del dibujo grande. Derecha: dibujo propio para cada tamaño (bordes en píxeles enteros, flecha alineada).")
fila = []
for n in (16, 24, 32):
    fila.append((sobre(ampliar(objeto(n), 8), (255, 255, 255)), f"{n} automático ×8"))
    fila.append((sobre(ampliar(objeto_px(n), 8), (255, 255, 255)), f"{n} ajustado ×8"))
L.fila("Windows y Linux, ampliados", fila)

def real(fn, fondo):
    p = Image.new("RGBA", (150, 50), fondo + (255,)); x = 8
    for n in (16, 24, 32):
        im = fn(n); p.alpha_composite(im, (x, 25 - n // 2)); x += n + 14
    return p
L.fila("Tamaño real", [(ampliar(real(objeto, (255, 255, 255)), 2), "Automático, fondo claro"),
                       (ampliar(real(objeto_px, (255, 255, 255)), 2), "Ajustado, fondo claro"),
                       (ampliar(real(objeto, (32, 32, 34)), 2), "Automático, fondo oscuro"),
                       (ampliar(real(objeto_px, (32, 32, 34)), 2), "Ajustado, fondo oscuro")])

celdas = []
for nombre, fondo in (("Windows claro", (238, 240, 244)), ("Windows oscuro", (32, 32, 34)), ("KDE", (49, 54, 59)), ("GNOME", (0, 0, 0))):
    for gris, est in ((True, "sin conexión"), (False, "conectado")):
        celdas.append((ampliar(panel(objeto_px(32, gris).resize((22, 22) if nombre in ("KDE", "GNOME") else (32, 32), Image.LANCZOS) if nombre in ("KDE", "GNOME") else objeto_px(32, gris), 60, 40, fondo), 2), f"{nombre}, {est}"))
L.fila("Bandeja en Windows y Linux (×2)", celdas, "Insignia gris sin conexión, azul conectado. En KDE y GNOME el panel la reduce a 22 px.")

celdas = []
for nombre, fondo, tinta in (("clara", (236, 236, 238), "#1D1D1F"), ("oscura", (40, 40, 44), "#F5F5F7")):
    for rel, est in ((False, "sin conexión"), (True, "conectado")):
        celdas.append((ampliar(panel(plantilla(36, rel, tinta), 90, 48, fondo), 2), f"Barra {nombre}, {est}"))
L.fila("Barra de menú de macOS, plantilla de 36 px (×2)", celdas)
L.fila("Plantilla ampliada ×6", [(sobre(ampliar(plantilla(36, False), 6), (236, 236, 238)), "Sin conexión"),
                                 (sobre(ampliar(plantilla(36, True), 6), (236, 236, 238)), "Conectado")])
L.fila("Simbólico de GNOME, 16 px", [(sobre(ampliar(simbolico(16, "#2E3436"), 8), (250, 250, 250)), "×8"),
                                     (sobre(ampliar(simbolico(16, "#EEEEEC"), 8), (36, 36, 36)), "×8 oscuro"),
                                     (sobre(simbolico(16, "#2E3436"), (250, 250, 250)), "real"),
                                     (sobre(simbolico(16, "#EEEEEC"), (36, 36, 36)), "real oscuro")])
print(L.guardar("12-pequenos.png"))
