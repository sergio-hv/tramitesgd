#!/usr/bin/env python3
"""Crea latest.json, la lista que consultan las aplicaciones instaladas para actualizarse.

    python3 herramientas/actualizaciones.py <instaladores> <firmas> <notas.md>
    python3 herramientas/actualizaciones.py --archivos    (nombres de los que llevan firma)

Lo usa compilar.yml al publicar. Escribe <instaladores>/latest.json. Falla si falta la
firma de algún archivo o si se hizo con una clave distinta de la pública de
app/tauri.conf.json: las aplicaciones instaladas la rechazarían.
"""
import base64
import datetime
import json
import pathlib
import sys

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SITIO = "https://github.com/sergio-hv/tramitesgd/releases/download"


def archivos(v):
    """Destino del actualizador -> archivo publicado."""
    return {
        "darwin-aarch64": f"NO-INSTALAR-solo-para-el-actualizador-macOS-{v}.tar.gz",
        "darwin-x86_64": f"NO-INSTALAR-solo-para-el-actualizador-macOS-{v}.tar.gz",
        "windows-x86_64": f"TramiteSGD-{v}-Windows-x64.exe",
        "windows-aarch64": f"TramiteSGD-{v}-Windows-ARM64.exe",
        "linux-x86_64-deb": f"TramiteSGD-{v}-Linux-Debian-Ubuntu-x64.deb",
        "linux-aarch64-deb": f"TramiteSGD-{v}-Linux-Debian-Ubuntu-ARM64.deb",
        "linux-x86_64-rpm": f"TramiteSGD-{v}-Linux-Fedora-openSUSE-x64.rpm",
        "linux-aarch64-rpm": f"TramiteSGD-{v}-Linux-Fedora-openSUSE-ARM64.rpm",
        "linux-x86_64-arch": f"TramiteSGD-{v}-Linux-Arch-x64.pkg.tar.zst",
        "linux-aarch64-arch": f"TramiteSGD-{v}-Linux-Arch-ARM64.pkg.tar.zst",
        "linux-x86_64-appimage": f"TramiteSGD-{v}-Linux-universal-x64.AppImage",
        "linux-aarch64-appimage": f"TramiteSGD-{v}-Linux-universal-ARM64.AppImage",
    }


def identificador(texto):
    """Identificador de la clave en una clave pública o una firma de minisign."""
    datos = base64.b64decode(base64.b64decode(texto).decode().splitlines()[1])
    return datos[2:10]


def crear(instaladores, firmas, notas, conf):
    v, clave = conf["version"], conf["plugins"]["updater"]["pubkey"]
    if not clave:
        sys.exit("Falta la clave pública en app/tauri.conf.json (plugins.updater.pubkey).")
    plataformas = {}
    for destino, nombre in archivos(v).items():
        firma = firmas / f"{nombre}.sig"
        for f in (instaladores / nombre, firma):
            if not f.is_file():
                sys.exit(f"Falta {f.name}")
        firma = firma.read_text().strip()
        if identificador(firma) != identificador(clave):
            sys.exit(f"{nombre} está firmado con una clave que no corresponde a la pública de tauri.conf.json.")
        plataformas[destino] = {"signature": firma, "url": f"{SITIO}/v{v}/{nombre}"}
    # Android comprueba por su cuenta la firma del APK: no lleva la de esta lista.
    apk = f"TramiteSGD-{v}-Android.apk"
    if not (instaladores / apk).is_file():
        sys.exit(f"Falta {apk}")
    plataformas["android"] = {"signature": "", "url": f"{SITIO}/v{v}/{apk}"}
    fecha = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return {"version": v, "notes": notas, "pub_date": fecha, "platforms": plataformas}


if __name__ == "__main__":
    conf = json.loads((RAIZ / "app/tauri.conf.json").read_text("utf-8"))
    if sys.argv[1:] == ["--archivos"]:
        print("\n".join(sorted(set(archivos(conf["version"]).values()))))
        sys.exit()
    instaladores, firmas, notas = map(pathlib.Path, sys.argv[1:4])
    lista = crear(instaladores, firmas, notas.read_text("utf-8").strip(), conf)
    (instaladores / "latest.json").write_text(json.dumps(lista, ensure_ascii=False, indent=2) + "\n", "utf-8")
    print(f"latest.json: versión {lista['version']}, {len(lista['platforms'])} destinos.")
