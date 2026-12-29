# Cambios

Novedades de cada versión, de la más reciente a la más antigua.

## 0.1.9

La versión 0.1.0 no busca actualizaciones: descargue esta e instálela encima. Se conserva su
configuración.

### macOS, Windows y Linux

- **Actualizaciones:** TramiteSGD busca versiones nuevas al iniciar y una vez al día, muestra
  los cambios y se actualiza si usted lo acepta. Se puede desactivar en Configuración.
- Las ventanas usan los controles propios de cada sistema.
- Las ventanas se ajustan a las pantallas pequeñas o con el texto ampliado.
- Al abrir TramiteSGD cuando ya está abierto, se muestra su configuración o, en Linux sin
  íconos en el panel, la ventana con sus opciones.
- La ventana “Ajustes” ahora se llama “Configuración”, como en el resto del sistema, y se
  divide en pestañas: General, Documentos, Servidores y Actualizaciones.
- Si se pierde la conexión con el SGD, el aviso dice qué hacer para volver a conectarse.
- Al cambiar una opción en Configuración se conserva el comentario escrito en esa línea del
  archivo de configuración.

### Windows y Linux

- El menú del ícono sigue las costumbres de cada sistema.
- “Abrir al iniciar sesión” funciona aunque la ruta del programa tenga espacios.

### Windows

- Instalador nuevo, con el aspecto de Windows 11, claro y oscuro.
- Al desinstalar se quita todo lo que TramiteSGD creó para funcionar. Sus documentos no se
  borran.

### macOS

- La ventana de instalación explica cómo instalar la aplicación y cómo permitir que se
  abra.
- Si se abre sin moverla a la carpeta Aplicaciones, TramiteSGD lo avisa.

### Linux

- En los escritorios que no muestran íconos en el panel, como GNOME sin extensiones,
  TramiteSGD abre una ventana con todas sus opciones, incluida la de salir.
- Paquete para Arch Linux, Manjaro y derivadas.
- Ya no necesita WebKitGTK: ocupa menos y se instala con menos dependencias.
- La AppImage lleva dentro todo lo que necesita, así que sirve también en distribuciones más
  antiguas y en las que no tienen `.deb` ni `.rpm` compatible.

### Android

- **Actualizaciones:** busca versiones nuevas una vez al día y pregunta antes de
  instalarlas. Se puede desactivar en Configuración.

### Android, iPhone y iPad

- Configuración indica dónde encontrar la carpeta de documentos.

### Todas las versiones

- **Acerca de TramiteSGD:** ahora incluye un resumen de la licencia en español, su texto
  completo y la lista de componentes de terceros.
- Al descargar o subir documentos, ya no se siguen redirecciones a servidores que usted no
  haya aprobado.
- Al recargar la página del SGD, ya no puede aparecer “Sin conexión” si hay conexión.
- Nota en alrededor de un minuto si la conexión con el SGD se cortó sin aviso. Antes podía
  seguir mostrando “Conectado” durante 20 minutos o más.
- Al volver a entrar al SGD, ya no se cuenta como activa la sesión anterior.
- Componentes de terceros actualizados, con sus correcciones de seguridad.
- Permiso adicional a la GPL para distribuir TramiteSGD en tiendas de aplicaciones.
- Los instaladores tienen nombres más claros: indican el sistema para el que son.
- Cada instalador tiene una constancia de origen, que demuestra que se compiló en GitHub a
  partir del código público.

## 0.1.0

Primera versión de TramiteSGD, un cliente independiente y no oficial para el Sistema de
Gestión Documental (SGD).

### macOS, Windows y Linux

- Abre, descarga y sube los documentos del SGD desde el navegador que usted prefiera.
- Permite emitir documentos que no requieren firma.
- Pregunta antes de conectarse con un servidor nuevo y solo acepta conexiones cifradas.
- Vive en la barra de menú o en la bandeja del sistema, y muestra si hay conexión.

### Android, iPhone y iPad

- **SGD integrado:** no necesita otro navegador. Los documentos se abren, editan y
  comparten con las aplicaciones de su teléfono.
- **Vista adaptada al teléfono:** formularios en una columna, listas como tarjetas,
  ventanas a pantalla completa, letra legible y botones fáciles de tocar. Solo cambia la
  presentación, no los datos, y se puede desactivar en Configuración.
- **Barra de acciones:** los botones del SGD (Grabar, Firmar, Cargar…) están en la parte
  inferior de la pantalla. Los que no caben están en “Más”.
- **Tema claro, oscuro o el del sistema**, también en las páginas del SGD. El modo oscuro
  puede ser gris o negro puro en Android; en iPhone y iPad es negro.
- **Botón Inicio y gesto “atrás”:** el botón de la casa lleva a la página de inicio del SGD
  desde cualquier pantalla; el gesto cierra ventanas y regresa a la pantalla anterior.
- **Ayudas del SGD:** al tocar los signos “(?)” y “(*)” se muestra su explicación.
- **Aspecto propio de cada sistema:** Material Design en Android y las pautas de Apple en
  iPhone y iPad.
- En iPhone y iPad, el `.ipa` se publica sin firmar: ver los pasos en
  [INSTALAR.md](https://github.com/sergio-hv/tramitesgd/blob/main/INSTALAR.md).
