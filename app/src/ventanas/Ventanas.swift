// Ventanas de TramiteSGD en macOS: Configuración, Acerca de TramiteSGD y actualización.
//
// Se compila dentro del mismo ejecutable (build.rs) y se comunica con Rust (macos.rs) por
// las funciones `tsgd_…`: recibe los datos como JSON y pide cambios con `pedir`. Todas se
// llaman desde el hilo principal. Solo guarda por su cuenta la última pestaña abierta.
import AppKit
import SwiftUI

// MARK: - Datos (los mismos de ajustes.rs y actualizar.rs)

struct Busqueda: Decodable, Equatable {
    var disponible = false
    var automatica = true
    var buscando = false
    var pedida = 0
    var resultado = ""
}

struct DatosAjustes: Decodable, Equatable {
    var carpeta = ""
    var carpetaPersonalizada = false
    var alFirmar = "abrir"
    var confirmarServidoresNuevos = true
    var notificarErrores = true
    var abrirAlIniciar = false
    var servidores: [String] = []
    var servidoresFijos: [String] = []
    var version = ""
    var actualizaciones = Busqueda()
}

struct Paso: Decodable, Equatable {
    var paso = ""
    var version: String?
    var actual: String?
    var novedades: [String]?
    var porcentaje: Int?
    var texto: String?
}

/// Lo de `nucleo/src/licencias.rs`.
struct DatosLicencias: Decodable {
    struct Documento: Decodable {
        let titulo: String
        let texto: String
    }
    struct Componente: Decodable {
        let nombre: String
        let licencia: String
        let sitio: String
        let autores: String
        let textos: [Int]
    }
    let version: String
    let proyecto: [String]
    let licencia: String
    let inicio: [String]
    let codigoFuente: String
    let notaResumen: String
    let resumen: [String]
    let documentos: [Documento]
    let notaComponentes: String
    let componentes: [Componente]
    let textos: [String]
}

private func leer<T: Decodable>(_ tipo: T.Type, _ datos: UnsafePointer<CChar>) -> T? {
    let lector = JSONDecoder()
    lector.keyDecodingStrategy = .convertFromSnakeCase
    return try? lector.decode(tipo, from: Data(String(cString: datos).utf8))
}

// MARK: - Comunicación con Rust

public typealias AlPedir = @convention(c) (UnsafePointer<CChar>, UnsafePointer<CChar>) -> Void
private var alPedir: AlPedir?

private func pedir(_ orden: String, _ argumentos: [String: Any] = [:]) {
    let datos = (try? JSONSerialization.data(withJSONObject: argumentos)) ?? Data("{}".utf8)
    alPedir?(orden, String(decoding: datos, as: UTF8.self))
}

@_cdecl("tsgd_registrar")
public func tsgdRegistrar(_ funcion: @escaping AlPedir) {
    alPedir = funcion
}

@_cdecl("tsgd_abrir_ajustes")
public func tsgdAbrirAjustes(_ datos: UnsafePointer<CChar>) {
    tsgdRefrescarAjustes(datos)
    VentanaAjustes.unica.abrir()
}

@_cdecl("tsgd_refrescar_ajustes")
public func tsgdRefrescarAjustes(_ datos: UnsafePointer<CChar>) {
    if let nuevos = leer(DatosAjustes.self, datos), nuevos != ModeloAjustes.unico.datos {
        ModeloAjustes.unico.datos = nuevos
        VentanaAjustes.unica.actualizar()
    }
}

@_cdecl("tsgd_abrir_licencias")
public func tsgdAbrirLicencias(_ datos: UnsafePointer<CChar>) {
    guard let licencias = leer(DatosLicencias.self, datos) else { return }
    VentanaLicencias.unica.abrir(licencias)
}

@_cdecl("tsgd_mostrar_error")
public func tsgdMostrarError(_ texto: UnsafePointer<CChar>) {
    ModeloAjustes.unico.error = String(cString: texto)
}

@_cdecl("tsgd_mostrar_actualizacion")
public func tsgdMostrarActualizacion(_ datos: UnsafePointer<CChar>) {
    guard let paso = leer(Paso.self, datos) else { return }
    let cambia = paso.paso != ModeloActualizacion.unico.paso.paso
    ModeloActualizacion.unico.paso = paso
    // Pide atención al cambiar de paso, no con cada avance de la descarga.
    if cambia || !VentanaActualizacion.unica.abierta { VentanaActualizacion.unica.abrir() }
}

@_cdecl("tsgd_cerrar_actualizacion")
public func tsgdCerrarActualizacion() {
    VentanaActualizacion.unica.cerrar()
    ModeloActualizacion.unico.paso = Paso()
}

// MARK: - Ventanas

private func traerAlFrente(_ ventana: NSWindow) {
    if !ventana.isVisible { ventana.center() }
    NSApp.activate(ignoringOtherApps: true)
    ventana.makeKeyAndOrderFront(nil)
}

/// El alto pedido para el contenido, sin pasar de lo que cabe en la pantalla entre la barra de
/// menús y el Dock. Lo que no entra se desplaza. `cromo`: el alto de la barra de título.
private func altoQueCabe(_ alto: CGFloat, cromo: CGFloat = 28) -> CGFloat {
    guard let pantalla = NSScreen.main else { return alto }
    return min(alto, pantalla.visibleFrame.height - cromo)
}

/// Las secciones de Configuración.
enum Pestana: String, CaseIterable {
    case general, documentos, servidores, actualizaciones

    var nombre: String {
        switch self {
        case .general: return "General"
        case .documentos: return "Documentos"
        case .servidores: return "Servidores"
        case .actualizaciones: return "Actualizaciones"
        }
    }

    var simbolo: String {
        switch self {
        case .general: return "gearshape"
        case .documentos: return "folder"
        case .servidores: return "server.rack"
        case .actualizaciones: return "arrow.triangle.2.circlepath"
        }
    }

    static func disponibles(_ datos: DatosAjustes) -> [Pestana] {
        allCases.filter { $0 != .actualizaciones || datos.actualizaciones.disponible }
    }

    /// Alto de su contenido, en puntos.
    func alto(_ datos: DatosAjustes) -> CGFloat {
        let fila: CGFloat = 53
        let bordes: CGFloat = 46
        switch self {
        case .general, .actualizaciones:
            return bordes + 2 * fila
        case .documentos:
            return bordes + (datos.carpetaPersonalizada ? 3 : 2) * fila
        case .servidores:
            // Con más de cuatro, la lista se desplaza.
            let servidores = min(max(datos.servidores.count + datos.servidoresFijos.count, 1), 4)
            return bordes + CGFloat(1 + servidores) * fila + 30
        }
    }
}

/// Sigue las guías de Apple para la configuración: una barra con las secciones, el título de la
/// que se ve, el alto que necesita cada una, sin botones de minimizar ni ampliar, y se abre en
/// la última que se usó.
private final class VentanaAjustes: NSObject, NSToolbarDelegate {
    static let unica = VentanaAjustes()
    private static let clave = "pestana_configuracion"

    private var ventana: NSWindow?
    /// La última búsqueda pedida que ya se mostró.
    private var pedida = 0

    func abrir() {
        if ventana == nil {
            crear()
            let ultima = UserDefaults.standard.string(forKey: Self.clave).flatMap(Pestana.init(rawValue:))
            // Si se abre para buscar actualizaciones, ya está elegida esa.
            elegir(ModeloAjustes.unico.pestana ?? ultima ?? .general)
        }
        if let v = ventana { traerAlFrente(v) }
        // La barra puede no tener su alto definitivo hasta que se ve.
        ajustarAlto()
    }

    /// Al cambiar los datos.
    func actualizar() {
        let busqueda = ModeloAjustes.unico.datos.actualizaciones
        if busqueda.pedida != 0 && busqueda.pedida != pedida {
            pedida = busqueda.pedida
            elegir(.actualizaciones)
        } else {
            ajustarAlto()
        }
    }

    private func crear() {
        let vista = NSHostingController(rootView: VistaAjustes())
        // El tamaño lo decide `ajustarAlto`, no el contenido.
        if #available(macOS 13.0, *) { vista.sizingOptions = [] }
        let v = VentanaConEscape(contentViewController: vista)
        v.styleMask = [.titled, .closable]
        v.isReleasedWhenClosed = false
        let barra = NSToolbar(identifier: "configuracion")
        barra.delegate = self
        barra.allowsUserCustomization = false
        barra.displayMode = .iconAndLabel
        v.toolbar = barra
        v.toolbarStyle = .preference
        v.setContentSize(NSSize(width: 560, height: 200))
        ventana = v
    }

    private func elegir(_ pedida: Pestana) {
        let modelo = ModeloAjustes.unico
        let pestana = Pestana.disponibles(modelo.datos).contains(pedida) ? pedida : .general
        modelo.pestana = pestana
        UserDefaults.standard.set(pestana.rawValue, forKey: Self.clave)
        guard let v = ventana else { return }
        v.title = pestana.nombre
        v.toolbar?.selectedItemIdentifier = NSToolbarItem.Identifier(pestana.rawValue)
        ajustarAlto()
    }

    /// Da a la ventana el alto de la pestaña, sin mover su borde superior.
    private func ajustarAlto() {
        guard let v = ventana, let pestana = ModeloAjustes.unico.pestana else { return }
        v.layoutIfNeeded()
        let cromo = v.frame.height - v.contentLayoutRect.height
        let alto = altoQueCabe(pestana.alto(ModeloAjustes.unico.datos), cromo: cromo) + cromo
        guard abs(alto - v.frame.height) > 0.5 else { return }
        let marco = NSRect(x: v.frame.minX, y: v.frame.maxY - alto, width: v.frame.width, height: alto)
        v.setFrame(marco, display: true, animate: v.isVisible)
    }

    @objc private func pulsada(_ boton: NSToolbarItem) {
        if let pestana = Pestana(rawValue: boton.itemIdentifier.rawValue) { elegir(pestana) }
    }

    private var identificadores: [NSToolbarItem.Identifier] {
        Pestana.disponibles(ModeloAjustes.unico.datos).map { NSToolbarItem.Identifier($0.rawValue) }
    }

    func toolbarDefaultItemIdentifiers(_ toolbar: NSToolbar) -> [NSToolbarItem.Identifier] { identificadores }
    func toolbarAllowedItemIdentifiers(_ toolbar: NSToolbar) -> [NSToolbarItem.Identifier] { identificadores }
    func toolbarSelectableItemIdentifiers(_ toolbar: NSToolbar) -> [NSToolbarItem.Identifier] { identificadores }

    func toolbar(_ toolbar: NSToolbar, itemForItemIdentifier id: NSToolbarItem.Identifier,
                 willBeInsertedIntoToolbar flag: Bool) -> NSToolbarItem? {
        guard let pestana = Pestana(rawValue: id.rawValue) else { return nil }
        let boton = NSToolbarItem(itemIdentifier: id)
        boton.label = pestana.nombre
        boton.image = NSImage(systemSymbolName: pestana.simbolo, accessibilityDescription: nil)
        boton.target = self
        boton.action = #selector(pulsada(_:))
        return boton
    }
}

/// “Acerca de TramiteSGD” y las ventanas que abren sus botones.
private final class VentanaLicencias {
    static let unica = VentanaLicencias()

    private var ventana: NSWindow?
    private var paginas: [PaginaAcerca: NSWindow] = [:]
    private var datos: DatosLicencias?

    /// El alto es el de su contenido.
    func abrir(_ nuevos: DatosLicencias) {
        datos = nuevos
        let v = ventana ?? { () -> NSWindow in
            let v = VentanaConEscape(contentViewController: NSHostingController(rootView: VistaAcerca(datos: nuevos)))
            v.title = "Acerca de TramiteSGD"
            // Como en las demás aplicaciones, esta ventana no muestra su título.
            v.titleVisibility = .hidden
            v.titlebarAppearsTransparent = true
            v.styleMask = [.titled, .closable]
            v.isReleasedWhenClosed = false
            return v
        }()
        ventana = v
        traerAlFrente(v)
    }

    func abrir(_ pagina: PaginaAcerca) {
        guard let datos = datos else { return }
        let v = paginas[pagina] ?? { () -> NSWindow in
            let vista = NSHostingController(rootView: VistaLicencias(datos: datos, pagina: pagina))
            // El tamaño inicial es el de abajo, no el que calcula el contenido.
            if #available(macOS 13.0, *) { vista.sizingOptions = [] }
            let v = VentanaConEscape(contentViewController: vista)
            v.title = pagina == .licencia ? "Licencia" : "Componentes de terceros (\(datos.componentes.count))"
            v.styleMask = [.titled, .closable, .miniaturizable, .resizable]
            v.setContentSize(NSSize(width: 560, height: altoQueCabe(460)))
            v.minSize = NSSize(width: 440, height: 300)
            v.isReleasedWhenClosed = false
            return v
        }()
        paginas[pagina] = v
        traerAlFrente(v)
    }
}

private final class VentanaActualizacion: NSObject, NSWindowDelegate {
    static let unica = VentanaActualizacion()

    private lazy var ventana: NSWindow = {
        let v = VentanaConEscape(contentViewController: NSHostingController(rootView: VistaActualizacion()))
        v.title = "Actualización de TramiteSGD"
        v.styleMask = [.titled, .closable]
        v.isReleasedWhenClosed = false
        v.delegate = self
        return v
    }()

    var abierta: Bool { ventana.isVisible }
    func abrir() { traerAlFrente(ventana) }
    func cerrar() { ventana.orderOut(nil) }

    /// Cerrar equivale a “Recordar más tarde”: lo decide Rust, que luego llama a `cerrar`.
    func windowShouldClose(_ sender: NSWindow) -> Bool {
        pedir("mas_tarde")
        return false
    }
}

/// Esc cierra la ventana, como en Configuración del Sistema.
private final class VentanaConEscape: NSWindow {
    override func cancelOperation(_ sender: Any?) { performClose(sender) }
}

// MARK: - Configuración

final class ModeloAjustes: ObservableObject {
    static let unico = ModeloAjustes()
    @Published var datos = DatosAjustes()
    /// La que se ve; `nil` hasta que se abre la ventana.
    @Published var pestana: Pestana?
    @Published var error: String?

    /// No se crea dentro de la vista: ahí Swift le añadiría una comprobación que necesita la
    /// biblioteca de concurrencia, y macOS 11 no la trae.
    var hayError: Binding<Bool> {
        Binding(get: { self.error != nil }, set: { if !$0 { self.error = nil } })
    }

    /// Cambia el valor en pantalla y lo guarda. Si no se puede guardar, Rust devuelve el anterior.
    func enlace<V>(_ campo: WritableKeyPath<DatosAjustes, V>, _ clave: String) -> Binding<V> {
        Binding(
            get: { self.datos[keyPath: campo] },
            set: { nuevo in
                self.datos[keyPath: campo] = nuevo
                pedir("fijar", ["clave": clave, "valor": nuevo])
            })
    }
}

private struct VistaAjustes: View {
    @ObservedObject private var modelo = ModeloAjustes.unico
    private var datos: DatosAjustes { modelo.datos }

    var body: some View {
        formulario
            .frame(width: 560)
            .frame(maxHeight: .infinity)
            .alert(isPresented: modelo.hayError) {
                Alert(title: Text("No se pudo guardar el cambio"), message: Text(modelo.error ?? ""),
                      dismissButton: .default(Text("Aceptar")))
            }
    }

    @ViewBuilder private var formulario: some View {
        if #available(macOS 13.0, *) {
            Form { seccion }.formStyle(.grouped)
        } else {
            ScrollView { Form { seccion }.padding(20) }
        }
    }

    @ViewBuilder private var seccion: some View {
        switch modelo.pestana ?? .general {
        case .general: general
        case .documentos: documentos
        case .servidores: servidores
        case .actualizaciones: actualizaciones
        }
    }

    private var general: some View {
        Section {
            Interruptor("Abrir al iniciar sesión", "TramiteSGD se abre igualmente cuando el SGD lo necesita.",
                        modelo.enlace(\.abrirAlIniciar, "abrir_al_iniciar"))
            Interruptor("Avisar cuando algo falla",
                        "Muestra una notificación si no se pudo descargar, subir o conectar.",
                        modelo.enlace(\.notificarErrores, "notificar_errores"))
        }
    }

    private var documentos: some View {
        Section {
            Fila("Carpeta de documentos", datos.carpeta, esRuta: true) {
                Button("Mostrar en Finder") { pedir("mostrar_carpeta") }
                Button("Cambiar…") { pedir("elegir_carpeta") }
            }
            if datos.carpetaPersonalizada {
                Fila(nil, "Está usando una carpeta elegida por usted.") {
                    Button("Usar la predeterminada") { pedir("carpeta_predeterminada") }
                }
            }
            Fila("Al pulsar “Firmar” en el SGD", "El SGD genera el PDF y TramiteSGD lo descarga.") {
                Picker("Al pulsar “Firmar” en el SGD", selection: modelo.enlace(\.alFirmar, "al_firmar")) {
                    Text("Descargar el PDF y abrirlo").tag("abrir")
                    Text("Solo descargar el PDF").tag("nada")
                    if datos.alFirmar == "comando" {
                        Text("Usar el firmador configurado").tag("comando")
                    }
                }
                .labelsHidden()
                .pickerStyle(MenuPickerStyle())
                .fixedSize()
            }
        }
    }

    private var servidores: some View {
        Section(
            footer: Nota("Si quita un servidor, TramiteSGD volverá a preguntar la próxima vez que se conecte.")
                // macOS 15 lo alinea a la derecha.
                .frame(maxWidth: .infinity, alignment: .leading)
        ) {
            Interruptor("Preguntar antes de conectar con un servidor nuevo",
                        "Si lo desactiva, solo se usarán los servidores de esta lista.",
                        modelo.enlace(\.confirmarServidoresNuevos, "confirmar_servidores_nuevos"))
            ForEach(datos.servidoresFijos, id: \.self) { servidor in
                Fila(servidor, "Permitido en el archivo de configuración") { EmptyView() }
            }
            ForEach(datos.servidores, id: \.self) { servidor in
                Fila(servidor, "Aprobado por usted") {
                    Button("Quitar") { pedir("quitar_servidor", ["servidor": servidor]) }
                        .accessibility(label: Text("Quitar \(servidor)"))
                }
            }
            if datos.servidores.isEmpty && datos.servidoresFijos.isEmpty {
                Nota("Todavía no ha aprobado ningún servidor.")
            }
        }
    }

    private var actualizaciones: some View {
        Section {
            Interruptor("Buscar actualizaciones automáticamente", "Al iniciar TramiteSGD y una vez al día.",
                        modelo.enlace(\.actualizaciones.automatica, "buscar_actualizaciones"))
            Fila("TramiteSGD \(datos.version)", datos.actualizaciones.resultado) {
                Button(datos.actualizaciones.buscando ? "Buscando…" : "Buscar ahora") { pedir("buscar_ahora") }
                    .disabled(datos.actualizaciones.buscando)
            }
        }
    }
}

private struct Nota: View {
    let texto: String
    init(_ texto: String) { self.texto = texto }
    var body: some View {
        Text(texto).font(.subheadline).foregroundColor(.secondary).fixedSize(horizontal: false, vertical: true)
    }
}

/// Título, nota y, a la derecha, los controles.
private struct Fila<Controles: View>: View {
    let titulo: String?
    let detalle: String
    let esRuta: Bool
    let controles: Controles

    init(_ titulo: String?, _ detalle: String, esRuta: Bool = false, @ViewBuilder controles: () -> Controles) {
        self.titulo = titulo
        self.detalle = detalle
        self.esRuta = esRuta
        self.controles = controles()
    }

    var body: some View {
        HStack(spacing: 8) {
            VStack(alignment: .leading, spacing: 2) {
                if let titulo = titulo { Text(titulo) }
                if esRuta {
                    Text(detalle).font(.subheadline).foregroundColor(.secondary)
                        .lineLimit(1).truncationMode(.head).help(detalle)
                } else {
                    Nota(detalle)
                }
            }
            Spacer(minLength: 12)
            controles
        }
    }
}

/// Una fila que lleva a otro lugar.
private struct FilaEnlace: View {
    let titulo: String
    let detalle: String?
    let accion: () -> Void

    init(_ titulo: String, _ detalle: String? = nil, accion: @escaping () -> Void) {
        self.titulo = titulo
        self.detalle = detalle
        self.accion = accion
    }

    var body: some View {
        Button(action: accion) {
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text(titulo)
                    if let detalle = detalle { Nota(detalle) }
                }
                Spacer(minLength: 12)
                Image(systemName: "chevron.right").foregroundColor(.secondary)
            }
            .contentShape(Rectangle())
            .padding(.vertical, 3)
        }
        .buttonStyle(PlainButtonStyle())
    }
}

/// Un hipervínculo que se abre en el navegador.
private struct EnlaceWeb: View {
    let direccion: String
    init(_ direccion: String) { self.direccion = direccion }
    var body: some View {
        Button(direccion) { pedir("abrir_sitio", ["direccion": direccion]) }.buttonStyle(LinkButtonStyle())
    }
}

private struct Interruptor: View {
    let titulo: String
    let detalle: String
    @Binding var activo: Bool

    init(_ titulo: String, _ detalle: String, _ activo: Binding<Bool>) {
        self.titulo = titulo
        self.detalle = detalle
        _activo = activo
    }

    var body: some View {
        Fila(titulo, detalle) {
            Toggle(titulo, isOn: $activo).labelsHidden().toggleStyle(SwitchToggleStyle())
        }
    }
}

// MARK: - Acerca de TramiteSGD

/// Lo que se ve al elegir un documento o un componente.
private struct PaginaLicencia {
    let titulo: String
    var componente: DatosLicencias.Componente?
    let texto: String
}

/// Las ventanas a las que lleva “Acerca de TramiteSGD”.
enum PaginaAcerca {
    case licencia, componentes
}

private struct VistaAcerca: View {
    let datos: DatosLicencias

    var body: some View {
        VStack(spacing: 0) {
            Image(nsImage: NSApp.applicationIconImage)
                .resizable().frame(width: 96, height: 96).accessibility(hidden: true)
            Text("TramiteSGD").font(.system(size: 20, weight: .bold)).padding(.top, 8)
            Nota(datos.version)
            // El primero dice de qué proyecto es; los demás, los derechos de autor, van al final.
            ForEach(Array(datos.proyecto.prefix(1)) + [datos.licencia], id: \.self) { parrafo in
                Text(parrafo).fixedSize(horizontal: false, vertical: true).padding(.top, 10)
            }
            HStack(spacing: 8) {
                Button("Licencia…") { VentanaLicencias.unica.abrir(.licencia) }
                if !datos.componentes.isEmpty {
                    Button("Componentes…") { VentanaLicencias.unica.abrir(.componentes) }
                }
                Button("Código fuente") { pedir("abrir_sitio", ["direccion": datos.codigoFuente]) }
            }
            .padding(.vertical, 16)
            ForEach(datos.proyecto.dropFirst(), id: \.self) { Nota($0) }
        }
        .multilineTextAlignment(.center)
        .padding(.horizontal, 24)
        .padding(.top, 4)
        .padding(.bottom, 20)
        .frame(width: 400)
        .fixedSize(horizontal: false, vertical: true)
    }
}

private struct VistaLicencias: View {
    let datos: DatosLicencias
    let pagina: PaginaAcerca
    @State private var abierta: PaginaLicencia?
    @State private var busca = ""

    private var encontrados: [DatosLicencias.Componente] {
        let b = busca.trimmingCharacters(in: .whitespaces)
        if b.isEmpty { return datos.componentes }
        return datos.componentes.filter {
            $0.nombre.localizedCaseInsensitiveContains(b) || $0.licencia.localizedCaseInsensitiveContains(b)
        }
    }

    var body: some View {
        // La lista se conserva debajo para volver a la misma posición.
        ZStack {
            List {
                if pagina == .licencia { licencia } else { componentes }
            }
            .opacity(abierta == nil ? 1 : 0).disabled(abierta != nil).accessibility(hidden: abierta != nil)
            if let pagina = abierta { detalle(pagina) }
        }
        .frame(minWidth: 440, idealWidth: 560, maxWidth: .infinity, minHeight: 270, idealHeight: 460, maxHeight: .infinity)
    }

    @ViewBuilder private var licencia: some View {
        VStack(alignment: .leading, spacing: 8) {
            ForEach(datos.inicio, id: \.self) { Text($0).fixedSize(horizontal: false, vertical: true) }
        }
        .padding(.vertical, 4)
        if !datos.resumen.isEmpty {
            Section(header: Text("En resumen"), footer: Nota(datos.notaResumen)) {
                ForEach(datos.resumen, id: \.self) { punto in
                    HStack(alignment: .firstTextBaseline, spacing: 6) {
                        Text("•")
                        Text(punto).fixedSize(horizontal: false, vertical: true)
                    }
                }
            }
        }
        if !datos.documentos.isEmpty {
            Section(header: Text("Textos completos")) {
                ForEach(datos.documentos, id: \.titulo) { d in
                    FilaEnlace(d.titulo) { abierta = PaginaLicencia(titulo: d.titulo, texto: d.texto) }
                }
            }
        }
    }

    @ViewBuilder private var componentes: some View {
        Nota(datos.notaComponentes)
        TextField("Buscar un componente o una licencia", text: $busca)
            .textFieldStyle(RoundedBorderTextFieldStyle())
        ForEach(encontrados, id: \.nombre) { c in
            FilaEnlace(c.nombre, c.licencia) {
                let textos = c.textos.map { datos.textos[$0] }.joined(separator: "\n\n————————\n\n")
                abierta = PaginaLicencia(titulo: c.nombre, componente: c, texto: textos)
            }
        }
        if encontrados.isEmpty { Nota("Ningún componente coincide con la búsqueda.") }
    }

    private func detalle(_ pagina: PaginaLicencia) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            VStack(alignment: .leading, spacing: 6) {
                Button(action: { abierta = nil }) {
                    HStack(spacing: 4) {
                        Image(systemName: "chevron.left")
                        Text("Volver")
                    }
                }
                .keyboardShortcut(.cancelAction) // Esc vuelve a la lista
                Text(pagina.titulo).font(.headline)
                if let c = pagina.componente {
                    Text("Licencia: \(c.licencia)")
                    if !c.autores.isEmpty { Text("Autores: \(c.autores)") }
                    if !c.sitio.isEmpty { EnlaceWeb(c.sitio) }
                }
            }
            .padding(16)
            Divider()
            TextoLargo(texto: pagina.texto)
        }
        .background(Color(NSColor.windowBackgroundColor))
    }
}

/// Son textos de muchas páginas: `Text` de SwiftUI se vuelve lento; `NSTextView` no.
private struct TextoLargo: NSViewRepresentable {
    let texto: String

    func makeNSView(context: Context) -> NSScrollView {
        let v = NSTextView.scrollableTextView()
        if let t = v.documentView as? NSTextView {
            t.isEditable = false
            t.isRichText = false
            t.font = .systemFont(ofSize: NSFont.systemFontSize)
            t.textColor = .labelColor
            t.textContainerInset = NSSize(width: 11, height: 16)
            t.string = texto
        }
        return v
    }

    func updateNSView(_ v: NSScrollView, context: Context) {}
}

// MARK: - Actualización

final class ModeloActualizacion: ObservableObject {
    static let unico = ModeloActualizacion()
    @Published var paso = Paso()
}

private struct VistaActualizacion: View {
    @ObservedObject private var modelo = ModeloActualizacion.unico
    private var p: Paso { modelo.paso }

    var body: some View {
        HStack(alignment: .top, spacing: 16) {
            Image(nsImage: NSApp.applicationIconImage)
                .resizable().frame(width: 64, height: 64).accessibility(hidden: true)
            VStack(alignment: .leading, spacing: 8) { contenido }
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(20)
        .frame(width: 520)
        .fixedSize(horizontal: false, vertical: true)
    }

    @ViewBuilder private var contenido: some View {
        switch p.paso {
        case "nueva":
            titulo("Hay una versión nueva")
            texto("TramiteSGD \(p.version ?? "") está disponible. Usted tiene la \(p.actual ?? "").")
            if let novedades = p.novedades, !novedades.isEmpty {
                Text("Novedades").fontWeight(.semibold).padding(.top, 4)
                listaDeNovedades(novedades)
            }
            botones {
                Button("Ignorar esta versión") { pedir("ignorar") }
                Spacer()
                Button("Recordar más tarde") { pedir("mas_tarde") }
                Button("Instalar ahora") { pedir("descargar") }.keyboardShortcut(.defaultAction)
            }
        case "descarga":
            titulo("Descargando la actualización")
            texto("TramiteSGD \(p.version ?? "")")
            ProgressView(value: Double(p.porcentaje ?? 0), total: 100)
            texto("\(p.porcentaje ?? 0) %")
            botones {
                Spacer()
                Button("Cancelar") { pedir("cancelar_descarga") }
            }
        case "lista":
            titulo("La actualización está lista")
            texto("TramiteSGD se cerrará y volverá a abrirse en unos segundos. La conexión con el SGD se interrumpirá.")
            botones {
                Spacer()
                Button("Más tarde") { pedir("mas_tarde") }
                Button("Actualizar") { pedir("instalar") }.keyboardShortcut(.defaultAction)
            }
        case "instalando":
            titulo("Instalando la actualización")
            texto("TramiteSGD \(p.version ?? "")")
            ProgressView().progressViewStyle(LinearProgressViewStyle())
        case "fallo":
            titulo("No se pudo actualizar")
            texto(p.texto ?? "")
            botones {
                Spacer()
                Button("Cerrar") { pedir("mas_tarde") }.keyboardShortcut(.defaultAction)
            }
        default:
            EmptyView()
        }
    }

    private func titulo(_ t: String) -> some View {
        Text(t).font(.title2).fontWeight(.bold)
    }

    private func texto(_ t: String) -> some View {
        Text(t).fixedSize(horizontal: false, vertical: true)
    }

    private func botones<B: View>(@ViewBuilder _ b: () -> B) -> some View {
        HStack(spacing: 8) { b() }.padding(.top, 8)
    }

    /// Con muchas novedades, la lista se desplaza en lugar de agrandar la ventana.
    @ViewBuilder private func listaDeNovedades(_ novedades: [String]) -> some View {
        let lista = VStack(alignment: .leading, spacing: 6) {
            ForEach(novedades, id: \.self) { n in
                HStack(alignment: .firstTextBaseline, spacing: 6) {
                    Text("•").accessibility(hidden: true)
                    texto(n)
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        if novedades.count > 5 {
            ScrollView { lista }.frame(height: 200)
        } else {
            lista
        }
    }
}
