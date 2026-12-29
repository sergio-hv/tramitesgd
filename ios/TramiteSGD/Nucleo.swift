import Foundation

/// Puente con el núcleo de TramiteSGD escrito en Rust (biblioteca libtramitedoc_ios.a,
/// carpeta movil-ios del proyecto). El núcleo atiende el protocolo del SGD: conexión
/// WebSocket, descargas, subidas y verificación de archivos dentro de la carpeta de
/// documentos.
///
/// Las retrollamadas llegan desde hilos del núcleo; aquí se pasan al hilo principal.
final class Nucleo {
    static let compartido = Nucleo()

    /// Quien atiende las retrollamadas (la pantalla principal).
    weak var oyente: OyenteNucleo?

    private init() {}

    /// Prepara el núcleo. Se puede llamar varias veces.
    func inicializar() {
        // La hora de los registros y la carpeta de cada año. iOS no garantiza otra forma de saberla.
        setenv("TZ", TimeZone.current.identifier, 1)
        td_inicializar(Archivos.datos.path)
    }

    /// Atiende un enlace Tramitedoc: en segundo plano. Devuelve false si el enlace no es válido.
    func atenderEnlace(_ enlace: String) -> Bool {
        let retrollamadas = TdOyente(
            contexto: nil,
            abrir: { _, ruta in
                guard let ruta else { return false }
                let url = URL(fileURLWithPath: String(cString: ruta))
                DispatchQueue.main.async { Nucleo.compartido.oyente?.abrir(url) }
                return true
            },
            confirmar_servidores: { _, servidores in
                guard let servidores else { return false }
                return Nucleo.compartido.confirmar(String(cString: servidores))
            },
            estado: { _, activas in
                DispatchQueue.main.async { Nucleo.compartido.oyente?.estado(Int(activas)) }
            })
        return td_atender_enlace(enlace, Archivos.documentos.path, retrollamadas)
    }

    /// Cierra todas las sesiones con el SGD.
    func detenerTodo() {
        td_detener_todo()
    }

    /// Número de sesiones activas con el SGD.
    var sesionesActivas: Int { Int(td_sesiones_activas()) }

    /// Pregunta en el hilo principal y espera la respuesta (hasta 5 minutos). Se llama
    /// desde un hilo de trabajo del núcleo, que puede esperar.
    private func confirmar(_ servidores: String) -> Bool {
        final class Respuesta: @unchecked Sendable { var permitido = false }
        let respuesta = Respuesta()
        let espera = DispatchSemaphore(value: 0)
        DispatchQueue.main.async {
            guard let oyente = self.oyente else {
                espera.signal()
                return
            }
            oyente.confirmarServidores(servidores) { permitido in
                respuesta.permitido = permitido
                espera.signal()
            }
        }
        _ = espera.wait(timeout: .now() + 300)
        return respuesta.permitido
    }
}

/// Retrollamadas del núcleo hacia la aplicación, ya en el hilo principal.
@MainActor
protocol OyenteNucleo: AnyObject {
    /// Abrir un documento con otra aplicación.
    func abrir(_ archivo: URL)
    /// Preguntar si se permite conectar con servidores nuevos (uno por línea).
    func confirmarServidores(_ servidores: String, respuesta: @escaping (Bool) -> Void)
    /// Número de sesiones activas con el SGD.
    func estado(_ activas: Int)
}
