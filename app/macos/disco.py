# Ventana del disco de instalación de macOS (la lee dmgbuild; ver crear-dmg.sh).
# La dibuja el Finder; `icon` no se indica para que el disco conserve el ícono de macOS.
app = defines["app"]  # noqa: F821
fondo = defines["fondo"]  # noqa: F821
alto = int(defines["alto"])  # noqa: F821

format = "UDZO"
files = [(app, "TramiteSGD.app")]
symlinks = {"Aplicaciones": "/Applications"}
# Sin hide_extensions: anota un dato en la aplicación que invalida su firma. macOS ya oculta
# “.app” por su cuenta.

background = fondo
default_view = "icon-view"
icon_size = 128
text_size = 16
icon_locations = {"TramiteSGD.app": (180, 170), "Aplicaciones": (480, 170)}
# El marco incluye la barra de título (28 puntos).
window_rect = ((200, 200), (660, alto + 28))
