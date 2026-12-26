import SwiftUI
import WebKit

/// Una acción de la barra de botones del SGD, tal como la envía la vista adaptada
/// (sgd-movil.js, “barra nativa”): texto, símbolo de SF Symbols (el que el tema le
/// asigna al ícono del SGD), si está habilitada, sus opciones y si va en “Más”.
struct AccionBarra: Decodable, Identifiable, Hashable {
    let id: String
    let texto: String
    let simbolo: String
    let activo: Bool
    let mas: Bool
    let soloLista: Bool
    let opciones: [AccionBarra]

    private enum Claves: String, CodingKey { case id, texto, simbolo, activo, mas, soloLista, opciones }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Claves.self)
        id = try c.decode(String.self, forKey: .id)
        texto = try c.decodeIfPresent(String.self, forKey: .texto) ?? ""
        simbolo = try c.decodeIfPresent(String.self, forKey: .simbolo) ?? ""
        activo = try c.decodeIfPresent(Bool.self, forKey: .activo) ?? true
        mas = try c.decodeIfPresent(Bool.self, forKey: .mas) ?? false
        soloLista = try c.decodeIfPresent(Bool.self, forKey: .soloLista) ?? false
        opciones = try c.decodeIfPresent([AccionBarra].self, forKey: .opciones) ?? []
    }
}

/// Lista completa que envía la página.
struct ListaAcciones: Decodable {
    let botones: [AccionBarra]
    /// Color de fondo de la página, como “rgb(r, g, b)”.
    let fondo: String?
    /// Cuánto oscurece la página lo que hay detrás de un aviso, de 0 a 1.
    let velo: Double?
    /// Hay un campo de texto de la página en uso.
    let escribe: Bool?
}

/// Recibe los mensajes de la página (webkit.messageHandlers.tdBarra) sin retener al
/// navegador (WebKit retiene a quien recibe los mensajes).
@MainActor
final class ReceptorAcciones: NSObject, WKScriptMessageHandler {
    weak var navegador: Navegador?

    init(_ navegador: Navegador) {
        self.navegador = navegador
    }

    func userContentController(_ controlador: WKUserContentController, didReceive mensaje: WKScriptMessage) {
        navegador?.recibirAcciones(mensaje)
    }
}

/// Barra inferior con las acciones del SGD, con controles de iOS: cada acción es un
/// botón con su símbolo y su nombre debajo; un botón con lista de opciones
/// (“Firmar Doc.”) es un menú cuyo toque hace la acción principal y, al mantenerlo
/// presionado, muestra las opciones; si la lista ya incluye la acción del botón, el
/// toque abre la lista. Las que no caben van al menú “Más”.
struct BarraAccionesSGD: View {
    let navegador: Navegador
    /// En horizontal hay poco alto y ancho de sobra: el símbolo y el nombre van en una línea.
    var enLinea = false

    var body: some View {
        let acciones = navegador.acciones
        let enBarra = acciones.filter { !$0.mas }
        let enMas = acciones.filter { $0.mas }
        // En vertical, todas del mismo ancho; en una línea, cada una según su texto, repartidas.
        HStack(spacing: 0) {
            ForEach(enBarra) { accion in
                boton(accion)
                    .frame(maxWidth: enLinea ? nil : .infinity)
                if enLinea, accion != enBarra.last || !enMas.isEmpty { Spacer(minLength: 0) }
            }
            if !enMas.isEmpty {
                Menu {
                    ForEach(enMas) { accion in
                        entradaMenu(accion)
                    }
                } label: {
                    etiqueta("Más", simbolo: "ellipsis.circle")
                }
                .frame(maxWidth: enLinea ? nil : .infinity)
            }
        }
        .disabled(!navegador.accionesActivas)
        .animation(.default, value: acciones)
    }

    @ViewBuilder
    private func boton(_ accion: AccionBarra) -> some View {
        if accion.opciones.isEmpty {
            Button {
                navegador.tocar(accion.id)
            } label: {
                etiqueta(accion.texto, simbolo: accion.simbolo)
            }
            .disabled(!accion.activo)
        } else if accion.soloLista {
            Menu {
                opciones(accion)
            } label: {
                etiqueta(accion.texto, simbolo: accion.simbolo, conLista: true)
            }
            .disabled(!accion.activo)
        } else {
            Menu {
                opciones(accion)
            } label: {
                etiqueta(accion.texto, simbolo: accion.simbolo, conLista: true)
            } primaryAction: {
                navegador.tocar(accion.id)
            }
            .disabled(!accion.activo)
        }
    }

    @ViewBuilder
    private func opciones(_ accion: AccionBarra) -> some View {
        ForEach(accion.opciones) { opcion in
            Button {
                navegador.tocar(opcion.id)
            } label: {
                etiquetaMenu(opcion)
            }
            .disabled(!opcion.activo)
        }
    }

    /// Entrada del menú “Más”: la acción, o un submenú si tiene opciones.
    @ViewBuilder
    private func entradaMenu(_ accion: AccionBarra) -> some View {
        if accion.opciones.isEmpty {
            Button {
                navegador.tocar(accion.id)
            } label: {
                etiquetaMenu(accion)
            }
            .disabled(!accion.activo)
        } else {
            Menu {
                if !accion.soloLista {
                    Button(accion.texto) { navegador.tocar(accion.id) }
                        .disabled(!accion.activo)
                    Divider()
                }
                opciones(accion)
            } label: {
                etiquetaMenu(accion)
            }
        }
    }

    /// Texto de una entrada de menú, con su símbolo si lo tiene.
    @ViewBuilder
    private func etiquetaMenu(_ accion: AccionBarra) -> some View {
        if accion.simbolo.isEmpty {
            Text(accion.texto)
        } else {
            Label(accion.texto, systemImage: accion.simbolo)
        }
    }

    /// Símbolo encima y nombre debajo, o los dos en una línea (se achica un poco si no cabe).
    private func etiqueta(_ texto: String, simbolo: String, conLista: Bool = false) -> some View {
        let disposicion = enLinea ? AnyLayout(HStackLayout(spacing: 6)) : AnyLayout(VStackLayout(spacing: 2))
        return disposicion {
            HStack(spacing: 1) {
                // Todos con la misma altura: a igual tamaño de letra, cada símbolo mide
                // distinto (de 22 a 26 puntos) y la fila se ve despareja.
                Image(systemName: simbolo.isEmpty ? "circle.dashed" : simbolo)
                    .resizable()
                    .scaledToFit()
                    .fontWeight(.regular)
                    .frame(maxWidth: 26, maxHeight: 20)
                if conLista {
                    Image(systemName: "chevron.up")
                        .font(.system(size: 9, weight: .semibold))
                        .foregroundStyle(.secondary)
                }
            }
            .frame(height: 20)
            Text(texto)
                .font(enLinea ? .footnote : .caption2)
                .lineLimit(1)
                .minimumScaleFactor(0.75)
        }
        // La línea de texto deja aire debajo: esto centra a la vista el conjunto en la barra.
        .padding(.top, enLinea ? 0 : 2)
        .frame(minWidth: 44, minHeight: 44)
        .contentShape(Rectangle())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(texto)
    }
}

/// La misma barra con el iPhone en horizontal: abajo, flotante y más baja. No usa la barra
/// inferior del sistema, que en esa posición no siempre aparece.
struct BarraAccionesHorizontal: View {
    let navegador: Navegador

    var body: some View {
        BarraAccionesSGD(navegador: navegador, enLinea: true)
            .menuStyle(.button)
            .buttonStyle(.plain)
            .padding(.horizontal, 20)
            .modifier(CapsulaFlotante())
            .padding(.horizontal, 16)
            .padding(.top, 8)
    }
}

/// Cápsula de vidrio desde iOS 26; antes, translúcida.
private struct CapsulaFlotante: ViewModifier {
    func body(content: Content) -> some View {
        if #available(iOS 26, *) {
            content.glassEffect(.regular.interactive(), in: .capsule)
        } else {
            content
                .background(.regularMaterial, in: Capsule())
                .shadow(color: .black.opacity(0.12), radius: 12, y: 4)
        }
    }
}
