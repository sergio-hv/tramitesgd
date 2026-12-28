package local.tramitedoc.movil;

/**
 * Puente con el núcleo de TramiteSGD escrito en Rust (biblioteca libtramitedoc_movil.so).
 * El núcleo atiende el protocolo del SGD: conexión WebSocket, descargas, subidas y
 * verificación de archivos dentro de la carpeta de documentos.
 */
public final class Nucleo {
    static {
        System.loadLibrary("tramitedoc_movil");
    }

    private Nucleo() {}

    /** Prepara el núcleo. carpetaDatos guarda configuración, registros y servidores aprobados. */
    public static native void inicializar(String carpetaDatos);

    /** Atiende un enlace Tramitedoc: en segundo plano. Devuelve false si el enlace no es válido. */
    public static native boolean atenderEnlace(String enlace, String carpetaDocumentos, OyenteNucleo oyente);

    /** Cierra todas las sesiones con el SGD. */
    public static native void detenerTodo();

    /** Número de sesiones activas con el SGD. */
    public static native int sesionesActivas();

    /** Las licencias (LICENCIAS.md) preparadas para mostrarlas, en JSON. md es null si no se pudo leer. */
    public static native String licencias(String md, String version);
}
