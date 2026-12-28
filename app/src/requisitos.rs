//! Lo que Linux puede no tener: un sitio donde mostrar el ícono de la bandeja.

use nucleo::registrar;

const VIGIA: &str = "org.kde.StatusNotifierWatcher";

fn preguntar() -> Result<bool, zbus::Error> {
    let bus = zbus::blocking::Connection::session()?;
    let r = bus.call_method(
        Some("org.freedesktop.DBus"),
        "/org/freedesktop/DBus",
        Some("org.freedesktop.DBus"),
        "NameHasOwner",
        &(VIGIA,),
    )?;
    r.body().deserialize()
}

/// ¿El escritorio muestra íconos de bandeja? GNOME solo lo hace con una extensión. Si no
/// se puede saber, se supone que no: es mejor una ventana de más que ningún control.
pub fn hay_bandeja() -> bool {
    preguntar().unwrap_or_else(|e| {
        registrar!("No se pudo comprobar la bandeja del sistema: {e}");
        false
    })
}
