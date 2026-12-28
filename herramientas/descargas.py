#!/usr/bin/env python3
"""Escribe la lista de descargas de una versión, agrupada por sistema.

    python3 herramientas/descargas.py <carpeta con los instaladores> <versión>

GitHub muestra los archivos de cada versión en una sola lista, sin carpetas. compilar.yml
pone esta al principio de las notas. Falla si falta o sobra algún instalador.
"""
import pathlib
import sys

SITIO = "https://github.com/sergio-hv/tramitesgd"
# Avisos que van antes de las descargas de un sistema.
AVISOS = {
    "Windows": "Versión de prueba: todavía no firma documentos y no reemplaza al cliente del SGD que usa su "
    "entidad. Si necesita firmar, no la instale en ese equipo.",
}
# sistema -> (para quién es, final del nombre). El de iOS es opcional.
SISTEMAS = {
    "Windows": [
        ("La mayoría de las computadoras", "Windows-x64.exe"),
        ("Computadoras con procesador ARM", "Windows-ARM64.exe"),
    ],
    "macOS": [("Todas las Mac con macOS 11 o posterior", "macOS.dmg")],
    "Android": [("Teléfonos con Android 13 o posterior", "Android.apk")],
    "iPhone y iPad": [("Sin firmar: ver las instrucciones", "iOS-sin-firmar.ipa")],
    "Linux": [
        ("Ubuntu, Debian, Mint, Zorin OS y derivadas", "Linux-Debian-Ubuntu-{}.deb"),
        ("Fedora y openSUSE", "Linux-Fedora-openSUSE-{}.rpm"),
        ("Arch, Manjaro y derivadas", "Linux-Arch-{}.pkg.tar.zst"),
        ("Cualquier otra, sin instalar", "Linux-universal-{}.AppImage"),
    ],
}


def main():
    carpeta, version = pathlib.Path(sys.argv[1]), sys.argv[2]
    hay = {f.name for f in carpeta.iterdir()}
    listados, salida = set(), ["## Descargas", ""]

    def enlace(final, texto):
        nombre = f"TramiteSGD-{version}-{final}"
        listados.add(nombre)
        return f"[{texto}]({SITIO}/releases/download/v{version}/{nombre})"

    for sistema, archivos in SISTEMAS.items():
        if sistema == "iPhone y iPad" and f"TramiteSGD-{version}-{archivos[0][1]}" not in hay:
            continue
        salida.append(f"**{sistema}**")
        if sistema in AVISOS:
            salida += ["", AVISOS[sistema], ""]
        for quien, final in archivos:
            if "{}" in final:
                enlaces = " · ".join(enlace(final.format(a), a) for a in ("x64", "ARM64"))
            else:
                enlaces = enlace(final, "descargar")
            salida.append(f"- {quien}: {enlaces}")
        salida.append("")
    if listados != hay:
        sys.exit(f"No se publica nada. Faltan: {sorted(listados - hay)}. Sobran: {sorted(hay - listados)}.")
    salida += [
        "En Linux, x64 es la opción para la mayoría de las computadoras. "
        f"Cómo instalar en cada sistema: [INSTALAR.md]({SITIO}/blob/v{version}/INSTALAR.md).",
        "",
        "## Cambios",
        "",
    ]
    print("\n".join(salida))


main()
