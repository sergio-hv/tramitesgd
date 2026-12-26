package local.tramitedoc.movil;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.ShapeDrawable;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.Menu;
import android.view.MenuItem;
import android.view.SubMenu;
import android.view.View;
import android.widget.LinearLayout;

import androidx.appcompat.view.menu.MenuBuilder;
import androidx.appcompat.widget.PopupMenu;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.ColorUtils;

import com.google.android.material.button.MaterialButton;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * Barra inferior de acciones del SGD, con componentes de Material 3.
 *
 * La vista adaptada (sgd-movil.js) no muestra las barras de botones del SGD: envía la
 * lista de acciones de la barra activa (texto, símbolo, si está habilitada, sus
 * opciones y si va en “Más”) cada vez que cambia. Esta clase la dibuja y, al tocar
 * una acción, avisa con su identificador para que la página haga clic en el botón
 * original. La lógica del SGD no cambia.
 *
 * Cada acción es un botón con el ícono encima del texto. Un botón con lista de
 * opciones (“Firmar Doc. ▴”) lleva a su lado una flecha que abre la lista; si la
 * lista ya incluye la acción del botón, el botón mismo la abre. Las acciones que no
 * caben van al menú “Más”.
 */
final class BarraAcciones {

    /** Recibe el identificador de la acción tocada. */
    interface Oyente {
        void tocar(String id);
    }

    private static final String MAS = "Más";

    private final LinearLayout vista;
    private final Context contexto;
    private final Oyente oyente;
    private String ultimo = "";
    private boolean hayAcciones;
    private int colorFondo;
    private int colorContenido;

    BarraAcciones(LinearLayout vista, Oyente oyente) {
        this.vista = vista;
        this.contexto = vista.getContext();
        this.oyente = oyente;
    }

    /** Hay acciones que mostrar (la barra debe verse si no hay teclado). */
    boolean hayAcciones() {
        return hayAcciones;
    }

    /** Colores del tema: fondo (superficie) y contenido (texto e íconos). */
    void colores(int fondo, int contenido) {
        colorFondo = fondo;
        colorContenido = contenido;
        vista.setBackgroundColor(fondo);
        if (!ultimo.isEmpty()) dibujar(ultimo);
    }

    /**
     * Con el teléfono girado hay poco alto y ancho de sobra: la barra es más baja y el
     * ícono va al lado del texto.
     */
    private boolean enLinea() {
        android.content.res.Configuration c = contexto.getResources().getConfiguration();
        return c.screenHeightDp < 480 && c.screenWidthDp >= 600;
    }

    private int alto() {
        return dp(enLinea() ? 56 : 80);
    }

    /** Todas del mismo ancho o, en una línea, cada una según su texto (con lo que sobre, repartido). */
    private int ancho() {
        return enLinea() ? LinearLayout.LayoutParams.WRAP_CONTENT : 0;
    }

    /** Cambió el tamaño o la posición de la pantalla: se dibuja de nuevo. */
    void pantallaCambiada() {
        if (!ultimo.isEmpty()) dibujar(ultimo);
    }

    /** Lista nueva enviada por la página (JSON: {botones: [...]}). */
    void mostrar(String json) {
        if (json == null) json = "";
        ultimo = json;
        dibujar(json);
    }

    /**
     * Mientras se carga otra página: los botones se quedan, desactivados, hasta que
     * llegue la lista nueva (así la barra no parpadea entre una página y otra).
     */
    void desactivar() {
        for (int i = 0; i < vista.getChildCount(); i++) desactivar(vista.getChildAt(i));
    }

    private void desactivar(View v) {
        v.setEnabled(false);
        if (v instanceof LinearLayout) {
            LinearLayout grupo = (LinearLayout) v;
            for (int i = 0; i < grupo.getChildCount(); i++) desactivar(grupo.getChildAt(i));
        }
    }

    /** Sin acciones (página sin barra, fuera del SGD o vista adaptada apagada). */
    void vaciar() {
        ultimo = "";
        vista.removeAllViews();
        hayAcciones = false;
    }

    // ------------------------------------------------------------------ dibujo

    /** Una acción de la lista. */
    private static final class Accion {
        String id;
        String texto;
        String simbolo;
        boolean activo;
        boolean mas;
        boolean soloLista;
        final List<Accion> opciones = new ArrayList<>();
    }

    private static Accion leer(JSONObject o) {
        Accion a = new Accion();
        a.id = o.optString("id");
        a.texto = o.optString("texto");
        a.simbolo = o.optString("simbolo");
        a.activo = o.optBoolean("activo", true);
        a.mas = o.optBoolean("mas", false);
        a.soloLista = o.optBoolean("soloLista", false);
        JSONArray op = o.optJSONArray("opciones");
        if (op != null) {
            for (int i = 0; i < op.length(); i++) {
                JSONObject x = op.optJSONObject(i);
                if (x != null) a.opciones.add(leer(x));
            }
        }
        return a;
    }

    private void dibujar(String json) {
        List<Accion> enBarra = new ArrayList<>();
        List<Accion> enMas = new ArrayList<>();
        try {
            JSONArray botones = json.isEmpty() ? new JSONArray() : new JSONObject(json).optJSONArray("botones");
            if (botones != null) {
                for (int i = 0; i < botones.length(); i++) {
                    JSONObject o = botones.optJSONObject(i);
                    if (o == null) continue;
                    Accion a = leer(o);
                    (a.mas ? enMas : enBarra).add(a);
                }
            }
        } catch (JSONException e) {
            // Lista ilegible: se trata como vacía.
        }
        vista.removeAllViews();
        for (Accion a : enBarra) vista.addView(espacio(a));
        if (!enMas.isEmpty()) {
            MaterialButton mas = boton(MAS, "more_horiz", true);
            mas.setOnClickListener(v -> lista(v, enMas));
            vista.addView(mas, new LinearLayout.LayoutParams(ancho(), alto(), 1f));
        }
        hayAcciones = !enBarra.isEmpty() || !enMas.isEmpty();
    }

    /** Lugar de una acción en la barra: su botón y, si tiene lista aparte, la flecha. */
    private View espacio(Accion a) {
        MaterialButton b = boton(a.texto, a.simbolo, a.activo);
        if (a.opciones.isEmpty()) {
            b.setOnClickListener(v -> oyente.tocar(a.id));
            b.setLayoutParams(new LinearLayout.LayoutParams(ancho(), alto(), 1f));
            return b;
        }
        if (a.soloLista) {
            b.setOnClickListener(v -> lista(v, a.opciones));
            b.setLayoutParams(new LinearLayout.LayoutParams(ancho(), alto(), 1f));
            return b;
        }
        b.setOnClickListener(v -> oyente.tocar(a.id));
        LinearLayout grupo = new LinearLayout(contexto);
        grupo.setOrientation(LinearLayout.HORIZONTAL);
        grupo.setGravity(Gravity.CENTER_VERTICAL);
        grupo.addView(b, new LinearLayout.LayoutParams(ancho(), alto(), 1f));
        MaterialButton flecha = boton("", "arrow_drop_up", a.activo);
        flecha.setContentDescription("Opciones de " + a.texto);
        flecha.setIconGravity(MaterialButton.ICON_GRAVITY_TEXT_START);
        flecha.setIconPadding(0);
        flecha.setPadding(0, 0, 0, 0);
        flecha.setOnClickListener(v -> lista(v, a.opciones));
        grupo.addView(flecha, new LinearLayout.LayoutParams(dp(32), alto()));
        grupo.setLayoutParams(new LinearLayout.LayoutParams(ancho(), alto(), enLinea() ? 1f : 1.3f));
        return grupo;
    }

    /** Botón de texto de Material con el ícono encima del texto (como la barra de navegación). */
    private MaterialButton boton(String texto, String simbolo, boolean activo) {
        MaterialButton b = new MaterialButton(contexto, null, androidx.appcompat.R.attr.borderlessButtonStyle);
        b.setText(texto);
        b.setAllCaps(false);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        boolean enLinea = enLinea();
        b.setMaxLines(enLinea ? 1 : 2);
        b.setEllipsize(TextUtils.TruncateAt.END);
        b.setGravity(Gravity.CENTER);
        b.setInsetTop(0);
        b.setInsetBottom(0);
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        b.setMinHeight(0);
        b.setMinimumHeight(0);
        int margen = dp(enLinea ? 4 : 12);
        b.setPadding(dp(4), margen, dp(4), margen);
        b.setCornerRadius(dp(16));
        Drawable icono = icono(simbolo);
        if (icono != null) {
            b.setIcon(icono);
            b.setIconSize(dp(24));
            b.setIconPadding(texto.isEmpty() ? 0 : dp(enLinea ? 8 : 4));
            b.setIconGravity(enLinea ? MaterialButton.ICON_GRAVITY_TEXT_START : MaterialButton.ICON_GRAVITY_TOP);
        }
        // Desactivado: el mismo color al 38 %, como pide Material.
        ColorStateList color = new ColorStateList(
                new int[][]{{-android.R.attr.state_enabled}, {}},
                new int[]{ColorUtils.setAlphaComponent(colorContenido, 97), colorContenido});
        b.setTextColor(color);
        b.setIconTint(color);
        b.setRippleColor(ColorStateList.valueOf(ColorUtils.setAlphaComponent(colorContenido, 31)));
        b.setEnabled(activo);
        if (!texto.isEmpty()) b.setContentDescription(texto);
        return b;
    }

    /** Ícono generado por herramientas/iconos.py (res/drawable/td_<símbolo>.xml). */
    private Drawable icono(String simbolo) {
        if (simbolo == null || !simbolo.matches("[a-z0-9_]+")) return null;
        int id = contexto.getResources().getIdentifier("td_" + simbolo, "drawable", contexto.getPackageName());
        return id == 0 ? null : ContextCompat.getDrawable(contexto, id);
    }

    /** Primer identificador de opción en los menús (los submenús usan 0). */
    private static final int BASE_ID = 1000;

    /**
     * Lista de opciones (o el menú “Más”) sobre el botón que la abre. Un botón con
     * lista dentro de “Más” aparece con su acción (si la tiene aparte) y un submenú
     * con sus opciones. Cada entrada lleva el ícono de su acción.
     */
    private void lista(View ancla, List<Accion> acciones) {
        lista(ancla, acciones, Gravity.TOP);
    }

    /**
     * Menú que pide la página (sgd-movil.js, “menús nativos”), con las mismas opciones y el
     * mismo aspecto que los de la barra. Se abre junto al ancla, hacia donde haya espacio.
     */
    void menuPagina(View ancla, JSONArray opciones) {
        List<Accion> acciones = new ArrayList<>();
        for (int i = 0; i < opciones.length(); i++) {
            JSONObject o = opciones.optJSONObject(i);
            if (o != null) acciones.add(leer(o));
        }
        if (!acciones.isEmpty()) lista(ancla, acciones, Gravity.NO_GRAVITY);
    }

    private void lista(View ancla, List<Accion> acciones, int lado) {
        PopupMenu menu = new PopupMenu(contexto, ancla, lado);
        List<String> ids = new ArrayList<>();
        boolean conIconos = mostrarIconos(menu.getMenu(), acciones);
        for (Accion a : acciones) {
            if (a.opciones.isEmpty() || !a.soloLista) {
                ponerIcono(menu.getMenu().add(Menu.NONE, BASE_ID + ids.size(), ids.size(), a.texto), a, conIconos);
                ids.add(a.id);
            }
            if (!a.opciones.isEmpty()) {
                SubMenu sub = menu.getMenu().addSubMenu(Menu.NONE, 0, ids.size(), a.texto);
                ponerIcono(sub.getItem(), a, conIconos);
                boolean subConIconos = mostrarIconos(sub, a.opciones);
                for (Accion o : a.opciones) {
                    ponerIcono(sub.add(Menu.NONE, BASE_ID + ids.size(), ids.size(), o.texto), o, subConIconos);
                    ids.add(o.id);
                }
            }
        }
        menu.setOnMenuItemClickListener(item -> {
            int i = item.getItemId() - BASE_ID;
            if (i < 0 || i >= ids.size()) return false;
            oyente.tocar(ids.get(i));
            return true;
        });
        menu.show();
    }

    /** Los menús ocultan los íconos si no se pide lo contrario. Falso si ninguna acción tiene. */
    @SuppressLint("RestrictedApi")
    private boolean mostrarIconos(Menu menu, List<Accion> acciones) {
        boolean hay = false;
        for (Accion a : acciones) hay |= icono(a.simbolo) != null;
        if (hay && menu instanceof MenuBuilder) ((MenuBuilder) menu).setOptionalIconsVisible(true);
        return hay;
    }

    /** Ícono y estado de una entrada; si las demás tienen ícono y esta no, deja su espacio. */
    private void ponerIcono(MenuItem entrada, Accion a, boolean conIconos) {
        entrada.setEnabled(a.activo);
        if (!conIconos) return;
        Drawable icono = icono(a.simbolo);
        if (icono == null) {
            ShapeDrawable vacio = new ShapeDrawable();
            vacio.getPaint().setColor(0);
            vacio.setIntrinsicWidth(dp(24));
            vacio.setIntrinsicHeight(dp(24));
            icono = vacio;
        } else {
            icono = icono.mutate();
            icono.setTint(a.activo ? colorContenido : ColorUtils.setAlphaComponent(colorContenido, 97));
        }
        entrada.setIcon(icono);
    }

    private int dp(int valor) {
        return Math.round(valor * contexto.getResources().getDisplayMetrics().density);
    }
}
