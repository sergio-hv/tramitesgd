use crate::actualizar::{self, Paso};
use crate::ajustes::{self, Ajustes};
use gtk::prelude::*;
use nucleo::licencias::Licencias;
use nucleo::registrar;
use serde_json::json;
use std::cell::{Cell, RefCell};
use std::path::{Path, PathBuf};
use std::rc::Rc;
use std::sync::mpsc;
use tauri::AppHandle;

/// Lo que GTK 3 no trae: listas en tarjetas y un título grande. Los colores son los del
/// tema del usuario.
const ESTILO: &str = "
.tsgd-tarjeta { border: 1px solid alpha(@theme_fg_color, .15); border-radius: 8px; background: @theme_base_color; }
.tsgd-fila { padding: 10px 14px; }
.tsgd-grupo { font-weight: bold; }
.tsgd-nota { font-size: smaller; }
.tsgd-opcion { padding: 12px 14px; border: none; border-radius: 0; background: none; box-shadow: none; }
.tsgd-opcion:hover { background: alpha(@theme_fg_color, .06); }
.tsgd-punto { min-width: 10px; min-height: 10px; border-radius: 5px; background: alpha(@theme_fg_color, .35); }
.tsgd-punto.conectado { background: #2a7de1; }
.tsgd-enlace { padding: 0; }
.tsgd-version {
  padding: 3px 14px; border-radius: 14px; font-weight: bold;
  color: mix(@theme_selected_bg_color, @theme_fg_color, .4); background: alpha(@theme_selected_bg_color, .15);
}
.tsgd-aviso { padding: 24px; }
.tsgd-aviso button { padding: 8px 14px; border-radius: 8px; }
.tsgd-titulo { font-size: 160%; font-weight: bold; }
.tsgd-subtitulo { font-size: 130%; font-weight: bold; }
";

/// Entre los textos de un componente que tiene varios.
const SEPARADOR: &str = "\n\n————————\n\n";

struct VentanaPrincipal {
    ventana: gtk::Window,
    punto: gtk::Box,
    estado: gtk::Label,
    nota: gtk::Label,
}

struct VentanaAjustes {
    ventana: gtk::Window,
    pila: gtk::Stack,
    /// Una por pestaña, en el orden de `PESTANAS`.
    paginas: Vec<gtk::Box>,
    /// La última búsqueda pedida que ya se mostró.
    pedida: Cell<u64>,
    error: gtk::InfoBar,
    texto_error: gtk::Label,
    /// Lo pintado, sin los interruptores: esos ya muestran lo que el usuario eligió.
    pintado: RefCell<String>,
}

struct VentanaActualizacion {
    ventana: gtk::Window,
    contenido: gtk::Box,
    barra: RefCell<Option<gtk::ProgressBar>>,
}

thread_local! {
    static PRINCIPAL: RefCell<Option<Rc<VentanaPrincipal>>> = const { RefCell::new(None) };
    /// Última conexión conocida: el texto y si está conectado.
    static CONEXION: RefCell<(String, bool)> = const { RefCell::new((String::new(), false)) };
    static AJUSTES: RefCell<Option<Rc<VentanaAjustes>>> = const { RefCell::new(None) };
    static LICENCIAS: RefCell<Option<gtk::Window>> = const { RefCell::new(None) };
    static ACTUALIZACION: RefCell<Option<Rc<VentanaActualizacion>>> = const { RefCell::new(None) };
    static CON_ESTILO: Cell<bool> = const { Cell::new(false) };
}

/// GTK solo se usa desde el hilo principal.
fn en_principal(app: &AppHandle, accion: impl FnOnce(&AppHandle) + Send + 'static) {
    let app2 = app.clone();
    if let Err(e) = app.run_on_main_thread(move || accion(&app2)) {
        registrar!("No se pudo mostrar la ventana: {e}");
    }
}

fn poner_estilo() {
    if CON_ESTILO.replace(true) {
        return;
    }
    let estilo = gtk::CssProvider::new();
    if let (Ok(()), Some(pantalla)) = (estilo.load_from_data(ESTILO.as_bytes()), gtk::gdk::Screen::default()) {
        gtk::StyleContext::add_provider_for_screen(&pantalla, &estilo, gtk::STYLE_PROVIDER_PRIORITY_APPLICATION);
    }
}

fn ventana(titulo: &str, ancho: i32, alto: i32) -> gtk::Window {
    poner_estilo();
    let v = gtk::Window::new(gtk::WindowType::Toplevel);
    v.set_default_size(ancho, alto.min(alto_disponible()));
    v.set_position(gtk::WindowPosition::Center);
    v.set_icon_name(Some("tramitesgd"));
    let barra = gtk::HeaderBar::new();
    barra.set_title(Some(titulo));
    barra.set_show_close_button(true);
    barra.show();
    v.set_titlebar(Some(&barra));
    v.set_title(titulo);
    v
}

/// Lo más alta que puede ser una ventana sin salirse de la pantalla. Lo que no entra se
/// desplaza.
fn alto_disponible() -> i32 {
    let monitor = gtk::gdk::Display::default().and_then(|d| d.primary_monitor().or_else(|| d.monitor(0)));
    // Deja lugar para la barra de título y la sombra.
    monitor.map_or(i32::MAX, |m| (m.workarea().height() - 80).max(200))
}

/// Muestra un cuadro en el hilo principal y espera la respuesta. No se puede llamar desde ese hilo.
fn esperar<T: Send + 'static>(app: &AppHandle, mostrar: impl FnOnce(mpsc::Sender<T>) + Send + 'static) -> Option<T> {
    let (responder, respuesta) = mpsc::channel();
    en_principal(app, move |_| mostrar(responder));
    respuesta.recv().ok()
}

/// Pregunta en el centro de la pantalla y espera la respuesta.
pub fn preguntar(app: &AppHandle, titulo: &str, texto: &str, aceptar: &str, cancelar: Option<&str>) -> bool {
    let (titulo, texto, aceptar) = (titulo.to_string(), texto.to_string(), aceptar.to_string());
    let cancelar = cancelar.map(str::to_string);
    esperar(app, move |responder| {
        poner_estilo();
        // Sin el ícono ni los botones de GTK 3, que van a un lado y pegados entre sí: con el
        // aspecto de los avisos actuales de GNOME.
        let d = gtk::MessageDialog::new(
            gtk::Window::NONE,
            gtk::DialogFlags::MODAL,
            gtk::MessageType::Other,
            gtk::ButtonsType::None,
            "",
        );
        d.set_title(&titulo);
        d.set_position(gtk::WindowPosition::Center);
        d.set_icon_name(Some("tramitesgd"));
        let todo = d.content_area();
        todo.foreach(|w| w.hide());
        let c = gtk::Box::new(gtk::Orientation::Vertical, 12);
        clase(&c, "tsgd-aviso");
        let icono = gtk::Image::from_icon_name(Some("tramitesgd"), gtk::IconSize::Dialog);
        icono.set_pixel_size(64);
        c.add(&icono);
        let parrafo = |t: &str| {
            let l = centrada(t);
            l.set_max_width_chars(46);
            c.add(&l);
            l
        };
        clase(&parrafo(&titulo), "tsgd-subtitulo");
        texto.split("\n\n").for_each(|t| {
            parrafo(t);
        });
        let botones = gtk::Box::new(gtk::Orientation::Horizontal, 12);
        botones.set_homogeneous(true);
        let agregar = |t: &str, r: gtk::ResponseType| {
            let d = d.downgrade();
            let b = gtk::Button::with_label(t);
            b.connect_clicked(move |_| {
                if let Some(d) = d.upgrade() {
                    d.response(r);
                }
            });
            botones.pack_start(&b, true, true, 0);
            b
        };
        if let Some(t) = &cancelar {
            agregar(t, gtk::ResponseType::Cancel);
        }
        let principal = agregar(&aceptar, gtk::ResponseType::Ok);
        clase(&principal, "suggested-action");
        c.add(&botones);
        c.show_all();
        todo.add(&c);
        principal.grab_focus();
        d.connect_response(move |d, r| {
            let _ = responder.send(r == gtk::ResponseType::Ok);
            // Sin esto seguiría abierto: GTK solo avisa del botón pulsado.
            unsafe { d.destroy() };
        });
        d.show();
        d.present_with_time(gtk::current_event_time());
    })
    .unwrap_or(false)
}

/// Pide una carpeta en un cuadro centrado sobre Configuración.
pub fn elegir_carpeta(app: &AppHandle, titulo: &str, inicial: Option<&Path>) -> Option<PathBuf> {
    let (titulo, inicial) = (titulo.to_string(), inicial.map(Path::to_path_buf));
    esperar(app, move |responder| {
        let padre = AJUSTES.with(|a| a.borrow().as_ref().map(|v| v.ventana.clone()));
        // El de cada escritorio, si lo ofrece.
        let d = gtk::FileChooserNative::new(
            Some(&titulo),
            padre.as_ref(),
            gtk::FileChooserAction::SelectFolder,
            Some("Seleccionar"),
            Some("Cancelar"),
        );
        d.set_modal(true);
        d.set_create_folders(true);
        if let Some(c) = &inicial {
            d.set_current_folder(c);
        }
        // No es una ventana: dura lo que dure quien lo guarda.
        let guardado = RefCell::new(Some(d.clone()));
        d.connect_response(move |d, r| {
            let _ = responder.send(if r == gtk::ResponseType::Accept { d.filename() } else { None });
            guardado.take();
        });
        d.show();
    })
    .flatten()
}

fn clase(w: &impl IsA<gtk::Widget>, nombre: &str) {
    w.style_context().add_class(nombre);
}

fn etiqueta(texto: &str) -> gtk::Label {
    let l = gtk::Label::new(Some(texto));
    l.set_xalign(0.0);
    l.set_line_wrap(true);
    // Sin esto, un texto largo ensancha la ventana en lugar de seguir en otra línea.
    l.set_max_width_chars(60);
    l
}

fn nota(texto: &str) -> gtk::Label {
    let l = etiqueta(texto);
    clase(&l, "tsgd-nota");
    clase(&l, "dim-label");
    l
}

fn boton(texto: &str, accion: impl Fn() + 'static) -> gtk::Button {
    let b = gtk::Button::with_label(texto);
    b.set_valign(gtk::Align::Center);
    b.connect_clicked(move |_| accion());
    b
}

// ---------------------------------------------------------------- Principal

/// La ventana que reemplaza al menú del ícono en los escritorios sin bandeja (GNOME).
/// Cerrarla no termina la aplicación: para eso está “Salir”.
pub fn abrir_principal(app: &AppHandle) {
    en_principal(app, |app| {
        let abierta = PRINCIPAL.with(|a| a.borrow().clone());
        let v = abierta.unwrap_or_else(|| {
            let v = Rc::new(crear_principal(app));
            PRINCIPAL.with(|a| *a.borrow_mut() = Some(v.clone()));
            v
        });
        pintar_principal(&v);
        v.ventana.show();
        v.ventana.present_with_time(gtk::current_event_time());
    });
}

pub fn refrescar_principal(app: &AppHandle, texto: String, conectado: bool) {
    en_principal(app, move |_| {
        CONEXION.with(|c| *c.borrow_mut() = (texto, conectado));
        if let Some(v) = PRINCIPAL.with(|a| a.borrow().clone()) {
            pintar_principal(&v);
        }
    });
}

fn pintar_principal(v: &VentanaPrincipal) {
    let (texto, conectado) = CONEXION.with(|c| c.borrow().clone());
    v.estado.set_text(if texto.is_empty() { "Sin conexión con el SGD" } else { &texto });
    v.nota.set_text(if conectado {
        "Puede trabajar con sus documentos desde el navegador."
    } else {
        "Se conectará cuando inicie sesión en el SGD desde su navegador."
    });
    if conectado {
        clase(&v.punto, "conectado");
    } else {
        v.punto.style_context().remove_class("conectado");
    }
}

/// Un ícono del escritorio. No todos tienen los mismos: se usa el primero que exista.
fn icono(nombre: &str) -> gtk::Image {
    let nombres: &[&str] = match nombre {
        // GNOME 48 quitó emblem-system.
        "emblem-system-symbolic" => {
            &["emblem-system-symbolic", "applications-system-symbolic", "preferences-system-symbolic", "open-menu-symbolic"]
        }
        "software-update-available-symbolic" => {
            &["software-update-available-symbolic", "view-refresh-symbolic", "emblem-synchronizing-symbolic"]
        }
        "document-edit-symbolic" => &["document-edit-symbolic", "text-editor-symbolic", "text-x-generic-symbolic"],
        "help-about-symbolic" => &["help-about-symbolic", "dialog-information-symbolic"],
        otro => &[otro],
    };
    gtk::Image::from_gicon(&gtk::gio::ThemedIcon::from_names(nombres), gtk::IconSize::Button)
}

/// El ícono de la aplicación, en grande.
fn icono_aplicacion(ventana: &gtk::Window, lado: i32) -> Option<gtk::Image> {
    let escala = ventana.scale_factor();
    let s = gtk::gdk_pixbuf::Pixbuf::from_read(std::io::Cursor::new(include_bytes!("../../icons/128x128.png")))
        .ok()?
        .scale_simple(lado * escala, lado * escala, gtk::gdk_pixbuf::InterpType::Bilinear)?
        .create_surface(escala, None::<&gtk::gdk::Window>)?;
    let imagen = gtk::Image::from_surface(Some(&s));
    imagen.set_valign(gtk::Align::Start);
    Some(imagen)
}

fn opciones(app: &AppHandle, donde: &gtk::Box, lista: &[(&'static str, &str, &str)]) {
    let tarjeta = gtk::Box::new(gtk::Orientation::Vertical, 0);
    clase(&tarjeta, "tsgd-tarjeta");
    for (opcion, imagen, texto) in lista {
        if !tarjeta.children().is_empty() {
            tarjeta.add(&gtk::Separator::new(gtk::Orientation::Horizontal));
        }
        let contenido = gtk::Box::new(gtk::Orientation::Horizontal, 12);
        contenido.pack_start(&icono(imagen), false, false, 0);
        contenido.pack_start(&etiqueta(texto), true, true, 0);
        contenido.pack_end(&icono("go-next-symbolic"), false, false, 0);
        let b = gtk::Button::new();
        clase(&b, "tsgd-opcion");
        b.add(&contenido);
        let (app, opcion) = (app.clone(), *opcion);
        b.connect_clicked(move |_| crate::elegir(&app, opcion));
        tarjeta.add(&b);
    }
    donde.add(&tarjeta);
}

fn crear_principal(app: &AppHandle) -> VentanaPrincipal {
    let ventana = ventana("TramiteSGD", 440, -1);
    ventana.set_resizable(false);
    let todo = gtk::Box::new(gtk::Orientation::Vertical, 14);
    todo.set_border_width(20);
    todo.set_width_request(440);

    let arriba = gtk::Box::new(gtk::Orientation::Horizontal, 16);
    if let Some(imagen) = icono_aplicacion(&ventana, 64) {
        arriba.add(&imagen);
    }
    let textos = gtk::Box::new(gtk::Orientation::Vertical, 4);
    textos.set_valign(gtk::Align::Center);
    let linea = gtk::Box::new(gtk::Orientation::Horizontal, 8);
    let punto = gtk::Box::new(gtk::Orientation::Horizontal, 0);
    clase(&punto, "tsgd-punto");
    punto.set_valign(gtk::Align::Center);
    let estado = etiqueta("");
    clase(&estado, "tsgd-titulo");
    linea.add(&punto);
    linea.add(&estado);
    let nota_estado = nota("");
    textos.add(&linea);
    textos.add(&nota_estado);
    arriba.pack_start(&textos, true, true, 0);
    todo.add(&arriba);

    let mut uso = vec![
        ("carpeta", "folder-symbolic", "Abrir carpeta de documentos"),
        ("ajustes", "emblem-system-symbolic", "Configuración"),
    ];
    if actualizar::disponible(app) {
        uso.push(("buscar", "software-update-available-symbolic", "Buscar actualizaciones"));
    }
    opciones(app, &todo, &uso);
    let ayuda = etiqueta("Ayuda");
    clase(&ayuda, "tsgd-grupo");
    todo.add(&ayuda);
    opciones(app, &todo, &[
        ("registros", "view-list-symbolic", "Mostrar registros"),
        ("config", "document-edit-symbolic", "Mostrar archivo de configuración"),
    ]);
    opciones(app, &todo, &[("licencias", "help-about-symbolic", "Acerca de TramiteSGD")]);

    let pie = gtk::Box::new(gtk::Orientation::Horizontal, 16);
    let explicacion = nota("Si cierra esta ventana, TramiteSGD sigue activo. Para volver a verla, ábralo otra vez.");
    explicacion.set_max_width_chars(34);
    explicacion.set_valign(gtk::Align::Center);
    pie.pack_start(&explicacion, true, true, 0);
    let app2 = app.clone();
    pie.pack_end(&boton("Salir de TramiteSGD", move || crate::elegir(&app2, "salir")), false, false, 0);
    todo.add(&pie);

    ventana.add(&todo);
    todo.show_all();
    ventana.connect_destroy(|_| PRINCIPAL.with(|a| *a.borrow_mut() = None));
    cerrar_con_escape(&ventana, |v| v.close());
    // Los atajos habituales de GNOME.
    let app2 = app.clone();
    ventana.connect_key_press_event(move |_, e| {
        let control = e.state() & gtk::accelerator_get_default_mod_mask() == gtk::gdk::ModifierType::CONTROL_MASK;
        let opcion = match e.keyval().to_unicode().map(|c| c.to_ascii_lowercase()) {
            Some(',') if control => "ajustes",
            Some('q') if control => "salir",
            _ => return gtk::glib::Propagation::Proceed,
        };
        crate::elegir(&app2, opcion);
        gtk::glib::Propagation::Stop
    });
    VentanaPrincipal { ventana, punto, estado, nota: nota_estado }
}

// ------------------------------------------------------------------- Configuración

pub fn abrir_ajustes(app: &AppHandle) {
    en_principal(app, |app| {
        let abierta = AJUSTES.with(|a| a.borrow().clone());
        let v = abierta.unwrap_or_else(|| {
            let v = Rc::new(crear_ajustes(ajustes::leer(app).actualizaciones.disponible));
            AJUSTES.with(|a| *a.borrow_mut() = Some(v.clone()));
            v
        });
        pintar_ajustes(app, &v, &ajustes::leer(app), true);
        v.ventana.show();
        v.ventana.present_with_time(gtk::current_event_time());
    });
}

pub fn refrescar_ajustes(app: &AppHandle) {
    en_principal(app, |app| {
        if let Some(v) = AJUSTES.with(|a| a.borrow().clone()) {
            pintar_ajustes(app, &v, &ajustes::leer(app), false);
        }
    });
}

pub fn mostrar_error(app: &AppHandle, texto: String) {
    en_principal(app, move |app| {
        if let Some(v) = AJUSTES.with(|a| a.borrow().clone()) {
            // El interruptor vuelve al valor guardado.
            pintar_ajustes(app, &v, &ajustes::leer(app), true);
            v.texto_error.set_text(&format!("No se pudo guardar el cambio: {texto}"));
            v.error.show();
        }
    });
}

const PESTANAS: [&str; 4] = ["General", "Documentos", "Servidores", "Actualizaciones"];

fn crear_ajustes(con_actualizaciones: bool) -> VentanaAjustes {
    let ventana = ventana("Configuración de TramiteSGD", 600, 218);
    let todo = gtk::Box::new(gtk::Orientation::Vertical, 0);

    let error = gtk::InfoBar::new();
    error.set_message_type(gtk::MessageType::Error);
    error.set_show_close_button(true);
    let texto_error = etiqueta("");
    texto_error.show();
    error.content_area().add(&texto_error);
    error.set_no_show_all(true);
    error.connect_response(|b, _| b.hide());

    // Las pestañas van en la barra de título, en lugar del nombre, como en GNOME.
    let pila = gtk::Stack::new();
    let paginas = PESTANAS[..if con_actualizaciones { 4 } else { 3 }]
        .iter()
        .map(|nombre| {
            let (desplazable, contenido) = pagina();
            pila.add_titled(&desplazable, nombre, nombre);
            contenido
        })
        .collect();
    let selector = gtk::StackSwitcher::new();
    selector.set_stack(Some(&pila));
    selector.show();
    if let Some(barra) = ventana.titlebar().and_then(|b| b.downcast::<gtk::HeaderBar>().ok()) {
        barra.set_custom_title(Some(&selector));
    }

    todo.pack_start(&error, false, false, 0);
    todo.pack_start(&pila, true, true, 0);
    ventana.add(&todo);
    todo.show_all();
    ventana.connect_destroy(|_| AJUSTES.with(|a| *a.borrow_mut() = None));
    cerrar_con_escape(&ventana, |v| v.close());
    VentanaAjustes { ventana, pila, paginas, pedida: Cell::new(0), error, texto_error, pintado: RefCell::default() }
}

fn cerrar_con_escape(v: &gtk::Window, accion: impl Fn(&gtk::Window) + 'static) {
    v.connect_key_press_event(move |v, e| {
        if e.keyval() == gtk::gdk::keys::constants::Escape {
            accion(v);
            return gtk::glib::Propagation::Stop;
        }
        gtk::glib::Propagation::Proceed
    });
}

/// Un grupo con título cuyas filas están en una tarjeta.
fn grupo(donde: &gtk::Box, titulo: &str) -> gtk::Box {
    if !titulo.is_empty() {
        let t = etiqueta(titulo);
        clase(&t, "tsgd-grupo");
        t.set_margin_top(12);
        donde.add(&t);
    }
    let tarjeta = gtk::Box::new(gtk::Orientation::Vertical, 0);
    clase(&tarjeta, "tsgd-tarjeta");
    donde.add(&tarjeta);
    tarjeta
}

/// Una fila: título, nota y, a la derecha, sus controles.
fn fila(tarjeta: &gtk::Box, titulo: &str, detalle: &str, controles: &[&gtk::Widget]) -> gtk::Label {
    if !tarjeta.children().is_empty() {
        tarjeta.add(&gtk::Separator::new(gtk::Orientation::Horizontal));
    }
    let f = gtk::Box::new(gtk::Orientation::Horizontal, 8);
    clase(&f, "tsgd-fila");
    let textos = gtk::Box::new(gtk::Orientation::Vertical, 2);
    textos.set_valign(gtk::Align::Center);
    if !titulo.is_empty() {
        textos.add(&etiqueta(titulo));
    }
    let n = nota(detalle);
    if !detalle.is_empty() {
        textos.add(&n);
    }
    f.pack_start(&textos, true, true, 0);
    for c in controles {
        f.pack_start(*c, false, false, 0);
    }
    tarjeta.add(&f);
    n
}

fn interruptor(app: &AppHandle, clave: &'static str, titulo: &str, activo: bool) -> gtk::Widget {
    let s = gtk::Switch::new();
    s.set_active(activo);
    s.set_valign(gtk::Align::Center);
    if let Some(a) = s.accessible() {
        a.set_name(titulo);
    }
    let app = app.clone();
    s.connect_active_notify(move |s| {
        ajustes::pedir(&app, "fijar".into(), json!({ "clave": clave, "valor": s.is_active() }));
    });
    s.upcast()
}

fn pedir(app: &AppHandle, orden: &'static str) -> impl Fn() + 'static {
    let app = app.clone();
    move || ajustes::pedir(&app, orden.into(), json!({}))
}

/// Sin `todo`, solo si cambió algo que no sea un interruptor: así no se pierden el foco ni
/// la posición al pulsar uno.
fn pintar_ajustes(app: &AppHandle, v: &VentanaAjustes, a: &Ajustes, todo: bool) {
    let b = &a.actualizaciones;
    if b.pedida != 0 && v.pedida.replace(b.pedida) != b.pedida {
        v.pila.set_visible_child_name(PESTANAS[3]);
    }
    let actual = json!([a.carpeta, a.al_firmar, a.servidores, a.servidores_fijos, b.buscando, b.resultado]).to_string();
    if v.pintado.replace(actual.clone()) == actual && !todo {
        return;
    }
    for hijo in v.paginas.iter().flat_map(|c| c.children()) {
        // `destroy` y no `remove`: los controles guardan una copia de la aplicación.
        unsafe { hijo.destroy() };
    }

    let g = grupo(&v.paginas[0], "");
    let t = "Abrir al iniciar sesión";
    fila(&g, t, "TramiteSGD se abre igualmente cuando el SGD lo necesita.",
        &[&interruptor(app, "abrir_al_iniciar", t, a.abrir_al_iniciar)]);
    let t = "Avisar cuando algo falla";
    fila(&g, t, "Muestra una notificación si no se pudo descargar, subir o conectar.",
        &[&interruptor(app, "notificar_errores", t, a.notificar_errores)]);

    let g = grupo(&v.paginas[1], "");
    let ruta = fila(&g, "Carpeta de documentos", &a.carpeta, &[
        boton("Mostrar", pedir(app, "mostrar_carpeta")).upcast_ref(),
        boton("Cambiar…", pedir(app, "elegir_carpeta")).upcast_ref(),
    ]);
    ruta.set_line_wrap(false);
    ruta.set_ellipsize(gtk::pango::EllipsizeMode::Start);
    ruta.set_tooltip_text(Some(&a.carpeta));
    if a.carpeta_personalizada {
        fila(&g, "", "Está usando una carpeta elegida por usted.",
            &[boton("Usar la predeterminada", pedir(app, "carpeta_predeterminada")).upcast_ref()]);
    }
    let lista = gtk::ComboBoxText::new();
    lista.set_valign(gtk::Align::Center);
    lista.append(Some("abrir"), "Descargar el PDF y abrirlo");
    lista.append(Some("nada"), "Solo descargar el PDF");
    if a.al_firmar == "comando" {
        lista.append(Some("comando"), "Usar el firmador configurado");
    }
    lista.set_active_id(Some(a.al_firmar));
    let app2 = app.clone();
    lista.connect_changed(move |l| {
        if let Some(valor) = l.active_id().filter(|v| v != "comando") {
            ajustes::pedir(&app2, "fijar".into(), json!({ "clave": "al_firmar", "valor": valor.as_str() }));
        }
    });
    fila(&g, "Al pulsar “Firmar” en el SGD", "El SGD genera el PDF y TramiteSGD lo descarga.", &[lista.upcast_ref()]);

    let g = grupo(&v.paginas[2], "");
    let t = "Preguntar antes de conectar con un servidor nuevo";
    fila(&g, t, "Si lo desactiva, solo se usarán los servidores de esta lista.",
        &[&interruptor(app, "confirmar_servidores_nuevos", t, a.confirmar_servidores_nuevos)]);
    for s in &a.servidores_fijos {
        fila(&g, s, "Permitido en el archivo de configuración", &[]);
    }
    for s in &a.servidores {
        let (app2, servidor) = (app.clone(), s.clone());
        let b = boton("Quitar", move || {
            ajustes::pedir(&app2, "quitar_servidor".into(), json!({ "servidor": servidor }));
        });
        fila(&g, s, "Aprobado por usted", &[b.upcast_ref()]);
    }
    if a.servidores.is_empty() && a.servidores_fijos.is_empty() {
        fila(&g, "", "Todavía no ha aprobado ningún servidor.", &[]);
    }
    v.paginas[2].add(&nota("Si quita un servidor, TramiteSGD volverá a preguntar la próxima vez que se conecte."));

    if let Some(pagina) = v.paginas.get(3) {
        let g = grupo(pagina, "");
        let t = "Buscar actualizaciones automáticamente";
        fila(&g, t, "Al iniciar TramiteSGD y una vez al día.",
            &[&interruptor(app, "buscar_actualizaciones", t, b.automatica)]);
        let buscar = boton(if b.buscando { "Buscando…" } else { "Buscar ahora" }, pedir(app, "buscar_ahora"));
        buscar.set_sensitive(!b.buscando);
        fila(&g, &format!("TramiteSGD {}", a.version), &b.resultado, &[buscar.upcast_ref()]);
    }
    v.paginas.iter().for_each(|c| c.show_all());
}

// ----------------------------------------------------------------- Acerca de TramiteSGD

pub fn abrir_licencias(app: &AppHandle) {
    en_principal(app, |app| {
        let v = LICENCIAS.with(|l| l.borrow().clone()).unwrap_or_else(|| {
            let v = crear_licencias(app, crate::licencias::leer(app));
            LICENCIAS.with(|l| *l.borrow_mut() = Some(v.clone()));
            v
        });
        v.present_with_time(gtk::current_event_time());
    });
}

/// La página que se desplaza: párrafos, tarjetas y listas, con los márgenes de Configuración.
fn pagina() -> (gtk::ScrolledWindow, gtk::Box) {
    let contenido = gtk::Box::new(gtk::Orientation::Vertical, 6);
    contenido.set_margin_start(20);
    contenido.set_margin_end(20);
    contenido.set_margin_top(12);
    contenido.set_margin_bottom(20);
    let desplazable = gtk::ScrolledWindow::new(gtk::Adjustment::NONE, gtk::Adjustment::NONE);
    desplazable.set_policy(gtk::PolicyType::Never, gtk::PolicyType::Automatic);
    desplazable.add(&contenido);
    (desplazable, contenido)
}

/// Una fila que lleva a otra página.
fn enlace_a(titulo: &str, detalle: &str, accion: impl Fn() + 'static) -> gtk::Button {
    fila_con_icono(titulo, detalle, &icono("go-next-symbolic"), accion)
}

fn fila_con_icono(
    titulo: &str,
    detalle: &str,
    imagen: &impl IsA<gtk::Widget>,
    accion: impl Fn() + 'static,
) -> gtk::Button {
    let textos = gtk::Box::new(gtk::Orientation::Vertical, 2);
    textos.set_valign(gtk::Align::Center);
    textos.add(&etiqueta(titulo));
    if !detalle.is_empty() {
        textos.add(&nota(detalle));
    }
    let contenido = gtk::Box::new(gtk::Orientation::Horizontal, 12);
    contenido.pack_start(&textos, true, true, 0);
    contenido.pack_end(imagen, false, false, 0);
    let b = gtk::Button::new();
    clase(&b, "tsgd-opcion");
    b.add(&contenido);
    b.connect_clicked(move |_| accion());
    b
}

/// Se abre en el navegador: un cuadro con una flecha que sale. Los temas de GTK 3 no lo traen.
fn icono_externo() -> gtk::DrawingArea {
    let a = gtk::DrawingArea::new();
    a.set_size_request(16, 16);
    a.set_valign(gtk::Align::Center);
    a.connect_draw(|a, c| {
        let color = a.style_context().color(a.state_flags());
        c.set_source_rgba(color.red(), color.green(), color.blue(), color.alpha());
        c.set_line_width(1.6);
        for linea in [
            &[(7.0, 3.5), (2.5, 3.5), (2.5, 13.5), (12.5, 13.5), (12.5, 9.0)][..],
            &[(9.5, 2.0), (14.0, 2.0), (14.0, 6.5)],
            &[(14.0, 2.0), (7.5, 8.5)],
        ] {
            c.new_sub_path();
            linea.iter().for_each(|&(x, y)| c.line_to(x, y));
        }
        let _ = c.stroke();
        gtk::glib::Propagation::Proceed
    });
    a
}

fn centrada(texto: &str) -> gtk::Label {
    let l = etiqueta(texto);
    l.set_xalign(0.5);
    l.set_justify(gtk::Justification::Center);
    l
}

/// Las páginas de “Acerca de TramiteSGD”. Cada una se abre desde otra, a la que se vuelve.
#[derive(Clone)]
struct Paginas {
    pila: gtk::Stack,
    barra: Option<gtk::HeaderBar>,
    volver: gtk::Button,
    /// Nombre y título de las anteriores a la que se ve.
    anteriores: Rc<RefCell<Vec<(String, String)>>>,
}

impl Paginas {
    fn titulo(&self) -> String {
        self.barra.as_ref().and_then(|b| b.title()).map(Into::into).unwrap_or_default()
    }

    fn ir(&self, nombre: &str, titulo: &str) {
        let actual = self.pila.visible_child_name().map(Into::into).unwrap_or_default();
        self.anteriores.borrow_mut().push((actual, self.titulo()));
        self.ver(nombre, titulo, gtk::StackTransitionType::SlideLeft);
    }

    /// `false` si ya es la primera.
    fn regresar(&self) -> bool {
        let anterior = self.anteriores.borrow_mut().pop();
        if let Some((nombre, titulo)) = &anterior {
            self.ver(nombre, titulo, gtk::StackTransitionType::SlideRight);
        }
        anterior.is_some()
    }

    fn ver(&self, nombre: &str, titulo: &str, transicion: gtk::StackTransitionType) {
        self.pila.set_visible_child_full(nombre, transicion);
        self.volver.set_visible(!self.anteriores.borrow().is_empty());
        if let Some(b) = &self.barra {
            b.set_title(Some(titulo));
        }
    }

    /// Un documento o un componente. Se crea en el momento.
    fn detalle(&self, titulo: &str, contenido: &impl IsA<gtk::Widget>) {
        // Uno por nivel: desde un documento se puede abrir otro y volver.
        let nombre = format!("detalle{}", self.anteriores.borrow().len());
        if let Some(anterior) = self.pila.child_by_name(&nombre) {
            self.pila.remove(&anterior);
        }
        contenido.show_all();
        self.pila.add_named(contenido, &nombre);
        self.ir(&nombre, titulo);
    }
}

fn crear_licencias(app: &AppHandle, datos: Licencias) -> gtk::Window {
    const ANCHO: i32 = 460;
    let v = ventana("Acerca de TramiteSGD", ANCHO, 520);
    let datos = Rc::new(datos);
    let volver = gtk::Button::from_icon_name(Some("go-previous-symbolic"), gtk::IconSize::Button);
    volver.set_tooltip_text(Some("Volver"));
    volver.set_no_show_all(true);
    let paginas = Paginas {
        pila: gtk::Stack::new(),
        barra: v.titlebar().and_then(|b| b.downcast::<gtk::HeaderBar>().ok()),
        volver,
        anteriores: Rc::default(),
    };
    if let Some(b) = &paginas.barra {
        b.pack_start(&paginas.volver);
    }
    let p = paginas.clone();
    paginas.volver.connect_clicked(move |_| {
        p.regresar();
    });

    let principal = pagina_acerca(app, &v, &datos, &paginas);
    paginas.pila.add_named(&pagina_licencia(&datos, &paginas), "licencia");
    paginas.pila.add_named(&pagina_componentes(app, &datos, &paginas), "componentes");
    v.add(&paginas.pila);
    paginas.pila.show_all();
    paginas.pila.set_visible_child_name("principal");
    // La primera página se ve entera, si cabe en la pantalla.
    let (_, alto) = principal.preferred_height_for_width(ANCHO);
    v.set_default_size(ANCHO, alto.min(alto_disponible()));

    let cerrar = |v: &gtk::Window| {
        LICENCIAS.with(|l| l.borrow_mut().take());
        unsafe { v.destroy() };
    };
    v.connect_delete_event(move |v, _| {
        cerrar(v);
        gtk::glib::Propagation::Stop
    });
    // Esc vuelve a la página anterior y, desde la primera, cierra.
    cerrar_con_escape(&v, move |v| {
        if !paginas.regresar() {
            cerrar(v);
        }
    });
    v
}

fn pagina_acerca(app: &AppHandle, v: &gtk::Window, datos: &Licencias, paginas: &Paginas) -> gtk::Box {
    let (desplazable, contenido) = pagina();
    paginas.pila.add_named(&desplazable, "principal");
    if let Some(imagen) = icono_aplicacion(v, 96) {
        contenido.add(&imagen);
    }
    let nombre = centrada("TramiteSGD");
    clase(&nombre, "tsgd-titulo");
    contenido.add(&nombre);
    let version = gtk::Label::new(Some(datos.version.trim_start_matches("Versión ")));
    clase(&version, "tsgd-version");
    version.set_halign(gtk::Align::Center);
    version.set_margin_bottom(6);
    contenido.add(&version);
    // El primero dice de qué proyecto es; los demás, los derechos de autor, van al final.
    for p in datos.proyecto.iter().take(1).chain([&datos.licencia]) {
        contenido.add(&centrada(p));
    }

    let g = grupo(&contenido, "");
    g.set_margin_top(10);
    let p = paginas.clone();
    g.add(&enlace_a("Licencia", "", move || p.ir("licencia", "Licencia")));
    if !datos.componentes.is_empty() {
        g.add(&gtk::Separator::new(gtk::Orientation::Horizontal));
        let (p, titulo) = (paginas.clone(), titulo_componentes(datos));
        g.add(&enlace_a(&titulo.clone(), "", move || p.ir("componentes", &titulo)));
    }
    g.add(&gtk::Separator::new(gtk::Orientation::Horizontal));
    let (app, direccion) = (app.clone(), datos.codigo_fuente.clone());
    g.add(&fila_con_icono("Código fuente", "", &icono_externo(), move || {
        ajustes::pedir(&app, "abrir_sitio".into(), json!({ "direccion": direccion }))
    }));
    for p in datos.proyecto.iter().skip(1) {
        let l = nota(p);
        l.set_xalign(0.5);
        l.set_margin_top(6);
        contenido.add(&l);
    }
    contenido
}

fn titulo_componentes(datos: &Licencias) -> String {
    format!("Componentes de terceros ({})", datos.componentes.len())
}

fn pagina_licencia(datos: &Rc<Licencias>, paginas: &Paginas) -> gtk::ScrolledWindow {
    let (desplazable, contenido) = pagina();
    for p in &datos.inicio {
        contenido.add(&etiqueta(p));
    }
    if !datos.resumen.is_empty() {
        let g = grupo(&contenido, "En resumen");
        let puntos = gtk::Box::new(gtk::Orientation::Vertical, 6);
        clase(&puntos, "tsgd-fila");
        for p in &datos.resumen {
            puntos.add(&etiqueta(&format!("• {p}")));
        }
        g.add(&puntos);
        contenido.add(&nota(&datos.nota_resumen));
    }
    if !datos.documentos.is_empty() {
        let g = grupo(&contenido, "Textos completos");
        for (i, d) in datos.documentos.iter().enumerate() {
            if i > 0 {
                g.add(&gtk::Separator::new(gtk::Orientation::Horizontal));
            }
            let (datos, paginas) = (datos.clone(), paginas.clone());
            g.add(&enlace_a(&d.titulo, "", move || abrir_documento(&datos, &paginas, i)));
        }
    }
    desplazable
}

fn abrir_documento(datos: &Rc<Licencias>, paginas: &Paginas, i: usize) {
    let Some(d) = datos.documentos.get(i) else { return };
    let Some(enlace) = &d.enlace else {
        paginas.detalle(&d.titulo, &texto_largo(&[&d.texto]));
        return;
    };
    // Los que tienen enlace son cortos: van en etiquetas, donde GTK sí los admite.
    let (desplazable, contenido) = pagina();
    let palabras = gtk::glib::markup_escape_text(&enlace.palabras);
    for parrafo in d.texto.split("\n\n") {
        let l = etiqueta("");
        let texto = gtk::glib::markup_escape_text(parrafo);
        l.set_markup(&texto.replacen(palabras.as_str(), &format!("<a href=\"documento\">{palabras}</a>"), 1));
        // El del enlace recibe el foco y, si se pudiera seleccionar, aparecería marcado entero.
        let con_enlace = parrafo.contains(&enlace.palabras);
        l.set_selectable(!con_enlace);
        l.set_can_focus(con_enlace);
        l.set_margin_bottom(6);
        let (datos, paginas, destino) = (datos.clone(), paginas.clone(), enlace.documento);
        l.connect_activate_link(move |_, _| {
            abrir_documento(&datos, &paginas, destino);
            gtk::glib::Propagation::Stop
        });
        contenido.add(&l);
    }
    paginas.detalle(&d.titulo, &desplazable);
}

fn pagina_componentes(app: &AppHandle, datos: &Rc<Licencias>, paginas: &Paginas) -> gtk::ScrolledWindow {
    let (desplazable, contenido) = pagina();
    contenido.add(&nota(&datos.nota_componentes));
    let buscar = gtk::SearchEntry::new();
    buscar.set_placeholder_text(Some("Buscar un componente o una licencia"));
    buscar.set_margin_bottom(6);
    contenido.add(&buscar);
    let g = grupo(&contenido, "");
    let filas = gtk::ListBox::new();
    filas.set_selection_mode(gtk::SelectionMode::None);
    filas.set_header_func(Some(Box::new(|fila: &gtk::ListBoxRow, antes: Option<&gtk::ListBoxRow>| {
        let raya = antes.map(|_| gtk::Separator::new(gtk::Orientation::Horizontal));
        fila.set_header(raya.as_ref());
    })));
    for (i, c) in datos.componentes.iter().enumerate() {
        let (app, datos, paginas) = (app.clone(), datos.clone(), paginas.clone());
        filas.add(&enlace_a(&c.nombre, &c.licencia, move || {
            paginas.detalle(&datos.componentes[i].nombre, &pagina_componente(&app, &datos, i));
        }));
    }
    let nada = nota("Ningún componente coincide con la búsqueda.");
    clase(&nada, "tsgd-fila");
    nada.show();
    filas.set_placeholder(Some(&nada));
    let (datos, buscar2) = (datos.clone(), buscar.clone());
    filas.set_filter_func(Some(Box::new(move |fila: &gtk::ListBoxRow| {
        let busca = buscar2.text().trim().to_lowercase();
        datos.componentes.get(fila.index() as usize).is_none_or(|c| {
            c.nombre.to_lowercase().contains(&busca) || c.licencia.to_lowercase().contains(&busca)
        })
    })));
    let filas2 = filas.clone();
    buscar.connect_search_changed(move |_| filas2.invalidate_filter());
    g.add(&filas);
    desplazable
}

/// Un hipervínculo que se abre en el navegador.
fn enlace_web(app: &AppHandle, direccion: &str) -> gtk::LinkButton {
    let b = gtk::LinkButton::new(direccion);
    b.set_halign(gtk::Align::Start);
    clase(&b, "tsgd-enlace");
    let (app, direccion) = (app.clone(), direccion.to_string());
    b.connect_activate_link(move |_| {
        ajustes::pedir(&app, "abrir_sitio".into(), json!({ "direccion": direccion }));
        gtk::glib::Propagation::Stop
    });
    b
}

fn pagina_componente(app: &AppHandle, datos: &Licencias, i: usize) -> gtk::Box {
    let c = &datos.componentes[i];
    let arriba = gtk::Box::new(gtk::Orientation::Vertical, 4);
    arriba.set_border_width(20);
    arriba.set_margin_bottom(0);
    arriba.add(&etiqueta(&format!("Licencia: {}", c.licencia)));
    if !c.autores.is_empty() {
        arriba.add(&etiqueta(&format!("Autores: {}", c.autores)));
    }
    if !c.sitio.is_empty() {
        arriba.add(&enlace_web(app, &c.sitio));
    }
    let textos: Vec<&str> = c.textos.iter().filter_map(|&t| datos.textos.get(t)).map(String::as_str).collect();
    let todo = gtk::Box::new(gtk::Orientation::Vertical, 0);
    todo.add(&arriba);
    todo.add(&gtk::Separator::new(gtk::Orientation::Horizontal));
    todo.pack_start(&texto_largo(&textos), true, true, 0);
    todo
}

/// Son textos de muchas páginas: `gtk::Label` se vuelve lento; `gtk::TextView` no.
fn texto_largo(textos: &[&str]) -> gtk::ScrolledWindow {
    let vista = gtk::TextView::new();
    vista.set_editable(false);
    vista.set_cursor_visible(false);
    vista.set_wrap_mode(gtk::WrapMode::WordChar);
    for poner in [gtk::TextView::set_left_margin, gtk::TextView::set_right_margin] {
        poner(&vista, 20);
    }
    vista.set_top_margin(16);
    vista.set_bottom_margin(20);
    if let Some(b) = vista.buffer() {
        b.set_text(&textos.join(SEPARADOR));
    }
    let desplazable = gtk::ScrolledWindow::new(gtk::Adjustment::NONE, gtk::Adjustment::NONE);
    desplazable.set_policy(gtk::PolicyType::Never, gtk::PolicyType::Automatic);
    desplazable.add(&vista);
    desplazable
}

// ------------------------------------------------------------- Actualización

#[cfg_attr(not(feature = "actualizador"), allow(dead_code))]
pub fn mostrar_actualizacion(app: &AppHandle) {
    en_principal(app, |app| {
        let Some(paso) = actualizar::paso(app) else { return };
        let abierta = ACTUALIZACION.with(|a| a.borrow().clone());
        let nueva = abierta.is_none();
        let v = abierta.unwrap_or_else(|| {
            let v = Rc::new(crear_actualizacion(app));
            ACTUALIZACION.with(|a| *a.borrow_mut() = Some(v.clone()));
            v
        });
        if let (Paso::Descarga { porcentaje: p @ 1.., .. }, Some(b)) = (&paso, &*v.barra.borrow()) {
            b.set_fraction(f64::from(*p) / 100.0);
            b.set_text(Some(&format!("{p} %")));
            return;
        }
        pintar_actualizacion(app, &v, &paso);
        v.ventana.show();
        if nueva || !matches!(paso, Paso::Descarga { .. }) {
            v.ventana.present_with_time(gtk::current_event_time());
        }
    });
}

#[cfg_attr(not(feature = "actualizador"), allow(dead_code))]
pub fn cerrar_actualizacion(app: &AppHandle) {
    en_principal(app, |_| {
        if let Some(v) = ACTUALIZACION.with(|a| a.borrow_mut().take()) {
            unsafe { v.ventana.destroy() };
        }
    });
}

fn crear_actualizacion(app: &AppHandle) -> VentanaActualizacion {
    let ventana = ventana("Actualizar TramiteSGD", 560, -1);
    ventana.set_resizable(false);
    let contenido = gtk::Box::new(gtk::Orientation::Vertical, 12);
    contenido.set_border_width(20);
    contenido.set_width_request(560);
    ventana.add(&contenido);
    contenido.show();
    let app2 = app.clone();
    ventana.connect_delete_event(move |_, _| {
        // La cierra `mas_tarde`, salvo que se esté instalando.
        actualizar::mas_tarde(&app2);
        gtk::glib::Propagation::Stop
    });
    let app2 = app.clone();
    cerrar_con_escape(&ventana, move |_| actualizar::mas_tarde(&app2));
    VentanaActualizacion { ventana, contenido, barra: RefCell::new(None) }
}

fn pintar_actualizacion(app: &AppHandle, v: &VentanaActualizacion, paso: &Paso) {
    let c = &v.contenido;
    *v.barra.borrow_mut() = None;
    for hijo in c.children() {
        unsafe { hijo.destroy() };
    }
    let titulo = |t: &str| {
        let l = etiqueta(t);
        clase(&l, "tsgd-titulo");
        c.add(&l);
    };
    let botones = gtk::Box::new(gtk::Orientation::Horizontal, 8);
    botones.set_margin_top(8);
    // El principal, a la derecha del todo, como en los cuadros de GNOME.
    let principal = |texto: &str, orden: &'static str| {
        let b = boton(texto, pedir(app, orden));
        clase(&b, "suggested-action");
        botones.pack_end(&b, false, false, 0);
        b.set_can_default(true);
        b
    };
    let secundario = |texto: &str, orden: &'static str| {
        botones.pack_end(&boton(texto, pedir(app, orden)), false, false, 0);
    };
    let mut foco = None;
    match paso {
        Paso::Nueva { version, actual, novedades } => {
            titulo("Hay una versión nueva");
            c.add(&etiqueta(&format!("TramiteSGD {version}. Usted tiene la {actual}.")));
            if !novedades.is_empty() {
                let texto = novedades.iter().map(|n| format!("•  {n}")).collect::<Vec<_>>().join("\n");
                let l = etiqueta(&texto);
                l.set_margin(12);
                l.set_valign(gtk::Align::Start);
                let s = gtk::ScrolledWindow::new(gtk::Adjustment::NONE, gtk::Adjustment::NONE);
                s.set_policy(gtk::PolicyType::Never, gtk::PolicyType::Automatic);
                s.set_max_content_height(220);
                s.set_min_content_height(if novedades.len() > 3 { 200 } else { -1 });
                s.set_propagate_natural_height(true);
                s.add(&l);
                let tarjeta = gtk::Box::new(gtk::Orientation::Vertical, 0);
                clase(&tarjeta, "tsgd-tarjeta");
                tarjeta.add(&s);
                let t = etiqueta("Novedades");
                clase(&t, "tsgd-grupo");
                c.add(&t);
                c.add(&tarjeta);
            }
            foco = Some(principal("Instalar ahora", "descargar"));
            secundario("Recordar más tarde", "mas_tarde");
            botones.pack_start(&boton("Ignorar esta versión", pedir(app, "ignorar")), false, false, 0);
        }
        Paso::Descarga { version, porcentaje } => {
            titulo("Descargando la actualización");
            c.add(&etiqueta(&format!("TramiteSGD {version}")));
            let b = gtk::ProgressBar::new();
            b.set_show_text(true);
            b.set_fraction(f64::from(*porcentaje) / 100.0);
            b.set_text(Some(&format!("{porcentaje} %")));
            c.add(&b);
            *v.barra.borrow_mut() = Some(b);
            secundario("Cancelar", "cancelar_descarga");
        }
        Paso::Lista { .. } => {
            titulo("La actualización está lista");
            c.add(&etiqueta(
                "TramiteSGD se cerrará y volverá a abrirse en unos segundos. La conexión con el SGD se interrumpirá.",
            ));
            if std::env::var_os("APPIMAGE").is_none() {
                c.add(&etiqueta("El sistema le pedirá la contraseña de administrador."));
            }
            foco = Some(principal("Actualizar", "instalar"));
            secundario("Más tarde", "mas_tarde");
        }
        Paso::Instalando { version } => {
            titulo("Instalando la actualización");
            let f = gtk::Box::new(gtk::Orientation::Horizontal, 12);
            let giro = gtk::Spinner::new();
            giro.start();
            f.add(&giro);
            f.add(&etiqueta(&format!("TramiteSGD {version}")));
            c.add(&f);
        }
        Paso::Fallo { texto } => {
            titulo("No se pudo actualizar");
            c.add(&etiqueta(texto));
            foco = Some(principal("Cerrar", "mas_tarde"));
        }
    }
    c.add(&botones);
    c.show_all();
    if let Some(b) = foco {
        b.grab_default();
        b.grab_focus();
    }
}
