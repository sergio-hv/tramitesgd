import QuickLook
import SwiftUI

/// Lista de los documentos descargados del SGD: abrir, compartir y eliminar.
struct VistaDocumentos: View {
    @State private var documentos: [Documento] = []
    @State private var abierto: URL?
    @State private var compartido: ArchivoCompartido?
    @State private var porEliminar: Documento?
    @State private var temporales: [URL] = []
    @State private var preguntarVaciar = false
    @State private var aviso: String?

    var body: some View {
        Group {
            if documentos.isEmpty {
                ContentUnavailableView {
                    Label("Sin documentos", systemImage: "folder")
                } description: {
                    Text("Aún no hay documentos. Los que abra o genere desde el SGD aparecerán aquí y en la aplicación Archivos, en “TramiteSGD”.")
                }
            } else {
                List(documentos) { doc in
                    Button {
                        abierto = doc.url
                    } label: {
                        fila(doc)
                    }
                    .foregroundStyle(.primary)
                    .swipeActions(edge: .trailing) {
                        Button("Eliminar", systemImage: "trash", role: .destructive) { porEliminar = doc }
                        Button("Compartir", systemImage: "square.and.arrow.up") {
                            compartido = ArchivoCompartido(url: doc.url)
                        }
                        .tint(.accentColor)
                    }
                    .contextMenu {
                        Button("Abrir", systemImage: "doc") { abierto = doc.url }
                        Button("Compartir", systemImage: "square.and.arrow.up") {
                            compartido = ArchivoCompartido(url: doc.url)
                        }
                        Button("Eliminar", systemImage: "trash", role: .destructive) { porEliminar = doc }
                    }
                }
                .listStyle(.plain)
            }
        }
        .navigationTitle("Documentos")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Button("Vaciar temporales", systemImage: "trash") { pedirVaciar() }
                } label: {
                    Label("Más", systemImage: "ellipsis.circle")
                }
            }
        }
        .overlay(alignment: .bottom) {
            if let aviso {
                Text(aviso)
                    .font(.subheadline)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 12)
                    .background(.regularMaterial, in: Capsule())
                    .padding(16)
            }
        }
        .alert("¿Eliminar documento?", isPresented: hayPorEliminar, presenting: porEliminar) { doc in
            Button("Cancelar", role: .cancel) {}
            Button("Eliminar", role: .destructive) { eliminar(doc) }
        } message: { doc in
            Text("“\(doc.nombre)” se eliminará de este teléfono. No afecta a la copia que está en el SGD.")
        }
        .background {
            Color.clear.alert("¿Vaciar temporales?", isPresented: $preguntarVaciar) {
                Button("Cancelar", role: .cancel) {}
                Button("Vaciar", role: .destructive) { vaciarTemporales() }
            } message: {
                Text("Se eliminarán \(temporales.count) archivo(s) de la carpeta TEMP. Son copias de trabajo que el SGD genera al emitir; no afecta a los documentos del SGD.")
            }
        }
        .sheet(item: $compartido) { archivo in
            HojaCompartir(elementos: [archivo.url])
        }
        .quickLookPreview($abierto)
        .onAppear(perform: recargar)
        .refreshable { recargar() }
    }

    private func fila(_ doc: Documento) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(doc.nombre)
                .lineLimit(2)
            Text(detalle(doc))
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .contentShape(Rectangle())
    }

    private func detalle(_ doc: Documento) -> String {
        var partes: [String] = []
        if !doc.carpeta.isEmpty { partes.append(doc.carpeta) }
        partes.append(Archivos.tamano(doc.bytes))
        partes.append(doc.fecha.formatted(.relative(presentation: .named)))
        return partes.joined(separator: " · ")
    }

    private var hayPorEliminar: Binding<Bool> {
        Binding(get: { porEliminar != nil }, set: { if !$0 { porEliminar = nil } })
    }

    private func recargar() {
        documentos = Archivos.recientes()
    }

    private func avisar(_ texto: String) {
        aviso = texto
        Task {
            try? await Task.sleep(for: .seconds(4))
            if aviso == texto { aviso = nil }
        }
    }

    private func eliminar(_ doc: Documento) {
        if Archivos.eliminar(doc.url) {
            recargar()
            avisar("Documento eliminado.")
        } else {
            avisar("No se pudo eliminar “\(doc.nombre)”.")
        }
    }

    private func pedirVaciar() {
        temporales = Archivos.temporales()
        if temporales.isEmpty {
            avisar("No hay archivos temporales.")
        } else {
            preguntarVaciar = true
        }
    }

    private func vaciarTemporales() {
        let fallidos = temporales.filter { !Archivos.eliminar($0) }.count
        recargar()
        avisar(fallidos == 0 ? "Temporales eliminados." : "\(fallidos) archivo(s) no se pudieron eliminar.")
    }
}
