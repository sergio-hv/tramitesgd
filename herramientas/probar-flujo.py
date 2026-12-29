#!/usr/bin/env python3
"""Prueba el trabajo completo con el programa instalado y un SGD simulado.

    python3 herramientas/probar-flujo.py [<programa>]

Hace de página y de servidor del SGD, sin salir de este equipo. Abre un enlace del SGD como
lo haría el navegador y pide al programa lo mismo que el SGD: descargar un documento, llamar
al firmador, comprobar que el archivo existe y subirlo. Después corta la conexión de golpe,
como cuando falla la red, y comprueba que el programa sigue abierto y vuelve a conectarse.

Con <programa>, le entrega el enlace directamente; sin él, usa el que tenga registrado el
sistema. Al terminar, el programa y los documentos se quedan como están.

Cambia la configuración de TramiteSGD: solo se ejecuta en las máquinas de GitHub o si se
define PROBAR_AQUI=1. No necesita nada aparte de Python.
"""
import base64, datetime, getpass, hashlib, json, os, pathlib, queue, re, socket, struct, subprocess, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

ESPERA = 60
# Con espacios, tildes, eñes y los signos que usa el SGD en sus nombres.
NOMBRE = "R00456.12345678$HOJA DE ENVÍO$000789-2026-PEÑA!ENTIDAD$Lima$2026$01$02$N.pdf"
# Bastante grande para que no quepa en una sola lectura.
PDF = b"%PDF-1.4 simulado\n" + os.urandom(3 * 1024 * 1024)


def firmador(marca, parametro):
    """Hace de firmador: anota lo que recibió."""
    pathlib.Path(marca).write_text(parametro, encoding="utf-8")


class Falla(Exception):
    pass


def comprobar(que, bien, detalle=""):
    if not bien:
        raise Falla(f"{que}{': ' if detalle else ''}{detalle}")
    print(f"bien   {que}", flush=True)


class Canal:
    """El lado del servidor de una conexión WebSocket."""

    def __init__(self, servicio):
        self.leer_de, self.escribir_en, self.enchufe = servicio.rfile, servicio.wfile, servicio.connection
        self.fin = threading.Event()

    def leer(self, n):
        datos = self.leer_de.read(n)
        if len(datos) < n:
            raise Falla("el programa cortó la conexión")
        return datos

    def escribir(self, tipo, datos):
        n = len(datos)
        largo = bytes([n]) if n < 126 else b"\x7e" + struct.pack(">H", n) if n < 65536 else b"\x7f" + struct.pack(">Q", n)
        self.escribir_en.write(bytes([0x80 | tipo]) + largo + datos)
        self.escribir_en.flush()

    def recibir(self):
        """El siguiente texto, o None si el programa se despide."""
        texto = b""
        while True:
            a, b = self.leer(2)
            n = b & 0x7F
            if n > 125:
                n = int.from_bytes(self.leer(2 if n == 126 else 8), "big")
            mascara = self.leer(4)
            datos = bytes(c ^ mascara[i % 4] for i, c in enumerate(self.leer(n)))
            tipo = a & 0x0F
            if tipo == 8:
                return None
            if tipo == 9:
                self.escribir(10, datos)
            elif tipo in (0, 1, 2):
                texto += datos
                if a & 0x80:
                    return json.loads(texto)

    def enviar(self, accion, numero, cuerpo=None):
        self.escribir(1, json.dumps({
            "message": None if cuerpo is None else json.dumps(cuerpo, ensure_ascii=False),
            "sender": "", "destination": "APPCLIENT", "accion": accion, "nrOperacion": str(numero),
        }, ensure_ascii=False).encode())

    def pedir(self, accion, numero, cuerpo=None):
        self.enviar(accion, numero, cuerpo)
        r = self.recibir()
        if not r or r.get("accion") != accion or r.get("nrOperacion") != str(numero):
            raise Falla(f"{accion}: respuesta inesperada: {r}")
        return r


canales, subidas = queue.Queue(), queue.Queue()


class Servicio(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, formato, *datos):
        print("       servidor:", formato % datos, flush=True)

    def responder(self, datos, tipo):
        self.send_response(200)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(datos)))
        self.end_headers()
        self.wfile.write(datos)

    def do_GET(self):
        ruta = urlsplit(self.path).path
        if ruta.startswith("/sgdwsserver/chat/") and ruta.endswith("/APPCLIENT"):
            clave = self.headers["Sec-WebSocket-Key"] + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
            self.send_response(101)
            self.send_header("Upgrade", "websocket")
            self.send_header("Connection", "Upgrade")
            self.send_header("Sec-WebSocket-Accept", base64.b64encode(hashlib.sha1(clave.encode()).digest()).decode())
            self.end_headers()
            self.connection.settimeout(ESPERA)
            canal = Canal(self)
            canales.put(canal)
            # Al terminar esta función se cierra la conexión, sin despedida.
            canal.fin.wait()
            self.close_connection = True
        elif ruta == "/sgd/reporte":
            self.responder(PDF, "application/pdf")
        else:
            self.send_error(404)

    def do_POST(self):
        if self.headers.get("Transfer-Encoding", "").lower() == "chunked":
            datos = b""
            while n := int(self.rfile.readline().split(b";")[0], 16):
                datos += self.rfile.read(n)
                self.rfile.readline()
            self.rfile.readline()
        else:
            datos = self.rfile.read(int(self.headers["Content-Length"]))
        subidas.put((parse_qs(urlsplit(self.path).query).get("nuSec"), datos))
        self.responder(b"11112222\r\n", "text/plain")


def carpeta_de_configuracion():
    if sys.platform == "win32":
        return pathlib.Path(os.environ["APPDATA"], "TramiteSGD")
    if sys.platform == "darwin":
        return pathlib.Path.home() / "Library/Application Support/TramiteSGD"
    return pathlib.Path(os.environ.get("XDG_CONFIG_HOME") or pathlib.Path.home() / ".config", "TramiteSGD")


def abrir(enlace, programa):
    print(f"       enlace: {enlace}", flush=True)
    if sys.platform == "win32" and not programa:
        os.startfile(enlace)
        return
    # Sin esperar a que termine ni darle la salida: el programa se queda abierto.
    quien = programa or ("open" if sys.platform == "darwin" else "xdg-open")
    nada = {f: subprocess.DEVNULL for f in ("stdin", "stdout", "stderr")}
    subprocess.Popen([quien, enlace], **nada)


def esperar(que, condicion, segundos=ESPERA):
    limite = time.monotonic() + segundos
    while not (valor := condicion()):
        if time.monotonic() > limite:
            raise Falla(f"{que}: no ocurrió en {segundos} segundos")
        time.sleep(0.3)
    return valor


def conectar(puerto, numero, programa):
    # Cada vez que se carga, la página del SGD usa un canal nuevo.
    servidor = f"127.0.0.1:{puerto}"
    abrir(f"Tramitedoc:accion=TraDoc?ws=ws://{servidor}/sgdwsserver/chat/prueba{numero}/"
          f"?urlBase=http://{servidor}/sgd/?rutaPri=", programa)
    try:
        return canales.get(timeout=ESPERA)
    except queue.Empty:
        raise Falla(f"el programa no se conectó en {ESPERA} segundos") from None


def probar(programa):
    carpeta = pathlib.Path.home() / "TDOCUMENTOS"
    marca = pathlib.Path.home() / "firmador-tramitesgd.txt"
    marca.unlink(missing_ok=True)
    configuracion = carpeta_de_configuracion()
    configuracion.mkdir(parents=True, exist_ok=True)
    texto = lambda v: json.dumps(str(v), ensure_ascii=False)
    (configuracion / "config.toml").write_text(
        f"""carpeta_documentos = {texto(carpeta)}
servidores_permitidos = ["127.0.0.1"]
permitir_sin_cifrar = true
al_firmar = "comando"
comando_firma = [{texto(sys.executable)}, {texto(pathlib.Path(__file__).resolve())}, "--firmador", {texto(marca)}, "{{parametro}}"]
buscar_actualizaciones = false
""", encoding="utf-8")

    servidor = ThreadingHTTPServer(("127.0.0.1", 0), Servicio)
    servidor.daemon_threads = True
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    puerto = servidor.server_port

    canal = conectar(puerto, 1, programa)
    comprobar("el enlace del SGD abre el programa y se conecta", True)
    r = canal.pedir("CONEXION", 1)
    datos = json.loads(r["message"])
    comprobar("se identifica", r["error"] == "0" and datos["rutaPrincipal"] == str(carpeta), r)
    equipo, usuario = socket.gethostname(), getpass.getuser()
    comprobar("informa el nombre del equipo y el usuario",
              (datos["nombrePC"].lower(), datos["usuPC"].lower()) == (equipo.lower(), usuario.lower()),
              f"{datos}; se esperaba {equipo} y {usuario}")

    documento = carpeta / "TEMP" / NOMBRE
    ruta = f"TEMP|{NOMBRE}"
    r = canal.pedir("EJECUTAR_FIRMA", 2, {"urlDoc": "reporte?coReporte=1.pdf", "rutaDoc": ruta, "tipoFirma": "1"})
    comprobar("descarga un documento", r["error"] == "0" and documento.read_bytes() == PDF, r)
    recibido = esperar("se ejecuta el firmador", lambda: marca.exists() and marca.read_text(encoding="utf-8"))
    comprobar("entrega el documento al firmador", recibido == f"1@{documento}@&#&#&#", recibido)

    r = canal.pedir("VERIFICAR_EXISTE_DOC", 3, {"rutaDoc": ruta, "verBloqueo": False})
    comprobar("encuentra el documento", r["message"] == "SI", r)

    editado = PDF + b"\nfirmado"
    documento.write_bytes(editado)
    r = canal.pedir("CARGAR_DOCUMENTO", 4, {"urlDoc": "documento?accion=cargaDoc&nuSec=9", "rutaDoc": ruta})
    comprobar("dice que lo subió", r["error"] == "0" and r["message"] == "11112222", r)
    comprobar("sube el documento completo", subidas.get(timeout=ESPERA) == (["9"], editado))

    # Lo que falta se responde como un error, sin cerrar la conexión.
    r = canal.pedir("CARGAR_DOCUMENTO", 5, {"urlDoc": "documento?accion=cargaDoc", "rutaDoc": "TEMP|no-existe.pdf"})
    comprobar("avisa si el documento no existe", r["error"] == "1", r)

    def registro():
        return "".join(a.read_text(encoding="utf-8", errors="replace")
                       for a in sorted((configuracion / "logs").glob("log_*.txt")))

    # La hora del equipo, no la universal: en las máquinas de GitHub se pone la de Lima.
    ahora = datetime.datetime.now()
    marcas = re.findall(r"^\[(\d\d-\d\d-\d{4} \d\d:\d\d:\d\d)\]", registro(), re.M)
    ultima = datetime.datetime.strptime(marcas[-1], "%d-%m-%Y %H:%M:%S") if marcas else datetime.datetime.min
    comprobar("anota la hora del equipo", abs(ahora - ultima) < datetime.timedelta(minutes=5), f"{ultima}; son las {ahora}")
    comprobar("crea la carpeta del año", (carpeta / str(ultima.year)).is_dir())

    cortes = registro().count("Sesión terminada con error")
    canal.fin.set()
    esperar("el programa nota el corte", lambda: registro().count("Sesión terminada con error") > cortes)
    comprobar("nota que se cortó la conexión", True)

    canal = conectar(puerto, 2, programa)
    r = canal.pedir("CONEXION", 1)
    comprobar("vuelve a conectarse después del corte", r["error"] == "0", r)
    canal.enviar("TERMINATE_APP", "null")
    comprobar("se despide cuando la página lo pide", canal.recibir() is None)
    canal.fin.set()
    # Para quien pruebe después la desinstalación: este documento no se debe borrar.
    (carpeta / "conservar.txt").write_text("documento del usuario", encoding="utf-8")


def main():
    for salida in (sys.stdout, sys.stderr):
        salida.reconfigure(encoding="utf-8", errors="replace")
    if sys.argv[1:2] == ["--firmador"]:
        return firmador(*sys.argv[2:4])
    if not (os.environ.get("GITHUB_ACTIONS") or os.environ.get("PROBAR_AQUI")):
        sys.exit("Esta prueba cambia la configuración de TramiteSGD. Para ejecutarla en este equipo: PROBAR_AQUI=1")
    try:
        probar(sys.argv[1] if len(sys.argv) > 1 else None)
    except (Falla, OSError, ValueError, KeyError, queue.Empty) as e:
        print(f"FALLA  {type(e).__name__}: {e}")
        for a in sorted((carpeta_de_configuracion() / "logs").glob("log_*.txt")):
            print(f"======== {a.name}\n{a.read_text(encoding='utf-8', errors='replace')}")
        print("::error::El programa instalado no completó el trabajo con el SGD simulado.")
        sys.stdout.flush()
        os._exit(1)
    print("El programa completó el trabajo con el SGD simulado.", flush=True)
    os._exit(0)


main()
