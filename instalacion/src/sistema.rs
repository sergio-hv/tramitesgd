//! La parte propia de Windows: carpetas, registro, accesos directos y procesos.

use crate::archivos::{borrar_arbol, copiar};
use crate::{EJECUTABLE, IDENTIFICADOR, LICENCIAS, NOMBRE};
use std::io::Read;
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};
use windows::core::{w, Interface, HSTRING, PCWSTR, PWSTR};
use windows::Win32::Foundation::{CloseHandle, HANDLE};
use windows::Win32::Storage::EnhancedStorage::PKEY_AppUserModel_ID;
use windows::Win32::System::Com::StructuredStorage::PROPVARIANT;
use windows::Win32::System::Com::{
    CoCreateInstance, CoInitializeEx, IPersistFile, CLSCTX_INPROC_SERVER, COINIT_APARTMENTTHREADED,
};
use windows::Win32::System::Diagnostics::ToolHelp::{
    CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W, TH32CS_SNAPPROCESS,
};
use windows::Win32::System::Threading::{
    GetCurrentProcessId, OpenProcess, QueryFullProcessImageNameW, TerminateProcess, WaitForSingleObject,
    PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION, PROCESS_SYNCHRONIZE, PROCESS_TERMINATE,
};
use windows::Win32::UI::Shell::PropertiesSystem::IPropertyStore;
use windows::Win32::UI::Shell::{IShellLinkW, SHChangeNotify, ShellLink, SHCNE_ASSOCCHANGED, SHCNF_IDLIST};
use windows::Win32::UI::WindowsAndMessaging::{
    MessageBoxW, IDOK, IDYES, MB_ICONERROR, MB_ICONINFORMATION, MB_ICONQUESTION, MB_OK, MB_OKCANCEL, MB_YESNO,
};
use windows_registry::CURRENT_USER;

const DESINSTALAR: &str = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\TramiteSGD";
const INICIO: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
const INICIO_APROBADO: &str = r"Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run";
const NOTIFICACIONES: &str = r"Software\Microsoft\Windows\CurrentVersion\Notifications\Settings";
const PROTOCOLO: &str = r"Software\Classes\tramitedoc";
const SITIO: &str = "https://github.com/sergio-hv/tramitesgd";

type Resultado<T = ()> = Result<T, String>;

/// Lo que se instala. El instalador lo lleva dentro.
pub struct Paquete<'a> {
    pub version: &'a str,
    pub programa: &'a mut dyn Read,
    pub tamano: u64,
    pub licencias: &'a str,
}

/// `%LOCALAPPDATA%\Programs\TramiteSGD`
pub fn carpeta_programa() -> PathBuf {
    local().join("Programs").join(NOMBRE)
}

pub fn programa() -> PathBuf {
    carpeta_programa().join(EJECUTABLE)
}

/// Versión instalada, si la hay.
pub fn version_instalada() -> Option<String> {
    CURRENT_USER.open(DESINSTALAR).ok()?.get_string("DisplayVersion").ok()
}

fn local() -> PathBuf {
    dirs::data_local_dir().unwrap_or_else(std::env::temp_dir)
}

fn acceso_menu() -> Option<PathBuf> {
    Some(dirs::data_dir()?.join(r"Microsoft\Windows\Start Menu\Programs").join(format!("{NOMBRE}.lnk")))
}

fn acceso_escritorio() -> Option<PathBuf> {
    Some(dirs::desktop_dir()?.join(format!("{NOMBRE}.lnk")))
}

/// Instala o actualiza. `escritorio`: crear el acceso directo del escritorio.
///
/// Conserva siempre la configuración. Si `seguir` devuelve `false` mientras se copia,
/// deja todo como estaba.
pub fn instalar(
    paquete: Paquete,
    escritorio: bool,
    avance: &mut dyn FnMut(u8),
    seguir: &dyn Fn() -> bool,
) -> Resultado {
    let carpeta = carpeta_programa();
    let exe = programa();
    let nueva = !carpeta.exists();
    std::fs::create_dir_all(&carpeta).map_err(|e| format!("No se pudo crear {}: {e}", carpeta.display()))?;

    let anterior = carpeta_anterior(&carpeta);
    let mut cerrar = || {
        cerrar_programa(&exe);
        if let Some(a) = &anterior {
            cerrar_programa(&a.join(EJECUTABLE));
        }
    };
    if let Err(e) = copiar(paquete.programa, paquete.tamano, &exe, avance, seguir, &mut cerrar) {
        if nueva {
            let _ = std::fs::remove_dir(&carpeta);
        }
        return Err(format!("No se pudo copiar el programa: {e}"));
    }
    std::fs::write(carpeta.join(LICENCIAS), paquete.licencias).map_err(|e| e.to_string())?;

    if let Some(a) = &anterior {
        quitar_anterior(a);
    }
    registrar_programa(&exe, paquete.version, paquete.tamano).map_err(|e| format!("No se pudo registrar el programa: {e}"))?;
    registrar_protocolo(&exe).map_err(|e| format!("No se pudo registrar el protocolo del SGD: {e}"))?;
    if let Some(l) = acceso_menu() {
        crear_acceso(&l, &exe).map_err(|e| format!("No se pudo crear el acceso del menú Inicio: {e}"))?;
    }
    if let Some(l) = acceso_escritorio() {
        // Si ya existía, se actualiza: puede apuntar a la carpeta de otra versión.
        if escritorio || l.exists() {
            crear_acceso(&l, &exe).map_err(|e| format!("No se pudo crear el acceso del escritorio: {e}"))?;
        }
    }
    avisar_cambios();
    Ok(())
}

/// Abre TramiteSGD sin esperar a que termine.
pub fn abrir_programa() -> Resultado {
    std::process::Command::new(programa())
        .current_dir(carpeta_programa())
        .spawn()
        .map(|_| ())
        .map_err(|e| format!("No se pudo abrir TramiteSGD: {e}"))
}

/// Quita el programa y todo lo que creó para funcionar. No toca los documentos.
///
/// La llama el propio programa, así que su archivo está en uso: Windows no deja
/// borrarlo, pero sí moverlo. Se mueve a una carpeta temporal, que se borra al
/// terminar (véase [`borrar_al_salir`]). Devuelve esa carpeta.
pub fn desinstalar(configuracion: &Path, documentos: &Path, temporal: &Path) -> Resultado {
    let exe = programa();
    let _ = std::env::set_current_dir(std::env::temp_dir());
    cerrar_programa(&exe);

    // El programa se quita primero: si falla, todavía se puede volver a intentar.
    if exe.exists() && std::fs::remove_file(&exe).is_err() {
        std::fs::create_dir_all(temporal).map_err(|e| e.to_string())?;
        std::fs::rename(&exe, temporal.join(EJECUTABLE))
            .map_err(|e| format!("No se pudo quitar el programa: {e}"))?;
    }
    let _ = std::fs::remove_file(carpeta_programa().join(LICENCIAS));
    // Solo si quedó vacía: ahí no debería haber nada más.
    let _ = std::fs::remove_dir(carpeta_programa());

    // Configuración, registros y servidores aprobados.
    borrar_arbol(configuracion, Some(documentos));
    // Datos de las ventanas. WebView2 sigue usándolos unos segundos después de cerrar el
    // programa, así que se insiste hasta que los suelte.
    let ventanas = local().join(IDENTIFICADOR);
    let limite = Instant::now() + Duration::from_secs(20);
    while !borrar_arbol(&ventanas, Some(documentos)) && Instant::now() < limite {
        std::thread::sleep(Duration::from_millis(500));
    }
    if let Some(d) = dirs::data_dir() {
        borrar_arbol(&d.join(IDENTIFICADOR), Some(documentos));
    }

    for l in [acceso_menu(), acceso_escritorio()].into_iter().flatten() {
        let _ = std::fs::remove_file(l);
    }
    if protocolo_es_de(&exe) {
        let _ = CURRENT_USER.remove_tree(PROTOCOLO);
    }
    for clave in [INICIO, INICIO_APROBADO] {
        if let Ok(k) = CURRENT_USER.options().read().write().open(clave) {
            let _ = k.remove_value(NOMBRE);
        }
    }
    let _ = CURRENT_USER.remove_tree(format!(r"{NOTIFICACIONES}\{IDENTIFICADOR}"));
    // Lo último: mientras exista, se puede volver a desinstalar desde Configuración.
    let _ = CURRENT_USER.remove_tree(DESINSTALAR);
    avisar_cambios();
    Ok(())
}

/// Borra una carpeta temporal cuando este proceso termine. Un programa no puede borrar
/// su propio archivo mientras se ejecuta, así que lo hace el sistema unos segundos después.
pub fn borrar_al_salir(temporal: &Path) {
    use std::os::windows::process::CommandExt;
    const SIN_VENTANA: u32 = 0x0800_0000;
    if !temporal.starts_with(std::env::temp_dir()) || !temporal.exists() {
        return;
    }
    let orden = format!(
        r#"/D /C "for /L %i in (1,1,15) do (if exist "{0}" (ping -n 2 127.0.0.1 >nul & rd /S /Q "{0}" 2>nul))""#,
        temporal.display()
    );
    let _ = std::process::Command::new("cmd.exe")
        .raw_arg(orden)
        .current_dir(std::env::temp_dir())
        .creation_flags(SIN_VENTANA)
        .spawn();
}

// ---------------------------------------------------------------- registro

fn registrar_programa(exe: &Path, version: &str, tamano: u64) -> windows_registry::Result<()> {
    let ruta = exe.display().to_string();
    let _ = CURRENT_USER.remove_tree(DESINSTALAR);
    let k = CURRENT_USER.create(DESINSTALAR)?;
    k.set_string("DisplayName", NOMBRE)?;
    k.set_string("DisplayVersion", version)?;
    k.set_string("Publisher", "Sergio Haro Velasquez")?;
    k.set_string("DisplayIcon", format!("{ruta},0"))?;
    k.set_string("InstallLocation", carpeta_programa().display().to_string())?;
    k.set_string("UninstallString", format!("\"{ruta}\" --desinstalar"))?;
    k.set_string("QuietUninstallString", format!("\"{ruta}\" --desinstalar --silencio"))?;
    k.set_string("URLInfoAbout", SITIO)?;
    k.set_u32("EstimatedSize", (tamano / 1024) as u32)?;
    k.set_u32("NoModify", 1)?;
    k.set_u32("NoRepair", 1)?;

    // Si se abre al iniciar sesión, que apunte a la carpeta actual.
    fijar_inicio(exe)
}

/// Cambia el programa que se abre al iniciar sesión, si esa opción está activada.
fn fijar_inicio(exe: &Path) -> windows_registry::Result<()> {
    if let Ok(inicio) = CURRENT_USER.options().read().write().open(INICIO) {
        if inicio.get_string(NOMBRE).is_ok() {
            inicio.set_string(NOMBRE, format!("\"{}\"", exe.display()))?;
        }
    }
    Ok(())
}

/// Pone entre comillas la ruta de este programa en “Abrir al iniciar sesión”: el nombre del
/// usuario puede tener espacios.
pub fn entrecomillar_inicio() -> std::io::Result<()> {
    fijar_inicio(&std::env::current_exe()?).map_err(std::io::Error::from)
}

/// Lo mismo que registra la aplicación al abrirse, para que los enlaces del SGD
/// funcionen desde que termina la instalación.
fn registrar_protocolo(exe: &Path) -> windows_registry::Result<()> {
    let ruta = exe.display().to_string();
    let k = CURRENT_USER.create(PROTOCOLO)?;
    k.set_string("", format!("URL:{IDENTIFICADOR} protocol"))?;
    k.set_string("URL Protocol", "")?;
    CURRENT_USER.create(format!(r"{PROTOCOLO}\DefaultIcon"))?.set_string("", format!("{ruta},0"))?;
    CURRENT_USER
        .create(format!(r"{PROTOCOLO}\shell\open\command"))?
        .set_string("", format!("\"{ruta}\" \"%1\""))
}

/// El protocolo puede ser de otro cliente del SGD instalado después: ese no se toca.
fn protocolo_es_de(exe: &Path) -> bool {
    CURRENT_USER
        .open(format!(r"{PROTOCOLO}\shell\open\command"))
        .and_then(|k| k.get_string(""))
        .is_ok_and(|orden| orden.to_lowercase().contains(&exe.display().to_string().to_lowercase()))
}

// ---------------------------------------------------------- versión anterior

/// Carpeta de una versión instalada en otro sitio (la 0.1.0 iba en
/// `%LOCALAPPDATA%\TramiteSGD`).
fn carpeta_anterior(actual: &Path) -> Option<PathBuf> {
    let k = CURRENT_USER.open(DESINSTALAR).ok()?;
    let ruta = PathBuf::from(k.get_string("InstallLocation").ok()?.trim_matches('"'));
    let otra = ruta.is_absolute() && ruta != actual && ruta.join(EJECUTABLE).is_file();
    otra.then_some(ruta)
}

/// Quita solo los archivos que puso la versión anterior. Su configuración se conserva.
fn quitar_anterior(carpeta: &Path) {
    for f in [EJECUTABLE, "uninstall.exe"] {
        let _ = std::fs::remove_file(carpeta.join(f));
    }
    let _ = std::fs::remove_dir(carpeta);
    let _ = CURRENT_USER.remove_tree(r"Software\github\TramiteSGD");
    let vacia = CURRENT_USER.open(r"Software\github").is_ok_and(|k| {
        k.keys().is_ok_and(|mut c| c.next().is_none()) && k.values().is_ok_and(|mut v| v.next().is_none())
    });
    if vacia {
        let _ = CURRENT_USER.remove_tree(r"Software\github");
    }
}

// ------------------------------------------------------------------ sistema

fn crear_acceso(enlace: &Path, exe: &Path) -> windows::core::Result<()> {
    unsafe {
        // Si el hilo ya usa COM, basta con lo que haya.
        let _ = CoInitializeEx(None, COINIT_APARTMENTTHREADED);
        let l: IShellLinkW = CoCreateInstance(&ShellLink, None, CLSCTX_INPROC_SERVER)?;
        l.SetPath(&HSTRING::from(exe.as_os_str()))?;
        l.SetWorkingDirectory(&HSTRING::from(carpeta_programa().as_os_str()))?;
        l.SetDescription(w!("Cliente del Sistema de Gestión Documental (SGD)"))?;
        l.SetIconLocation(&HSTRING::from(exe.as_os_str()), 0)?;
        // Windows asocia las notificaciones con el acceso directo por este identificador.
        let p: IPropertyStore = l.cast()?;
        p.SetValue(&PKEY_AppUserModel_ID, &PROPVARIANT::from(IDENTIFICADOR))?;
        p.Commit()?;
        l.cast::<IPersistFile>()?.Save(&HSTRING::from(enlace.as_os_str()), true)
    }
}

/// Le dice al Explorador que cambiaron el protocolo y los íconos.
fn avisar_cambios() {
    unsafe { SHChangeNotify(SHCNE_ASSOCCHANGED, SHCNF_IDLIST, None, None) }
}

/// Cierra TramiteSGD si está abierto: primero se lo pide y, si no responde, lo termina.
fn cerrar_programa(exe: &Path) {
    let procesos = abiertos(exe);
    if procesos.is_empty() {
        return;
    }
    if let Ok(mut c) = std::process::Command::new(exe).arg("--salir").spawn() {
        let limite = Instant::now() + Duration::from_secs(4);
        while Instant::now() < limite && !abiertos(exe).is_empty() {
            std::thread::sleep(Duration::from_millis(100));
        }
        let _ = c.try_wait();
    }
    for id in abiertos(exe) {
        unsafe {
            if let Ok(h) = OpenProcess(PROCESS_TERMINATE | PROCESS_SYNCHRONIZE, false, id) {
                let _ = TerminateProcess(h, 0);
                WaitForSingleObject(h, 3000);
                let _ = CloseHandle(h);
            }
        }
    }
}

/// Procesos que se ejecutan desde `exe`, salvo este.
fn abiertos(exe: &Path) -> Vec<u32> {
    let buscado = exe.display().to_string().to_lowercase();
    let mut lista = Vec::new();
    unsafe {
        let Ok(foto) = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0) else {
            return lista;
        };
        let mut p = PROCESSENTRY32W { dwSize: size_of::<PROCESSENTRY32W>() as u32, ..Default::default() };
        let mut hay = Process32FirstW(foto, &mut p).is_ok();
        while hay {
            let id = p.th32ProcessID;
            if id != GetCurrentProcessId() && ruta_de(id).is_some_and(|r| r.to_lowercase() == buscado) {
                lista.push(id);
            }
            hay = Process32NextW(foto, &mut p).is_ok();
        }
        let _ = CloseHandle(foto);
    }
    lista
}

unsafe fn ruta_de(id: u32) -> Option<String> {
    let h: HANDLE = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, id).ok()?;
    let mut texto = [0u16; 1024];
    let mut n = texto.len() as u32;
    let r = QueryFullProcessImageNameW(h, PROCESS_NAME_WIN32, PWSTR(texto.as_mut_ptr()), &mut n);
    let _ = CloseHandle(h);
    r.ok()?;
    Some(String::from_utf16_lossy(&texto[..n as usize]))
}

// ------------------------------------------------------------------- avisos

// Avisos del sistema, para cuando no se pueden mostrar las ventanas (falta WebView2).

pub fn avisar(titulo: &str, texto: &str, es_error: bool) {
    let icono = if es_error { MB_ICONERROR } else { MB_ICONINFORMATION };
    unsafe { MessageBoxW(None, &HSTRING::from(texto), &HSTRING::from(titulo), MB_OK | icono) };
}

pub fn preguntar(titulo: &str, texto: &str) -> bool {
    unsafe {
        MessageBoxW(None, &HSTRING::from(texto), &HSTRING::from(titulo), MB_OKCANCEL | MB_ICONQUESTION) == IDOK
    }
}

/// Falta WebView2, el componente de Windows que muestra las ventanas. Viene con
/// Windows 11 y con casi todos los Windows 10.
pub fn ofrecer_webview2(titulo: &str) {
    let texto = "Falta un componente de Windows: Microsoft Edge WebView2.\n\n\
                 Es gratuito y lo ofrece Microsoft. Instálelo y vuelva a abrir este programa.\n\n\
                 ¿Abrir la página de descarga?";
    let si = unsafe {
        MessageBoxW(None, &HSTRING::from(texto), &HSTRING::from(titulo), MB_YESNO | MB_ICONINFORMATION) == IDYES
    };
    if si {
        abrir_con_el_sistema("https://developer.microsoft.com/microsoft-edge/webview2/");
    }
}

/// Abre una dirección o un archivo con su programa predeterminado.
pub fn abrir_con_el_sistema(que: &str) {
    use windows::Win32::UI::Shell::ShellExecuteW;
    use windows::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;
    unsafe {
        ShellExecuteW(None, w!("open"), &HSTRING::from(que), PCWSTR::null(), PCWSTR::null(), SW_SHOWNORMAL);
    }
}
