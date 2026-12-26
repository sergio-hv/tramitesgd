package local.tramitedoc.movil;

/**
 * Retrollamadas del núcleo hacia la aplicación. Se invocan desde hilos del núcleo,
 * nunca desde el hilo principal de Android.
 */
public interface OyenteNucleo {
    /** Abrir un documento con otra aplicación. */
    boolean abrir(String ruta);

    /** Preguntar si se permite conectar con servidores nuevos (uno por línea). Puede bloquear. */
    boolean confirmarServidores(String servidores);

    /** Número de sesiones activas con el SGD. */
    void estado(int activas);
}
