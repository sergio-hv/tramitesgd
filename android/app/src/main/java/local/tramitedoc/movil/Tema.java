package local.tramitedoc.movil;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;

import androidx.appcompat.app.AppCompatDelegate;

import com.google.android.material.color.DynamicColors;

/**
 * Tema de la aplicación: claro, oscuro o el del sistema, y el estilo del modo oscuro
 * (el gris oscuro de Material o negro puro). El color de acento siempre es el del
 * fondo de pantalla (color dinámico).
 */
final class Tema {

    static final String PREF_MODO = "tema";
    static final String PREF_NEGRO = "oscuro_negro";
    static final String SISTEMA = "sistema";
    static final String CLARO = "claro";
    static final String OSCURO = "oscuro";

    private Tema() { }

    private static SharedPreferences preferencias(Context c) {
        return c.getSharedPreferences("tramitedoc", Context.MODE_PRIVATE);
    }

    static String modo(Context c) {
        return preferencias(c).getString(PREF_MODO, SISTEMA);
    }

    static boolean negro(Context c) {
        return preferencias(c).getBoolean(PREF_NEGRO, false);
    }

    /** Claro, oscuro o el del sistema, para toda la aplicación. */
    static void aplicarModo(String modo) {
        AppCompatDelegate.setDefaultNightMode(
                CLARO.equals(modo) ? AppCompatDelegate.MODE_NIGHT_NO
                        : OSCURO.equals(modo) ? AppCompatDelegate.MODE_NIGHT_YES
                        : AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM);
    }

    /** Fondo negro puro (solo tiene efecto en modo oscuro: en claro la superposición está vacía). */
    static void superponerNegro(Activity a) {
        a.getTheme().applyStyle(R.style.SuperposicionNegro, true);
    }

    /** Vuelve a armar los colores de una actividad ya creada: tema base, color dinámico y, si corresponde, negro. */
    static void aplicarColores(Activity a) {
        a.getTheme().applyStyle(R.style.Tema, true);
        DynamicColors.applyToActivityIfAvailable(a);
        if (negro(a)) superponerNegro(a);
    }
}
