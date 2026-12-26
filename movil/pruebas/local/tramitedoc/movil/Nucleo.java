package local.tramitedoc.movil;
// Los mismos métodos que declara la aplicación Android, para probar el puente en este equipo.
public final class Nucleo {
    public static native void inicializar(String carpetaDatos);
    public static native boolean atenderEnlace(String enlace, String carpetaDocumentos, OyenteNucleo oyente);
    public static native void detenerTodo();
    public static native int sesionesActivas();
}
