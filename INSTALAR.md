# Instalar TramiteSGD

Descargue el instalador de su sistema desde la sección
[Releases](https://github.com/sergio-hv/tramitesgd/releases) del repositorio:

- **Windows** (10 u 11): `TramiteSGD-<versión>-Windows-x64.exe`, o `…-Windows-ARM64.exe` si
  la computadora tiene un procesador ARM. Si no sabe cuál elegir, descargue el x64: es el de
  la gran mayoría de equipos
- **macOS** (Apple Silicon e Intel, macOS 11 o posterior): `TramiteSGD-<versión>-macOS.dmg`
- **Android** (Android 13 o posterior, procesadores ARM de 64 bits):
  `TramiteSGD-<versión>-Android.apk`
- **iPhone y iPad** (iOS 18 o posterior; hay que firmarlo para instalarlo, ver más abajo):
  `TramiteSGD-<versión>-iOS-sin-firmar.ipa`
- **Linux** (cada uno, en x64 y en ARM de 64 bits):
  - `…-Linux-Debian-Ubuntu-….deb`: Ubuntu 22.04, Debian 12, Linux Mint 21 o posteriores, y
    Pop!_OS, Zorin OS y elementary OS basados en esas versiones
  - `…-Linux-Fedora-openSUSE-….rpm`: Fedora y openSUSE
  - `…-Linux-Arch-….pkg.tar.zst`: Arch, Manjaro, EndeavourOS y derivadas
  - `…-Linux-universal-….AppImage`: cualquier otra; lleva dentro todo lo que necesita

La versión 0.1.0 usaba otros nombres.

Cada instalador se compila en GitHub a partir del código público y, desde la versión 0.1.9,
tiene una constancia de origen que lo demuestra. Para comprobarla (opcional), con la
herramienta `gh` de GitHub:

```sh
gh attestation verify <archivo> --repo sergio-hv/tramitesgd
```

## Actualizaciones

En macOS, Windows y Linux, TramiteSGD busca versiones nuevas en GitHub al iniciar y una vez
al día; en Android, una vez al día. Siempre pregunta antes de instalarlas, y se puede
desactivar en Configuración. En Linux, salvo con la AppImage, el sistema pide la contraseña
de administrador para instalarlas.

La versión 0.1.0 no tiene esta función: instale la nueva encima.

En iPhone y iPad, ninguna aplicación puede actualizarse a sí misma: instale cada versión de
la misma forma que la primera.

---

## macOS

1. Abra el `.dmg` y arrastre **TramiteSGD** a **Aplicaciones**.
2. Abra TramiteSGD desde la carpeta Aplicaciones, no desde la ventana del `.dmg`. Como la
   aplicación aún no lleva una firma reconocida por Apple, la primera vez aparece una
   advertencia de que no se puede verificar el desarrollador. Ciérrela con **“Listo”**.
3. Vaya a **Configuración del Sistema → Privacidad y seguridad**. Al final de la página
   aparece “Se bloqueó TramiteSGD…” con el botón **“Abrir igualmente”**. Púlselo y
   confirme con su contraseña.
4. A partir de ahí se abre normalmente. Aparecerá el ícono de documento en la barra de
   menú.

Desde macOS 15 (Sequoia), la opción de clic derecho → “Abrir” ya no sirve para esto:
hay que pasar por Privacidad y seguridad.

**Para desinstalar**, desactive “Abrir al iniciar sesión” en Configuración, salga de
TramiteSGD y mueva la aplicación de la carpeta Aplicaciones a la Papelera. La
configuración está en `~/Library/Application Support/TramiteSGD/` y se puede borrar aparte.

## Windows

> **Es una versión de prueba.** Todavía no firma documentos y no reemplaza al cliente del SGD
> que usa su entidad. Al instalarla, los enlaces del SGD se abren con TramiteSGD y no con ese
> otro programa, así que no podrá firmar. Si necesita firmar, no la instale en ese equipo.

1. Ejecute el `.exe`. Como no está firmado, Windows puede mostrar la pantalla azul
   **“Windows protegió su PC”**. Pulse **“Más información”** y luego **“Ejecutar de
   todas formas”**.
2. Pulse **“Instalar”**. No pide permisos de administrador: se instala solo para su
   usuario, en `%LOCALAPPDATA%\Programs\TramiteSGD`.

Las ventanas usan Microsoft Edge WebView2, que viene con Windows 11 y con casi todos los
Windows 10. Si falta, el instalador lo avisa y ofrece descargarlo.

Para evitar esa pantalla: antes de abrir el instalador, haga clic derecho en el archivo
→ **Propiedades** → en la pestaña General, marque **“Desbloquear”** → **Aceptar**.

**Para volver a usar otro cliente del SGD**, desinstale TramiteSGD: cerrarlo no basta. Si
después los enlaces no se abren con el otro programa, instálelo de nuevo.

**Para actualizar a mano**, ejecute el instalador de la versión nueva: conserva su
configuración.

**Para desinstalar**, vaya a **Configuración → Aplicaciones → Aplicaciones instaladas**,
busque TramiteSGD y elija **“Desinstalar”**. Se quitan el programa, su configuración y
todos los archivos que creó para funcionar. La carpeta de documentos y lo que contiene
no se borran.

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
sudo apt install ./TramiteSGD-<versión>-Linux-Debian-Ubuntu-x64.deb     # x64
sudo apt install ./TramiteSGD-<versión>-Linux-Debian-Ubuntu-ARM64.deb   # ARM
```

Use `apt install ./archivo` y no `dpkg -i`, para que se instalen las dependencias.
Para desinstalar: `sudo apt remove tramite-sgd`

### `.rpm` (Fedora y openSUSE)

Abra el archivo con doble clic (GNOME Software o YaST), o por Terminal:

```sh
sudo dnf install ./TramiteSGD-<versión>-Linux-Fedora-openSUSE-x64.rpm      # Fedora
sudo zypper install ./TramiteSGD-<versión>-Linux-Fedora-openSUSE-x64.rpm   # openSUSE
```

En equipos ARM, el nombre del archivo termina en `ARM64.rpm`. En openSUSE, elija instalarlo
aunque no tenga firma.

Para desinstalar: `sudo dnf remove tramite-sgd` o `sudo zypper remove tramite-sgd`

### `.pkg.tar.zst` (Arch y derivadas)

```sh
sudo pacman -U ./TramiteSGD-<versión>-Linux-Arch-x64.pkg.tar.zst
```

En equipos ARM, el nombre del archivo termina en `ARM64.pkg.tar.zst`.

Para desinstalar: `sudo pacman -R tramitesgd`

### `.AppImage` (otras distribuciones)

Es un solo archivo que se ejecuta sin instalar.

1. Guárdelo en una ubicación fija, por ejemplo `~/Aplicaciones/`. El enlace `Tramitedoc:`
   queda asociado a esa ruta: si después lo mueve, ábralo otra vez.
2. Dele permiso de ejecución: clic derecho → **Propiedades → Permisos** → **“Permitir
   ejecutar el archivo como programa”**, o por Terminal: `chmod +x TramiteSGD-*.AppImage`
3. Ábralo una vez para que registre el enlace `Tramitedoc:`.

Si no se abre, ejecútelo desde la Terminal para ver el motivo. **“No suitable fusermount
binary found”** significa que falta FUSE: instálelo con `sudo apt install fuse3` o con el
paquete equivalente de su distribución.

Para desinstalar, desactive “Abrir al iniciar sesión” en Configuración, salga de TramiteSGD
y borre el archivo y `~/.local/share/applications/tramitesgd-handler.desktop`.

### ¿Qué archivo elegir?

Los `.deb`, `.rpm` y `.pkg.tar.zst` usan bibliotecas del sistema, que se instalan solas; si
no las encuentra, el sistema lo avisa y no instala TramiteSGD. Use la `.AppImage` en:

- Ubuntu 20.04, Debian 11 y anteriores;
- RHEL, Rocky y AlmaLinux 8 y 9. En la versión 10 también sirve el `.rpm`, si antes activa
  el repositorio EPEL.

### Ícono en la bandeja

Ubuntu, KDE, Cinnamon y XFCE lo muestran sin configurar nada. En Fedora y otras
distribuciones con GNOME, TramiteSGD abre una ventana con las mismas opciones. Puede
cerrarla: TramiteSGD sigue activo, y la ventana vuelve al abrirlo otra vez. Si prefiere el
ícono, active la extensión **“AppIndicator and KStatusNotifierItem Support”** desde la
aplicación Extensiones o en extensions.gnome.org.

### Configuración y registros

La configuración está en `~/.config/TramiteSGD/config.toml` y los registros en
`~/.config/TramiteSGD/logs/`. Al desinstalar no se borran. Antes de desinstalar, desactive
“Abrir al iniciar sesión” en Configuración.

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
para macOS, en Windows para Windows y en Linux para Linux.

Primero, descargue el código (requiere Git):

```sh
git clone https://github.com/sergio-hv/tramitesgd.git
```

Ese paso crea la carpeta `tramitesgd`. Los comandos de compilación de cada sistema empiezan
por entrar en `tramitesgd/app`.

### macOS

Requisitos (una sola vez):

```sh
xcode-select --install
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
cargo install tauri-cli --version "^2" --locked
rustup target add aarch64-apple-darwin x86_64-apple-darwin
```

Compilar la aplicación, universal (Apple Silicon e Intel):

```sh
cd tramitesgd/app
cargo tauri build --target universal-apple-darwin --bundles app
```

Crear el instalador (opcional; necesita macOS 14 o posterior y Python 3.11 o posterior):

```sh
python3 -m venv ../target/python && source ../target/python/bin/activate
python3 -m pip install dmgbuild==2.0.0
macos/crear-dmg.sh ../target/universal-apple-darwin/release/bundle/macos/TramiteSGD.app ../target/TramiteSGD.dmg
```

### Windows

Requisitos (una sola vez):

1. **Build Tools para Visual Studio** (visualstudio.microsoft.com), con la opción
   **“Desarrollo para el escritorio con C++”**.
2. **Rust**: `rustup-init.exe` desde rustup.rs, con las opciones por omisión.
3. En PowerShell: `cargo install tauri-cli --version "^2" --locked`

Compilar la aplicación y luego su instalador, que la lleva dentro:

```powershell
cd tramitesgd\app
cargo tauri build
$env:TRAMITESGD_EXE = Resolve-Path ..\target\release\tramitesgd.exe
cd ..\instalador
cargo tauri build --no-bundle
```

El instalador queda en `target\release\tramitesgd-instalador.exe`.

Para Windows en procesadores ARM, añada antes `rustup target add aarch64-pc-windows-msvc`
y compile los dos con `--target aarch64-pc-windows-msvc`; los archivos quedan entonces en
`target\aarch64-pc-windows-msvc\release\`.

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
linux/sin-webkit.sh cargo tauri build --bundles deb,appimage
linux/paquetes.sh ../target/release/bundle/deb/*.deb ../target/paquetes
```

`sin-webkit.sh` compila sin WebKitGTK, que Tauri exige pero TramiteSGD no usa en Linux; si
prefiere incluirlo, omítalo. `paquetes.sh` crea el `.deb`, el `.rpm` y el de Arch en
`target/paquetes/` (necesita los paquetes `dpkg-dev`, `rpm`, `libarchive-tools` y `zstd`).
La AppImage queda en `target/release/bundle/appimage/`.

El `.deb` y el de Arch exigen la versión de glibc que el programa necesita, que puede ser
anterior a la del equipo donde se compilan. Los que se publican en Releases se compilan en
Ubuntu 24.04 y se prueban también en Ubuntu 22.04 y Debian 12.

Para que la AppImage funcione en cualquier distribución, hay que añadirle las bibliotecas que
toma del sistema (necesita los paquetes `squashfs-tools` y `adwaita-icon-theme`):

```sh
linux/appimage-universal.sh ../target/release/bundle/appimage/*.AppImage
```

### Sin actualizador (tiendas y repositorios de distribuciones)

En macOS, Windows y Linux, la aplicación busca sus propias actualizaciones en GitHub. Si la
va a distribuir por un medio que ya se encarga de eso, compílela sin esa función: no aparece
en el menú ni en Configuración. Añada `-- --no-default-features` al final de
`cargo tauri build`, por ejemplo:

```sh
linux/sin-webkit.sh cargo tauri build --bundles deb -- --no-default-features
```

En Android, el equivalente es la variante `tienda`.

### Android

Ver [android/LEEME.md](android/LEEME.md).

### iOS

Ver [ios/LEEME.md](ios/LEEME.md).
