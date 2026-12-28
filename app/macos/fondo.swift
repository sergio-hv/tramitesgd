// Dibuja el fondo de la ventana del disco de instalación con la letra del sistema.
//
//     swift fondo.swift <carpeta de salida> [firmada]
//
// Crea fondo.png y fondo@2x.png. Los íconos y sus nombres los dibuja el Finder encima
// (posiciones en disco.py). Con “firmada” no se explica cómo abrir una app sin firmar.
import AppKit

let salida = URL(fileURLWithPath: CommandLine.arguments[1])
let firmada = CommandLine.arguments.dropFirst(2).contains("firmada")
let ancho = 660.0
let alto = firmada ? 400.0 : 500.0

func color(_ hex: Int) -> NSColor {
    NSColor(srgbRed: Double(hex >> 16 & 0xFF) / 255, green: Double(hex >> 8 & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255, alpha: 1)
}

/// `y` es el borde superior del texto, medido desde arriba.
func texto(_ t: String, y: Double, tamano: Double, peso: NSFont.Weight = .regular, _ tinta: Int = 0x1D1D1F,
           x: Double = 0, centrado: Bool = false) {
    let parrafo = NSMutableParagraphStyle()
    parrafo.alignment = centrado ? .center : .left
    let s = NSAttributedString(string: t, attributes: [
        .font: NSFont.systemFont(ofSize: tamano, weight: peso), .foregroundColor: color(tinta), .paragraphStyle: parrafo,
    ])
    s.draw(in: NSRect(x: x, y: y, width: ancho - 2 * x, height: tamano * 1.6))
}

func dibujar() {
    color(0xF4F8FD).setFill()
    NSRect(x: 0, y: 0, width: ancho, height: alto).fill()

    texto("Arrastre TramiteSGD a la carpeta Aplicaciones", y: 28, tamano: 22, peso: .bold, centrado: true)

    let flecha = NSBezierPath()
    flecha.move(to: NSPoint(x: 298, y: 170))
    flecha.line(to: NSPoint(x: 360, y: 170))
    flecha.move(to: NSPoint(x: 344, y: 155))
    flecha.line(to: NSPoint(x: 360, y: 170))
    flecha.line(to: NSPoint(x: 344, y: 185))
    flecha.lineWidth = 5
    flecha.lineCapStyle = .round
    flecha.lineJoinStyle = .round
    color(0x6E7B8C).setStroke()
    flecha.stroke()

    texto("Después, abra TramiteSGD desde la carpeta Aplicaciones, no desde esta ventana.",
          y: firmada ? 330 : 290, tamano: 13, centrado: true)
    if firmada { return }

    color(0xE6EDF5).setFill()
    NSBezierPath(roundedRect: NSRect(x: 90, y: 334, width: 480, height: 136), xRadius: 12, yRadius: 12).fill()
    texto("Si macOS no permite abrirla la primera vez", y: 350, tamano: 13, peso: .bold, x: 110)
    let pasos = [
        "Cierre el aviso con “Listo”.",
        "Abra Configuración del Sistema > Privacidad y seguridad.",
        "Al final de la página, haga clic en “Abrir igualmente”.",
    ]
    for (i, paso) in pasos.enumerated() {
        let y = 374 + Double(i) * 21
        texto("\(i + 1).", y: y, tamano: 13, x: 110)
        texto(paso, y: y, tamano: 13, x: 128)
    }
    texto("Solo hace falta una vez.", y: 440, tamano: 11, 0x56585C, x: 110)
}

for escala in [1, 2] {
    let mapa = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: Int(ancho) * escala, pixelsHigh: Int(alto) * escala,
        bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
        colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    mapa.size = NSSize(width: ancho, height: alto)
    let base = NSGraphicsContext(bitmapImageRep: mapa)!
    // Con el origen arriba a la izquierda, como en las medidas de disco.py.
    base.cgContext.translateBy(x: 0, y: alto)
    base.cgContext.scaleBy(x: 1, y: -1)
    NSGraphicsContext.current = NSGraphicsContext(cgContext: base.cgContext, flipped: true)
    dibujar()
    base.flushGraphics()
    let nombre = escala == 1 ? "fondo.png" : "fondo@2x.png"
    try mapa.representation(using: .png, properties: [:])!.write(to: salida.appendingPathComponent(nombre))
}
