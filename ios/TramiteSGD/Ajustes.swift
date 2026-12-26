import SwiftUI
import UIKit

/// Preferencias guardadas (las mismas que en Android).
enum Ajustes {
    static let urlSgd = "url_sgd"
    static let adaptada = "vista_adaptada"
    /// Auditoría de diseño de la vista adaptada; solo existe en compilaciones de depuración.
    static let auditoria = "auditoria_diseno"
    static let ultimoEnlace = "ultimo_enlace"
    static let tema = "tema"
    static let negro = "oscuro_negro"

    private static var d: UserDefaults { .standard }

    static var direccionSgd: String { d.string(forKey: urlSgd) ?? "" }
    static var vistaAdaptada: Bool { d.object(forKey: adaptada) as? Bool ?? true }
    static var modoNegro: Bool { d.bool(forKey: negro) }
    static var temaElegido: Tema { Tema(rawValue: d.string(forKey: tema) ?? "") ?? .sistema }

    static var auditoriaActiva: Bool {
        #if DEBUG
        return d.bool(forKey: auditoria)
        #else
        return false
        #endif
    }

    static var enlaceGuardado: String? {
        get { d.string(forKey: ultimoEnlace) }
        set { d.set(newValue, forKey: ultimoEnlace) }
    }
}

/// Tema de la aplicación: el del sistema (por omisión), claro u oscuro.
enum Tema: String, CaseIterable, Identifiable {
    case sistema, claro, oscuro

    var id: String { rawValue }

    var nombre: String {
        switch self {
        case .sistema: "Sistema"
        case .claro: "Claro"
        case .oscuro: "Oscuro"
        }
    }

    var estilo: UIUserInterfaceStyle {
        switch self {
        case .sistema: .unspecified
        case .claro: .light
        case .oscuro: .dark
        }
    }

    /// Aplica el tema a todas las ventanas (también a los avisos de UIKit). No recarga el SGD.
    @MainActor
    static func aplicar(_ tema: Tema) {
        for escena in UIApplication.shared.connectedScenes {
            guard let ventanas = (escena as? UIWindowScene)?.windows else { continue }
            for v in ventanas { v.overrideUserInterfaceStyle = tema.estilo }
        }
    }
}
