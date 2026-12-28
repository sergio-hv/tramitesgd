#!/usr/bin/env python3
"""Genera LICENCIAS.md: la licencia de TramiteSGD y los avisos de lo que lleva dentro.

    python3 herramientas/licencias.py              # escribe LICENCIAS.md
    python3 herramientas/licencias.py --comprobar  # falla si no está al día

Es un solo archivo para todos los sistemas; cada componente indica en cuáles se usa.
De él sale “Acerca de TramiteSGD” en todas las versiones: lo lee nucleo/src/licencias.rs,
que cuenta con esta estructura (títulos, viñetas “- Dato: valor” y textos entre CERCA).
Los datos salen de Cargo.lock y de los propios paquetes, así que hay que repetirlo
cuando cambian las dependencias, LICENSE o PERMISO-ADICIONAL.md.
"""
import collections
import json
import pathlib
import re
import subprocess
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "LICENCIAS.md"
# Encierra los textos literales. Ninguna licencia la contiene.
CERCA = "~" * 6

RESUMEN = [
    "Puede usar TramiteSGD para cualquier fin, sin pagar.",
    "Puede copiarlo y compartirlo.",
    "Puede ver su código fuente y modificarlo.",
    "Si distribuye una copia, con cambios o sin ellos, debe hacerlo bajo la misma licencia, "
    "conservar los avisos de autoría y dar acceso al código fuente de esa copia.",
    "Si lo modifica y lo distribuye, debe indicar que lo cambió y cuándo.",
    "No puede quitarles estos derechos a quienes reciban su copia, aunque se la cobre.",
    "Se entrega sin ninguna garantía.",
]

# Programa de cada sistema y destinos con los que se compila.
SISTEMAS = {
    "macOS": ("tramitesgd", ["aarch64-apple-darwin", "x86_64-apple-darwin"]),
    "Windows": ("tramitesgd", ["x86_64-pc-windows-msvc", "aarch64-pc-windows-msvc"]),
    "Linux": ("tramitesgd", ["x86_64-unknown-linux-gnu", "aarch64-unknown-linux-gnu"]),
    "Android": ("tramitedoc-movil", ["aarch64-linux-android"]),
    "iOS": ("tramitedoc-ios", ["aarch64-apple-ios"]),
}
# El instalador de Windows es otro programa.
ADICIONALES = {"Windows": ["tramitesgd-instalador"]}

MIT_MICROSOFT = """MIT License

Copyright (c) Microsoft Corporation.

{permiso}"""

BSD_WEBVIEW2 = """Copyright (C) Microsoft Corporation. All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:

   * Redistributions of source code must retain the above copyright
notice, this list of conditions and the following disclaimer.
   * Redistributions in binary form must reproduce the above
copyright notice, this list of conditions and the following disclaimer
in the documentation and/or other materials provided with the
distribution.
   * The name of Microsoft Corporation, or the names of its contributors
may not be used to endorse or promote products derived from this
software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE."""

# Lo que no viene de Cargo.
OTROS = [
    # nombre, sistemas, licencia, titular, texto
    ("Fluent UI Web Components y Fluent UI Tokens (@fluentui/web-components, @fluentui/tokens)",
     ["Windows"], "MIT", "Microsoft Corporation", "mit"),
    ("FAST Element (@microsoft/fast-element) y @microsoft/focusgroup-polyfill",
     ["Windows"], "MIT", "Microsoft Corporation", "mit"),
    ("Microsoft WebView2 Loader (WebView2LoaderStatic.lib)",
     ["Windows"], "BSD-3-Clause", "Microsoft Corporation", "bsd"),
    ("AndroidX (androidx.*)", ["Android"], "Apache-2.0", "The Android Open Source Project", "apache"),
    ("Material Components for Android (com.google.android.material)",
     ["Android"], "Apache-2.0", "The Android Open Source Project", "apache"),
    ("Kotlin y kotlinx.coroutines", ["Android"], "Apache-2.0",
     "JetBrains s.r.o. and Kotlin Programming Language contributors", "apache"),
    ("Material Symbols (íconos)", ["Android"], "Apache-2.0", "Google LLC", "apache"),
]

ARCHIVO_LICENCIA = re.compile(r"^(licen[cs]e|copying|notice|unlicense|copyright)", re.I)


def cargo(*a):
    r = subprocess.run(["cargo", *a], cwd=RAIZ, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr)
    return r.stdout


def usados():
    """{(nombre, versión): {sistemas}} de lo que termina dentro de cada programa."""
    uso = collections.defaultdict(set)
    for sistema, (programa, destinos) in SISTEMAS.items():
        for paquete in [programa, *ADICIONALES.get(sistema, [])]:
            for d in destinos:
                arbol = cargo("tree", "--locked", "-p", paquete, "--target", d,
                              "-e", "normal,no-proc-macro", "--prefix", "none", "-f", "{p}")
                for linea in arbol.splitlines():
                    m = re.match(r"(\S+) v(\S+)(.*)", linea)
                    # Los que muestran una ruta son partes de este mismo proyecto.
                    if m and str(RAIZ) not in m[3]:
                        uso[m[1], m[2]].add(sistema)
    return uso


def limpiar(texto):
    texto = texto.replace("\r\n", "\n").replace("\f", "\n").replace("\ufeff", "").replace("\t", "    ")
    lineas = [l.rstrip() for l in texto.split("\n")]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lineas)).strip("\n")


def textos(paquete):
    carpeta = pathlib.Path(paquete["manifest_path"]).parent
    archivos = [f for f in sorted(carpeta.iterdir()) if f.is_file() and ARCHIVO_LICENCIA.match(f.name)
                and f.suffix.lower() in ("", ".txt", ".md", ".mit", ".apache", ".bsd", ".html")]
    for sub in ("LICENSES", "LICENSE", "licenses"):
        if (carpeta / sub).is_dir():
            archivos += [f for f in sorted((carpeta / sub).iterdir()) if f.is_file()]
    return [limpiar(f.read_text("utf-8", "replace")) for f in archivos]


def cercado(texto):
    if CERCA in texto:
        sys.exit("Un texto de licencia contiene la marca con la que se encierran.")
    return [CERCA + "text", texto, CERCA]


def generar():
    uso = usados()
    meta = {(p["name"], p["version"]): p
            for p in json.loads(cargo("metadata", "--locked", "--format-version", "1"))["packages"]}
    orden = list(SISTEMAS)
    grupos = collections.OrderedDict()  # texto normalizado -> (texto, [componentes])
    # nombre, licencia, sistemas, sitio, autores (si no trae texto), textos (normalizados)
    lista = []
    apache = permiso = None

    def agregar(texto, nombre):
        normal = re.sub(r"\W+", " ", texto).lower().strip()
        grupos.setdefault(normal, (texto, []))[1].append(nombre)
        return normal

    for clave in sorted(uso):
        p = meta[clave]
        nombre = f"{clave[0]} {clave[1]}"
        licencia = p["license"] or f"ver {p['license_file']}"
        donde = "todos" if len(uso[clave]) == len(orden) else ", ".join(s for s in orden if s in uso[clave])
        suyos = []
        for t in textos(p):
            normal = agregar(t, clave[0])
            if normal not in suyos:
                suyos.append(normal)
            if apache is None and "Apache License" in t[:200] and "END OF TERMS" in t:
                apache = normal
            m = re.search(r"Permission is hereby granted, free of charge.*?OTHER DEALINGS IN THE\s+SOFTWARE\.", t, re.S)
            if permiso is None and m and "\n" in m[0]:
                permiso = m[0]
        autores = "" if suyos else ", ".join(re.sub(r"\s*<[^>]*>", "", a) for a in p["authors"]) or "los que indica su sitio"
        lista.append([nombre, licencia, donde, p.get("repository") or "", autores, suyos])

    # Los que no traen el texto: el de su licencia, además de sus autores.
    for c in lista:
        if not c[5]:
            if "Apache-2.0" in c[1]:
                grupos[apache][1].append(c[0].split()[0])
                c[5].append(apache)
            elif "MIT" in c[1]:
                c[5].append(agregar(f"MIT License\n\n{permiso}", c[0].split()[0]))
            elif "BSD-3-Clause" in c[1]:
                bsd = BSD_WEBVIEW2.replace("Copyright (C) Microsoft Corporation. All rights reserved.\n\n", "")
                bsd = bsd.replace("The name of Microsoft Corporation, or", "Neither the name of the copyright holder nor")
                bsd = bsd.replace("\nmay not be used", "\nmay be used")
                c[5].append(agregar("BSD 3-Clause License\n\n" + bsd, c[0].split()[0]))
            else:
                sys.exit(f"{c[0]} no trae el texto de su licencia ({c[1]}): añádalo a este programa.")

    for nombre, donde, licencia, titular, texto in OTROS:
        if texto == "apache":
            grupos[apache][1].append(nombre)
            normal = apache
        else:
            normal = agregar(BSD_WEBVIEW2 if texto == "bsd" else MIT_MICROSOFT.format(permiso=permiso), nombre)
        lista.append([nombre, licencia, ", ".join(donde), "", titular, [normal]])

    numero = {normal: i for i, normal in enumerate(grupos, 1)}
    adicional = (RAIZ / "PERMISO-ADICIONAL.md").read_text("utf-8")
    titulo_adicional = re.match(r"# (.+)\n", adicional)[1]
    adicional = adicional.split("\n", 1)[1].split("\n## ")[0].strip()

    s = [
        "# Licencias de TramiteSGD",
        "",
        "Copyright © 2026 Sergio Haro Velasquez",
        "",
        "Este programa es software libre: usted puede redistribuirlo y modificarlo según los",
        "términos de la Licencia Pública General de GNU publicada por la Free Software Foundation,",
        "ya sea la versión 3 o, a su elección, cualquier versión posterior.",
        "",
        f"Como excepción, hay un [permiso adicional](#{titulo_adicional.lower().replace(' ', '-')})",
        "para distribuirlo por medio de tiendas de aplicaciones.",
        "",
        "Se distribuye con la esperanza de que sea útil, pero SIN NINGUNA GARANTÍA; ni siquiera la",
        "garantía implícita de COMERCIABILIDAD o IDONEIDAD PARA UN PROPÓSITO PARTICULAR.",
        "",
        "Proyecto independiente, sin relación con la ONPE ni con las entidades que usan el SGD.",
        "",
        "Código fuente: <https://github.com/sergio-hv/tramitesgd>",
        "",
        "## En resumen",
        "",
        "Explicación sin valor legal. Lo que vale es el texto completo de la licencia, que está en",
        "inglés.",
        "",
        *[f"- {r}" for r in RESUMEN],
        "",
        "## Componentes de terceros",
        "",
        "TramiteSGD incluye estos componentes. Cada uno conserva su licencia y sus derechos de autor.",
        "Donde hay varias licencias con “OR”, basta con cumplir una de ellas.",
        "",
        "En Linux, la AppImage incluye además bibliotecas de Ubuntu; sus avisos están dentro de",
        "ella, en usr/share/doc.",
        "",
    ]
    for nombre, licencia, donde, sitio, autores, suyos in sorted(lista, key=lambda x: x[0].lower()):
        s += [f"### {nombre}", "", f"- Licencia: {licencia}", f"- Sistemas: {donde}"]
        if sitio:
            s.append(f"- Sitio: <{sitio}>")
        if autores:
            s.append(f"- Autores: {autores}")
        s += ["- Textos: " + ", ".join(f"[{numero[t]}](#texto-{numero[t]})" for t in suyos), ""]
    s += [f"## {titulo_adicional}", "", adicional, "",
          "## Licencia Pública General de GNU, versión 3", "",
          *cercado(limpiar((RAIZ / "LICENSE").read_text("utf-8"))), "",
          "## Textos de las licencias de los componentes", ""]
    for i, (t, quienes) in enumerate(grupos.values(), 1):
        s += [f"### Texto {i}", "", "Se aplica a: " + ", ".join(sorted(set(quienes), key=str.lower)) + ".", "",
              *cercado(t), ""]
    return "\n".join(s), len(lista)


if __name__ == "__main__":
    texto, n = generar()
    if "--comprobar" in sys.argv:
        if not SALIDA.exists() or SALIDA.read_text("utf-8") != texto:
            sys.exit("LICENCIAS.md no está al día: ejecute python3 herramientas/licencias.py")
        print("LICENCIAS.md está al día.")
    else:
        SALIDA.write_text(texto, "utf-8")
        print(f"LICENCIAS.md: {n} componentes, {len(texto) // 1024} KB.")
