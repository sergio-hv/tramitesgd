#!/usr/bin/env python3
"""Marca como opcionales las versiones de glibc que el programa no necesita para arrancar.

    app/linux/glibc-opcional.py <ejecutable>

La biblioteca estándar de Rust usa algunas funciones nuevas de glibc solo si están: las pide
como símbolos débiles. Pero, según el enlazador, la versión de glibc que las trae queda anotada
como obligatoria, y el programa no abre en una distribución anterior. Aquí se anota como
opcional (VER_FLG_WEAK) cada versión de la que solo se piden símbolos débiles, que es lo que ya
hacen los enlazadores recientes. Al final escribe la versión mínima de glibc que queda.
"""
import struct
import sys

VERSYM, VERNEED, DYNSYM, DEBIL = 0x6FFFFFFF, 0x6FFFFFFE, 11, 2


def main(ruta):
    with open(ruta, "rb") as f:
        b = bytearray(f.read())
    if b[:6] != b"\x7fELF\x02\x01":
        sys.exit(f"{ruta}: no es un ejecutable de 64 bits de Linux")

    inicio, = struct.unpack_from("<Q", b, 0x28)
    tamano, cuantas = struct.unpack_from("<HH", b, 0x3A)
    secciones = [struct.unpack_from("<IIQQQQIIQQ", b, inicio + i * tamano) for i in range(cuantas)]
    de_tipo = {s[1]: s for s in secciones}
    simbolos, versiones, pedidas = (de_tipo[t] for t in (DYNSYM, VERSYM, VERNEED))
    textos = secciones[pedidas[6]][4]

    def texto(d):
        return b[textos + d : b.index(0, textos + d)].decode()

    # Las versiones que pide algún símbolo que no es débil.
    obligatorias = set()
    for i in range(simbolos[5] // 24):
        info, = struct.unpack_from("<B", b, simbolos[4] + i * 24 + 4)
        seccion, = struct.unpack_from("<H", b, simbolos[4] + i * 24 + 6)
        version, = struct.unpack_from("<H", b, versiones[4] + i * 2)
        if seccion == 0 and info >> 4 != 2:
            obligatorias.add(version & 0x7FFF)

    minima = (0,)
    biblioteca = pedidas[4]
    while True:
        _, _, archivo, auxiliar, siguiente = struct.unpack_from("<HHIII", b, biblioteca)
        p = biblioteca + auxiliar
        while True:
            _, marcas, indice, nombre, otra = struct.unpack_from("<IHHII", b, p)
            version = texto(nombre)
            if texto(archivo) == "libc.so.6" and version.startswith("GLIBC_2."):
                if indice & 0x7FFF in obligatorias:
                    minima = max(minima, tuple(int(n) for n in version[6:].split(".")))
                else:
                    struct.pack_into("<H", b, p + 4, marcas | DEBIL)
            if not otra:
                break
            p += otra
        if not siguiente:
            break
        biblioteca += siguiente

    if minima == (0,):
        sys.exit(f"{ruta}: no se pudo saber qué glibc necesita")
    with open(ruta, "r+b") as f:
        f.write(b)
    print(".".join(map(str, minima)))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
