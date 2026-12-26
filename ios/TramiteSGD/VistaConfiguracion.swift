import SwiftUI

/// Configuración: vista adaptada, tema (sistema, claro u oscuro), dirección del SGD, registro
/// de hoy, “Acerca de” y, en compilaciones de depuración, la auditoría de diseño. (El
/// modo oscuro de iOS ya es negro: “Gris oscuro / Negro” de Android no hace falta.) Los
/// cambios se aplican al momento; el cambio de tema no recarga el SGD, para no perder
/// lo que se esté escribiendo.
struct VistaConfiguracion: View {
    let modelo: ModeloApp
    @Environment(\.dismiss) private var cerrar
    @AppStorage(Ajustes.adaptada) private var adaptada = true
    @AppStorage(Ajustes.tema) private var tema = Tema.sistema.rawValue
    @AppStorage(Ajustes.auditoria) private var auditoria = false
    @AppStorage(Ajustes.urlSgd) private var direccion = ""

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Toggle("Vista adaptada a la pantalla", isOn: $adaptada)
                } footer: {
                    Text("Ajusta el SGD, hecho para computadoras, al tamaño de la pantalla. Solo cambia la presentación, no los datos.")
                }

                Section("Tema") {
                    Picker("Tema", selection: $tema) {
                        ForEach(Tema.allCases) { Text($0.nombre).tag($0.rawValue) }
                    }
                    .pickerStyle(.segmented)
                    .labelsHidden()
                }

                Section {
                    NavigationLink {
                        VistaDireccion(modelo: modelo, alGuardar: { cerrar() })
                    } label: {
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Dirección del SGD")
                            Text(direccion.isEmpty ? "Sin indicar" : direccion)
                                .font(.subheadline)
                                .foregroundStyle(.secondary)
                                .lineLimit(1)
                                .truncationMode(.middle)
                        }
                    }
                }

                #if DEBUG
                Section {
                    Toggle("Auditoría de diseño", isOn: $auditoria)
                } footer: {
                    Text("Marca en la vista adaptada lo que se sale del sistema visual (solo en compilaciones de depuración).")
                }
                #endif

                Section {
                    if let registro = Archivos.registroDeHoy {
                        ShareLink("Compartir registro de hoy", item: registro)
                    } else {
                        Label("Compartir registro de hoy", systemImage: "square.and.arrow.up")
                            .foregroundStyle(.secondary)
                    }
                    NavigationLink("Acerca de TramiteSGD") { VistaAcerca() }
                } footer: {
                    if Archivos.registroDeHoy == nil {
                        Text("Todavía no hay registro de hoy.")
                    }
                }
            }
            .navigationTitle("Configuración")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Cerrar") { cerrar() }
                }
            }
        }
        .onChange(of: adaptada) { modelo.navegador.recargar() }
        .onChange(of: auditoria) { modelo.navegador.recargar() }
        .onChange(of: tema) {
            // Si pasa de claro a oscuro o al revés, el navegador recibe el cambio y le
            // pasa los colores nuevos al SGD.
            Tema.aplicar(Tema(rawValue: tema) ?? .sistema)
        }
    }
}

/// Dirección de la página de inicio de sesión del SGD. Al guardarla (aunque sea la
/// misma) se carga esa página, así que se cierra toda la configuración para verla.
private struct VistaDireccion: View {
    let modelo: ModeloApp
    let alGuardar: () -> Void
    @State private var texto = Ajustes.direccionSgd
    @State private var noValida = false

    var body: some View {
        Form {
            Section {
                TextField("https://…", text: $texto)
                    .keyboardType(.URL)
                    .textContentType(.URL)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .submitLabel(.done)
                    .onSubmit(guardar)
            } footer: {
                if noValida {
                    Text("La dirección debe empezar con https://")
                        .foregroundStyle(.red)
                } else {
                    Text("Página de inicio de sesión del Sistema de Gestión Documental de su entidad, por ejemplo https://sgd.ejemplo.gob.pe/sgd/login.do. Al guardar, se abre esa página.")
                }
            }
        }
        .navigationTitle("Dirección del SGD")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .confirmationAction) {
                Button("Guardar", action: guardar)
            }
        }
        .onChange(of: texto) { noValida = false }
    }

    private func guardar() {
        if modelo.cambiarDireccion(texto) {
            alGuardar()
        } else {
            noValida = true
        }
    }
}

/// Versión, ubicación de los documentos y licencia.
private struct VistaAcerca: View {
    private var version: String {
        Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "?"
    }

    var body: some View {
        Form {
            Section {
                LabeledContent("Versión", value: version)
            } footer: {
                Text("Cliente del Sistema de Gestión Documental.")
            }
            Section("Documentos") {
                Text("Archivos › En mi \(UIDevice.current.model) › TramiteSGD › TDOCUMENTOS")
            }
            Section("Licencia") {
                Text("© 2026 Sergio Haro Velasquez. Software libre bajo la licencia GPL-3.0 o posterior.")
                Text("Proyecto independiente, sin relación con la ONPE ni con las entidades que usan el SGD.")
            }
        }
        .navigationTitle("Acerca de TramiteSGD")
        .navigationBarTitleDisplayMode(.inline)
    }
}
