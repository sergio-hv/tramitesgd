# TramiteSGD para Android

Aplicación para teléfonos con **Android 13 o posterior** y procesador ARM de 64 bits.
Incluye su propio navegador con el SGD: cuando la página abre el enlace
`Tramitedoc:`, la aplicación lo atiende con el mismo núcleo en Rust que usa la
versión de escritorio (carpeta `../nucleo`, conectado mediante `../movil`).

Para instalarla, descargue el `.apk` desde
[Releases](https://github.com/sergio-hv/tramitesgd/releases) y siga
[INSTALAR.md](../INSTALAR.md). Este documento describe la aplicación y cómo
compilarla.

## Funciones

- **Navegador del SGD:** abre el SGD dentro de la aplicación y recuerda la sesión.
  La primera vez pide la dirección de la página de inicio de sesión del SGD de su
  entidad; se puede cambiar después en **Configuración**.
- **Conexión con el SGD:** atiende el enlace `Tramitedoc:` para ver documentos y
  anexos, emitir documentos sin firma, descargar y subir. La primera vez que un
  servidor se conecta, pide permiso, igual que en escritorio.
- **Notificación “Conectado al SGD”:** se muestra mientras hay conexión, para que
  Android no cierre la aplicación al cambiar a otra (por ejemplo, a Word). Desde la
  notificación se puede **Desconectar**. Para verla hay que permitir las
  notificaciones, que la aplicación pide la primera vez. Si la conexión se corta de
  todos modos, se restablece sola al volver a la aplicación.
- **Descargas y adjuntos:** las descargas normales del SGD van a la carpeta
  **Descargas** del teléfono, y se pueden adjuntar archivos en los formularios del SGD.
  Los archivos que el SGD crea dentro de la página (por ejemplo, al ver algunos PDF) se
  guardan en la carpeta `TEMP` de TramiteSGD y se abren (`DescargaPagina.java`).
- **Barra superior:** muestra si hay conexión, con los botones **Inicio** (casa),
  **Documentos**, **Recargar** y **Configuración** (engranaje). Inicio cierra las ventanas
  que estén encima y toca el **Salir** de la pantalla del SGD, que pregunta si hay cambios
  sin grabar; no cierra la sesión.
- **Configuración:** “Vista adaptada a la pantalla” (activada por omisión); **Tema**:
  el del sistema (por omisión), claro u oscuro; y **Modo oscuro**: el gris oscuro de
  Material o negro puro, que ahorra batería en pantallas OLED. También están ahí la
  dirección del SGD (al guardarla se abre la página de inicio, aunque sea la misma),
  compartir el registro de hoy, la ubicación de la carpeta de documentos y “Acerca de
  TramiteSGD”, con la versión, la licencia y los componentes de terceros. El color de
  acento es siempre el del fondo de pantalla. Los cambios se aplican al volver al SGD y el
  tema cambia sin recargarlo, así que no se pierde lo que se esté escribiendo.
- **Actualizaciones:** busca versiones nuevas en GitHub una vez al día y pregunta antes de
  descargarlas e instalarlas (`Actualizador.java`). Se puede desactivar en
  **Configuración**. Solo la tiene la variante `github`; ver “Variantes”.
- **Vista adaptada:** el SGD está hecho para computadoras. En pantallas de menos
  de 1024 px de ancho, la aplicación le añade estilos propios solo en el servidor
  configurado, al inicio de cada página (así no se ve el SGD sin adaptar): quita los
  anchos fijos y, en teléfonos, muestra los formularios en una columna, las listas como
  tarjetas y las ventanas a pantalla completa. Solo cambia la presentación, no los datos. Al
  desactivarla, el SGD se ve igual que en una computadora. Está en `assets/`:
  `sgd-estructura.css` (cómo se ordena el contenido; común con iOS),
  `sgd-material.css` (el tema: colores, tipografía, tamaños, espacios e íconos de
  Material) y `sgd-movil.js` (el programa, también común). Cada propiedad CSS va en
  un solo archivo; la lista de las de estructura está en `herramientas/propiedades_css.py`.
- **Auditoría de diseño (solo en compilaciones de depuración):** interruptor de
  **Configuración** que revisa cada pantalla tal como se dibuja y marca con un contorno
  rojo lo que se sale del sistema visual: desbordes, zonas táctiles menores de 40 px, campos
  que no miden 48 px, tipografía o colores fuera del sistema, etiquetas al costado del
  campo y espaciados fuera de la escala de 4 px. El botón “Auditoría” muestra la
  lista; el código está en `assets/sgd-auditoria.js`.
- **Íconos:** en la vista adaptada, los íconos del SGD se cambian por Material Symbols
  (redondeados; licencia Apache 2.0), que siguen el modo oscuro y el color de acento.
  La tabla de equivalencias está en `herramientas/iconos.py`, que vuelve a generar la
  sección de íconos de `assets/sgd-material.css`; los que no están en la tabla quedan igual.
  Con la carpeta `app/src/main/res` como tercer argumento, además genera los íconos
  vectoriales `res/drawable/td_*.xml` que usa la barra de acciones.
- **Barra de acciones:** los botones de la barra del SGD (Grabar, Firmar, Cargar…) se
  muestran abajo con componentes de Material (`BarraAcciones.java`), no dentro de la
  página: la vista adaptada le envía a la aplicación la lista de acciones de cada
  pantalla, y al tocar una, la página hace clic en el botón original del SGD. Las que
  no caben van a “Más”; un botón con lista de opciones lleva una flecha al lado. La
  barra se oculta con el teclado abierto.
- **Menús:** los de la página (el principal del SGD y las listas de los botones con ▾) se
  abren con el menú de Material, junto al botón que se tocó. El selector de periodo, que
  incluye calendarios, sigue en la página como hoja inferior, igual que los desplegables.
- **Atrás:** el gesto (o botón) del sistema cierra lo que esté encima —una lista, una ayuda
  o una ventana del SGD— y, si no hay nada, toca el botón del propio SGD para regresar
  (**Cerrar** o **Salir**), que pregunta si hay cambios sin grabar. En la página de inicio
  del SGD, la aplicación pasa a segundo plano. Está en `assets/sgd-comun.js`, que también
  se usa sin la vista adaptada.
- **Diseño:** Material Design 3, con colores tomados del fondo de pantalla, pantalla
  de borde a borde, gesto predictivo de “atrás” e ícono adaptable con versión para
  los íconos temáticos.

### Documentos

Los documentos se guardan en la carpeta propia de la aplicación
(`Android/data/io.github.sergio_hv.tramitesgd/files/TDOCUMENTOS`), con las mismas
subcarpetas que en escritorio (`<año>` y `TEMP`). No hace falta ningún permiso de
almacenamiento.

- **Ubicación “TramiteSGD” en Archivos:** la carpeta aparece en la aplicación
  Archivos (menú ☰ → TramiteSGD) y en el selector de archivos de Word, Gmail, Drive,
  etc. Desde ahí se pueden abrir, guardar, crear, renombrar y eliminar archivos.
- **Pantalla “Documentos”** (ícono de carpeta en la barra superior): lista los
  documentos del más reciente al más antiguo. Al tocar uno, se abre; el menú ⋮ (o
  mantenerlo presionado) permite compartirlo o eliminarlo. El menú de la pantalla
  tiene “Vaciar temporales”, que borra la carpeta TEMP.

Eliminar un documento en el teléfono no afecta a la copia que está en el SGD.

## Compilar

Estas instrucciones son para una Mac.

### Preparar el equipo (solo la primera vez)

1. **Android Studio:** descárguelo de developer.android.com/studio. Al abrirlo,
   deje que el asistente instale el SDK con las opciones por omisión.
2. **NDK:** en Android Studio, **Settings → Languages & Frameworks → Android SDK →
   pestaña SDK Tools →** marque **“NDK (Side by side)”** → **Apply**.
3. **Rust**, instalado con rustup (rustup.rs) en su ubicación habitual
   (`~/.cargo`), que es donde la compilación lo busca. Luego, en Terminal, añada el
   destino Android e instale `cargo-ndk` (tarda unos minutos):

   ```sh
   rustup target add aarch64-linux-android
   ```
   ```sh
   cargo install cargo-ndk --locked
   ```

### Compilar e instalar en un teléfono

1. En el teléfono, active las **Opciones de desarrollador** (en **Configuración →
   Información del teléfono**, toque 7 veces **“Número de compilación”**) y, dentro
   de ellas, la **Depuración por USB**. Los nombres de los menús pueden variar según
   el fabricante.
2. Conecte el teléfono por USB y acepte el aviso de depuración.
3. En Android Studio, **File → Open…** y elija la carpeta **`android`** (no la raíz
   del proyecto). Espere a que termine la sincronización de Gradle.
4. Elija el teléfono en la lista de dispositivos y pulse **▶ (Run)**.

La primera compilación tarda más, porque compila el núcleo en Rust. Las siguientes
solo lo recompilan si cambia.

### Variantes

- `github`: la que se publica en Releases. Se actualiza a sí misma.
- `tienda`: para Google Play y otras tiendas, que se encargan de actualizarla. No busca
  versiones nuevas ni pide permiso para instalar aplicaciones.

Lo que las distingue está en `app/src/github` y `app/src/tienda`; el resto es común.

### Generar un APK

**Build → Select Build Variant…** → `githubRelease`, y luego **Build → Generate App
Bundles or APKs → Generate APKs**. El archivo queda en
`app/build/outputs/apk/github/release/app-github-release.apk`. Para instalarlo, siga los
pasos de Android en [INSTALAR.md](../INSTALAR.md).

Ese APK se firma con una clave propia si `~/.gradle/gradle.properties` define
`ANDROID_ALMACEN_CLAVES`, `ANDROID_CLAVE_ALMACEN` y `ANDROID_ALIAS_CLAVE`; si no, con
la clave de depuración de Android Studio. Un APK firmado con otra clave no se puede
instalar encima de la versión publicada en Releases: primero hay que desinstalarla.

El identificador de la aplicación es `io.github.sergio_hv.tramitesgd`. La versión se
toma de `app/tauri.conf.json`, la misma del escritorio.

### Si algo falla

Copie el mensaje de error completo (de la pestaña **Build** o del aviso de
sincronización) y repórtelo en la sección **Issues** del repositorio.
