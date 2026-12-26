package local.tramitedoc.movil;

import android.app.Activity;
import android.app.Application;
import android.os.Bundle;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.google.android.material.color.DynamicColors;

/**
 * Aplica el tema elegido (claro, oscuro o el del sistema), los colores dinámicos de
 * Material You (tomados del fondo de pantalla) y, si se pidió, el fondo negro puro.
 */
public final class AplicacionTramiteDoc extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        Tema.aplicarModo(Tema.modo(this));
        DynamicColors.applyToActivitiesIfAvailable(this);
        // Se registra después del color dinámico para superponerse a él.
        registerActivityLifecycleCallbacks(new ActivityLifecycleCallbacks() {
            @Override
            public void onActivityPreCreated(@NonNull Activity a, @Nullable Bundle b) {
                if (Tema.negro(a)) Tema.superponerNegro(a);
            }

            @Override public void onActivityCreated(@NonNull Activity a, @Nullable Bundle b) { }
            @Override public void onActivityStarted(@NonNull Activity a) { }
            @Override public void onActivityResumed(@NonNull Activity a) { }
            @Override public void onActivityPaused(@NonNull Activity a) { }
            @Override public void onActivityStopped(@NonNull Activity a) { }
            @Override public void onActivitySaveInstanceState(@NonNull Activity a, @NonNull Bundle b) { }
            @Override public void onActivityDestroyed(@NonNull Activity a) { }
        });
    }
}
