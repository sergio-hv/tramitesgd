import Foundation

/// Carpetas de la aplicación y recorrido de los documentos.
///
/// La carpeta Documentos de la aplicación se ve en la aplicación Archivos (En mi
/// iPhone › TramiteSGD) porque Info.plist activa UIFileSharingEnabled y
/// LSSupportsOpeningDocumentsInPlace. Ahí están TDOCUMENTOS (los documentos del SGD,
/// con las mismas subcarpetas que en escritorio: <año> y TEMP) y Descargas.
enum Archivos {
    private static let gestor = FileManager.default

    private static func carpeta(_ url: URL) -> URL {
        try? gestor.createDirectory(at: url, withIntermediateDirectories: true)
        return url
    }

    private static var documentosApp: URL {
        gestor.urls(for: .documentDirectory, in: .userDomainMask)[0]
    }

    /// Documentos del SGD: TDOCUMENTOS/<año>, TDOCUMENTOS/TEMP (igual que en escritorio).
    static var documentos: URL { carpeta(documentosApp.appendingPathComponent("TDOCUMENTOS", isDirectory: true)) }

    /// Descargas normales del SGD (las que no pasan por TramiteSGD).
    static var descargas: URL { carpeta(documentosApp.appendingPathComponent("Descargas", isDirectory: true)) }

    /// Configuración, registros y servidores aprobados: privados, no se ven en Archivos.
    static var datos: URL {
        let soporte = gestor.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return carpeta(soporte.appendingPathComponent("datos", isDirectory: true))
    }

    static var registros: URL { datos.appendingPathComponent("logs", isDirectory: true) }

    /// Registro de hoy (log_DD_MM_AAAA.txt), si existe.
    static var registroDeHoy: URL? {
        let formato = DateFormatter()
        formato.locale = Locale(identifier: "en_US_POSIX")
        formato.dateFormat = "dd_MM_yyyy"
        let url = registros.appendingPathComponent("log_\(formato.string(from: Date())).txt")
        return gestor.fileExists(atPath: url.path) ? url : nil
    }

    /// Todos los archivos bajo TDOCUMENTOS, del más reciente al más antiguo.
    static func recientes() -> [Documento] {
        let base = documentos
        let claves: [URLResourceKey] = [.isRegularFileKey, .contentModificationDateKey, .fileSizeKey]
        guard let recorrido = gestor.enumerator(at: base, includingPropertiesForKeys: claves,
                                                options: [.skipsHiddenFiles, .skipsPackageDescendants]) else { return [] }
        var salida: [Documento] = []
        for case let url as URL in recorrido {
            guard recorrido.level <= 9,
                  let v = try? url.resourceValues(forKeys: Set(claves)), v.isRegularFile == true else { continue }
            salida.append(Documento(url: url.standardizedFileURL,
                                    carpeta: carpetaRelativa(url, base: base),
                                    fecha: v.contentModificationDate ?? .distantPast,
                                    bytes: Int64(v.fileSize ?? 0)))
        }
        return salida.sorted { $0.fecha > $1.fecha }
    }

    /// Carpeta del archivo relativa a la base ("2026", "TEMP"), o "" si está en la raíz.
    static func carpetaRelativa(_ archivo: URL, base: URL) -> String {
        let raiz = base.standardizedFileURL.resolvingSymlinksInPath().path
        let padre = archivo.deletingLastPathComponent().standardizedFileURL.resolvingSymlinksInPath().path
        if padre == raiz { return "" }
        if padre.hasPrefix(raiz + "/") { return String(padre.dropFirst(raiz.count + 1)) }
        return padre
    }

    /// Tamaño legible: "850 B", "12 KB", "3,4 MB".
    static func tamano(_ bytes: Int64) -> String {
        if bytes < 1024 { return "\(bytes) B" }
        if bytes < 1024 * 1024 { return "\(Int((Double(bytes) / 1024).rounded())) KB" }
        let mb = Double(bytes) / (1024 * 1024)
        return String(format: "%.1f MB", locale: Locale(identifier: "en_US_POSIX"), mb).replacingOccurrences(of: ".", with: ",")
    }

    /// Ruta libre para guardar `nombre` en `carpeta`: si ya existe, “nombre (2).ext”, etc.
    static func destinoLibre(en carpeta: URL, nombre: String) -> URL {
        let limpio = nombre.replacingOccurrences(of: "/", with: "_").trimmingCharacters(in: .whitespaces)
        let base = limpio.isEmpty ? "descarga" : limpio
        var url = carpeta.appendingPathComponent(base)
        let raiz = (base as NSString).deletingPathExtension
        let ext = (base as NSString).pathExtension
        var n = 2
        while gestor.fileExists(atPath: url.path) {
            url = carpeta.appendingPathComponent(ext.isEmpty ? "\(raiz) (\(n))" : "\(raiz) (\(n)).\(ext)")
            n += 1
        }
        return url
    }

    /// Archivos de la carpeta TEMP.
    static func temporales() -> [URL] {
        let temp = documentos.appendingPathComponent("TEMP", isDirectory: true)
        return (try? gestor.contentsOfDirectory(at: temp, includingPropertiesForKeys: nil, options: [.skipsHiddenFiles])) ?? []
    }

    @discardableResult
    static func eliminar(_ url: URL) -> Bool {
        (try? gestor.removeItem(at: url)) != nil
    }
}

/// Un archivo de la carpeta de documentos.
struct Documento: Identifiable, Hashable {
    let url: URL
    let carpeta: String
    let fecha: Date
    let bytes: Int64

    var id: URL { url }
    var nombre: String { url.lastPathComponent }
}
