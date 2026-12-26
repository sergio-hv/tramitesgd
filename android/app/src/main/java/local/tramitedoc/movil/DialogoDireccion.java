package local.tramitedoc.movil;

import android.app.Activity;
import android.view.View;

import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.google.android.material.textfield.TextInputEditText;

import java.util.function.Consumer;

/** Pide la dirección del SGD: la primera vez, en la pantalla principal; después, desde Configuración. */
final class DialogoDireccion {

    private DialogoDireccion() { }

    /**
     * @param actual   dirección guardada (vacía si no hay)
     * @param alGuardar recibe la dirección nueva, ya validada
     * @param alFallar  recibe el motivo si la dirección no es válida
     */
    static void mostrar(Activity a, String actual, Consumer<String> alGuardar, Consumer<String> alFallar) {
        View vista = a.getLayoutInflater().inflate(R.layout.dialogo_direccion, null);
        TextInputEditText campo = vista.findViewById(R.id.texto_direccion);
        campo.setText(actual);
        new MaterialAlertDialogBuilder(a)
                .setTitle(R.string.direccion)
                .setMessage("Página de inicio de sesión del Sistema de Gestión Documental de su entidad, por ejemplo "
                        + "https://sgd.ejemplo.gob.pe/sgd/login.do\n\nAl guardar, se abre esa página.")
                .setView(vista)
                .setPositiveButton("Guardar", (d, w) -> {
                    String url = campo.getText() == null ? "" : campo.getText().toString().trim();
                    if (url.startsWith("https://")) {
                        alGuardar.accept(url);
                    } else {
                        alFallar.accept("La dirección debe empezar con https://");
                    }
                })
                .setNegativeButton("Cancelar", null)
                .show();
    }
}
