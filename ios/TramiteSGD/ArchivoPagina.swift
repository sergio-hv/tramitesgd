import Foundation
import UniformTypeIdentifiers
import WebKit

/// Archivos que el SGD crea dentro de la página (direcciones blob:), por ejemplo un PDF.
/// WebKit no puede descargarlos cuando el SGD ya los liberó: se piden a la misma página
/// (sgd-comun.js), que los envía por partes, y se guardan en TDOCUMENTOS/TEMP.
///
/// Solo se acepta lo que responde a un pedido de la aplicación (uno a la vez); el origen
/// de cada mensaje lo comprueba Navegador.
@MainActor
final class ArchivoPagina {
    var alTerminar: ((URL) -> Void)?
    var alFallar: ((String) -> Void)?

    private static let maximo = 200 * 1024 * 1024

    private var id: String?
    private var nombre = ""
    private var tipo = ""
    private var esperados = 0
    private var datos = Data()

    private struct Mensaje: Decodable {
        let id: String
        let error: String?
        let tipo: String?
        let bytes: Int?
        let nombre: String?
        let parte: String?
        let fin: Bool?
    }

    /// Empieza un pedido y devuelve su identificador.
    func empezar() -> String {
        let nuevo = UUID().uuidString
        limpiar()
        id = nuevo
        return nuevo
    }

    func fallar(_ texto: String) {
        limpiar()
        alFallar?(texto)
    }

    func recibir(_ texto: String) {
        guard let crudo = texto.data(using: .utf8),
              let m = try? JSONDecoder().decode(Mensaje.self, from: crudo), let id, m.id == id else { return }
        if m.error != nil {
            fallar("No se pudo descargar el archivo del SGD.")
        } else if let bytes = m.bytes {
            guard bytes <= Self.maximo else { return fallar("El archivo es demasiado grande.") }
            esperados = bytes
            nombre = m.nombre ?? ""
            tipo = m.tipo ?? ""
        } else if let parte = m.parte {
            guard let trozo = Data(base64Encoded: parte), datos.count + trozo.count <= Self.maximo else {
                return fallar("No se pudo guardar el archivo del SGD.")
            }
            datos.append(trozo)
        } else if m.fin == true {
            terminar()
        }
    }

    private func terminar() {
        guard !datos.isEmpty, datos.count == esperados else {
            return fallar("El archivo del SGD llegó vacío o incompleto.")
        }
        let carpeta = Archivos.documentos.appendingPathComponent("TEMP", isDirectory: true)
        do {
            try FileManager.default.createDirectory(at: carpeta, withIntermediateDirectories: true)
            let destino = Archivos.destinoLibre(en: carpeta, nombre: nombreFinal())
            try datos.write(to: destino, options: .atomic)
            limpiar()
            alTerminar?(destino)
        } catch {
            fallar("No se pudo guardar el archivo del SGD.")
        }
    }

    /// Nombre que le da el SGD o, si no hay, “Documento” con la fecha; siempre con extensión.
    private func nombreFinal() -> String {
        let noValidos = CharacterSet(charactersIn: "\\/:*?\"<>|").union(.controlCharacters)
        var limpio = nombre.components(separatedBy: noValidos).joined(separator: "_").trimmingCharacters(in: .whitespaces)
        while limpio.hasPrefix(".") { limpio.removeFirst() }
        let ext = (limpio as NSString).pathExtension
        let valida = (1...5).contains(ext.count) && ext.allSatisfy { $0.isASCII && ($0.isLetter || $0.isNumber) }
            && !ext.allSatisfy(\.isNumber)
        if valida, !(limpio as NSString).deletingPathExtension.isEmpty { return limpio }
        if limpio.isEmpty {
            let formato = DateFormatter()
            formato.locale = Locale(identifier: "en_US_POSIX")
            formato.dateFormat = "yyyy-MM-dd HH.mm.ss"
            limpio = "Documento \(formato.string(from: Date()))"
        }
        let esPdf = datos.starts(with: Data("%PDF-".utf8))
        let deducida = esPdf ? "pdf" : UTType(mimeType: tipo)?.preferredFilenameExtension
        return "\(limpio.prefix(100)).\(deducida ?? "bin")"
    }

    private func limpiar() {
        id = nil
        nombre = ""
        tipo = ""
        esperados = 0
        datos = Data()
    }
}
