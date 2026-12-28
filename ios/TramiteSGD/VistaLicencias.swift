import SwiftUI
import UIKit

/// Lo de `nucleo/src/licencias.rs`, que lo saca de LICENCIAS.md.
private struct DatosLicencias: Decodable, Sendable {
    struct Documento: Decodable, Sendable {
        let titulo: String
        let texto: String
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

/// “Acerca de TramiteSGD”: la versión, el resumen, la GPL, el permiso adicional y los componentes de terceros con sus licencias.
struct VistaLicencias: View {
    @State private var datos: DatosLicencias?
    @State private var busca = ""

    var body: some View {
        Group {
            if let datos {
                lista(datos)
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

    private func lista(_ datos: DatosLicencias) -> some View {
        let b = busca.trimmingCharacters(in: .whitespaces)
        let encontrados = b.isEmpty ? datos.componentes : datos.componentes.filter {
            $0.nombre.localizedCaseInsensitiveContains(b) || $0.licencia.localizedCaseInsensitiveContains(b)
        }
        return List {
            Section {
                ForEach(datos.proyecto, id: \.self) { Text($0) }
                if let url = URL(string: datos.codigoFuente) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Código fuente")
                        Link(datos.codigoFuente, destination: url).font(.subheadline)
                    }
                }
            } header: {
                cabecera(datos.version).textCase(nil)
            }
            Section("Licencia") {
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
                        NavigationLink(d.titulo) { PaginaLicencia(titulo: d.titulo, texto: d.texto) }
                    }
                }
            }
            if !datos.componentes.isEmpty {
                Section {
                    campoBusqueda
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
                } header: {
                    Text("Componentes de terceros (\(datos.componentes.count))")
                } footer: {
                    Text(datos.notaComponentes)
                }
            }
        }
        .scrollDismissesKeyboard(.immediately)
    }

    private func cabecera(_ version: String) -> some View {
        VStack(spacing: 2) {
            Image("Icono")
                .resizable()
                .frame(width: 84, height: 84)
                .clipShape(.rect(cornerRadius: 19, style: .continuous))
                .accessibilityHidden(true)
            Text("TramiteSGD").font(.title2.bold()).foregroundStyle(Color.primary).padding(.top, 8)
            Text(version).font(.subheadline).foregroundStyle(Color.secondary)
        }
        .frame(maxWidth: .infinity)
        .padding(.bottom, 12)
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

    func makeUIView(context: Context) -> UITextView {
        let v = UITextView()
        v.isEditable = false
        v.font = .preferredFont(forTextStyle: .footnote)
        v.adjustsFontForContentSizeCategory = true
        v.textColor = .label
        v.backgroundColor = .systemBackground
        v.textContainerInset = UIEdgeInsets(top: 12, left: 12, bottom: 32, right: 12)
        v.text = texto
        return v
    }

    func updateUIView(_ v: UITextView, context: Context) {}
}
