package local.tramitedoc.movil;

import android.os.Bundle;
import android.text.format.DateUtils;
import android.view.LayoutInflater;
import android.view.MenuItem;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import android.widget.TextView;

import androidx.activity.EdgeToEdge;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.PopupMenu;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.appbar.AppBarLayout;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.google.android.material.snackbar.Snackbar;

import java.io.File;
import java.util.ArrayList;
import java.util.List;

/** Lista de los documentos descargados del SGD: abrir, compartir y eliminar. */
public final class ActividadDocumentos extends AppCompatActivity {

    private final List<File> documentos = new ArrayList<>();
    private final Adaptador adaptador = new Adaptador();
    private RecyclerView lista;
    private TextView vacio;
    private File base;

    @Override
    protected void onCreate(Bundle guardado) {
        super.onCreate(guardado);
        EdgeToEdge.enable(this);
        setContentView(R.layout.actividad_documentos);
        base = Archivos.documentos(this);

        MaterialToolbar barra = findViewById(R.id.barra);
        AppBarLayout barraApp = findViewById(R.id.barra_app);
        lista = findViewById(R.id.lista);
        vacio = findViewById(R.id.vacio);

        barra.setNavigationOnClickListener(v -> getOnBackPressedDispatcher().onBackPressed());
        barra.setOnMenuItemClickListener(this::alElegirMenu);

        lista.setLayoutManager(new LinearLayoutManager(this));
        lista.setAdapter(adaptador);

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.raiz), (v, bordes) -> {
            Insets b = bordes.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            barraApp.setPadding(b.left, b.top, b.right, 0);
            lista.setPadding(b.left, 0, b.right, b.bottom);
            vacio.setPadding(b.left, 0, b.right, b.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        recargar();
    }

    private void recargar() {
        documentos.clear();
        documentos.addAll(ListaDocumentos.recientes(base, 0));
        adaptador.notifyDataSetChanged();
        boolean hay = !documentos.isEmpty();
        lista.setVisibility(hay ? View.VISIBLE : View.GONE);
        vacio.setVisibility(hay ? View.GONE : View.VISIBLE);
    }

    private void aviso(String texto) {
        Snackbar.make(lista, texto, Snackbar.LENGTH_LONG).show();
    }

    private boolean alElegirMenu(MenuItem item) {
        if (item.getItemId() == R.id.menu_vaciar_temp) {
            vaciarTemporales();
            return true;
        }
        return false;
    }

    private void vaciarTemporales() {
        File temp = new File(base, "TEMP");
        File[] hijos = temp.listFiles();
        if (hijos == null || hijos.length == 0) {
            aviso("No hay archivos temporales.");
            return;
        }
        new MaterialAlertDialogBuilder(this)
                .setTitle("¿Vaciar temporales?")
                .setMessage("Se eliminarán " + hijos.length + " archivo(s) de la carpeta TEMP. "
                        + "Son copias de trabajo que el SGD genera al emitir; no afecta a los documentos del SGD.")
                .setNegativeButton("Cancelar", null)
                .setPositiveButton("Vaciar", (d, w) -> {
                    int fallidos = 0;
                    for (File h : hijos) {
                        if (!ProveedorDocumentos.borrar(h)) fallidos++;
                    }
                    ProveedorDocumentos.avisarCambios(this);
                    recargar();
                    aviso(fallidos == 0 ? "Temporales eliminados." : fallidos + " archivo(s) no se pudieron eliminar.");
                })
                .show();
    }

    private void confirmarEliminar(File archivo) {
        new MaterialAlertDialogBuilder(this)
                .setTitle("¿Eliminar documento?")
                .setMessage("“" + archivo.getName() + "” se eliminará de este teléfono. "
                        + "No afecta a la copia que está en el SGD.")
                .setNegativeButton("Cancelar", null)
                .setPositiveButton("Eliminar", (d, w) -> {
                    if (archivo.delete()) {
                        ProveedorDocumentos.avisarCambios(this);
                        recargar();
                        aviso("Documento eliminado.");
                    } else {
                        aviso("No se pudo eliminar “" + archivo.getName() + "”.");
                    }
                })
                .show();
    }

    private void abrir(File archivo) {
        String error = Archivos.abrir(this, archivo);
        if (error != null) aviso(error);
    }

    private void compartir(File archivo) {
        String error = Archivos.compartir(this, archivo);
        if (error != null) aviso(error);
    }

    private void mostrarOpciones(View ancla, File archivo) {
        PopupMenu menu = new PopupMenu(this, ancla);
        menu.inflate(R.menu.documento);
        menu.setOnMenuItemClickListener(item -> {
            int id = item.getItemId();
            if (id == R.id.doc_abrir) {
                abrir(archivo);
            } else if (id == R.id.doc_compartir) {
                compartir(archivo);
            } else if (id == R.id.doc_eliminar) {
                confirmarEliminar(archivo);
            } else {
                return false;
            }
            return true;
        });
        menu.show();
    }

    // ------------------------------------------------------------------ lista

    private static final class Fila extends RecyclerView.ViewHolder {
        final TextView nombre;
        final TextView detalle;
        final ImageButton opciones;

        Fila(View v) {
            super(v);
            nombre = v.findViewById(R.id.nombre);
            detalle = v.findViewById(R.id.detalle);
            opciones = v.findViewById(R.id.opciones);
        }
    }

    private final class Adaptador extends RecyclerView.Adapter<Fila> {
        @NonNull
        @Override
        public Fila onCreateViewHolder(@NonNull ViewGroup padre, int tipo) {
            View v = LayoutInflater.from(padre.getContext()).inflate(R.layout.fila_documento, padre, false);
            return new Fila(v);
        }

        @Override
        public void onBindViewHolder(@NonNull Fila fila, int posicion) {
            File f = documentos.get(posicion);
            String carpeta = ListaDocumentos.carpetaRelativa(base, f);
            CharSequence fecha = DateUtils.getRelativeTimeSpanString(f.lastModified(),
                    System.currentTimeMillis(), DateUtils.MINUTE_IN_MILLIS, DateUtils.FORMAT_ABBREV_RELATIVE);
            StringBuilder detalle = new StringBuilder();
            if (!carpeta.isEmpty()) detalle.append(carpeta).append(" · ");
            detalle.append(ListaDocumentos.tamano(f.length())).append(" · ").append(fecha);

            fila.nombre.setText(f.getName());
            fila.detalle.setText(detalle);
            fila.itemView.setOnClickListener(v -> abrir(f));
            fila.itemView.setOnLongClickListener(v -> {
                mostrarOpciones(fila.opciones, f);
                return true;
            });
            fila.opciones.setOnClickListener(v -> mostrarOpciones(v, f));
            fila.opciones.setContentDescription("Opciones de " + f.getName());
        }

        @Override
        public int getItemCount() {
            return documentos.size();
        }
    }
}
