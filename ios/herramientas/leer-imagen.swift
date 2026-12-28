// Escribe el texto que se ve en una imagen, una línea por renglón.
//
//     swift ios/herramientas/leer-imagen.swift <imagen.png>
import Foundation
import Vision

let pedido = VNRecognizeTextRequest()
pedido.recognitionLevel = .accurate
pedido.recognitionLanguages = ["es-ES", "en-US"]
do {
    try VNImageRequestHandler(url: URL(fileURLWithPath: CommandLine.arguments[1])).perform([pedido])
} catch {
    FileHandle.standardError.write(Data("No se pudo leer la imagen: \(error)\n".utf8))
    exit(1)
}
for renglon in pedido.results ?? [] {
    if let mejor = renglon.topCandidates(1).first { print(mejor.string) }
}
