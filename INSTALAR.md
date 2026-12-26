# Instalar TramiteSGD

Descargue el instalador de su sistema desde la sección
[Releases](https://github.com/sergio-hv/tramitesgd/releases) del repositorio:

- **macOS** (Apple Silicon e Intel, macOS 11 o posterior): `TramiteSGD_<versión>_universal.dmg`
- **Windows** (x64): `TramiteSGD_<versión>_x64-setup.exe`
- **Windows** (ARM): `TramiteSGD_<versión>_arm64-setup.exe`. Si no sabe cuál de los dos
  elegir, descargue el de x64: es el de la gran mayoría de equipos
- **Linux** (x64 y ARM de 64 bits): `.deb` (Ubuntu, Debian, Linux Mint, Pop!_OS, Zorin, elementary OS),
  `.rpm` (Fedora 40 o posterior, openSUSE) o `.AppImage` (cualquier otra distribución)
- **Android** (Android 13 o posterior, procesadores ARM de 64 bits): `TramiteSGD_<versión>_android.apk`
- **iPhone y iPad** (iOS 18 o posterior; hay que firmarlo para instalarlo, ver más abajo):
  `TramiteSGD_<versión>_ios_sin-firmar.ipa`

---

## macOS

1. Abra el `.dmg` y arrastre **TramiteSGD** a **Aplicaciones**.
2. Abra TramiteSGD. Como la aplicación aún no está firmada por Apple, la primera vez
   aparece una advertencia de que no se puede verificar el desarrollador. Ciérrela con
   **“Listo”**.
3. Vaya a **Configuración del Sistema → Privacidad y seguridad**. Al final de la página
   aparece “Se bloqueó TramiteSGD…” con el botón **“Abrir igualmente”**. Púlselo y
   confirme con su contraseña.
4. A partir de ahí se abre normalmente. Aparecerá el ícono de documento en la barra de
   menú.

Desde macOS 15 (Sequoia), la opción de clic derecho → “Abrir” ya no sirve para esto:
hay que pasar por Privacidad y seguridad.

## Windows

1. Ejecute el `-setup.exe`. No pide permisos de administrador: se instala para su
   usuario.
2. Como el instalador no está firmado, Windows puede mostrar la pantalla azul
   **“Windows protegió su PC”**. Pulse **“Más información”** y luego **“Ejecutar de
   todas formas”**.

Para evitar esa pantalla: antes de abrir el instalador, haga clic derecho en el archivo
→ **Propiedades** → en la pestaña General, marque **“Desbloquear”** → **Aceptar**.

Si ya tiene instalado otro cliente del SGD, Windows usará esta versión para su usuario.

**Si Windows lo bloquea sin opción de continuar:**

- En algunas instalaciones nuevas de Windows 11, el **Control inteligente de
  aplicaciones** bloquea los programas sin firma. Se desactiva en **Seguridad de
  Windows → Control de aplicaciones y navegador**, pero después no se puede volver a
  activar sin reinstalar Windows.
- En equipos institucionales con políticas que solo permiten programas aprobados, hay
  que pedir la autorización al área de informática.

## Linux

### `.deb` (Ubuntu, Debian y derivadas)

Abra el archivo con doble clic e instálelo desde el Centro de aplicaciones, o por
Terminal:

```sh
sudo apt install ./TramiteSGD_<versión>_amd64.deb   # x64
sudo apt install ./TramiteSGD_<versión>_arm64.deb   # ARM
```

Use `apt install ./archivo` y no `dpkg -i`, para que se instalen las dependencias.
Para desinstalar: `sudo apt remove tramite-sgd`

### `.rpm` (Fedora y openSUSE)

Abra el archivo con doble clic (GNOME Software o YaST), o por Terminal:

```sh
sudo dnf install ./TramiteSGD-<versión>-1.x86_64.rpm      # Fedora
sudo zypper install ./TramiteSGD-<versión>-1.x86_64.rpm   # openSUSE
```

En equipos ARM, el nombre del archivo termina en `aarch64.rpm`.

Para desinstalar: `sudo dnf remove tramite-sgd` o `sudo zypper remove tramite-sgd`

### `.AppImage` (otras distribuciones)

Es un solo archivo que se ejecuta sin instalar.

1. Guárdelo en una ubicación fija, por ejemplo `~/Aplicaciones/`. **No lo mueva
   después:** el enlace `Tramitedoc:` queda asociado a esa ruta.
2. Dele permiso de ejecución: clic derecho → **Propiedades → Permisos** → **“Permitir
   ejecutar el archivo como programa”**, o por Terminal: `chmod +x TramiteSGD_*.AppImage`
3. Ábralo una vez para que registre el enlace `Tramitedoc:`.

Si no arranca en Ubuntu 22.04 o posterior, falta la biblioteca FUSE 2:
`sudo apt install libfuse2t64` (Ubuntu 24.04 o posterior) o `sudo apt install libfuse2`
(Ubuntu 22.04).

Para desinstalar: borre el archivo y `~/.local/share/applications/tramitesgd-handler.desktop`.

### Ícono en la bandeja

Ubuntu, KDE, Cinnamon y XFCE lo muestran sin configurar nada. En Fedora y otras
distribuciones con GNOME, active la extensión **“AppIndicator and KStatusNotifierItem
Support”** desde la aplicación Extensiones o en extensions.gnome.org.

### Configuración y registros

La configuración está en `~/.config/TramiteSGD/config.toml` y los registros en
`~/.config/TramiteSGD/logs/`.

## Android

1. Descargue el `.apk` en el teléfono y ábralo.
2. Si Android lo pide, permita instalar aplicaciones de origen desconocido para la
   aplicación con la que lo abrió (el navegador o el gestor de archivos). Si Google
   Play Protect muestra un aviso, elija instalar de todas formas.
3. Al abrir TramiteSGD por primera vez, indique la dirección de la página de inicio de
   sesión del SGD de su entidad.
4. Cuando lo pida, permita las notificaciones. Así verá la notificación “Conectado al
   SGD” mientras haya conexión; sin el permiso, la conexión funciona igual, pero sin
   ese aviso.

Los documentos aparecen en la aplicación Archivos, en la ubicación “TramiteSGD”.

## iPhone y iPad

El `.ipa` se publica **sin firmar**, y un iPhone no instala aplicaciones sin firma. Hay
que firmarlo con su propia cuenta de Apple (sirve una gratuita) mediante un programa como
AltStore o SideStore, que son ajenos a este proyecto. No funciona abrirlo directamente en
el iPhone.

1. Instale AltStore o SideStore siguiendo las instrucciones de su sitio oficial. La
   configuración inicial requiere una computadora.
2. Descargue el `.ipa` en el iPhone y ábralo desde ese programa para firmarlo e
   instalarlo.
3. Si iOS lo pide, active **Configuración → Privacidad y seguridad → Modo de
   desarrollador** y reinicie el equipo.
4. Al abrir TramiteSGD por primera vez, indique la dirección de la página de inicio de
   sesión del SGD de su entidad.

Con una cuenta gratuita, Apple limita la firma a **7 días** (ese programa puede renovarla;
si vence, la aplicación deja de abrirse hasta que se renueve) y a **3 aplicaciones**
instaladas de esta forma al mismo tiempo.

Si tiene una Mac, también puede compilarla e instalarla con Xcode: ver
[ios/LEEME.md](ios/LEEME.md).

## Primer uso

- En macOS, Windows y Linux, la primera vez que el SGD abra el enlace, el navegador
  preguntará si permite abrir TramiteSGD. Acepte y, si el navegador lo ofrece, marque
  la opción de recordarlo.
- En todos los sistemas, TramiteSGD preguntará si aprueba el servidor del SGD. Si lo
  aprueba, no volverá a preguntar.

---

## Compilar desde el código

Tauri no permite generar instaladores de un sistema desde otro: se compila en una Mac
para macOS, en Windows para Windows y en Linux para Linux. Los instaladores quedan en
`target/<…>/release/bundle/`.

Primero, descargue el código (requiere Git):

```sh
git clone https://github.com/sergio-hv/tramitesgd.git
```

Los comandos de compilación se ejecutan desde la carpeta `tramitesgd/app` que crea
ese paso.

### macOS

Requisitos (una sola vez):

```sh
xcode-select --install
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
cargo install tauri-cli --version "^2" --locked
rustup target add aarch64-apple-darwin x86_64-apple-darwin
```

Compilar el instalador universal:

```sh
cd tramitesgd/app
cargo tauri build --target universal-apple-darwin --bundles app,dmg
```

### Windows

Requisitos (una sola vez):

1. **Build Tools para Visual Studio** (visualstudio.microsoft.com), con la opción
   **“Desarrollo para el escritorio con C++”**.
2. **Rust**: `rustup-init.exe` desde rustup.rs, con las opciones por omisión.
3. En PowerShell: `cargo install tauri-cli --version "^2" --locked`

Compilar:

```powershell
cd tramitesgd\app
cargo tauri build --bundles nsis
```

Para Windows en procesadores ARM, añada antes `rustup target add aarch64-pc-windows-msvc`
y compile con `--target aarch64-pc-windows-msvc`.

### Linux

Requisitos en Debian, Ubuntu y derivadas:

```sh
sudo apt install -y build-essential curl wget file libssl-dev libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libxdo-dev
```

Requisitos en Fedora:

```sh
sudo dnf install -y webkit2gtk4.1-devel openssl-devel curl wget file libappindicator-gtk3-devel librsvg2-devel libxdo-devel && sudo dnf group install -y "c-development"
```

Luego, en cualquier distribución:

```sh
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
cargo install tauri-cli --version "^2" --locked
```

Compilar:

```sh
cd tramitesgd/app
cargo tauri build --bundles deb,rpm,appimage
```

Los paquetes funcionan en la distribución donde se compilan y en las más nuevas. Los que
se publican en Releases se compilan en Ubuntu 22.04.

### Android

Ver [android/LEEME.md](android/LEEME.md).

### iOS

Ver [ios/LEEME.md](ios/LEEME.md).
