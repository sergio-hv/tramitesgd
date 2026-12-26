# SGD simulado: hace de “página” (lado BROWSER) y de servidor HTTP del SGD.
import asyncio, json, sys
from aiohttp import web

PDF = b"%PDF-1.4 hoja de envio simulada"
resultado = {"respuestas": [], "subidas": []}
listo = asyncio.Event()

async def appclient(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    async def pedir(msg):
        await ws.send_str(json.dumps(msg))
        r = await ws.receive(timeout=10)
        d = json.loads(r.data); resultado["respuestas"].append(d); return d
    await pedir({"message": None, "sender": "", "destination": "APPCLIENT", "accion": "CONEXION", "nrOperacion": "1"})
    ruta = "TEMP|R1.1$HOJA DE ENVIO$000001-2026-X!ENTIDAD$Lima$2026$11$23$N.pdf"
    await pedir({"message": json.dumps({"urlDoc": "reporte?coReporte=1.pdf", "rutaDoc": ruta, "tipoFirma": "1"}),
                 "accion": "EJECUTAR_FIRMA", "nrOperacion": "2"})
    await pedir({"message": json.dumps({"rutaDoc": ruta, "verBloqueo": False}), "accion": "VERIFICAR_EXISTE_DOC", "nrOperacion": "3"})
    await pedir({"message": json.dumps({"urlDoc": "documento?accion=cargaDoc&nuSec=9", "rutaDoc": ruta}),
                 "accion": "CARGAR_DOCUMENTO", "nrOperacion": "4"})
    await ws.send_str(json.dumps({"message": None, "accion": "TERMINATE_APP", "nrOperacion": "null"}))
    await asyncio.sleep(0.5)
    listo.set()
    return ws

async def reporte(request):
    return web.Response(body=PDF, content_type="application/pdf")

async def documento(request):
    cuerpo = await request.read()
    resultado["subidas"].append({"bytes": len(cuerpo), "igual": cuerpo == PDF, "filename": request.headers.get("filename", "")})
    return web.Response(text="11112222\r\n")

async def main():
    app = web.Application()
    app.router.add_get("/chat/{canal}/APPCLIENT", appclient)
    app.router.add_get("/sgd/reporte", reporte)
    app.router.add_post("/sgd/documento", documento)
    runner = web.AppRunner(app); await runner.setup()
    sitio = web.TCPSite(runner, "127.0.0.1", int(sys.argv[1])); await sitio.start()
    print("listo", flush=True)
    try:
        await asyncio.wait_for(listo.wait(), 30)
    finally:
        json.dump(resultado, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
asyncio.run(main())
