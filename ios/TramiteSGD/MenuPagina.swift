import UIKit

/// Menú que pide la página (sgd-movil.js, “menús nativos”): el lugar del botón, en las
/// medidas de la página, y sus opciones.
struct MenuPagina: Decodable {
    let x, y, ancho, alto: Double
    /// Ancho de la pantalla según la página.
    let pantalla: Double
    let opciones: [AccionBarra]
}

/// Mensaje de la página que pide abrir un menú.
struct PedidoMenu: Decodable {
    let menu: MenuPagina
}

/// Abre los menús de la página con el menú de iOS. Un botón invisible, en el lugar del
/// botón de la página, le sirve de origen: el menú sale de ahí, se ubica según el espacio y
/// se cierra al tocar fuera. (Safari hace lo mismo con los campos de selección.)
@MainActor
final class AbridorMenu {
    private let boton = BotonOrigen(frame: .zero)

    init() {
        boton.showsMenuAsPrimaryAction = true
        boton.preferredMenuElementOrder = .fixed
        boton.isAccessibilityElement = false
    }

    /// Abre el menú sobre la página; `alElegir` recibe el identificador de la opción tocada.
    func abrir(_ pedido: MenuPagina, sobre vista: UIView, alElegir: @escaping (String) -> Void) {
        guard !pedido.opciones.isEmpty, pedido.pantalla > 0 else { return }
        let escala = vista.bounds.width / pedido.pantalla
        vista.endEditing(true)
        boton.frame = CGRect(x: pedido.x * escala, y: pedido.y * escala,
                             width: pedido.ancho * escala, height: pedido.alto * escala)
        boton.menu = UIMenu(children: pedido.opciones.map { Self.elemento($0, alElegir) })
        if boton.superview !== vista { vista.addSubview(boton) }
        vista.bringSubviewToFront(boton)
        boton.layoutIfNeeded()
        boton.performPrimaryAction()
    }

    /// Una opción o, si tiene las suyas, un submenú.
    private static func elemento(_ accion: AccionBarra, _ alElegir: @escaping (String) -> Void) -> UIMenuElement {
        let imagen = accion.simbolo.isEmpty ? nil : UIImage(systemName: accion.simbolo)
        guard accion.opciones.isEmpty else {
            return UIMenu(title: accion.texto, image: imagen,
                          children: accion.opciones.map { elemento($0, alElegir) })
        }
        let id = accion.id
        return UIAction(title: accion.texto, image: imagen, attributes: accion.activo ? [] : .disabled) { _ in
            alElegir(id)
        }
    }
}

/// Botón sin dibujo que solo sirve de origen del menú: los toques pasan a la página.
private final class BotonOrigen: UIButton {
    override func point(inside punto: CGPoint, with evento: UIEvent?) -> Bool { false }
}
