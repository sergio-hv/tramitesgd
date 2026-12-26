import SwiftUI

/// TramiteSGD para iOS: el SGD en un navegador integrado y el núcleo en Rust que
/// atiende el enlace Tramitedoc: (el mismo que usan las versiones de escritorio y
/// de Android).
@main
struct TramiteSGDApp: App {
    var body: some Scene {
        WindowGroup {
            VistaPrincipal()
        }
    }
}
