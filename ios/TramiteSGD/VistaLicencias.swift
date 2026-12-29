import SwiftUI
import UIKit

/// Lo de `nucleo/src/licencias.rs`, que lo saca de LICENCIAS.md.
private struct DatosLicencias: Decodable, Sendable {
    struct Enlace: Decodable, Sendable {
        let palabras: String
        let documento: Int
    }
    struct Documento: Decodable, Sendable {
        let titulo: String
        let texto: String
        let enlace: Enlace?
    }
    struct Componente: Decodable, Sendable {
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

    static func leer() -> DatosLicencias? {
        let md = Bundle.main.url(forResource: "LICENCIAS", withExtension: "md")
            .flatMap { try? String(contentsOf: $0, encoding: .utf8) }
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "?"
        guard let json = td_licencias(md, version) else { return nil }
        defer { td_liberar_texto(json) }
        let lector = JSONDecoder()
        lector.keyDecodingStrategy = .convertFromSnakeCase
        return try? lector.decode(DatosLicencias.self, from: Data(String(cString: json).utf8))
    }
}

/// “Acerca de TramiteSGD”. Lleva a la licencia y a los componentes de terceros.
struct VistaLicencias: View {
    @State private var datos: DatosLicencias?

    var body: some View {
        Group {
            if let datos {
                principal(datos)
            } else {
                ProgressView()
            }
        }
        .navigationTitle("Acerca de TramiteSGD")
        .navigationBarTitleDisplayMode(.inline)
        .task {
            if datos == nil { datos = await Task.detached { DatosLicencias.leer() }.value }
        }
    }

    private func principal(_ datos: DatosLicencias) -> some View {
        List {
            Section {
                NavigationLink("Licencia") { VistaLicencia(datos: datos) }
                if !datos.componentes.isEmpty {
                    NavigationLink("Componentes de terceros (\(datos.componentes.count))") {
                        VistaComponentes(datos: datos)
                    }
                }
                if let url = URL(string: datos.codigoFuente) {
                    Link(destination: url) {
                        HStack {
                            Text("Código fuente").foregroundStyle(Color.primary)
                            Spacer()
                            Image(systemName: "arrow.up.right.square")
                                .foregroundStyle(Color.secondary)
                                .accessibilityHidden(true)
                        }
                    }
                }
            } header: {
                cabecera(datos).textCase(nil)
            } footer: {
                // El primero, de qué proyecto es, va en la cabecera.
                Text(datos.proyecto.dropFirst().joined(separator: "\n"))
                    .multilineTextAlignment(.center)
                    .frame(maxWidth: .infinity)
                    .padding(.top, 12)
            }
        }
    }

    private func cabecera(_ datos: DatosLicencias) -> some View {
        VStack(spacing: 2) {
            Image("Icono")
                .resizable()
                .frame(width: 84, height: 84)
                .clipShape(.rect(cornerRadius: 19, style: .continuous))
                .accessibilityHidden(true)
            Text("TramiteSGD").font(.title2.bold()).foregroundStyle(Color.primary).padding(.top, 8)
            Text(datos.version).font(.subheadline).foregroundStyle(Color.secondary)
            ForEach(Array(datos.proyecto.prefix(1)) + [datos.licencia], id: \.self) { parrafo in
                Text(parrafo)
                    .font(.subheadline)
                    .foregroundStyle(Color.primary)
                    .multilineTextAlignment(.center)
                    .fixedSize(horizontal: false, vertical: true)
                    .padding(.top, 8)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.bottom, 16)
    }
}

private struct VistaLicencia: View {
    let datos: DatosLicencias

    var body: some View {
        List {
            Section {
                ForEach(datos.inicio, id: \.self) { Text($0) }
            }
            if !datos.resumen.isEmpty {
                Section {
                    ForEach(datos.resumen, id: \.self) { Text($0) }
                } header: {
                    Text("En resumen")
                } footer: {
                    Text(datos.notaResumen)
                }
            }
            if !datos.documentos.isEmpty {
                Section("Textos completos") {
                    ForEach(datos.documentos, id: \.titulo) { d in
                        NavigationLink(d.titulo) { PaginaDocumento(datos: datos, documento: d) }
                    }
                }
            }
        }
        .navigationTitle("Licencia")
        .navigationBarTitleDisplayMode(.inline)
    }
}

private struct VistaComponentes: View {
    let datos: DatosLicencias
    @State private var busca = ""

    private var encontrados: [DatosLicencias.Componente] {
        let b = busca.trimmingCharacters(in: .whitespaces)
        return b.isEmpty ? datos.componentes : datos.componentes.filter {
            $0.nombre.localizedCaseInsensitiveContains(b) || $0.licencia.localizedCaseInsensitiveContains(b)
        }
    }

    var body: some View {
        List {
            Section { campoBusqueda }
            Section {
                ForEach(encontrados, id: \.nombre) { c in
                    NavigationLink {
                        PaginaLicencia(
                            titulo: c.nombre, componente: c,
                            texto: c.textos.map { datos.textos[$0] }.joined(separator: "\n\n————————\n\n"))
                    } label: {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(c.nombre)
                            Text(c.licencia).font(.subheadline).foregroundStyle(.secondary)
                        }
                    }
                }
                if encontrados.isEmpty {
                    Text("Ningún componente coincide con la búsqueda.").foregroundStyle(.secondary)
                }
            } footer: {
                Text(datos.notaComponentes)
            }
        }
        .scrollDismissesKeyboard(.immediately)
        .navigationTitle("Componentes de terceros")
        .navigationBarTitleDisplayMode(.inline)
    }

    private var campoBusqueda: some View {
        HStack {
            TextField("Componente o licencia", text: $busca)
                .autocorrectionDisabled()
                .textInputAutocapitalization(.never)
                .submitLabel(.search)
            if !busca.isEmpty {
                Button("Borrar", systemImage: "xmark.circle.fill") { busca = "" }
                    .labelStyle(.iconOnly)
                    .buttonStyle(.plain)
                    .foregroundStyle(.secondary)
            }
        }
    }
}

/// Un documento, con el enlace a otro si lo tiene.
private struct PaginaDocumento: View {
    let datos: DatosLicencias
    let documento: DatosLicencias.Documento
    @State private var verEnlazado = false

    private var enlazado: DatosLicencias.Documento? {
        guard let i = documento.enlace?.documento, datos.documentos.indices.contains(i) else { return nil }
        return datos.documentos[i]
    }

    var body: some View {
        TextoLargo(texto: documento.texto, enlace: documento.enlace?.palabras) { verEnlazado = true }
            .ignoresSafeArea(edges: .bottom)
            .navigationTitle(documento.titulo)
            .navigationBarTitleDisplayMode(.inline)
            .navigationDestination(isPresented: $verEnlazado) {
                if let d = enlazado { PaginaLicencia(titulo: d.titulo, texto: d.texto) }
            }
    }
}

private struct PaginaLicencia: View {
    let titulo: String
    var componente: DatosLicencias.Componente?
    let texto: String

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            if let c = componente {
                VStack(alignment: .leading, spacing: 4) {
                    Text("Licencia: \(c.licencia)")
                    if !c.autores.isEmpty { Text("Autores: \(c.autores)") }
                    if let url = URL(string: c.sitio) { Link(c.sitio, destination: url) }
                }
                .font(.subheadline)
                .padding()
                Divider()
            }
            TextoLargo(texto: texto).ignoresSafeArea(edges: .bottom)
        }
        .navigationTitle(titulo)
        .navigationBarTitleDisplayMode(.inline)
    }
}

/// `Text` de SwiftUI se vuelve lento con muchas páginas; `UITextView` no.
private struct TextoLargo: UIViewRepresentable {
    let texto: String
    /// Las palabras que se pueden pulsar, si las hay.
    var enlace: String?
    var alPulsar: () -> Void = {}

    final class Coordinador: NSObject, UITextViewDelegate {
        let alPulsar: () -> Void

        init(_ alPulsar: @escaping () -> Void) { self.alPulsar = alPulsar }

        func textView(_ textView: UITextView, primaryActionFor textItem: UITextItem,
                      defaultAction: UIAction) -> UIAction? {
            UIAction { [alPulsar] _ in alPulsar() }
        }

        // No hay dirección que copiar ni compartir.
        func textView(_ textView: UITextView, menuConfigurationFor textItem: UITextItem,
                      defaultMenu: UIMenu) -> UITextItem.MenuConfiguration? {
            nil
        }
    }

    func makeCoordinator() -> Coordinador { Coordinador(alPulsar) }

    func makeUIView(context: Context) -> UITextView {
        let v = UITextView()
        v.isEditable = false
        v.font = .preferredFont(forTextStyle: .footnote)
        v.adjustsFontForContentSizeCategory = true
        v.textColor = .label
        v.backgroundColor = .systemBackground
        v.textContainerInset = UIEdgeInsets(top: 12, left: 12, bottom: 32, right: 12)
        v.text = texto
        v.delegate = context.coordinator
        if let enlace, let url = URL(string: "tramitesgd:licencia") {
            let rango = (texto as NSString).range(of: enlace)
            if rango.location != NSNotFound { v.textStorage.addAttribute(.link, value: url, range: rango) }
        }
        return v
    }

    func updateUIView(_ v: UITextView, context: Context) {}
}
