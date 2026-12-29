//! Ventanas de Windows: de tamaño fijo, con la barra de título del sistema pintada del
//! color del fondo, como las de Windows 11.

use std::path::PathBuf;
use tauri::window::Color;
use tauri::{LogicalSize, Manager, Runtime, Theme, WebviewUrl, WebviewWindow, WebviewWindowBuilder, WindowEvent};
use windows::Win32::Foundation::{COLORREF, HWND};
use windows::Win32::Graphics::Dwm::{DwmSetWindowAttribute, DWMWA_CAPTION_COLOR};

/// Los mismos fondos de `ventanas/windows/comun.css`.
const FONDO_CLARO: u8 = 0xF3;
const FONDO_OSCURO: u8 = 0x20;

/// Hay un WebView2 con el que mostrar ventanas.
pub fn disponibles() -> bool {
    tauri::webview_version().is_ok()
}

/// Abre `pagina` en una ventana nueva. `datos`: carpeta para WebView2 si no se quiere
/// la de la aplicación (el instalador y el desinstalador usan una temporal).
pub fn abrir<R: Runtime, M: Manager<R>>(
    app: &M,
    nombre: &str,
    pagina: &str,
    titulo: &str,
    (ancho, alto): (f64, f64),
    datos: Option<PathBuf>,
) -> tauri::Result<WebviewWindow<R>> {
    let mut v = WebviewWindowBuilder::new(app, nombre, WebviewUrl::App(pagina.into()))
        .title(titulo)
        .inner_size(ancho, alto)
        .resizable(false)
        .maximizable(false)
        .center()
        .focused(true)
        .visible(false);
    if let Some(d) = datos {
        v = v.data_directory(d);
    }
    let v = v.build()?;
    fijar_tamano(&v, (ancho, alto));
    let _ = v.center();
    pintar(&v, v.theme().unwrap_or(Theme::Light));
    let v2 = v.clone();
    v.on_window_event(move |e| {
        if let WindowEvent::ThemeChanged(tema) = e {
            pintar(&v2, *tema);
        }
    });
    v.show()?;
    let _ = v.set_focus();
    Ok(v)
}

/// Cambia el tamaño del contenido, sin pasar de lo que cabe en la pantalla: en una laptop con
/// la escala al 125 % quedan menos de 600 puntos de alto. Lo que no entra se desplaza.
pub fn fijar_tamano<R: Runtime>(v: &WebviewWindow<R>, (ancho, alto): (f64, f64)) {
    let mut tamano = LogicalSize::new(ancho, alto);
    let monitor = v.current_monitor().ok().flatten().or_else(|| v.primary_monitor().ok().flatten());
    if let (Some(m), Ok(fuera), Ok(dentro)) = (monitor, v.outer_size(), v.inner_size()) {
        let area = m.work_area().size;
        let cabe = |total: u32, fuera: u32, dentro: u32| {
            f64::from(total.saturating_sub(fuera.saturating_sub(dentro))) / m.scale_factor()
        };
        tamano.width = ancho.min(cabe(area.width, fuera.width, dentro.width));
        tamano.height = alto.min(cabe(area.height, fuera.height, dentro.height));
    }
    let _ = v.set_size(tamano);
}

fn pintar<R: Runtime>(v: &WebviewWindow<R>, tema: Theme) {
    let g = if tema == Theme::Dark { FONDO_OSCURO } else { FONDO_CLARO };
    let _ = v.set_background_color(Some(Color(g, g, g, 255)));
    if let Ok(h) = v.hwnd() {
        let color = COLORREF(u32::from_be_bytes([0, g, g, g]));
        // Solo existe desde Windows 11; en Windows 10 la barra queda como la dibuja el sistema.
        unsafe {
            let _ = DwmSetWindowAttribute(HWND(h.0), DWMWA_CAPTION_COLOR, (&raw const color).cast(), 4);
        }
    }
}
