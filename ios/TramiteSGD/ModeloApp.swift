import SwiftUI
import UIKit

/// Estado de la pantalla principal y respuestas a las retrollamadas del núcleo.
@MainActor
@Observable
final class ModeloApp: OyenteNucleo {
    let navegador = Navegador()

    private(set) var conectado = false
    /// Aviso breve en la parte inferior (como el Snackbar de Android).
    private(set) var aviso: String?
    /// Documento que el SGD pidió abrir: se muestra con Vista rápida, desde donde se
    /// puede pasar a otra aplicación (por ejemplo, Word).
    var documentoAbierto: URL?
    /// Servidores nuevos que piden conectarse con TramiteSGD.
    private(set) var confirmacion: Confirmacion?
    var pidiendoDireccion = false
    var textoDireccion = ""

    @ObservationIgnored private var iniciado = false
    @ObservationIgnored private var tareaAviso: Task<Void, Never>?
    @ObservationIgnored private var tareaFondo: UIBackgroundTaskIdentifier = .invalid

    init() {
        Nucleo.compartido.inicializar()
        Nucleo.compartido.oyente = self
        navegador.alAvisar = { [weak self] texto in self?.avisar(texto) }
        navegador.alAbrirArchivo = { [weak self] archivo in self?.documentoAbierto = archivo }
        navegador.alAbrirEnlace = { [weak self] enlace in self?.atenderEnlace(enlace) }
        conectado = Nucleo.compartido.sesionesActivas > 0
    }

    /// Primera aparición de la pantalla: tema y página del SGD.
    func iniciar() {
        Tema.aplicar(Ajustes.temaElegido)
        guard !iniciado else { return }
        iniciado = true
        irAlInicio()
    }

    // ------------------------------------------------------------------ SGD

    /// Carga la página del SGD o, si aún no hay dirección, la pide.
    func irAlInicio() {
        let url = Ajustes.direccionSgd
        if url.isEmpty {
            pedirDireccion()
        } else {
            navegador.cargar(url)
        }
    }

    func pedirDireccion() {
        textoDireccion = Ajustes.direccionSgd
        pidiendoDireccion = true
    }

    /// Respuesta al aviso que pide la dirección la primera vez.
    func guardarDireccion() {
        if !cambiarDireccion(textoDireccion) {
            avisar("La dirección debe empezar con https://")
        }
    }

    /// Guarda la dirección del SGD y carga la página; falso si no es válida.
    func cambiarDireccion(_ texto: String) -> Bool {
        let url = texto.trimmingCharacters(in: .whitespacesAndNewlines)
        guard url.lowercased().hasPrefix("https://"), URL(string: url)?.host != nil else { return false }
        UserDefaults.standard.set(url, forKey: Ajustes.urlSgd)
        navegador.cargar(url)
        return true
    }

    private func atenderEnlace(_ enlace: String) {
        // Se guarda de forma permanente: si iOS cerró la aplicación, la reconexión
        // sigue siendo posible.
        Ajustes.enlaceGuardado = enlace
        if !Nucleo.compartido.atenderEnlace(enlace) {
            avisar("El enlace del SGD no es válido.")
        }
    }

    // ------------------------------------------------------------------ primer y segundo plano

    /// Al volver a la aplicación: si iOS cortó la conexión mientras estaba en segundo
    /// plano (por ejemplo, al editar en Word), se reconecta con el mismo canal.
    func alVolver() {
        terminarTareaFondo()
        if let enlace = Ajustes.enlaceGuardado, Nucleo.compartido.sesionesActivas == 0 {
            _ = Nucleo.compartido.atenderEnlace(enlace)
        }
        conectado = Nucleo.compartido.sesionesActivas > 0
    }

    /// iOS suspende las aplicaciones en segundo plano. Mientras hay conexión, se pide
    /// el tiempo extra que el sistema permita (unos segundos) para terminar lo que esté
    /// en curso, como una subida.
    func alIrAlFondo() {
        guard Nucleo.compartido.sesionesActivas > 0, tareaFondo == .invalid else { return }
        tareaFondo = UIApplication.shared.beginBackgroundTask(withName: "Conexión con el SGD") { [weak self] in
            self?.terminarTareaFondo()
        }
    }

    private func terminarTareaFondo() {
        guard tareaFondo != .invalid else { return }
        UIApplication.shared.endBackgroundTask(tareaFondo)
        tareaFondo = .invalid
    }

    // ------------------------------------------------------------------ avisos

    func avisar(_ texto: String) {
        aviso = texto
        tareaAviso?.cancel()
        tareaAviso = Task { [weak self] in
            try? await Task.sleep(for: .seconds(4))
            guard !Task.isCancelled else { return }
            self?.aviso = nil
        }
    }

    /// Responde al aviso “¿Permitir este servidor?”. Solo cuenta la primera respuesta.
    func responder(_ permitido: Bool) {
        guard let c = confirmacion else { return }
        confirmacion = nil
        c.respuesta(permitido)
    }

    // ------------------------------------------------------------------ retrollamadas del núcleo

    func abrir(_ archivo: URL) {
        documentoAbierto = archivo
    }

    func confirmarServidores(_ servidores: String, respuesta: @escaping (Bool) -> Void) {
        // Si ya había una pregunta pendiente, se rechaza (el núcleo no hace dos a la vez).
        responder(false)
        confirmacion = Confirmacion(servidores: servidores, respuesta: respuesta)
    }

    func estado(_ activas: Int) {
        conectado = activas > 0
    }
}

/// Pregunta pendiente “¿Permitir este servidor?”.
struct Confirmacion: Identifiable {
    let id = UUID()
    let servidores: String
    let respuesta: (Bool) -> Void
}
