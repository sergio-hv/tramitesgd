package local.tramitedoc.movil;

import androidx.appcompat.app.AppCompatActivity;

/**
 * En las tiendas, de las actualizaciones se encarga la tienda: aquí no hay nada que hacer.
 * La versión que se descarga de GitHub tiene la suya en src/github.
 */
final class Actualizador {
    static final boolean DISPONIBLE = false;
    static final String PREF_BUSCAR = "buscar_actualizaciones";

    interface AlTerminar {
        void resultado(String texto);
    }

    private Actualizador() { }

    static void alMostrar(AppCompatActivity a) { }

    static void buscarAhora(AppCompatActivity a, AlTerminar alTerminar) { }

    static String ultimaBusqueda(AppCompatActivity a) {
        return "";
    }
}
