package local.tramitedoc.movil;

import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import com.google.android.material.appbar.AppBarLayout;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.button.MaterialButtonToggleGroup;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.google.android.material.materialswitch.MaterialSwitch;
import com.google.android.material.snackbar.Snackbar;

import java.io.File;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Configuración: dirección del SGD, vista adaptada, tema (sistema, claro u oscuro),
 * estilo del modo oscuro, registro de hoy, “Acerca de” y, en compilaciones de
 * depuración, la auditoría de diseño. Solo guarda lo elegido: la pantalla principal lo
 * aplica al volver (ActividadPrincipal.onResume). El tema no recarga el SGD, para no
 * perder lo que se esté escribiendo.
 */
public final class ActividadConfiguracion extends AppCompatActivity {

    private SharedPreferences preferencias;
    private View contenido;

    @Override
    protected void onCreate(Bundle guardado) {
        super.onCreate(guardado);
        EdgeToEdge.enable(this);
        setContentView(R.layout.actividad_configuracion);
        preferencias = getSharedPreferences("tramitedoc", MODE_PRIVATE);

        MaterialToolbar barra = findViewById(R.id.barra);
        AppBarLayout barraApp = findViewById(R.id.barra_app);
        contenido = findViewById(R.id.contenido);
        barra.setNavigationOnClickListener(v -> getOnBackPressedDispatcher().onBackPressed());
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.raiz), (v, bordes) -> {
            Insets b = bordes.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            barraApp.setPadding(b.left, b.top, b.right, 0);
            contenido.setPadding(b.left, 0, b.right, b.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        prepararSgd();
        prepararApariencia();
        findViewById(R.id.fila_registro).setOnClickListener(v -> compartirRegistro());
        findViewById(R.id.fila_acerca).setOnClickListener(v -> mostrarAcerca());

        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            findViewById(R.id.desarrollo).setVisibility(View.VISIBLE);
            interruptor(R.id.opcion_auditoria, ActividadPrincipal.PREF_AUDITORIA, false);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        // Sin registro de hoy, la fila queda desactivada y dice por qué.
        boolean hay = registroDeHoy().exists();
        findViewById(R.id.fila_registro).setEnabled(hay);
        findViewById(R.id.titulo_registro).setAlpha(hay ? 1f : 0.38f);
        TextView nota = findViewById(R.id.nota_registro);
        nota.setText(R.string.sin_registro);
        nota.setVisibility(hay ? View.GONE : View.VISIBLE);
    }

    private void aviso(String texto) {
        Snackbar.make(contenido, texto, Snackbar.LENGTH_LONG).show();
    }

    private void interruptor(int id, String preferencia, boolean omision) {
        MaterialSwitch s = findViewById(id);
        s.setChecked(preferencias.getBoolean(preferencia, omision));
        s.setOnCheckedChangeListener((b, activo) -> preferencias.edit().putBoolean(preferencia, activo).apply());
    }

    // ------------------------------------------------------------------ SGD

    private void prepararSgd() {
        String direccion = preferencias.getString(ActividadPrincipal.PREF_URL, "");
        TextView actual = findViewById(R.id.texto_direccion_actual);
        actual.setText(direccion.isEmpty() ? getString(R.string.sin_direccion) : direccion);
        findViewById(R.id.fila_direccion).setOnClickListener(v ->
                DialogoDireccion.mostrar(this, direccion, url -> {
                    // Vuelve a la pantalla principal, que carga la página de inicio
                    // (aunque la dirección sea la misma).
                    preferencias.edit()
                            .putString(ActividadPrincipal.PREF_URL, url)
                            .putBoolean(ActividadPrincipal.PREF_IR_AL_INICIO, true)
                            .apply();
                    finish();
                }, this::aviso));
        interruptor(R.id.opcion_adaptada, ActividadPrincipal.PREF_ADAPTADA, true);
    }

    // ------------------------------------------------------------------ apariencia

    private void prepararApariencia() {
        MaterialButtonToggleGroup tema = findViewById(R.id.grupo_tema);
        MaterialButtonToggleGroup oscuro = findViewById(R.id.grupo_oscuro);
        String modo = Tema.modo(this);
        tema.check(Tema.CLARO.equals(modo) ? R.id.tema_claro
                : Tema.OSCURO.equals(modo) ? R.id.tema_oscuro : R.id.tema_sistema);
        oscuro.check(Tema.negro(this) ? R.id.oscuro_negro : R.id.oscuro_estandar);

        tema.addOnButtonCheckedListener((g, id, marcado) -> {
            if (!marcado) return;
            String nuevo = id == R.id.tema_claro ? Tema.CLARO : id == R.id.tema_oscuro ? Tema.OSCURO : Tema.SISTEMA;
            if (nuevo.equals(Tema.modo(this))) return;
            preferencias.edit().putString(Tema.PREF_MODO, nuevo).apply();
            // Si pasa de claro a oscuro o al revés, esta pantalla se vuelve a crear.
            Tema.aplicarModo(nuevo);
        });
        oscuro.addOnButtonCheckedListener((g, id, marcado) -> {
            if (!marcado) return;
            boolean negro = id == R.id.oscuro_negro;
            if (negro == Tema.negro(this)) return;
            preferencias.edit().putBoolean(Tema.PREF_NEGRO, negro).apply();
            recreate();
        });
    }

    // ------------------------------------------------------------------ ayuda e información

    private File registroDeHoy() {
        String nombre = "log_" + new SimpleDateFormat("dd_MM_yyyy", Locale.ROOT).format(new Date()) + ".txt";
        return new File(Archivos.registros(this), nombre);
    }

    private void compartirRegistro() {
        File registro = registroDeHoy();
        Uri uri = registro.exists() ? ProveedorArchivos.uriPara(this, registro) : null;
        if (uri == null) {
            aviso(getString(R.string.sin_registro));
            return;
        }
        Intent enviar = new Intent(Intent.ACTION_SEND);
        enviar.setType("text/plain");
        enviar.putExtra(Intent.EXTRA_STREAM, uri);
        enviar.setClipData(ClipData.newRawUri(registro.getName(), uri));
        enviar.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        startActivity(Intent.createChooser(enviar, "Compartir registro"));
    }

    private void mostrarAcerca() {
        new MaterialAlertDialogBuilder(this)
                .setTitle(R.string.acerca)
                .setMessage("Versión " + versionApp() + "\n\nCliente del Sistema de Gestión Documental.\n\n"
                        + "Documentos: " + Archivos.documentos(this).getAbsolutePath()
                        + "\n\n© 2026 Sergio Haro Velasquez. Software libre bajo la licencia "
                        + "GPL-3.0 o posterior. Proyecto independiente, sin relación con la ONPE "
                        + "ni con las entidades que usan el SGD.")
                .setPositiveButton("Aceptar", null)
                .show();
    }

    private String versionApp() {
        try {
            return getPackageManager()
                    .getPackageInfo(getPackageName(), PackageManager.PackageInfoFlags.of(0)).versionName;
        } catch (Exception e) {
            return "?";
        }
    }
}
