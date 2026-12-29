use crate::actualizar::{self, Paso};
use crate::ajustes::{self, Ajustes};
use gtk::prelude::*;
use nucleo::licencias::Licencias;
use nucleo::registrar;
use serde_json::json;
use std::cell::{Cell, RefCell};
use std::rc::Rc;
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
    contenido: gtk::Box,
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
fn icono_aplicacion(ventana: &gtk::Window) -> Option<gtk::Image> {
    let escala = ventana.scale_factor();
    let s = gtk::gdk_pixbuf::Pixbuf::from_read(std::io::Cursor::new(include_bytes!("../../icons/128x128.png")))
        .ok()?
        .scale_simple(64 * escala, 64 * escala, gtk::gdk_pixbuf::InterpType::Bilinear)?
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
    if let Some(imagen) = icono_aplicacion(&ventana) {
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
            let v = Rc::new(crear_ajustes());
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

fn crear_ajustes() -> VentanaAjustes {
    let ventana = ventana("Configuración de TramiteSGD", 600, 690);
    let todo = gtk::Box::new(gtk::Orientation::Vertical, 0);

    let error = gtk::InfoBar::new();
    error.set_message_type(gtk::MessageType::Error);
    error.set_show_close_button(true);
    let texto_error = etiqueta("");
    texto_error.show();
    error.content_area().add(&texto_error);
    error.set_no_show_all(true);
    error.connect_response(|b, _| b.hide());

    let (desplazable, contenido) = pagina();

    todo.pack_start(&error, false, false, 0);
    todo.pack_start(&desplazable, true, true, 0);
    ventana.add(&todo);
    todo.show_all();
    ventana.connect_destroy(|_| AJUSTES.with(|a| *a.borrow_mut() = None));
    cerrar_con_escape(&ventana, |v| v.close());
    VentanaAjustes { ventana, contenido, error, texto_error, pintado: RefCell::default() }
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
    let t = etiqueta(titulo);
    clase(&t, "tsgd-grupo");
    t.set_margin_top(12);
    let tarjeta = gtk::Box::new(gtk::Orientation::Vertical, 0);
    clase(&tarjeta, "tsgd-tarjeta");
    donde.add(&t);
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
    let actual = json!([a.carpeta, a.al_firmar, a.servidores, a.servidores_fijos, b.buscando, b.resultado]).to_string();
    if v.pintado.replace(actual.clone()) == actual && !todo {
        return;
    }
    let c = &v.contenido;
    for hijo in c.children() {
        // `destroy` y no `remove`: los controles guardan una copia de la aplicación.
        unsafe { hijo.destroy() };
    }

    let g = grupo(c, "General");
    let t = "Abrir al iniciar sesión";
    fila(&g, t, "TramiteSGD se abre igualmente cuando el SGD lo necesita.",
        &[&interruptor(app, "abrir_al_iniciar", t, a.abrir_al_iniciar)]);
    let t = "Avisar cuando algo falla";
    fila(&g, t, "Muestra una notificación si no se pudo descargar, subir o conectar.",
        &[&interruptor(app, "notificar_errores", t, a.notificar_errores)]);

    let g = grupo(c, "Documentos");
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

    let g = grupo(c, "Servidores del SGD");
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
    c.add(&nota("Si quita un servidor, TramiteSGD volverá a preguntar la próxima vez que se conecte."));

    if b.disponible {
        let g = grupo(c, "Actualizaciones");
        let t = "Buscar actualizaciones automáticamente";
        fila(&g, t, "Al iniciar TramiteSGD y una vez al día.",
            &[&interruptor(app, "buscar_actualizaciones", t, b.automatica)]);
        let buscar = boton(if b.buscando { "Buscando…" } else { "Buscar ahora" }, pedir(app, "buscar_ahora"));
        buscar.set_sensitive(!b.buscando);
        fila(&g, &format!("TramiteSGD {}", a.version), &b.resultado, &[buscar.upcast_ref()]);
    }
    c.show_all();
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
    let textos = gtk::Box::new(gtk::Orientation::Vertical, 2);
    textos.add(&etiqueta(titulo));
    if !detalle.is_empty() {
        textos.add(&nota(detalle));
    }
    let contenido = gtk::Box::new(gtk::Orientation::Horizontal, 12);
    contenido.pack_start(&textos, true, true, 0);
    contenido.pack_end(&icono("go-next-symbolic"), false, false, 0);
    let b = gtk::Button::new();
    clase(&b, "tsgd-opcion");
    b.add(&contenido);
    b.connect_clicked(move |_| accion());
    b
}

fn crear_licencias(app: &AppHandle, datos: Licencias) -> gtk::Window {
    let v = ventana("Acerca de TramiteSGD", 620, 690);
    let datos = Rc::new(datos);
    let paginas = gtk::Stack::new();
    paginas.set_transition_type(gtk::StackTransitionType::SlideLeftRight);
    let (lista, contenido) = pagina();
    paginas.add_named(&lista, "lista");

    let barra = v.titlebar().and_then(|b| b.downcast::<gtk::HeaderBar>().ok());
    let volver = gtk::Button::from_icon_name(Some("go-previous-symbolic"), gtk::IconSize::Button);
    volver.set_tooltip_text(Some("Volver"));
    volver.set_no_show_all(true);
    if let Some(b) = &barra {
        b.pack_start(&volver);
    }

    // Muestra la página de un documento o de un componente, que se crea en el momento.
    let abrir = {
        let (paginas, barra, volver) = (paginas.clone(), barra.clone(), volver.clone());
        Rc::new(move |titulo: &str, detalle: gtk::Widget| {
            if let Some(anterior) = paginas.child_by_name("detalle") {
                paginas.remove(&anterior);
            }
            detalle.show_all();
            paginas.add_named(&detalle, "detalle");
            paginas.set_visible_child_name("detalle");
            volver.show();
            if let Some(b) = &barra {
                b.set_title(Some(titulo));
            }
        })
    };
    let regresar = {
        let (paginas, barra, volver) = (paginas.clone(), barra.clone(), volver.clone());
        Rc::new(move || {
            paginas.set_visible_child_name("lista");
            volver.hide();
            if let Some(b) = &barra {
                b.set_title(Some("Acerca de TramiteSGD"));
            }
        })
    };
    let r = regresar.clone();
    volver.connect_clicked(move |_| r());

    let arriba = gtk::Box::new(gtk::Orientation::Horizontal, 16);
    if let Some(imagen) = icono_aplicacion(&v) {
        arriba.add(&imagen);
    }
    let textos = gtk::Box::new(gtk::Orientation::Vertical, 4);
    let nombre = etiqueta("TramiteSGD");
    clase(&nombre, "tsgd-titulo");
    textos.add(&nombre);
    textos.add(&nota(&datos.version));
    for p in &datos.proyecto {
        textos.add(&etiqueta(p));
    }
    let codigo = gtk::Box::new(gtk::Orientation::Horizontal, 4);
    codigo.add(&gtk::Label::new(Some("Código fuente:")));
    codigo.add(&enlace_web(app, &datos.codigo_fuente));
    textos.add(&codigo);
    arriba.pack_start(&textos, true, true, 0);
    contenido.add(&arriba);
    let licencia = etiqueta("Licencia");
    clase(&licencia, "tsgd-subtitulo");
    licencia.set_margin_top(12);
    contenido.add(&licencia);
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
            let (datos, abrir) = (datos.clone(), abrir.clone());
            g.add(&enlace_a(&d.titulo, "", move || {
                let d = &datos.documentos[i];
                abrir(&d.titulo, texto_largo(&[&d.texto]).upcast());
            }));
        }
    }
    if !datos.componentes.is_empty() {
        let g = grupo(&contenido, &format!("Componentes de terceros ({})", datos.componentes.len()));
        let buscar = gtk::SearchEntry::new();
        buscar.set_placeholder_text(Some("Buscar un componente o una licencia"));
        contenido.add(&nota(&datos.nota_componentes));
        contenido.add(&buscar);
        // La nota y la búsqueda van entre el título y la lista.
        contenido.reorder_child(&g, -1);
        let filas = gtk::ListBox::new();
        filas.set_selection_mode(gtk::SelectionMode::None);
        filas.set_header_func(Some(Box::new(|fila: &gtk::ListBoxRow, antes: Option<&gtk::ListBoxRow>| {
            let raya = antes.map(|_| gtk::Separator::new(gtk::Orientation::Horizontal));
            fila.set_header(raya.as_ref());
        })));
        for (i, c) in datos.componentes.iter().enumerate() {
            let (app, datos, abrir) = (app.clone(), datos.clone(), abrir.clone());
            filas.add(&enlace_a(&c.nombre, &c.licencia, move || {
                let c = &datos.componentes[i];
                abrir(&c.nombre, pagina_componente(&app, &datos, i).upcast());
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
    }

    v.add(&paginas);
    paginas.show_all();
    let cerrar = |v: &gtk::Window| {
        LICENCIAS.with(|l| l.borrow_mut().take());
        unsafe { v.destroy() };
    };
    v.connect_delete_event(move |v, _| {
        cerrar(v);
        gtk::glib::Propagation::Stop
    });
    // Esc vuelve a la lista y, desde ella, cierra.
    cerrar_con_escape(&v, move |v| {
        if paginas.visible_child_name().as_deref() == Some("detalle") { regresar() } else { cerrar(v) }
    });
    v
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
