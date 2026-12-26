import SwiftUI
import UIKit
import WebKit

/// El SGD dentro de un navegador integrado (WebKit). Cuando la página abre el enlace
/// Tramitedoc:, la aplicación lo atiende con el núcleo en lugar de pasarlo a otra
/// aplicación.
///
/// Es el equivalente del WebView de Android: mismo agente de computadora, misma vista
/// adaptada (guiones de android/app/src/main/assets, que el proyecto copia al
/// compilar), descargas a la carpeta Descargas y avisos de la página (alert, confirm).
@MainActor
@Observable
final class Navegador: NSObject {
    let web: WKWebView
    /// Fondo de la página, que ella misma informa: la barra superior usa el mismo.
    private(set) var fondo: UIColor = .systemBackground
    /// Cuánto oscurece la página lo que hay detrás de un aviso, de 0 a 1 (0: no hay aviso).
    private(set) var velo: Double = 0
    /// Hay un campo de texto de la página en uso.
    private(set) var escribe = false
    /// Avance de la carga, de 0 a 1.
    private(set) var progreso: Double = 0
    private(set) var cargando = false
    /// Acciones de la barra del SGD, que se muestran en la barra inferior (BarraAcciones.swift).
    private(set) var acciones: [AccionBarra] = []
    /// Falso mientras carga otra página: los botones se quedan, desactivados, hasta que
    /// llega la lista nueva (así la barra no parpadea entre una página y otra).
    private(set) var accionesActivas = true

    /// Avisos breves para la persona (descargas, errores).
    @ObservationIgnored var alAvisar: ((String) -> Void)?
    /// Archivo que el SGD creó dentro de la página y hay que mostrar (por ejemplo, un PDF).
    @ObservationIgnored var alAbrirArchivo: ((URL) -> Void)?
    /// Enlace Tramitedoc: que la página quiere abrir.
    @ObservationIgnored var alAbrirEnlace: ((String) -> Void)?

    @ObservationIgnored private var observaciones: [NSKeyValueObservation] = []
    @ObservationIgnored private var guionAdaptadoCache: String?
    @ObservationIgnored private var guionAuditoriaCache: String?
    @ObservationIgnored private var nombresDescarga: [ObjectIdentifier: String] = [:]
    /// Archivos que el SGD crea dentro de la página.
    @ObservationIgnored private let archivoPagina = ArchivoPagina()
    /// Menús de la página, con el menú de iOS.
    @ObservationIgnored private let abridorMenu = AbridorMenu()
    /// La vista adaptada está registrada para entrar al inicio de cada página del SGD.
    @ObservationIgnored private var guionInicioActivo = false
    /// La página actual ya envió su lista de acciones.
    @ObservationIgnored private var accionesRecibidas = false
    /// Número de la carga actual (para descartar comprobaciones de cargas viejas).
    @ObservationIgnored private var cargaActual = 0

    /// El SGD solo funciona completo con navegadores de computadora, así que la
    /// aplicación siempre se presenta como Safari en una Mac. La adaptación a la
    /// pantalla la hace la vista adaptada.
    private static let agenteComputadora =
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15"

    override init() {
        let config = WKWebViewConfiguration()
        // Almacén persistente: la sesión del SGD se recuerda entre aperturas.
        config.websiteDataStore = .default()
        // Modo móvil, para que la vista adaptada pueda fijar el ancho de la pantalla
        // (en modo de computadora, WebKit puede ignorarlo); el SGD igual recibe el
        // agente de computadora (customUserAgent, más abajo).
        config.defaultWebpagePreferences.preferredContentMode = .mobile
        config.preferences.javaScriptCanOpenWindowsAutomatically = true
        config.allowsInlineMediaPlayback = true
        web = WKWebView(frame: .zero, configuration: config)
        super.init()
        // Canal por el que la vista adaptada envía las acciones de la barra del SGD.
        web.configuration.userContentController.add(ReceptorAcciones(self), name: "tdBarra")
        // Canal por el que la página envía los archivos que crea (sgd-comun.js).
        web.configuration.userContentController.add(ReceptorAcciones(self), name: "tdArchivo")
        archivoPagina.alTerminar = { [weak self] archivo in self?.alAbrirArchivo?(archivo) }
        archivoPagina.alFallar = { [weak self] texto in self?.alAvisar?(texto) }

        web.navigationDelegate = self
        web.uiDelegate = self
        web.customUserAgent = Self.agenteComputadora
        // “Atrás” con el gesto desde el borde: no usa el historial de WebKit, porque el SGD
        // cambia de pantalla dentro de una misma página (ver volver).
        web.allowsBackForwardNavigationGestures = false
        let gesto = UIScreenEdgePanGestureRecognizer(target: self, action: #selector(gestoAtras(_:)))
        gesto.edges = .left
        web.addGestureRecognizer(gesto)
        web.scrollView.panGestureRecognizer.require(toFail: gesto)
        web.isOpaque = false
        web.backgroundColor = .systemBackground
        web.scrollView.backgroundColor = .systemBackground
        #if DEBUG
        // Permite revisar la página con el Inspector web de Safari en la Mac.
        web.isInspectable = true
        #endif

        observaciones = [
            web.observe(\.estimatedProgress, options: [.new]) { [weak self] web, _ in
                DispatchQueue.main.async { self?.progreso = web.estimatedProgress }
            },
            web.observe(\.isLoading, options: [.new]) { [weak self] web, _ in
                DispatchQueue.main.async { self?.cargando = web.isLoading }
            },
        ]

        // Cambio de modo claro u oscuro (del sistema o de las opciones): se pasan los
        // colores nuevos a la vista adaptada sin recargar, para no perder lo escrito.
        web.registerForTraitChanges([UITraitUserInterfaceStyle.self]) { [weak self] (_: WKWebView, _: UITraitCollection) in
            self?.temaCambiado()
        }
    }

    // ------------------------------------------------------------------ acciones

    func cargar(_ direccion: String) {
        guard let url = URL(string: direccion) else { return }
        registrarGuionInicio()
        web.load(URLRequest(url: url))
    }

    func recargar() {
        registrarGuionInicio()
        if web.url == nil {
            cargar(Ajustes.direccionSgd)
        } else {
            web.reload()
        }
    }

    /// Vuelve a pasar los colores del tema a la vista adaptada (si está activa).
    func temaCambiado() {
        // Las páginas que se carguen después toman los colores nuevos desde el inicio;
        // la actual los recibe al momento.
        registrarGuionInicio()
        guard Ajustes.vistaAdaptada, esPaginaDelSgd(web.url) else { return }
        web.evaluateJavaScript("window.__tdColores=\(coloresTema());window.__tdMovil&&window.__tdMovil.procesar();")
    }

    // ------------------------------------------------------------------ barra de acciones

    /// Lista de acciones enviada por la página. Solo se atiende la página principal del SGD.
    func recibirAcciones(_ mensaje: WKScriptMessage) {
        let origen = mensaje.frameInfo.securityOrigin
        guard mensaje.frameInfo.isMainFrame, origen.protocol == "https",
              origen.host.lowercased() == URL(string: Ajustes.direccionSgd)?.host?.lowercased(),
              let texto = mensaje.body as? String else { return }
        if mensaje.name == "tdArchivo" {
            archivoPagina.recibir(texto)
            return
        }
        guard let datos = texto.data(using: .utf8) else { return }
        if let pedido = try? JSONDecoder().decode(PedidoMenu.self, from: datos) {
            abridorMenu.abrir(pedido.menu, sobre: web) { [weak self] id in self?.tocar(id) }
            return
        }
        guard let lista = try? JSONDecoder().decode(ListaAcciones.self, from: datos) else { return }
        accionesRecibidas = true
        if acciones != lista.botones { acciones = lista.botones }
        velo = min(max(lista.velo ?? 0, 0), 1)
        escribe = lista.escribe ?? false
        ponerFondo(Self.color(lista.fondo) ?? .systemBackground)
        accionesActivas = true
    }

    /// Mismo color en la barra superior y detrás de la página (se ve al rebotar y bajo el
    /// indicador de inicio), para que no quede una franja de otro color.
    private func ponerFondo(_ color: UIColor) {
        guard color != fondo else { return }
        fondo = color
        web.underPageBackgroundColor = color
        web.backgroundColor = color
        web.scrollView.backgroundColor = color
    }

    /// Convierte “rgb(r, g, b)” en un color.
    private static func color(_ texto: String?) -> UIColor? {
        guard let texto, texto.hasPrefix("rgb(") else { return nil }
        let n = texto.dropFirst(4).dropLast().split(separator: ",")
            .compactMap { Double($0.trimmingCharacters(in: .whitespaces)) }
        guard n.count == 3 else { return nil }
        return UIColor(red: n[0] / 255, green: n[1] / 255, blue: n[2] / 255, alpha: 1)
    }

    /// La persona tocó una acción: la página hace clic en el botón original del SGD.
    func tocar(_ id: String) {
        web.evaluateJavaScript("window.__tdMovil&&window.__tdMovil.tocar(\(Self.json(id)));")
    }

    // ------------------------------------------------------------------ archivos y “atrás”

    /// Pide a la página un archivo que creó (blob:); al terminar, se abre.
    private func pedirArchivo(_ url: String) {
        guard esPaginaDelSgd(web.url) else { return }
        let id = archivoPagina.empezar()
        web.evaluateJavaScript("window.__tdPedirArchivo?window.__tdPedirArchivo(\(Self.json(url)),'\(id)'):'sin guion'") { [weak self] r, _ in
            if r as? String != "ok" { self?.archivoPagina.fallar("La página no permite descargar este archivo.") }
        }
    }

    @objc private func gestoAtras(_ gesto: UIScreenEdgePanGestureRecognizer) {
        guard gesto.state == .ended, gesto.translation(in: web).x > 60, gesto.velocity(in: web).x > -50 else { return }
        volver()
    }

    /// Botón “Inicio”: la página cierra sus ventanas y toca el “Salir” del SGD, sin cerrar
    /// la sesión. Fuera de las pantallas del SGD (o si no cargó), llama a `cargarInicio`.
    func tocarInicio(siNo cargarInicio: @escaping () -> Void) {
        guard esPaginaDelSgd(web.url) else {
            cargarInicio()
            return
        }
        web.evaluateJavaScript("window.__tdInicio?window.__tdInicio():'pagina'") { r, _ in
            if !["hecho", "inicio"].contains(r as? String ?? "") { cargarInicio() }
        }
    }

    /// La página cierra lo que esté encima o toca el botón del SGD para regresar
    /// (sgd-comun.js). El historial solo sirve en páginas que no son una pantalla del SGD.
    private func volver() {
        guard esPaginaDelSgd(web.url) else {
            web.goBack()
            return
        }
        web.evaluateJavaScript("window.__tdAtras?window.__tdAtras():'pagina'") { [weak self] r, _ in
            switch r as? String {
            case "hecho", "inicio": break
            case "nada": self?.alAvisar?("Elija una opción en la pantalla para continuar.")
            default: self?.web.goBack()
            }
        }
    }

    // ------------------------------------------------------------------ vista adaptada

    /// Solo en el servidor del SGD configurado y por HTTPS.
    private func esPaginaDelSgd(_ url: URL?) -> Bool {
        guard let url, url.scheme?.lowercased() == "https", let host = url.host?.lowercased(),
              let sgd = URL(string: Ajustes.direccionSgd)?.host?.lowercased() else { return false }
        return host == sgd
    }

    private func leerRecurso(_ nombre: String) -> String {
        guard let url = Bundle.main.url(forResource: nombre, withExtension: nil, subdirectory: "vista"),
              let texto = try? String(contentsOf: url, encoding: .utf8) else { return "" }
        return texto
    }

    /// Guion de la vista adaptada: las hojas de estilos (estructura común, tema de iOS e
    /// imágenes de los SF Symbols que usa el tema, en ese orden) y el programa, en uno
    /// solo, con el aviso de que es iOS (window.__tdPlataforma).
    private var guionAdaptado: String {
        if let g = guionAdaptadoCache { return g }
        let estructura = leerRecurso("sgd-estructura.css")
        let tema = leerRecurso("sgd-ios.css")
        let js = leerRecurso("sgd-movil.js")
        let css = estructura + "\n" + tema + "\n" + Self.cssSimbolos(de: tema)
        let g = estructura.isEmpty || tema.isEmpty || js.isEmpty ? ""
            : "window.__tdPlataforma='ios';window.__tdCss=\(Self.json(css));\n\(js)"
        guionAdaptadoCache = g
        return g
    }

    /// Guion de la auditoría de diseño (solo en compilaciones de depuración).
    private var guionAuditoria: String {
        if let g = guionAuditoriaCache { return g }
        let g = leerRecurso("sgd-auditoria.js")
        guionAuditoriaCache = g
        return g
    }

    private static func json(_ texto: String) -> String {
        guard let datos = try? JSONSerialization.data(withJSONObject: [texto], options: [.fragmentsAllowed]),
              let arreglo = String(data: datos, encoding: .utf8) else { return "\"\"" }
        // ["…"] → "…"
        return String(arreglo.dropFirst().dropLast())
    }

    /// Imágenes de los SF Symbols que usa el tema de iOS (variables --sf-…, una por cada
    /// var(--sf-nombre) de la hoja). Las dibuja el sistema, en negro sobre transparente:
    /// la hoja las usa como máscara y les pone el color del texto.
    private static func cssSimbolos(de tema: String) -> String {
        guard let patron = try? NSRegularExpression(pattern: "var\\(--sf-([a-z0-9-]+)\\)") else { return "" }
        var nombres = Set<String>()
        for r in patron.matches(in: tema, range: NSRange(tema.startIndex..., in: tema)) {
            if let rango = Range(r.range(at: 1), in: tema) { nombres.insert(String(tema[rango])) }
        }
        let configuracion = UIImage.SymbolConfiguration(pointSize: 48, weight: .regular)
        let formato = UIGraphicsImageRendererFormat()
        formato.scale = 2
        var variables: [String] = []
        for clave in nombres.sorted() {
            let nombre = clave.replacingOccurrences(of: "-", with: ".")
            guard let simbolo = UIImage(systemName: nombre, withConfiguration: configuracion) else { continue }
            let png = UIGraphicsImageRenderer(size: simbolo.size, format: formato).pngData { _ in
                simbolo.withTintColor(.black, renderingMode: .alwaysOriginal).draw(at: .zero)
            }
            variables.append("--sf-\(clave):url(data:image/png;base64,\(png.base64EncodedString()))")
        }
        return variables.isEmpty ? "" : "html.td-movil{" + variables.joined(separator: ";") + "}"
    }

    /// Colores de iOS para la vista adaptada, resueltos por el sistema para el modo
    /// actual (claro u oscuro, contraste aumentado): fondo agrupado, celdas, etiquetas,
    /// separadores, rellenos y el color de acento. Los de estado (verde, ámbar, rojo) son
    /// los de la hoja de estilos, elegidos para leerse bien sobre su fondo.
    private func coloresTema() -> String {
        let rasgos = web.traitCollection
        let oscuro = rasgos.userInterfaceStyle == .dark
        let acento = UIColor(named: "AccentColor") ?? .systemBlue
        let celda = UIColor.secondarySystemGroupedBackground
        func hex(_ color: UIColor, sobre fondo: UIColor = celda, mezcla: CGFloat? = nil) -> String {
            var (r, g, b, a): (CGFloat, CGFloat, CGFloat, CGFloat) = (0, 0, 0, 0)
            color.resolvedColor(with: rasgos).getRed(&r, green: &g, blue: &b, alpha: &a)
            if let mezcla { a = mezcla }
            if a < 1 {
                var (fr, fg, fb, fa): (CGFloat, CGFloat, CGFloat, CGFloat) = (0, 0, 0, 0)
                fondo.resolvedColor(with: rasgos).getRed(&fr, green: &fg, blue: &fb, alpha: &fa)
                r = r * a + fr * (1 - a); g = g * a + fg * (1 - a); b = b * a + fb * (1 - a)
            }
            let c = { (v: CGFloat) in Int((min(max(v, 0), 1) * 255).rounded()) }
            return String(format: "#%02x%02x%02x", c(r), c(g), c(b))
        }
        // Texto sobre el color de acento: blanco si el acento es oscuro; si es claro (como
        // en modo oscuro), casi negro, para que se lea.
        var (ar, ag, ab, aa): (CGFloat, CGFloat, CGFloat, CGFloat) = (0, 0, 0, 0)
        acento.resolvedColor(with: rasgos).getRed(&ar, green: &ag, blue: &ab, alpha: &aa)
        let lineal = { (v: CGFloat) in v <= 0.04045 ? v / 12.92 : pow((v + 0.055) / 1.055, 2.4) }
        let luminancia = 0.2126 * lineal(ar) + 0.7152 * lineal(ag) + 0.0722 * lineal(ab)
        let colores: [String: Any] = [
            "oscuro": oscuro,
            "primary": hex(acento),
            "on-primary": luminancia > 0.3 ? "#06203d" : "#ffffff",
            "on-primary-cont": hex(acento),
            "on-sec-cont": hex(acento),
            "primary-cont": hex(acento, mezcla: oscuro ? 0.22 : 0.14),
            "surface": hex(.systemGroupedBackground),
            "on-surface": hex(.label),
            "on-surface-var": hex(.secondaryLabel, sobre: .systemGroupedBackground),
            "sc-lowest": hex(.systemBackground),
            "sc-low": hex(celda),
            "outline": hex(.opaqueSeparator),
            "outline-var": hex(.separator),
            "fill": hex(.tertiarySystemFill),
            "sec-cont": hex(.tertiarySystemFill),
        ]
        guard let datos = try? JSONSerialization.data(withJSONObject: colores, options: [.sortedKeys]),
              let texto = String(data: datos, encoding: .utf8) else { return "{}" }
        return texto
    }

    /// Origen (https://servidor[:puerto]) del SGD configurado; nil si no hay dirección válida.
    private func origenSgd() -> String? {
        guard let sgd = URL(string: Ajustes.direccionSgd), sgd.scheme?.lowercased() == "https",
              let host = sgd.host?.lowercased(), !host.isEmpty else { return nil }
        return "https://" + host + (sgd.port.map { ":\($0)" } ?? "")
    }

    /// Registra la vista adaptada (con los colores del tema y, si está activa, la
    /// auditoría) para que WebKit la ejecute al inicio de cada página del SGD, antes de
    /// dibujarla: así no se ve un instante el SGD sin adaptar. Solo en la página
    /// principal y solo en el origen del SGD. Se vuelve a registrar al cargar, al
    /// recargar (las opciones recargan) y al cambiar el tema.
    private func registrarGuionInicio() {
        let usuario = web.configuration.userContentController
        usuario.removeAllUserScripts()
        guionInicioActivo = false
        guard let origen = origenSgd() else { return }
        // Lo común (archivos de la página y “atrás”) va siempre, también sin vista adaptada.
        usuario.addUserScript(WKUserScript(source: "if (location.origin === \(Self.json(origen))) {\n\(leerRecurso("sgd-comun.js"))\n}",
                                           injectionTime: .atDocumentStart, forMainFrameOnly: true))
        guard Ajustes.vistaAdaptada, !guionAdaptado.isEmpty else { return }
        var cuerpo = "window.__tdColores=\(coloresTema());\n\(guionAdaptado)"
        if Ajustes.auditoriaActiva, !guionAuditoria.isEmpty {
            // La auditoría revisa la página ya adaptada: espera a que esté completa.
            cuerpo += "\n;(function(){var a=function(){\n\(guionAuditoria)\n};"
                + "document.readyState==='loading'?document.addEventListener('DOMContentLoaded',a,{once:true}):a();})();"
        }
        let completo = "if (location.origin === \(Self.json(origen))) {\n\(cuerpo)\n}"
        usuario.addUserScript(WKUserScript(source: completo, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        guionInicioActivo = true
    }

    /// Respaldo si el guion de inicio no está registrado: adapta al terminar de cargar.
    private func aplicarVistaAdaptada() {
        guard !guionInicioActivo, Ajustes.vistaAdaptada, esPaginaDelSgd(web.url) else { return }
        let guion = guionAdaptado
        if !guion.isEmpty {
            web.evaluateJavaScript("window.__tdColores=\(coloresTema());\n\(guion)")
        }
        if Ajustes.auditoriaActiva, !guionAuditoria.isEmpty {
            web.evaluateJavaScript(guionAuditoria)
        }
    }

    // ------------------------------------------------------------------ avisos de la página

    /// Pantalla desde la que se presentan los avisos de UIKit.
    private func controladorSuperior() -> UIViewController? {
        var c = web.window?.rootViewController
        while let siguiente = c?.presentedViewController { c = siguiente }
        return c
    }

    private func titulo(_ marco: WKFrameInfo) -> String? {
        marco.request.url?.host
    }
}

// ---------------------------------------------------------------------- navegación

extension Navegador: WKNavigationDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor accion: WKNavigationAction,
                 decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
        guard let url = accion.request.url else {
            decisionHandler(.allow)
            return
        }
        switch url.scheme?.lowercased() ?? "" {
        case "tramitedoc":
            decisionHandler(.cancel)
            alAbrirEnlace?(url.absoluteString)
        case "blob":
            // Archivo creado dentro de la página (por ejemplo, un PDF). El SGD lo pone en
            // un marco oculto y lo libera enseguida: se le pide a la página y se abre, sin
            // salir del SGD.
            decisionHandler(.cancel)
            pedirArchivo(url.absoluteString)
        case "http", "https", "about", "data", "javascript":
            decisionHandler(accion.shouldPerformDownload ? .download : .allow)
        default:
            // mailto:, tel:, etc.: se pasan a la aplicación que corresponda.
            decisionHandler(.cancel)
            UIApplication.shared.open(url)
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor respuesta: WKNavigationResponse,
                 decisionHandler: @escaping @MainActor @Sendable (WKNavigationResponsePolicy) -> Void) {
        let disposicion = (respuesta.response as? HTTPURLResponse)?
            .value(forHTTPHeaderField: "Content-Disposition")?.lowercased() ?? ""
        if disposicion.hasPrefix("attachment") || !respuesta.canShowMIMEType {
            decisionHandler(.download)
        } else {
            decisionHandler(.allow)
        }
    }

    func webView(_ webView: WKWebView, didStartProvisionalNavigation navegacion: WKNavigation!) {
        // Los botones se quedan, desactivados, hasta que la página nueva envíe los suyos.
        accionesRecibidas = false
        velo = 0
        escribe = false
        cargaActual += 1
        if Ajustes.vistaAdaptada, esPaginaDelSgd(webView.url) {
            accionesActivas = false
        } else {
            acciones = []
        }
    }

    func webView(_ webView: WKWebView, didFinish navegacion: WKNavigation!) {
        aplicarVistaAdaptada()
        // Página que no envió acciones (sin barra o sin vista adaptada): sin barra. Se
        // espera un momento, porque el aviso de la página puede llegar justo después.
        let carga = cargaActual
        Task { @MainActor [weak self] in
            try? await Task.sleep(for: .milliseconds(500))
            guard let self, carga == self.cargaActual, !self.accionesRecibidas else { return }
            self.acciones = []
            self.accionesActivas = true
            self.ponerFondo(.systemBackground)
        }
    }

    func webView(_ webView: WKWebView, didFail navegacion: WKNavigation!, withError error: Error) {
        accionesActivas = true
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navegacion: WKNavigation!, withError error: Error) {
        accionesActivas = true
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome descarga: WKDownload) {
        descarga.delegate = self
    }

    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome descarga: WKDownload) {
        descarga.delegate = self
    }

    /// Si WebKit se cierra (por memoria, en segundo plano), se vuelve a cargar la página.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        recargar()
    }
}

// ---------------------------------------------------------------------- descargas

extension Navegador: WKDownloadDelegate {
    /// Descargas normales del SGD (las que no pasan por TramiteSGD): van a la carpeta
    /// Descargas de la aplicación, visible en Archivos.
    func download(_ descarga: WKDownload, decideDestinationUsing respuesta: URLResponse,
                  suggestedFilename nombre: String, completionHandler: @escaping @MainActor @Sendable (URL?) -> Void) {
        let destino = Archivos.destinoLibre(en: Archivos.descargas, nombre: nombre)
        nombresDescarga[ObjectIdentifier(descarga)] = destino.lastPathComponent
        alAvisar?("Descargando “\(destino.lastPathComponent)”…")
        completionHandler(destino)
    }

    func downloadDidFinish(_ descarga: WKDownload) {
        let nombre = nombresDescarga.removeValue(forKey: ObjectIdentifier(descarga)) ?? "el archivo"
        alAvisar?("“\(nombre)” se guardó en Descargas (Archivos › TramiteSGD).")
    }

    func download(_ descarga: WKDownload, didFailWithError error: Error, resumeData: Data?) {
        let nombre = nombresDescarga.removeValue(forKey: ObjectIdentifier(descarga)) ?? "el archivo"
        alAvisar?("No se pudo descargar “\(nombre)”.")
    }
}

// ---------------------------------------------------------------------- ventanas y avisos

extension Navegador: WKUIDelegate {
    /// window.open: se abre en el mismo navegador (como en Android).
    func webView(_ webView: WKWebView, createWebViewWith configuracion: WKWebViewConfiguration,
                 for accion: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if accion.targetFrame == nil {
            webView.load(accion.request)
        }
        return nil
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage mensaje: String,
                 initiatedByFrame marco: WKFrameInfo, completionHandler: @escaping @MainActor @Sendable () -> Void) {
        guard let c = controladorSuperior() else { return completionHandler() }
        let aviso = UIAlertController(title: titulo(marco), message: mensaje, preferredStyle: .alert)
        aviso.addAction(UIAlertAction(title: "Aceptar", style: .default) { _ in completionHandler() })
        c.present(aviso, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage mensaje: String,
                 initiatedByFrame marco: WKFrameInfo, completionHandler: @escaping @MainActor @Sendable (Bool) -> Void) {
        guard let c = controladorSuperior() else { return completionHandler(false) }
        let aviso = UIAlertController(title: titulo(marco), message: mensaje, preferredStyle: .alert)
        aviso.addAction(UIAlertAction(title: "Cancelar", style: .cancel) { _ in completionHandler(false) })
        aviso.addAction(UIAlertAction(title: "Aceptar", style: .default) { _ in completionHandler(true) })
        c.present(aviso, animated: true)
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt pregunta: String,
                 defaultText: String?, initiatedByFrame marco: WKFrameInfo,
                 completionHandler: @escaping @MainActor @Sendable (String?) -> Void) {
        guard let c = controladorSuperior() else { return completionHandler(nil) }
        let aviso = UIAlertController(title: titulo(marco), message: pregunta, preferredStyle: .alert)
        aviso.addTextField { $0.text = defaultText }
        aviso.addAction(UIAlertAction(title: "Cancelar", style: .cancel) { _ in completionHandler(nil) })
        aviso.addAction(UIAlertAction(title: "Aceptar", style: .default) { _ in
            completionHandler(aviso.textFields?.first?.text ?? "")
        })
        c.present(aviso, animated: true)
    }
}

// ---------------------------------------------------------------------- vista de SwiftUI

/// El navegador dentro de la interfaz de SwiftUI.
struct VistaNavegador: UIViewRepresentable {
    let navegador: Navegador

    func makeUIView(context: Context) -> WKWebView { navegador.web }

    func updateUIView(_ web: WKWebView, context: Context) {}
}
