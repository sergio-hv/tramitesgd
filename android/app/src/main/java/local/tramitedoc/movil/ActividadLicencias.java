package local.tramitedoc.movil;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.SpannableString;
import android.text.Spanned;
import android.text.TextWatcher;
import android.text.method.LinkMovementMethod;
import android.text.style.ClickableSpan;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.appbar.AppBarLayout;
import com.google.android.material.appbar.MaterialToolbar;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.function.Consumer;

/**
 * “Acerca de TramiteSGD” y las pantallas a las que lleva: la licencia y los componentes de terceros.
 * Los datos son los de nucleo/src/licencias.rs, que los saca de LICENCIAS.md.
 *
 * <p>Con PAGINA muestra una de las dos listas y, con DOCUMENTO o COMPONENTE, el texto de uno.
 * Son textos largos: se muestran como una lista de párrafos.
 */
public final class ActividadLicencias extends AppCompatActivity {
    private static final String PAGINA = "pagina";
    private static final int LICENCIA = 0;
    private static final int COMPONENTES = 1;
    private static final String DOCUMENTO = "documento";
    private static final String COMPONENTE = "componente";

    /** Ya leídos: son varios cientos de KB. */
    private static JSONObject datos;

    private Adaptador adaptador;

    @Override
    protected void onCreate(Bundle guardado) {
        super.onCreate(guardado);
        EdgeToEdge.enable(this);
        setContentView(R.layout.actividad_licencias);

        MaterialToolbar barra = findViewById(R.id.barra);
        AppBarLayout barraApp = findViewById(R.id.barra_app);
        RecyclerView lista = findViewById(R.id.lista);
        barra.setNavigationOnClickListener(v -> getOnBackPressedDispatcher().onBackPressed());
        adaptador = new Adaptador();
        lista.setLayoutManager(new LinearLayoutManager(this));
        lista.setAdapter(adaptador);
        lista.setItemAnimator(null); // al buscar, las filas cambian con cada letra

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.raiz), (v, bordes) -> {
            Insets b = bordes.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            barraApp.setPadding(b.left, b.top, b.right, 0);
            lista.setPadding(b.left, 0, b.right, b.bottom);
            return WindowInsetsCompat.CONSUMED;
        });

        try {
            if (datos == null) {
                datos = new JSONObject(Nucleo.licencias(leerArchivo(), version()));
            }
            int pagina = getIntent().getIntExtra(PAGINA, -1);
            int documento = getIntent().getIntExtra(DOCUMENTO, -1);
            int componente = getIntent().getIntExtra(COMPONENTE, -1);
            if (documento >= 0) {
                JSONObject d = datos.getJSONArray("documentos").getJSONObject(documento);
                barra.setTitle(d.getString("titulo"));
                adaptador.mostrar(enlazar(parrafos(new ArrayList<>(), d.getString("texto")), d));
            } else if (componente >= 0) {
                JSONObject c = datos.getJSONArray("componentes").getJSONObject(componente);
                barra.setTitle(c.getString("nombre"));
                adaptador.mostrar(paginaComponente(c));
            } else if (pagina == LICENCIA) {
                barra.setTitle(R.string.licencia);
                adaptador.mostrar(paginaLicencia());
            } else if (pagina == COMPONENTES) {
                barra.setTitle(R.string.componentes);
                adaptador.mostrar(paginaComponentes());
                adaptador.agregar(componentes(""));
                adaptador.alBuscar = this::buscar;
            } else {
                adaptador.mostrar(paginaPrincipal());
            }
        } catch (JSONException | NullPointerException e) {
            adaptador.mostrar(parrafos(new ArrayList<>(), "No se pudieron leer las licencias."));
        }
    }

    /** null si no se pudo leer; el núcleo devuelve entonces un aviso. */
    private String leerArchivo() {
        try (InputStream r = getAssets().open("LICENCIAS.md")) {
            ByteArrayOutputStream todo = new ByteArrayOutputStream();
            byte[] parte = new byte[64 * 1024];
            for (int n = r.read(parte); n >= 0; n = r.read(parte)) {
                todo.write(parte, 0, n);
            }
            return new String(todo.toByteArray(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            return null;
        }
    }

    // ------------------------------------------------------------- Contenido

    private List<Elemento> paginaPrincipal() throws JSONException {
        List<Elemento> l = new ArrayList<>();
        l.add(new Elemento(Elemento.CABECERA, datos.getString("version")));
        // El primero dice de qué proyecto es; los demás, los derechos de autor, van al final.
        JSONArray proyecto = datos.getJSONArray("proyecto");
        if (proyecto.length() > 0) {
            l.add(new Elemento(Elemento.CENTRADO, proyecto.getString(0)));
        }
        l.add(new Elemento(Elemento.CENTRADO, datos.getString("licencia")));
        l.add(fila(getString(R.string.licencia), "", PAGINA, LICENCIA));
        int cuantos = datos.getJSONArray("componentes").length();
        if (cuantos > 0) {
            l.add(fila(getString(R.string.componentes_terceros, cuantos), "", PAGINA, COMPONENTES));
        }
        l.add(sitio(Elemento.EXTERNA, R.string.codigo_fuente, datos.getString("codigo_fuente")));
        for (int i = 1; i < proyecto.length(); i++) {
            l.add(new Elemento(Elemento.CENTRADO, proyecto.getString(i)));
        }
        return l;
    }

    private List<Elemento> paginaLicencia() throws JSONException {
        List<Elemento> l = new ArrayList<>();
        JSONArray inicio = datos.getJSONArray("inicio");
        for (int i = 0; i < inicio.length(); i++) {
            l.add(new Elemento(Elemento.PARRAFO, inicio.getString(i)));
        }
        JSONArray resumen = datos.getJSONArray("resumen");
        if (resumen.length() > 0) {
            l.add(new Elemento(Elemento.TITULO, getString(R.string.en_resumen)));
            for (int i = 0; i < resumen.length(); i++) {
                l.add(new Elemento(Elemento.PARRAFO, "•  " + resumen.getString(i)));
            }
            l.add(new Elemento(Elemento.NOTA, datos.getString("nota_resumen")));
        }
        JSONArray documentos = datos.getJSONArray("documentos");
        if (documentos.length() > 0) {
            l.add(new Elemento(Elemento.TITULO, getString(R.string.textos_completos)));
            for (int i = 0; i < documentos.length(); i++) {
                l.add(fila(documentos.getJSONObject(i).getString("titulo"), "", DOCUMENTO, i));
            }
        }
        return l;
    }

    private List<Elemento> paginaComponentes() throws JSONException {
        List<Elemento> l = new ArrayList<>();
        l.add(new Elemento(Elemento.BUSQUEDA, ""));
        l.add(new Elemento(Elemento.NOTA, datos.getString("nota_componentes")));
        return l;
    }

    /** Los que coinciden con la búsqueda, por nombre o por licencia. */
    private List<Elemento> componentes(String busca) throws JSONException {
        List<Elemento> filas = new ArrayList<>();
        JSONArray todos = datos.getJSONArray("componentes");
        for (int i = 0; i < todos.length(); i++) {
            JSONObject c = todos.getJSONObject(i);
            String nombre = c.getString("nombre");
            String licencia = c.getString("licencia");
            if ((nombre + "\n" + licencia).toLowerCase(Locale.ROOT).contains(busca)) {
                filas.add(fila(nombre, licencia, COMPONENTE, i));
            }
        }
        if (filas.isEmpty() && todos.length() > 0) {
            filas.add(new Elemento(Elemento.NOTA, getString(R.string.sin_coincidencias)));
        }
        return filas;
    }

    private List<Elemento> paginaComponente(JSONObject c) throws JSONException {
        List<Elemento> l = new ArrayList<>();
        l.add(new Elemento(Elemento.PARRAFO, "Licencia: " + c.getString("licencia")));
        if (!c.getString("autores").isEmpty()) {
            l.add(new Elemento(Elemento.PARRAFO, "Autores: " + c.getString("autores")));
        }
        String sitio = c.getString("sitio");
        if (sitio.startsWith("https://")) {
            l.add(sitio(Elemento.ENLACE, R.string.abrir_sitio, sitio));
        }
        JSONArray textos = c.getJSONArray("textos");
        for (int i = 0; i < textos.length(); i++) {
            l.add(new Elemento(Elemento.TITULO, textos.length() == 1
                    ? getString(R.string.texto_licencia) : getString(R.string.texto_licencia_n, i + 1)));
            parrafos(l, datos.getJSONArray("textos").getString(textos.getInt(i)));
        }
        return l;
    }

    private static List<Elemento> parrafos(List<Elemento> l, String texto) {
        for (String p : texto.split("\n\n")) {
            l.add(new Elemento(Elemento.PARRAFO, p));
        }
        return l;
    }

    /** Pone el enlace a otro documento en el párrafo que tiene sus palabras. */
    private List<Elemento> enlazar(List<Elemento> parrafos, JSONObject documento) throws JSONException {
        JSONObject enlace = documento.optJSONObject("enlace");
        if (enlace == null) {
            return parrafos;
        }
        String palabras = enlace.getString("palabras");
        int destino = enlace.getInt("documento");
        for (Elemento p : parrafos) {
            if (p.texto.contains(palabras)) {
                p.enlace = palabras;
                p.alTocarEnlace = () -> abrir(DOCUMENTO, destino);
                break;
            }
        }
        return parrafos;
    }

    private void abrir(String cual, int indice) {
        startActivity(new Intent(this, ActividadLicencias.class).putExtra(cual, indice));
    }

    /** Una dirección que se abre en el navegador. Solo ENLACE la muestra. */
    private Elemento sitio(int tipo, int titulo, String direccion) {
        Elemento e = new Elemento(tipo, getString(titulo));
        e.detalle = direccion;
        e.alTocar = () -> {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(direccion)));
            } catch (ActivityNotFoundException sinNavegador) {
                Toast.makeText(this, direccion, Toast.LENGTH_LONG).show();
            }
        };
        return e;
    }

    private String version() {
        try {
            return getPackageManager()
                    .getPackageInfo(getPackageName(), PackageManager.PackageInfoFlags.of(0)).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "?";
        }
    }

    private Elemento fila(String titulo, String detalle, String cual, int indice) {
        Elemento e = new Elemento(Elemento.FILA, titulo);
        e.detalle = detalle;
        e.alTocar = () -> abrir(cual, indice);
        return e;
    }

    private void buscar(String texto) {
        try {
            adaptador.agregar(componentes(texto.trim().toLowerCase(Locale.ROOT)));
        } catch (JSONException e) {
            // Ya se leyeron al abrir la pantalla.
        }
    }

    // ----------------------------------------------------------------- Lista

    private static final class Elemento {
        static final int PARRAFO = R.layout.fila_licencia;
        static final int TITULO = R.layout.titulo_licencia;
        static final int NOTA = R.layout.nota_licencia;
        static final int FILA = R.layout.fila_componente;
        static final int ENLACE = R.layout.fila_enlace;
        static final int EXTERNA = R.layout.fila_externa;
        static final int CENTRADO = R.layout.centrado_acerca;
        static final int CABECERA = R.layout.cabecera_acerca;
        static final int BUSQUEDA = R.layout.busqueda_componente;

        /** Su diseño, que es también el tipo de fila. */
        final int tipo;
        final String texto;
        String detalle = "";
        Runnable alTocar;
        /** Las palabras del texto que se pueden tocar, si las hay. */
        String enlace;
        Runnable alTocarEnlace;

        Elemento(int tipo, String texto) {
            this.tipo = tipo;
            this.texto = texto;
        }
    }

    private static final class Adaptador extends RecyclerView.Adapter<Adaptador.Fila> {
        private List<Elemento> elementos = new ArrayList<>();
        /** Los que no dependen de la búsqueda. */
        private int fijos;
        private String busca = "";
        Consumer<String> alBuscar = texto -> { };

        /** Solo se llama al abrir la pantalla. */
        @android.annotation.SuppressLint("NotifyDataSetChanged")
        void mostrar(List<Elemento> nuevos) {
            elementos = nuevos;
            fijos = nuevos.size();
            notifyDataSetChanged();
        }

        /** Reemplaza lo que va después de lo fijo, sin tocar el campo donde se escribe. */
        void agregar(List<Elemento> nuevos) {
            int antes = elementos.size() - fijos;
            elementos.subList(fijos, elementos.size()).clear();
            notifyItemRangeRemoved(fijos, antes);
            elementos.addAll(nuevos);
            notifyItemRangeInserted(fijos, nuevos.size());
        }

        static final class Fila extends RecyclerView.ViewHolder {
            final TextView texto;
            final TextView detalle;

            Fila(View vista) {
                super(vista);
                texto = vista.findViewById(R.id.texto);
                detalle = vista.findViewById(R.id.detalle);
            }
        }

        @Override
        public int getItemViewType(int posicion) {
            return elementos.get(posicion).tipo;
        }

        @NonNull
        @Override
        public Fila onCreateViewHolder(@NonNull ViewGroup padre, int tipo) {
            Fila fila = new Fila(LayoutInflater.from(padre.getContext()).inflate(tipo, padre, false));
            if (tipo == Elemento.BUSQUEDA) {
                fila.texto.addTextChangedListener(new TextWatcher() {
                    @Override
                    public void beforeTextChanged(CharSequence t, int inicio, int antes, int despues) { }

                    @Override
                    public void onTextChanged(CharSequence t, int inicio, int antes, int cuantos) { }

                    @Override
                    public void afterTextChanged(Editable t) {
                        // Al volver a mostrar la fila se le pone lo que ya se buscó.
                        if (!busca.contentEquals(t)) {
                            busca = t.toString();
                            alBuscar.accept(busca);
                        }
                    }
                });
            }
            return fila;
        }

        @Override
        public void onBindViewHolder(@NonNull Fila fila, int posicion) {
            Elemento e = elementos.get(posicion);
            fila.texto.setText(e.tipo == Elemento.BUSQUEDA ? busca : e.enlace != null ? conEnlace(e) : e.texto);
            if (e.tipo == Elemento.PARRAFO) {
                fila.texto.setMovementMethod(e.enlace != null ? LinkMovementMethod.getInstance() : null);
            }
            if (fila.detalle != null) {
                fila.detalle.setText(e.detalle);
                fila.detalle.setVisibility(e.detalle.isEmpty() ? View.GONE : View.VISIBLE);
            }
            if (e.alTocar != null) {
                fila.itemView.setOnClickListener(v -> e.alTocar.run());
            }
        }

        private static CharSequence conEnlace(Elemento e) {
            SpannableString t = new SpannableString(e.texto);
            int inicio = e.texto.indexOf(e.enlace);
            t.setSpan(new ClickableSpan() {
                @Override
                public void onClick(@NonNull View v) {
                    e.alTocarEnlace.run();
                }
            }, inicio, inicio + e.enlace.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            return t;
        }

        @Override
        public int getItemCount() {
            return elementos.size();
        }
    }
}
