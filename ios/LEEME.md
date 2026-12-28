# TramiteSGD para iOS

Aplicación para **iPhone y iPad con iOS 18 o posterior**. Es la misma aplicación que
la versión de Android, adaptada a iOS: incluye su propio navegador con el SGD y,
cuando la página abre el enlace `Tramitedoc:`, lo atiende con el mismo núcleo en Rust
que usan las versiones de escritorio y de Android (carpeta `../nucleo`, conectado
mediante `../movil-ios`).

Para instalarla, descargue el `.ipa` desde
[Releases](https://github.com/sergio-hv/tramitesgd/releases) y siga
[INSTALAR.md](../INSTALAR.md). Este documento describe la aplicación y cómo compilarla.

En iPad funciona a pantalla completa; todavía no tiene un diseño propio para pantallas
grandes.

## Funciones

- **Navegador del SGD:** abre el SGD dentro de la aplicación (con el motor de Safari,
  WebKit) y recuerda la sesión. La primera vez pide la dirección de la página de
  inicio de sesión del SGD de su entidad; se puede cambiar después en
  **Configuración**.
  El SGD recibe la identificación de Safari en una Mac, porque solo funciona completo
  con navegadores de computadora.
- **Conexión con el SGD:** atiende el enlace `Tramitedoc:` para ver documentos y
  anexos, emitir documentos sin firma, descargar y subir. La primera vez que un
  servidor se conecta, pide permiso, igual que en escritorio.
- **Al cambiar de aplicación:** iOS suspende las aplicaciones en segundo plano, así
  que la conexión con el SGD se corta al poco tiempo de salir (no hay un equivalente
  a la notificación fija de Android). Al volver a TramiteSGD, la conexión se
  restablece sola con el mismo canal.
- **Descargas y adjuntos:** las descargas normales del SGD van a la carpeta
  **Descargas** de TramiteSGD (en la aplicación Archivos), y se pueden adjuntar
  archivos en los formularios del SGD con el selector de iOS. Los archivos que el SGD
  crea dentro de la página (por ejemplo, algunos PDF) se guardan en `TDOCUMENTOS/TEMP` y
  se abren con Vista rápida.
- **Atrás:** deslizar desde el borde izquierdo cierra lo que esté encima —una lista, una
  ayuda o una ventana del SGD— y, si no hay nada, toca el botón del propio SGD para
  regresar (**Cerrar** o **Salir**), que pregunta si hay cambios sin grabar.
- **Avisos de la página:** los mensajes y confirmaciones del SGD (`alert`, `confirm`)
  se muestran como avisos de iOS.
- **Barra superior:** muestra si hay conexión, con los botones **Inicio** (casa),
  **Documentos**, **Recargar** y **Configuración** (engranaje). Inicio cierra las ventanas
  que estén encima y toca el **Salir** de la pantalla del SGD, que pregunta si hay cambios
  sin grabar; no cierra la sesión.
- **Configuración:** “Vista adaptada a la pantalla” (activada por omisión); **Tema**: el
  del sistema (por omisión), claro u oscuro; **Dirección del SGD** (al
  guardarla se abre la página de inicio, aunque sea la misma); la carpeta de
  documentos; compartir el registro de hoy; y “Acerca de TramiteSGD”, con la versión, la
  licencia y los componentes de terceros. Los cambios se aplican al momento y el tema cambia
  sin recargar el SGD.
- **Vista adaptada:** la misma estructura y el mismo programa que en Android
  (`android/app/src/main/assets/`: `sgd-estructura.css` y `sgd-movil.js`), con el
  tema de iOS (`sgd-ios.css`): colores del sistema, SF Pro, medidas de iOS (letra de
  17 pt, controles de 44 pt), campos rellenos, botones en cápsula, menús y avisos
  translúcidos e íconos de SF Symbols, que la aplicación dibuja con el sistema al
  iniciar. Ese tema se genera con `android/herramientas/tema_ios.py` a partir del de
  Material y de `android/herramientas/tema-ios/` (lo propio de iOS); no se edita a
  mano. Se aplica solo en el servidor configurado, al inicio de cada página, en
  pantallas de menos de 1024 px de ancho. Los desplegables usan el selector de iOS.
- **Barra de acciones:** los botones de la barra del SGD se muestran abajo como
  barra de herramientas de iOS (`BarraAcciones.swift`); un botón con lista de
  opciones es un menú (toque: la acción; mantener presionado: las opciones), y lo
  que no cabe va a “Más”.
- **Menús:** los de la página (el principal del SGD y las listas de los botones con ▾) se
  abren con el menú de iOS (`MenuPagina.swift`), sobre el botón que se tocó. El
  selector de periodo, que incluye calendarios, sigue en la página y se comporta como
  un menú de iOS.
- **Auditoría de diseño (solo en compilaciones de depuración):** interruptor de
  **Configuración**. Es la misma de Android (`sgd-auditoria.js`), con las medidas de iOS:
  campos y zonas táctiles de 44 px, y los tamaños de letra de Apple.
- **Inspector web (solo en compilaciones de depuración):** la página del SGD se puede
  revisar desde Safari en la Mac (menú **Desarrollo** → el iPhone → TramiteSGD).

### Documentos

Los documentos se guardan en la carpeta de la aplicación, que se ve en la aplicación
**Archivos → En mi iPhone → TramiteSGD**:

- `TDOCUMENTOS`, con las mismas subcarpetas que en escritorio (`<año>` y `TEMP`).
- `Descargas`, con las descargas normales del SGD.

No hace falta ningún permiso. La configuración, los registros y la lista de
servidores aprobados se guardan aparte y no se ven en Archivos.

- **Abrir un documento desde el SGD:** se muestra con Vista rápida. Desde ahí, el
  botón de compartir permite enviarlo a otra aplicación.
- **Editar y volver a subir:** para que el SGD reciba los cambios, el documento debe
  editarse en su lugar. Ábralo desde **Archivos → En mi iPhone → TramiteSGD** con
  Word (o la aplicación que corresponda), edítelo y vuelva a TramiteSGD. Si lo envía
  a otra aplicación desde Vista rápida, esa aplicación trabaja sobre una copia.
- **Pantalla “Documentos”** (botón de carpeta en la barra superior): lista los
  documentos del más reciente al más antiguo. Al tocar uno, se abre; deslizándolo a la
  izquierda o manteniéndolo presionado se puede compartir o eliminar. El menú **⋯**
  tiene “Vaciar temporales”, que borra la carpeta TEMP.

Eliminar un documento en el teléfono no afecta a la copia que está en el SGD.

## Compilar

Se necesita una Mac.

### Preparar el equipo (solo la primera vez)

1. **Xcode:** instálelo desde la App Store y ábralo una vez para que termine de
   instalar sus componentes (incluido el de iOS).
2. **Rust**, instalado con rustup (rustup.rs) en su ubicación habitual (`~/.cargo`),
   que es donde la compilación lo busca. Luego, en Terminal, añada los destinos de iOS
   (iPhone y simulador):

   ```sh
   rustup target add aarch64-apple-ios aarch64-apple-ios-sim
   ```

### Compilar e instalar en un iPhone

1. En Xcode, **File → Open…** y elija `ios/TramiteSGD.xcodeproj`.
2. Elija el proyecto **TramiteSGD** en la barra lateral → destino **TramiteSGD** →
   pestaña **Signing & Capabilities** → en **Team**, elija su cuenta de Apple (si no
   aparece, **Add an Account…**). Con una cuenta gratuita, la aplicación instalada
   funciona 7 días; luego hay que volver a instalarla desde Xcode.
3. Conecte el iPhone por cable. En el iPhone, active el **Modo de desarrollador**
   (**Configuración → Privacidad y seguridad → Modo de desarrollador**) y reinícielo cuando
   lo pida.
4. Elija el iPhone en la lista de dispositivos de la parte superior de Xcode y pulse
   **▶ (Run)**. La primera vez, en el iPhone: **Configuración → General → VPN y gestión de
   dispositivos** → su cuenta → **Confiar**.

También se puede probar en el simulador: elija un iPhone simulado en la lista de
dispositivos y pulse **▶**.

La primera compilación tarda más, porque compila el núcleo en Rust (fase “Núcleo en
Rust”, `herramientas/compilar-nucleo.sh`). Las siguientes solo lo recompilan si
cambia.

### Paquete sin firmar (`.ipa`)

El flujo de GitHub (`.github/workflows/compilar.yml`) genera un `.ipa` sin firmar, salvo
que se desmarque **“Incluir iOS”** al ejecutarlo. No usa ninguna cuenta de Apple: lo firma
quien lo instala (ver [INSTALAR.md](../INSTALAR.md)). No publique un `.ipa` exportado desde Xcode
con su cuenta: solo se instala en sus dispositivos e incluye sus identificadores.

### Versión

La versión es la del proyecto (`app/tauri.conf.json`), la misma del escritorio y de
Android, y el número de compilación se calcula igual que en Android (0.2.0 → 200).
Si no coinciden con los del proyecto de Xcode (**General → Identity**), la compilación
se detiene e indica los valores que hay que poner.

El identificador de la aplicación es `io.github.sergio-hv.tramitesgd`, el mismo del
escritorio.

### Si algo falla

Copie el mensaje de error completo (del panel de problemas de Xcode o del registro de
la compilación, **View → Navigators → Reports**) y repórtelo en la sección **Issues**
del repositorio.
