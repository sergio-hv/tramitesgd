import QuickLook
import SwiftUI

/// Pantalla principal: el SGD con la barra superior (inicio, estado de la conexión, documentos,
/// recargar y configuración) y, abajo, las acciones de la barra del SGD con controles de iOS.
struct VistaPrincipal: View {
    @State private var modelo = ModeloApp()
    @Environment(\.scenePhase) private var fase
    /// Compacto en alto: iPhone en horizontal.
    @Environment(\.verticalSizeClass) private var alto
    @State private var mostrarConfiguracion = false
    /// Con el teclado abierto, la barra de acciones se oculta (quedaría detrás de él).
    @State private var teclado = false
    /// Lugar de la página en la pantalla (para oscurecer solo lo que queda fuera de ella).
    @State private var marcoPagina = CGRect.zero
    /// Falso con la lista de documentos abierta encima.
    @State private var enPantalla = true

    private var horizontal: Bool { alto == .compact }
    /// El aviso de que el teclado se cerró a veces no llega (por ejemplo, si la página quita el
    /// campo que lo tenía abierto): por eso también se mira si la página tiene un campo en uso.
    private var hayBarra: Bool {
        !modelo.navegador.acciones.isEmpty && !(teclado && modelo.navegador.escribe)
    }

    var body: some View {
        @Bindable var modelo = modelo
        NavigationStack {
            VistaNavegador(navegador: modelo.navegador)
                .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { marcoPagina = $0 }
                .ignoresSafeArea(.container, edges: .bottom)
                .safeAreaInset(edge: .bottom, spacing: 0) {
                    if horizontal, hayBarra {
                        BarraAccionesHorizontal(navegador: modelo.navegador)
                    }
                }
                .onAppear { enPantalla = true }
                .onDisappear { enPantalla = false }
                .overlay(alignment: .top) {
                    VStack(spacing: 0) {
                        barraProgreso
                        avisoBreve
                    }
                }
                .navigationBarTitleDisplayMode(.inline)
                // La barra superior no tiene fondo propio: detrás va el color de la página.
                .background(Color(uiColor: modelo.navegador.fondo).ignoresSafeArea())
                .toolbarBackground(.hidden, for: .navigationBar)
                .modifier(BarraInferiorFlotante())
                .toolbar { barraSuperior }
                .toolbar {
                    if hayBarra, !horizontal {
                        ToolbarItem(placement: .bottomBar) {
                            BarraAccionesSGD(navegador: modelo.navegador)
                        }
                    }
                }
                // Cada aviso va en una vista distinta: SwiftUI no muestra bien varios
                // .alert en la misma.
                .alert("Dirección del SGD", isPresented: $modelo.pidiendoDireccion) {
                    TextField("https://…", text: $modelo.textoDireccion)
                        .keyboardType(.URL)
                        .textContentType(.URL)
                        .textInputAutocapitalization(.never)
                        .autocorrectionDisabled()
                    Button("Cancelar", role: .cancel) {}
                    Button("Guardar") { modelo.guardarDireccion() }
                } message: {
                    Text("Página de inicio de sesión del Sistema de Gestión Documental de su entidad, por ejemplo https://sgd.ejemplo.gob.pe/sgd/login.do")
                }
        }
        // La página oscurece su recuadro cuando muestra un aviso; aquí, el resto de la pantalla.
        .overlay {
            FueraDe(hueco: marcoPagina)
                .fill(.black, style: FillStyle(eoFill: true))
                .opacity(enPantalla ? modelo.navegador.velo : 0)
                .animation(.easeInOut(duration: 0.2), value: modelo.navegador.velo)
                .ignoresSafeArea()
                .allowsHitTesting(false)
                .accessibilityHidden(true)
        }
        .alert("¿Permitir este servidor?", isPresented: confirmacionPresente, presenting: modelo.confirmacion) { _ in
            Button("Rechazar", role: .cancel) { modelo.responder(false) }
            Button("Permitir") { modelo.responder(true) }
        } message: { c in
            Text("Una página quiere conectarse con TramiteSGD desde:\n\n\(c.servidores)\n\nSi lo permite, ese sistema podrá descargar, abrir y subir documentos de la carpeta de TramiteSGD.\n\nPermítalo solo si es el sistema de trámite documentario de su entidad. La respuesta se recordará.")
        }
        .sheet(isPresented: $mostrarConfiguracion) {
            VistaConfiguracion(modelo: modelo)
        }
        .quickLookPreview($modelo.documentoAbierto)
        .onAppear { modelo.iniciar() }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillShowNotification)) { _ in teclado = true }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillHideNotification)) { _ in teclado = false }
        .onChange(of: fase) { _, nueva in
            switch nueva {
            case .active: modelo.alVolver()
            case .background: modelo.alIrAlFondo()
            default: break
            }
        }
    }

    // ------------------------------------------------------------------ partes

    @ToolbarContentBuilder
    private var barraSuperior: some ToolbarContent {
        ToolbarItem(placement: .topBarLeading) {
            Button {
                modelo.navegador.tocarInicio { modelo.irAlInicio() }
            } label: {
                Label("Ir al inicio del SGD", systemImage: "house")
            }
        }
        ToolbarItem(placement: .principal) {
            // En vertical, con tres botones al otro lado, iOS pone el título a la izquierda: los
            // dos textos empiezan en el mismo borde. En horizontal lo centra: van centrados.
            VStack(alignment: horizontal ? .center : .leading, spacing: 0) {
                Text("TramiteSGD").font(.headline)
                Text(modelo.conectado ? "Conectado al SGD" : "Sin conexión con el SGD")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            .accessibilityElement(children: .combine)
        }
        ToolbarItemGroup(placement: .topBarTrailing) {
            NavigationLink {
                VistaDocumentos()
            } label: {
                Label("Documentos", systemImage: "folder")
            }
            Button {
                modelo.navegador.recargar()
            } label: {
                Label("Recargar", systemImage: "arrow.clockwise")
            }
            Button {
                mostrarConfiguracion = true
            } label: {
                Label("Configuración", systemImage: "gearshape")
            }
        }
    }

    @ViewBuilder
    private var barraProgreso: some View {
        if modelo.navegador.cargando {
            ProgressView(value: modelo.navegador.progreso)
                .progressViewStyle(.linear)
        }
    }

    /// Aviso breve arriba, en cápsula translúcida, como los avisos del sistema de iOS.
    @ViewBuilder
    private var avisoBreve: some View {
        if let texto = modelo.aviso {
            Text(texto)
                .font(.subheadline.weight(.semibold))
                .padding(.horizontal, 20)
                .padding(.vertical, 12)
                .background(.regularMaterial, in: Capsule())
                .shadow(color: .black.opacity(0.12), radius: 16, y: 6)
                .padding(.horizontal, 16)
                .padding(.top, 12)
                .transition(.move(edge: .top).combined(with: .opacity))
                .accessibilityAddTraits(.updatesFrequently)
        }
    }

    private var confirmacionPresente: Binding<Bool> {
        Binding(
            get: { modelo.confirmacion != nil },
            set: { if !$0 { modelo.responder(false) } })
    }
}

/// Toda la pantalla menos un recuadro.
private struct FueraDe: Shape {
    let hueco: CGRect

    func path(in marco: CGRect) -> Path {
        guard !hueco.isEmpty else { return Path() }
        var trazo = Path(marco)
        trazo.addRect(hueco.intersection(marco))
        return trazo
    }
}

/// Desde iOS 26 la barra inferior flota: sin fondo propio, para que la página se vea pasar
/// por detrás. En versiones anteriores conserva su fondo translúcido.
private struct BarraInferiorFlotante: ViewModifier {
    func body(content: Content) -> some View {
        if #available(iOS 26, *) {
            content.toolbarBackground(.hidden, for: .bottomBar)
        } else {
            content
        }
    }
}

/// Archivo para la hoja de compartir.
struct ArchivoCompartido: Identifiable {
    let url: URL
    var id: URL { url }
}

/// Hoja de compartir de iOS (correo, Mensajes, AirDrop, Guardar en Archivos…).
struct HojaCompartir: UIViewControllerRepresentable {
    let elementos: [Any]

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: elementos, applicationActivities: nil)
    }

    func updateUIViewController(_ controlador: UIActivityViewController, context: Context) {}
}
