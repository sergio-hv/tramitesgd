//! Datos del equipo que se informan al SGD en la respuesta a `CONEXION`.

use crate::mensajes::DatosMaquina;
use std::net::UdpSocket;
use std::path::Path;

pub fn nombre_equipo() -> String {
    gethostname::gethostname().to_string_lossy().into_owned()
}

pub fn usuario() -> String {
    whoami::username()
}

/// IPv4 local de la interfaz de salida. Conectar un socket UDP no envía paquetes;
/// solo hace que el sistema elija la interfaz.
pub fn ip_local() -> String {
    UdpSocket::bind("0.0.0.0:0")
        .and_then(|s| {
            s.connect("192.0.2.1:9")?;
            s.local_addr()
        })
        .map(|a| a.ip().to_string())
        .unwrap_or_else(|_| "NO_OK".into())
}

pub fn datos(sw_firma: Option<String>, ruta_principal: &Path) -> DatosMaquina {
    DatosMaquina {
        nombre_pc: nombre_equipo(),
        usu_pc: usuario(),
        ip_pc: ip_local(),
        sw_firma,
        ruta_principal: ruta_principal.to_string_lossy().into_owned(),
    }
}
