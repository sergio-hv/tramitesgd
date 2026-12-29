#!/usr/bin/env python3
"""Busca las dependencias de Rust en la base pública de avisos de seguridad de RustSec.

    python3 herramientas/seguridad.py

Falla si alguna tiene un fallo de seguridad conocido. Si está abandonada, tiene un defecto sin
clasificar como fallo o su autor retiró la versión, solo avisa. Las excepciones, con su motivo,
están en .cargo/audit.toml. Necesita cargo-audit e internet.
"""
import json, subprocess, sys, time

CLASES = {"unmaintained": "abandonada", "unsound": "con un defecto que podría dar errores",
          "yanked": "versión retirada por su autor", "notice": "con un aviso"}


def revisar():
    error = ""
    for espera in (10, 30, 60, 0):
        # Termina con error también si encuentra fallos: lo que cuenta es si dio un resultado.
        r = subprocess.run(["cargo", "audit", "--json", *sys.argv[1:]], capture_output=True, text=True)
        try:
            return json.loads(r.stdout)
        except ValueError:
            error = r.stderr.strip()
            print(error, flush=True)
            time.sleep(espera)
    sys.exit("::error::No se pudo hacer la revisión de seguridad. No significa que haya un fallo: "
             f"vuelva a ejecutar esta tarea. {error.splitlines()[-1] if error else ''}")


def describir(x):
    p, a = x["package"], x.get("advisory") or {}
    return f"{p['name']} {p['version']}", a.get("title", ""), a.get("id", ""), a.get("url") or ""


resultado = revisar()
base = resultado["database"]
print(f"Dependencias: {resultado['lockfile']['dependency-count']}. Avisos en la base: {base['advisory-count']}"
      f"{', actualizada el ' + base['last-updated'] if base.get('last-updated') else ''}.")
for excepcion in resultado["settings"]["ignore"]:
    print(f"excepción  {excepcion} (el motivo está en .cargo/audit.toml)")

avisos = 0
for clase, lista in resultado["warnings"].items():
    for x in lista:
        nombre, titulo, codigo, url = describir(x)
        avisos += 1
        print(f"::warning title=Dependencia por revisar::{nombre}: {CLASES.get(clase, clase)}. {titulo} {codigo} {url}".rstrip())

fallos = resultado["vulnerabilities"]["list"]
for x in fallos:
    nombre, titulo, codigo, url = describir(x)
    corregida = ", ".join(x["versions"]["patched"]) or "todavía no hay"
    print(f"::error title=Fallo de seguridad::{nombre}: {titulo}. Versión corregida: {corregida}. {codigo} {url}".rstrip())

print(f"Fallos de seguridad: {len(fallos)}. Otros avisos: {avisos}.")
sys.exit(1 if fallos else 0)
