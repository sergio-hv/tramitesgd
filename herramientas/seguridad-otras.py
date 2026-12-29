#!/usr/bin/env python3
"""Busca fallos de seguridad en las dependencias que no son de Rust (para esas, seguridad.py).

    python3 herramientas/seguridad-otras.py <dependencias de Android>

Revisa en OSV, la base pública de avisos de Google, las bibliotecas de Android con las que estas
traen, los componentes de las ventanas de Windows y las acciones de GitHub. El archivo de
Android es lo que muestra gradle:

    gradle -p android app:dependencies --configuration githubReleaseRuntimeClasspath

Falla si alguna tiene un fallo conocido. Las excepciones, con su motivo, están en
herramientas/seguridad-excepciones.txt. Necesita internet y git.
"""
import json, os, pathlib, re, subprocess, sys, time, urllib.request

RAIZ = pathlib.Path(__file__).resolve().parent.parent
API = os.environ.get("OSV_API", "https://api.osv.dev/v1")
ACCIONES = "GitHub Actions"
# Una versión con fallos conocidos: si OSV no los devuelve, la revisión no sirve.
CONTROL = ("npm", "lodash", "4.17.20")


def no_se_pudo(motivo):
    sys.exit(f"::error::No se pudo hacer la revisión de seguridad. No significa que haya un fallo: "
             f"vuelva a ejecutar esta tarea. {motivo}")


def pedir(ruta, datos=None):
    for espera in (5, 15, 30, 0):
        try:
            p = urllib.request.Request(API + ruta, json.dumps(datos).encode() if datos else None,
                                       {"Content-Type": "application/json"})
            with urllib.request.urlopen(p, timeout=60) as r:
                return json.load(r)
        except (OSError, ValueError) as e:
            error = e
            time.sleep(espera)
    no_se_pudo(f"{ruta}: {error}")


def de_android(archivo):
    texto = pathlib.Path(archivo).read_text(encoding="utf-8")
    encontradas = set()
    for linea in texto.splitlines():
        m = re.search(r"[+\\]--- (?!project )(\S+)(?: -> (\S+))?(.*)", linea)
        if not m:
            continue
        pedida, elegida, notas = m.groups()
        if "FAILED" in notas:
            no_se_pudo(f"Gradle no encontró {pedida}.")
        # (c) es una condición sobre la versión, no una dependencia.
        if "(c)" in notas:
            continue
        partes = pedida.split(":")
        if elegida:
            partes = elegida.split(":") if ":" in elegida else [*partes[:2], elegida]
        if len(partes) != 3:
            no_se_pudo(f"No se entiende esta línea de Gradle: {linea.strip()}")
        encontradas.add(("Maven", ":".join(partes[:2]), partes[2]))
    return encontradas


def de_windows():
    paquetes = json.loads((RAIZ / "ventanas/windows-fluent/package-lock.json").read_text())["packages"]
    return {("npm", ruta.split("node_modules/")[-1], p["version"]) for ruta, p in paquetes.items() if ruta}


def numeros(version):
    return tuple(int(n) for n in re.findall(r"\d+", version.split("-")[0]))


def de_github():
    """Las acciones se piden por su versión mayor (v7): se busca cuál es la exacta."""
    encontradas = set()
    usos = {tuple(u) for a in (RAIZ / ".github/workflows").glob("*.yml")
            for u in re.findall(r"uses: ([\w.-]+/[\w.-]+)(?:/[\w./-]+)?@(\S+)", a.read_text(encoding="utf-8"))}
    for nombre, referencia in sorted(usos):
        if not re.fullmatch(r"v\d+(\.\d+)*", referencia):
            print(f"       {nombre}@{referencia}: usa siempre su último código, sin número de versión que revisar")
            continue
        r = subprocess.run(["git", "ls-remote", "--tags", "--refs", f"https://github.com/{nombre}"],
                           capture_output=True, text=True)
        etiquetas = re.findall(r"refs/tags/(v\d+(?:\.\d+)*)$", r.stdout, re.M)
        iguales = [e for e in etiquetas if (e + ".").startswith(referencia + ".")]
        if not iguales:
            no_se_pudo(f"No se encontró la versión {referencia} de {nombre}. {r.stderr.strip()}")
        encontradas.add((ACCIONES, nombre, max(iguales, key=numeros)[1:]))
    return encontradas


def afecta(aviso, dependencia):
    """OSV compara las versiones de npm y Maven; las de las acciones se comparan aquí."""
    ecosistema, nombre, version = dependencia
    if ecosistema != ACCIONES:
        return True
    v = numeros(version)
    for a in aviso["affected"]:
        if a["package"]["name"].lower() != nombre.lower() or a["package"]["ecosystem"] != ACCIONES:
            continue
        if version in a.get("versions", []) or "v" + version in a.get("versions", []):
            return True
        for rango in a.get("ranges", []):
            dentro = False
            for evento in rango["events"]:
                (tipo, limite), = evento.items()
                if tipo == "introduced" and v >= numeros(limite):
                    dentro = True
                elif tipo == "fixed" and v >= numeros(limite) or tipo == "last_affected" and v > numeros(limite):
                    dentro = False
            if dentro and rango["type"] != "GIT":
                return True
    return False


def corregida(aviso, nombre):
    versiones = {e["fixed"] for a in aviso["affected"] if a["package"]["name"].lower() == nombre.lower()
                 for r in a.get("ranges", []) if r["type"] != "GIT" for e in r["events"] if "fixed" in e}
    return ", ".join(sorted(versiones, key=numeros)) or "todavía no hay"


def consultar(dependencias):
    """Los códigos de los avisos de cada dependencia."""
    codigos = {d: set() for d in dependencias}
    faltan = [(d, None) for d in dependencias]
    while faltan:
        preguntas = []
        for (ecosistema, nombre, version), pagina in faltan:
            p = {"package": {"ecosystem": ecosistema, "name": nombre}}
            if ecosistema != ACCIONES:
                p["version"] = version
            if pagina:
                p["page_token"] = pagina
            preguntas.append(p)
        respuestas = pedir("/querybatch", {"queries": preguntas}).get("results", [])
        if len(respuestas) != len(preguntas):
            no_se_pudo("OSV no respondió por todas las dependencias.")
        siguientes = []
        for (d, _), r in zip(faltan, respuestas):
            codigos[d] |= {v["id"] for v in r.get("vulns", [])}
            if r.get("next_page_token"):
                siguientes.append((d, r["next_page_token"]))
        faltan = siguientes
    return codigos


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    grupos = {"Android": de_android(sys.argv[1]), "Ventanas de Windows": de_windows(), "Acciones de GitHub": de_github()}
    for nombre, lista in grupos.items():
        if not lista:
            no_se_pudo(f"No se encontró ninguna dependencia de {nombre}.")
        print(f"{nombre}: {len(lista)} dependencias.")
        for _, n, v in sorted(lista):
            print(f"       {n} {v}")

    excepciones = {}
    for linea in (RAIZ / "herramientas/seguridad-excepciones.txt").read_text(encoding="utf-8").splitlines():
        if linea.strip() and not linea.startswith("#"):
            codigo, _, motivo = linea.partition(" ")
            if not motivo.strip():
                sys.exit(f"::error::La excepción {codigo} no dice su motivo.")
            excepciones[codigo] = motivo.strip()

    codigos = consultar(sorted(set().union(*grupos.values(), {CONTROL})))
    if not codigos.pop(CONTROL):
        no_se_pudo("OSV no devolvió los fallos de la versión de control.")
    avisos = {c: pedir(f"/vulns/{c}") for c in sorted(set().union(*codigos.values()))}
    fallos = 0
    for d, lista in codigos.items():
        for aviso in (avisos[c] for c in sorted(lista)):
            if aviso.get("withdrawn") or not afecta(aviso, d):
                continue
            nombres = [aviso["id"], *aviso.get("aliases", [])]
            motivo = next((excepciones[n] for n in nombres if n in excepciones), None)
            if motivo:
                print(f"excepción  {d[1]} {d[2]}, {aviso['id']}: {motivo}")
                continue
            fallos += 1
            titulo = aviso.get("summary") or aviso.get("details", "").split("\n")[0][:200]
            print(f"::error title=Fallo de seguridad::{d[1]} {d[2]}: {titulo}. "
                  f"Versión corregida: {corregida(aviso, d[1])}. https://osv.dev/{aviso['id']}")
    print(f"Fallos de seguridad: {fallos}.")
    sys.exit(1 if fallos else 0)


main()
