#!/usr/bin/python3
"""Hace de panel de escritorio que muestra íconos, para probar-panel.sh. Necesita python3-gi."""
from gi.repository import Gio, GLib

NOMBRE = "org.kde.StatusNotifierWatcher"
INTERFAZ = f"""<node><interface name="{NOMBRE}">
<method name="RegisterStatusNotifierItem"><arg direction="in" type="s"/></method>
<property name="IsStatusNotifierHostRegistered" type="b" access="read"/>
<property name="ProtocolVersion" type="i" access="read"/>
<property name="RegisteredStatusNotifierItems" type="as" access="read"/>
</interface></node>"""
VALORES = {
    "IsStatusNotifierHostRegistered": GLib.Variant("b", True),
    "ProtocolVersion": GLib.Variant("i", 0),
    "RegisteredStatusNotifierItems": GLib.Variant("as", []),
}


def llamada(_bus, _quien, _ruta, _interfaz, _metodo, _datos, respuesta):
    print("ícono", flush=True)
    respuesta.return_value(None)


def valor(_bus, _quien, _ruta, _interfaz, nombre):
    return VALORES[nombre]


def conectado(bus, _nombre):
    interfaz = Gio.DBusNodeInfo.new_for_xml(INTERFAZ).interfaces[0]
    bus.register_object("/StatusNotifierWatcher", interfaz, llamada, valor, None)


Gio.bus_own_name(Gio.BusType.SESSION, NOMBRE, Gio.BusNameOwnerFlags.NONE, conectado,
                 lambda *_: print("listo", flush=True), None)
GLib.MainLoop().run()
