# TramiteSGD

**TramiteSGD** conecta su equipo con el Sistema de Gestión Documental (SGD) de su entidad
pública, para abrir, editar, subir y emitir documentos. Es un cliente independiente, de
código abierto y no oficial. Funciona en macOS, Windows y Linux, donde vive en la barra
de menú o en la bandeja del sistema y trabaja con el navegador que usted prefiera, y en
Android, iPhone y iPad, con el SGD en un navegador integrado (ver
[android/LEEME.md](android/LEEME.md) e [ios/LEEME.md](ios/LEEME.md)).

**Todavía no firma documentos digitalmente.** Sirve para trabajar con ellos y para emitir los
que no requieren firma (ver [Hoja de ruta](#hoja-de-ruta)).

En el teléfono, el SGD, hecho para computadoras, se muestra adaptado a la pantalla:
formularios en una columna, listas como tarjetas, modo oscuro y los botones de acción
en una barra inferior. Solo cambia la presentación, no los datos, y se puede desactivar.

Es un proyecto independiente: no tiene relación con la ONPE ni con las entidades
que usan el SGD, y ninguna de ellas lo respalda.

## Cómo funciona

1. Cuando usted inicia sesión, la página del SGD abre un enlace
   `Tramitedoc:accion=TraDoc?ws=…?urlBase=…?rutaPri=`.
2. En escritorio, el sistema operativo entrega ese enlace a esta aplicación; en
   Android e iOS, lo recibe directamente el navegador integrado. La aplicación se conecta
   entonces por WebSocket al servidor del SGD (`…/chat/<canal>/APPCLIENT`).
3. La página envía órdenes en JSON y la aplicación responde con el formato que
   espera la página:

   - `CONEXION`: datos del equipo y carpeta de documentos.
   - `GENERAR_DOCUMENTO`: descarga el DOCX que arma el servidor y lo abre.
   - `VER_DOCUMENTO`: descarga un documento o anexo y lo abre.
   - `ABRIR_DOCUMENTO_PC`: abre un archivo que ya está en la carpeta.
   - `VERIFICAR_EXISTE_DOC` y su variante masiva: responde `SI`/`NO` (`BSI`/`BNO` si se
     pide verificar bloqueo).
   - `CARGAR_DOCUMENTO` y su variante masiva: sube el archivo al SGD.
   - `EJECUTAR_FIRMA` y su variante masiva: descarga el PDF que hay que firmar (ver más abajo).
   - `VERIFICAR_DIRECTORIO`, `VER_RUTA_PRINCIPAL`, `CONTINUE_APP`, `TERMINATE_APP`.

En escritorio, los documentos se guardan en `Documentos/TDOCUMENTOS/<año>/`, y los
temporales en `Documentos/TDOCUMENTOS/TEMP/`. En Android e iOS, en la carpeta propia
de la aplicación (ver [android/LEEME.md](android/LEEME.md) e [ios/LEEME.md](ios/LEEME.md)).

### Documentos sin firma

Cuando se pulsa “Firmar”, el SGD genera el PDF en el servidor y pide descargarlo
(`EJECUTAR_FIRMA`). Si el documento no requiere firma, al “Emitir” la página
busca ese mismo PDF y lo sube. No interviene ningún programa de firma, así que esta
aplicación basta para emitir documentos sin firma.

Con `al_firmar = "abrir"` (opción por omisión), el PDF se abre para revisarlo, sin firmarlo.
En escritorio, `al_firmar = "comando"` y `comando_firma` permiten abrir un programa de firma
externo. Es una función experimental, que todavía no se ha probado con ningún firmador.

El SGD solo genera el PDF al pulsar “Firmar” si el equipo informa que tiene un software
de firma. Por eso la aplicación envía siempre un valor en `swFirma` (`"O"`, por omisión;
opción `sw_firma` de la configuración).

## Seguridad

- **Pregunta antes de conectar con un servidor nuevo.** Cada entidad aloja su SGD
  en un dominio distinto, así que se acepta cualquiera, pero la primera vez aparece
  un aviso que pide permiso. Si se permite, queda guardado y no vuelve a preguntar.
  En escritorio, los servidores aprobados se pueden quitar desde Configuración (o borrando
  su línea en `servidores_aprobados.txt`, junto a la configuración); con
  `servidores_permitidos = ["*"]` no se pregunta nunca, y con
  `confirmar_servidores_nuevos = false` se rechaza todo lo que no esté permitido ni aprobado.
  Aun con un servidor aprobado, este solo puede tocar archivos dentro de la carpeta
  de documentos.
- **Solo acepta conexiones cifradas** (`wss://` y `https://`). La opción
  `permitir_sin_cifrar` existe solo para las pruebas.
- **Valida el certificado TLS** del servidor.
- **No sigue redirecciones a servidores no aprobados** al descargar o subir documentos.
- **No sale de la carpeta de documentos**: rechaza rutas con `..` o absolutas.
- **Solo abre tipos de documento** (PDF, Office, imágenes, texto…). Nunca abre
  programas, guiones ni páginas web. Un archivo de otro tipo se descarga igual en la
  carpeta de documentos, pero hay que abrirlo a mano.
- Las descargas se escriben primero en un archivo provisional, así que no quedan
  documentos a medio descargar.
- Si la página vuelve a abrir el enlace del mismo canal, la sesión anterior se
  reemplaza en lugar de duplicarse.

## Instalación

> **En Windows, TramiteSGD es una versión de prueba.** Todavía no firma documentos y no
> reemplaza al cliente del SGD que usa su entidad. Si necesita firmar, no lo instale en ese
> equipo: los enlaces del SGD se abrirían con TramiteSGD. Ver
> [INSTALAR.md](INSTALAR.md#windows).

Los instaladores para macOS, Windows, Linux, Android y iOS están en la sección
[Releases](https://github.com/sergio-hv/tramitesgd/releases). Las instrucciones de
instalación, y cómo compilar desde el código, están en [INSTALAR.md](INSTALAR.md). Las
novedades de cada versión están en [CAMBIOS.md](CAMBIOS.md).

## Configuración (escritorio)

En el menú del ícono, **Configuración** abre la ventana de opciones: abrir al iniciar
sesión, notificaciones de error, carpeta de documentos, qué hacer al pulsar “Firmar”,
la lista de servidores del SGD aprobados (se pueden quitar) y la búsqueda de versiones
nuevas.

En los escritorios de Linux que no muestran íconos en el panel, como GNOME sin extensiones, una
ventana reemplaza a ese menú: se abre al abrir TramiteSGD y tiene las mismas opciones.

Las opciones se guardan en `config.toml`, en la carpeta de configuración de TramiteSGD:

- macOS: `~/Library/Application Support/TramiteSGD/`
- Windows: `%APPDATA%\TramiteSGD\`
- Linux: `~/.config/TramiteSGD/`

Para opciones avanzadas, **Ayuda → Mostrar archivo de configuración** abre ese
archivo, que explica las opciones. Los cambios se aplican a la siguiente sesión del
SGD. Los registros están en la subcarpeta `logs/` (**Ayuda → Mostrar registros**).

La primera línea del menú indica si hay conexión con el SGD, y el ícono cambia
mientras está conectado.

## Estructura

- `nucleo/`: protocolo, rutas, descargas y subidas. No tiene interfaz gráfica.
  `nucleo/tests/sgd_simulado.rs` reproduce los flujos del SGD, con datos ficticios,
  contra un servidor simulado.
- `app/`: aplicación de escritorio (Tauri). Ícono en la barra de menú o en la
  bandeja, recepción del enlace, una sola instancia, actualizaciones, ventanas de cada
  sistema (`app/src/ventanas/`: SwiftUI en macOS, GTK en Linux) y desinstalación en
  Windows. `app/macos/` y `app/linux/` arman el `.dmg`, los paquetes de Linux y la
  AppImage.
- `instalador/` e `instalacion/`: instalador de Windows (ventanas y lógica).
- `ventanas/`: ventanas de Windows, con los controles de Microsoft (Fluent UI Web
  Components, licencia MIT).
- `movil/`: puente entre el núcleo y la aplicación Android (JNI).
- `android/`: aplicación Android (Java), con el SGD en un navegador integrado. Ver
  [android/LEEME.md](android/LEEME.md).
- `movil-ios/`: puente entre el núcleo y la aplicación iOS (interfaz C).
- `ios/`: aplicación iOS (Swift), con el SGD en un navegador integrado (WebKit). Ver
  [ios/LEEME.md](ios/LEEME.md).
- `.github/workflows/compilar.yml`: compila en GitHub los instaladores de macOS,
  Windows, Linux, Android y iOS, los prueba y los publica en Releases. Los de escritorio se
  compilan con `escritorio.yml`, y `seguridad.yml` revisa las dependencias. Cada
  semana, `seguridad-appimage.yml` revisa las bibliotecas de la AppImage publicada.
- `LICENCIAS.md`: la GPL, el permiso adicional y las licencias de los componentes de
  terceros. Va dentro de todas las versiones; lo genera `herramientas/licencias.py`.
- `herramientas/`: además de las licencias, la lista de versiones que consulta el
  actualizador (`actualizaciones.py`) y la lista de descargas de cada versión
  (`descargas.py`).
- `diseno/`: fuentes de los íconos (generador en Python y capas para Icon Composer).

## Hoja de ruta

TramiteSGD está en desarrollo. La versión actual permite trabajar con los documentos del
SGD y emitir los que no requieren firma, pero **no firma digitalmente**.

Lo que sigue:

- **Firma digital con FirmaONPE.** TramiteSGD abrirá FirmaONPE para firmar los documentos del
  SGD. Solo funcionará en Windows, porque FirmaONPE no existe para otros sistemas.
- **Versión 1.0.0.** Se publicará cuando la firma con FirmaONPE esté integrada y probada.
- **Firmador propio.** Será un programa aparte, de código abierto y multiplataforma, que
  permitirá firmar también en los demás sistemas. Se desarrollará después.
- **Pantallas grandes.** Mejor adaptación a tablets, iPad y teléfonos plegables.

Estos planes pueden cambiar y no tienen fechas comprometidas.

## Licencia

© 2026 Sergio Haro Velasquez.

Este programa es software libre: usted puede redistribuirlo y modificarlo según los
términos de la Licencia Pública General de GNU publicada por la Free Software
Foundation, ya sea la versión 3 o, a su elección, cualquier versión posterior.
Se distribuye con la esperanza de que sea útil, pero SIN NINGUNA GARANTÍA. El
texto completo está en [LICENSE](LICENSE).

Hay un [permiso adicional](PERMISO-ADICIONAL.md) para distribuirlo por medio de tiendas de
aplicaciones. Para aportar al proyecto, ver [CONTRIBUIR.md](CONTRIBUIR.md).
