package local.tramitedoc.movil;

import android.Manifest;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.view.Menu;
import android.view.MenuItem;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.ColorUtils;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.ScriptHandler;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import com.google.android.material.appbar.AppBarLayout;
import com.google.android.material.appbar.MaterialToolbar;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.google.android.material.progressindicator.LinearProgressIndicator;
import com.google.android.material.snackbar.Snackbar;

import java.io.File;
import java.util.Collections;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Pantalla principal: el SGD dentro de un navegador integrado. Cuando la página abre
 * el enlace Tramitedoc:, la aplicación lo atiende con el núcleo en lugar de pasarlo
 * a otra aplicación. Interfaz en Material Design 3.
 */
public final class ActividadPrincipal extends AppCompatActivity {

    static final String PREF_URL = "url_sgd";
    /** Configuración guardó la dirección: hay que cargar la página de inicio al volver. */
    static final String PREF_IR_AL_INICIO = "ir_al_inicio";
    static final String PREF_ADAPTADA = "vista_adaptada";
    /** Auditoría de diseño de la vista adaptada; solo existe en compilaciones de depuración. */
    static final String PREF_AUDITORIA = "auditoria_diseno";
    private static final String PREF_ENLACE = "ultimo_enlace";
    private static final String PREF_PERMISO_PEDIDO = "permiso_notificaciones_pedido";

    private WebView web;
    private AppBarLayout barraApp;
    private MaterialToolbar barra;
    private LinearProgressIndicator progreso;
    private SharedPreferences preferencias;
    private String agenteOriginal;
    private String guionAdaptado;
    private String guionAuditoria;
    private String ultimoEnlace;
    /** Vista adaptada registrada para entrar al inicio de cada página del SGD (null si no lo está). */
    private ScriptHandler guionInicio;
    /** Barra inferior nativa con las acciones de la barra del SGD. */
    private BarraAcciones acciones;
    private android.widget.LinearLayout vistaAcciones;
    /** La página actual ya envió su lista de acciones. */
    private boolean accionesRecibidas;
    /** Número de la carga de página actual (para descartar comprobaciones de cargas viejas). */
    private int cargaActual;
    /** Archivos que el SGD crea dentro de la página (por ejemplo, al ver un PDF). */
    private DescargaPagina descargaPagina;
    /** Origen para el que está registrado el canal de acciones (null: ninguno). */
    private String origenCanal;
    /** Márgenes del sistema (barra de navegación) y si el teclado está abierto. */
    private int bordeInferior;
    /** La página tiene abierta una hoja inferior: la barra de acciones se oculta. */
    private boolean hoja;
    /** Cuánto se oscurece lo que rodea a la página (ver oscurecer): ahora y al final de la animación. */
    private float velo;
    private float veloFinal;
    private android.animation.ValueAnimator animacionVelo;
    private boolean teclado;
    /** Modo claro u oscuro con el que están pintadas las vistas. */
    private int nocheAplicada;
    /** Configuración con la que se cargó la página y se pintaron las vistas (ver aplicarConfiguracion). */
    private boolean adaptadaAplicada;
    private boolean auditoriaAplicada;
    private boolean negroAplicado;
    private ValueCallback<Uri[]> retornoArchivos;
    private final OyenteNucleo oyente = new Oyente();

    /** Selección de archivos para los formularios del SGD. */
    private final ActivityResultLauncher<Intent> selectorArchivos = registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(), resultado -> {
                if (retornoArchivos != null) {
                    retornoArchivos.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(
                            resultado.getResultCode(), resultado.getData()));
                    retornoArchivos = null;
                }
            });

    /** Permiso para la notificación de conexión (sin él, la conexión se mantiene igual). */
    private final ActivityResultLauncher<String> permisoNotificaciones = registerForActivityResult(
            new ActivityResultContracts.RequestPermission(), concedido -> { });

    // ------------------------------------------------------------------ ciclo de vida

    @Override
    protected void onCreate(Bundle guardado) {
        super.onCreate(guardado);
        EdgeToEdge.enable(this);
        preferencias = getSharedPreferences("tramitedoc", MODE_PRIVATE);
        Nucleo.inicializar(Archivos.datos(this).getAbsolutePath());
        // El último enlace se guarda de forma permanente: si Android reinició la
        // aplicación, la reconexión sigue siendo posible.
        ultimoEnlace = preferencias.getString(PREF_ENLACE, null);

        setContentView(R.layout.actividad_principal);
        web = findViewById(R.id.web);
        barra = findViewById(R.id.barra);
        progreso = findViewById(R.id.progreso);
        barraApp = findViewById(R.id.barra_app);
        vistaAcciones = findViewById(R.id.barra_acciones);
        acciones = new BarraAcciones(vistaAcciones, this::tocarAccion);
        acciones.colores(colorDe("colorSurfaceContainer"), colorDe("colorOnSurfaceVariant"));
        nocheAplicada = modoNoche();
        adaptadaAplicada = preferencias.getBoolean(PREF_ADAPTADA, true);
        auditoriaAplicada = auditoriaActiva();
        negroAplicado = Tema.negro(this);
        // Se carga la página de todos modos: el pedido de una ejecución anterior ya no cuenta.
        boolean irAlInicio = preferencias.getBoolean(PREF_IR_AL_INICIO, false);
        preferencias.edit().remove(PREF_IR_AL_INICIO).apply();

        // Borde a borde: la barra superior se extiende bajo la barra de estado y el
        // contenido respeta la barra de navegación y el teclado. La barra de acciones
        // llega hasta el borde (su fondo pasa bajo la barra de navegación) y se oculta
        // con el teclado abierto, como las barras inferiores de Material.
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.raiz), (v, bordes) -> {
            Insets b = bordes.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            barraApp.setPadding(b.left, b.top, b.right, 0);
            // Con el teléfono girado, la cámara o los botones del sistema quedan a un lado.
            ((View) web.getParent()).setPadding(b.left, 0, b.right, 0);
            int margen = Math.round(8 * getResources().getDisplayMetrics().density);
            vistaAcciones.setPadding(b.left + margen, 0, b.right + margen, vistaAcciones.getPaddingBottom());
            bordeInferior = b.bottom;
            teclado = bordes.isVisible(WindowInsetsCompat.Type.ime());
            ubicarAcciones();
            return WindowInsetsCompat.CONSUMED;
        });

        barra.setOnMenuItemClickListener(this::alElegirMenu);
        barra.setNavigationOnClickListener(v -> tocarInicio());

        configurarWeb();

        // “Atrás” (con gesto predictivo): retrocede en el SGD o deja la aplicación en
        // segundo plano, sin cerrarla, para no cortar la sesión.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                volver();
            }
        });

        if (irAlInicio || guardado == null || web.restoreState(guardado) == null) {
            irAlInicio();
        }
        mostrarEstado(Nucleo.sesionesActivas());
    }

    @Override
    protected void onResume() {
        super.onResume();
        aplicarConfiguracion();
        // Si Android cortó la conexión mientras la aplicación estaba en segundo plano
        // (por ejemplo, al editar en Word), se reconecta con el mismo canal. Se lee lo
        // guardado: “Desconectar” en la notificación lo borra y evita la reconexión.
        ultimoEnlace = preferencias.getString(PREF_ENLACE, null);
        if (ultimoEnlace != null && Nucleo.sesionesActivas() == 0) {
            Nucleo.atenderEnlace(ultimoEnlace, Archivos.documentos(this).getAbsolutePath(), oyente);
        }
        mostrarEstado(Nucleo.sesionesActivas());
        Actualizador.alMostrar(this);
    }

    @Override
    protected void onPause() {
        super.onPause();
        // Guarda la sesión del navegador en disco por si Android cierra la aplicación.
        CookieManager.getInstance().flush();
    }

    @Override
    protected void onSaveInstanceState(Bundle salida) {
        super.onSaveInstanceState(salida);
        web.saveState(salida);
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.destroy();
        }
        super.onDestroy();
    }

    // ------------------------------------------------------------------ interfaz

    private void aviso(String texto) {
        Snackbar.make(web, texto, Snackbar.LENGTH_LONG).show();
    }

    private void mostrarEstado(int activas) {
        if (activas > 0) {
            ServicioConexion.iniciar(getApplicationContext());
            pedirPermisoNotificaciones();
        } else {
            ServicioConexion.detener(getApplicationContext());
        }
        if (barra != null) {
            barra.setSubtitle(activas > 0 ? R.string.conectado : R.string.sin_conexion);
        }
    }

    /** Se pide una sola vez; sin permiso, la conexión igual se mantiene, pero la notificación no se ve. */
    private void pedirPermisoNotificaciones() {
        if (isFinishing() || isDestroyed()) return;
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return;
        if (preferencias.getBoolean(PREF_PERMISO_PEDIDO, false)) return;
        preferencias.edit().putBoolean(PREF_PERMISO_PEDIDO, true).apply();
        permisoNotificaciones.launch(Manifest.permission.POST_NOTIFICATIONS);
    }

    private boolean alElegirMenu(MenuItem item) {
        int id = item.getItemId();
        if (id == R.id.menu_documentos) {
            startActivity(new Intent(this, ActividadDocumentos.class));
        } else if (id == R.id.menu_recargar) {
            web.reload();
        } else if (id == R.id.menu_configuracion) {
            startActivity(new Intent(this, ActividadConfiguracion.class));
        } else {
            return false;
        }
        return true;
    }

    // ------------------------------------------------------------------ barra de acciones

    /** Muestra u oculta la barra de acciones y reparte el margen inferior del sistema. */
    private void ubicarAcciones() {
        View raiz = findViewById(R.id.raiz);
        boolean ver = acciones.hayAcciones() && !teclado && !hoja;
        vistaAcciones.setVisibility(ver ? View.VISIBLE : View.GONE);
        if (ver) {
            raiz.setPadding(0, 0, 0, 0);
            vistaAcciones.setPadding(vistaAcciones.getPaddingLeft(), 0, vistaAcciones.getPaddingRight(), bordeInferior);
        } else {
            // Una hoja de la página llega hasta el borde, por detrás de la barra de
            // navegación, y deja ella misma ese espacio al pie.
            raiz.setPadding(0, 0, 0, hoja && !teclado ? 0 : bordeInferior);
        }
        if (hoja) {
            int pie = teclado ? 0 : Math.round(bordeInferior / getResources().getDisplayMetrics().density);
            web.evaluateJavascript("document.documentElement.style.setProperty('--td-pie','" + pie + "px')", null);
        }
    }

    /** Lista de acciones enviada por la página del SGD. */
    private void alRecibirAcciones(String json) {
        if (json.startsWith("{\"menu\":")) {
            abrirMenuPagina(json);
            return;
        }
        accionesRecibidas = true;
        float oscuro = 0;
        hoja = false;
        try {
            org.json.JSONObject datos = new org.json.JSONObject(json);
            oscuro = (float) datos.optDouble("velo", 0);
            hoja = datos.optBoolean("hoja", false);
        } catch (org.json.JSONException e) {
            // Mensaje ilegible: sin hoja y sin oscurecer.
        }
        acciones.mostrar(json);
        ubicarAcciones();
        oscurecer(oscuro);
    }

    /**
     * La página oscurece su recuadro cuando muestra un aviso; aquí se oscurece igual el resto
     * de la pantalla: las barras, los lados y el borde inferior.
     */
    private void oscurecer(float hasta) {
        if (Math.abs(hasta - veloFinal) < 0.005f) return;
        veloFinal = hasta;
        if (animacionVelo != null) animacionVelo.cancel();
        animacionVelo = android.animation.ValueAnimator.ofFloat(velo, hasta);
        animacionVelo.setDuration(200);
        animacionVelo.addUpdateListener(a -> {
            velo = (float) a.getAnimatedValue();
            pintarVelo();
        });
        animacionVelo.start();
    }

    private void pintarVelo() {
        int negro = ColorUtils.setAlphaComponent(android.graphics.Color.BLACK, Math.round(velo * 255));
        barraApp.setForeground(new android.graphics.drawable.ColorDrawable(negro));
        vistaAcciones.setForeground(new android.graphics.drawable.ColorDrawable(negro));
        findViewById(R.id.raiz).setBackgroundColor(
                ColorUtils.blendARGB(colorDe("colorSurface"), android.graphics.Color.BLACK, velo));
    }

    /**
     * Abre con el menú de Android uno de la página: pone una vista invisible en el lugar del
     * botón (en las medidas de la página: x, y, ancho, alto y ancho de la pantalla) y le
     * sirve de ancla.
     */
    private void abrirMenuPagina(String json) {
        try {
            org.json.JSONObject menu = new org.json.JSONObject(json).getJSONObject("menu");
            org.json.JSONArray opciones = menu.getJSONArray("opciones");
            double escala = web.getWidth() / Math.max(1, menu.getDouble("pantalla"));
            View ancla = findViewById(R.id.ancla_menu);
            FrameLayout.LayoutParams lugar = (FrameLayout.LayoutParams) ancla.getLayoutParams();
            lugar.leftMargin = (int) Math.round(menu.getDouble("x") * escala);
            lugar.topMargin = (int) Math.round(menu.getDouble("y") * escala);
            lugar.width = (int) Math.max(1, Math.round(menu.getDouble("ancho") * escala));
            lugar.height = (int) Math.max(1, Math.round(menu.getDouble("alto") * escala));
            ancla.setLayoutParams(lugar);
            // Después de ubicar el ancla: el menú toma su lugar al abrirse.
            ancla.post(() -> {
                if (!isFinishing() && !isDestroyed()) acciones.menuPagina(ancla, opciones);
            });
        } catch (org.json.JSONException e) {
            // Pedido ilegible: no se abre nada.
        }
    }

    private void vaciarAcciones() {
        acciones.vaciar();
        ubicarAcciones();
    }

    /** La persona tocó una acción: la página hace clic en el botón original del SGD. */
    private void tocarAccion(String id) {
        web.evaluateJavascript("window.__tdMovil&&window.__tdMovil.tocar("
                + org.json.JSONObject.quote(id) + ");", null);
    }

    /**
     * Canal por el que la vista adaptada envía la lista de acciones (objeto tdBarra en
     * la página). Solo existe en el origen del SGD y solo se atiende la página principal.
     */
    private void registrarCanalAcciones() {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return;
        String origen = preferencias.getBoolean(PREF_ADAPTADA, true) ? origenSgd() : null;
        // Solo si cambió: al quitarlo, la página ya cargada deja de poder enviar acciones.
        if (java.util.Objects.equals(origen, origenCanal)) return;
        if (origenCanal != null) WebViewCompat.removeWebMessageListener(web, "tdBarra");
        origenCanal = origen;
        if (origen == null) return;
        WebViewCompat.addWebMessageListener(web, "tdBarra", Collections.singleton(origen),
                (vista, mensaje, origenFuente, principal, respuesta) -> {
                    if (principal && mensaje.getData() != null) alRecibirAcciones(mensaje.getData());
                });
    }

    // ------------------------------------------------------------------ configuración y tema

    /**
     * Aplica lo que se cambió en Configuración, al volver de ella. Solo se recarga el SGD
     * si cambió algo que lo requiere (dirección, vista adaptada o auditoría); el tema se
     * aplica sin recargar, para no perder lo que se esté escribiendo.
     */
    private void aplicarConfiguracion() {
        if (modoNoche() != nocheAplicada || Tema.negro(this) != negroAplicado) {
            nocheAplicada = modoNoche();
            temaCambiado();
        }
        boolean adaptada = preferencias.getBoolean(PREF_ADAPTADA, true);
        boolean auditoria = auditoriaActiva();
        boolean recargar = adaptada != adaptadaAplicada || auditoria != auditoriaAplicada;
        adaptadaAplicada = adaptada;
        auditoriaAplicada = auditoria;
        if (preferencias.getBoolean(PREF_IR_AL_INICIO, false)) {
            preferencias.edit().remove(PREF_IR_AL_INICIO).apply();
            registrarGuionInicio();
            irAlInicio();
        } else if (recargar) {
            registrarGuionInicio();
            web.reload();
        }
    }

    /**
     * La actividad atiende ella misma los cambios de modo (configChanges="uiMode"), así
     * que el SGD no se recarga cuando el sistema o la configuración pasan de claro a oscuro.
     */
    @Override
    public void onConfigurationChanged(@NonNull Configuration nueva) {
        super.onConfigurationChanged(nueva);
        int noche = nueva.uiMode & Configuration.UI_MODE_NIGHT_MASK;
        if (noche != nocheAplicada) {
            nocheAplicada = noche;
            temaCambiado();
        }
        acciones.pantallaCambiada();
    }

    private void temaCambiado() {
        negroAplicado = Tema.negro(this);
        Tema.aplicarColores(this);
        aplicarTema();
    }

    /** Vuelve a pintar las vistas ya creadas con los colores del tema actual y se los pasa al SGD. */
    private void aplicarTema() {
        int superficie = colorDe("colorSurface");
        int sobreSuperficie = colorDe("colorOnSurface");
        int sobreVariante = colorDe("colorOnSurfaceVariant");
        getWindow().getDecorView().setBackgroundColor(superficie);
        pintarVelo();
        barraApp.setBackgroundColor(superficie);
        barra.setTitleTextColor(sobreSuperficie);
        barra.setSubtitleTextColor(sobreVariante);
        barra.setNavigationIconTint(sobreVariante);
        Menu menu = barra.getMenu();
        for (int i = 0; i < menu.size(); i++) {
            Drawable icono = menu.getItem(i).getIcon();
            if (icono != null) icono.setTint(sobreVariante);
        }
        progreso.setIndicatorColor(colorDe("colorPrimary"));
        progreso.setTrackColor(colorDe("colorSecondaryContainer"));
        web.setBackgroundColor(superficie);
        acciones.colores(colorDe("colorSurfaceContainer"), sobreVariante);

        WindowInsetsControllerCompat barras = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        barras.setAppearanceLightStatusBars(!esOscuro());
        barras.setAppearanceLightNavigationBars(!esOscuro());

        // Las páginas que se carguen después toman los colores nuevos desde el inicio;
        // la actual los recibe al momento.
        registrarGuionInicio();
        if (preferencias.getBoolean(PREF_ADAPTADA, true) && esPaginaDelSgd(web.getUrl())) {
            web.evaluateJavascript("window.__tdColores=" + coloresTema()
                    + ";window.__tdMovil&&window.__tdMovil.procesar();", null);
        }
    }

    private int modoNoche() {
        return getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK;
    }

    private boolean esOscuro() {
        return modoNoche() == Configuration.UI_MODE_NIGHT_YES;
    }

    /** Color de un atributo del tema actual (por ejemplo, "colorSurface"); 0 si no existe. */
    private int colorDe(String nombre) {
        int atributo = getResources().getIdentifier(nombre, "attr", getPackageName());
        android.util.TypedValue valor = new android.util.TypedValue();
        if (atributo == 0 || !getTheme().resolveAttribute(atributo, valor, true)) return 0;
        return valor.resourceId != 0
                ? androidx.core.content.ContextCompat.getColor(this, valor.resourceId)
                : valor.data;
    }

    /** Dirección guardada del SGD; vacía hasta que la persona la indique. */
    private String direccionSgd() {
        return preferencias.getString(PREF_URL, "");
    }

    /** Carga la página del SGD o, si aún no hay dirección, la pide. */
    private void irAlInicio() {
        String url = direccionSgd();
        if (url.isEmpty()) {
            pedirDireccion();
        } else {
            web.loadUrl(url);
        }
    }

    private void pedirDireccion() {
        DialogoDireccion.mostrar(this, direccionSgd(), url -> {
            preferencias.edit().putString(PREF_URL, url).apply();
            registrarGuionInicio();
            web.loadUrl(url);
        }, this::aviso);
    }

    /**
     * Gesto “atrás”. El SGD cambia de pantalla dentro de una misma página, así que el
     * historial del navegador no sirve (llevaría al inicio de sesión): la página cierra lo
     * que esté encima o toca el botón del SGD para regresar. En el inicio del SGD, la
     * aplicación pasa a segundo plano.
     */
    private void volver() {
        if (!esPaginaDelSgd(web.getUrl())) {
            volverPagina();
            return;
        }
        web.evaluateJavascript("window.__tdAtras?window.__tdAtras():'pagina'", r -> {
            if ("\"hecho\"".equals(r)) return;
            if ("\"nada\"".equals(r)) {
                aviso("Elija una opción en la pantalla para continuar.");
            } else if ("\"inicio\"".equals(r)) {
                moveTaskToBack(true);
            } else {
                volverPagina();
            }
        });
    }

    /**
     * Botón “Inicio”: la página cierra sus ventanas y toca el “Salir” del SGD, sin cerrar la
     * sesión. Fuera de las pantallas del SGD (o si no cargó), se carga la página de inicio.
     */
    private void tocarInicio() {
        if (!esPaginaDelSgd(web.getUrl())) {
            irAlInicio();
            return;
        }
        web.evaluateJavascript("window.__tdInicio?window.__tdInicio():'pagina'", r -> {
            if (!"\"hecho\"".equals(r) && !"\"inicio\"".equals(r)) irAlInicio();
        });
    }

    private void volverPagina() {
        if (web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }

    // ------------------------------------------------------------------ navegador

    private void configurarWeb() {
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        agenteOriginal = s.getUserAgentString();
        aplicarAgenteEscritorio();

        CookieManager galletas = CookieManager.getInstance();
        galletas.setAcceptCookie(true);
        galletas.setAcceptThirdPartyCookies(web, true);

        web.setWebViewClient(new ClienteWeb());
        web.setWebChromeClient(new ClienteChrome());
        web.setDownloadListener(this::descargar);
        descargaPagina = new DescargaPagina(web, Archivos.documentos(this), guionComun(), new DescargaPagina.Resultado() {
            @Override
            public void listo(File archivo, boolean sePuedeAbrir) {
                if (isFinishing() || isDestroyed()) return;
                if (sePuedeAbrir) {
                    abrirArchivo(archivo);
                } else {
                    ProveedorDocumentos.avisarCambios(ActividadPrincipal.this);
                    aviso("“" + archivo.getName() + "” se guardó en Documentos.");
                }
            }

            @Override
            public void error(String mensaje) {
                if (!isFinishing() && !isDestroyed()) aviso(mensaje);
            }
        });
        registrarGuionInicio();
    }

    /**
     * Registra la vista adaptada (con los colores del tema y, si está activa, la
     * auditoría) para que el navegador la ejecute al inicio de cada página del SGD,
     * antes de dibujarla: así no se ve un instante el SGD sin adaptar. Se vuelve a
     * registrar cuando cambian la dirección, el tema o la configuración. Si el navegador
     * del sistema no lo permite, se aplica al terminar de cargar (onPageFinished).
     */
    private void registrarGuionInicio() {
        registrarCanalAcciones();
        descargaPagina.registrar(origenSgd());
        if (guionInicio != null) {
            guionInicio.remove();
            guionInicio = null;
        }
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) return;
        if (!preferencias.getBoolean(PREF_ADAPTADA, true)) return;
        String origen = origenSgd();
        String guion = guionAdaptado();
        if (origen == null || guion.isEmpty()) return;
        StringBuilder completo = new StringBuilder("window.__tdColores=").append(coloresTema()).append(";\n").append(guion);
        if (auditoriaActiva() && !guionAuditoria().isEmpty()) {
            // La auditoría revisa la página ya adaptada: espera a que esté completa.
            completo.append(";\n(function(){var a=function(){\n").append(guionAuditoria())
                    .append("\n};document.readyState==='loading'?document.addEventListener('DOMContentLoaded',a,{once:true}):a();})();");
        }
        guionInicio = WebViewCompat.addDocumentStartJavaScript(web, completo.toString(), Collections.singleton(origen));
    }

    /** Origen (https://servidor[:puerto]) del SGD configurado; null si no hay dirección válida. */
    private String origenSgd() {
        Uri sgd = Uri.parse(direccionSgd());
        if (!"https".equalsIgnoreCase(sgd.getScheme()) || sgd.getHost() == null || sgd.getHost().isEmpty()) return null;
        return "https://" + sgd.getHost().toLowerCase(Locale.ROOT) + (sgd.getPort() != -1 ? ":" + sgd.getPort() : "");
    }

    /**
     * El SGD solo funciona completo con navegadores de computadora, así que la aplicación
     * siempre se presenta como uno. La adaptación a la pantalla la hace la vista adaptada.
     */
    private void aplicarAgenteEscritorio() {
        String ua = agenteOriginal
                .replaceAll("\\(Linux; Android[^)]*\\)", "(X11; Linux x86_64)")
                .replace("Version/4.0 ", "")
                .replace(" Mobile", "");
        web.getSettings().setUserAgentString(ua);
    }

    private void atenderEnlace(String enlace) {
        ultimoEnlace = enlace;
        preferencias.edit().putString(PREF_ENLACE, enlace).apply();
        boolean ok = Nucleo.atenderEnlace(enlace, Archivos.documentos(this).getAbsolutePath(), oyente);
        if (!ok) {
            aviso("El enlace del SGD no es válido.");
        }
    }

    /** Descargas normales del SGD (las que no pasan por TramiteSGD): van a la carpeta Descargas. */
    private void descargar(String url, String agente, String disposicion, String tipo, long longitud) {
        if (DescargaPagina.esDePagina(url)) {
            descargaPagina.pedir(url);
            return;
        }
        if (!URLUtil.isHttpsUrl(url)) {
            aviso("Esta descarga no es compatible.");
            return;
        }
        String nombre = URLUtil.guessFileName(url, disposicion, tipo);
        DownloadManager.Request solicitud = new DownloadManager.Request(Uri.parse(url));
        String galletas = CookieManager.getInstance().getCookie(url);
        if (galletas != null) solicitud.addRequestHeader("Cookie", galletas);
        solicitud.addRequestHeader("User-Agent", agente);
        if (tipo != null && !tipo.isEmpty()) solicitud.setMimeType(tipo);
        solicitud.setTitle(nombre);
        solicitud.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
        solicitud.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, nombre);
        DownloadManager gestor = getSystemService(DownloadManager.class);
        if (gestor == null) return;
        gestor.enqueue(solicitud);
        aviso("Descargando “" + nombre + "” en Descargas.");
    }

    private void abrirArchivo(File archivo) {
        ProveedorDocumentos.avisarCambios(this);
        String error = Archivos.abrir(this, archivo);
        if (error != null) aviso(error);
    }

    /**
     * Guion de la vista adaptada: las hojas de estilos (estructura común y tema Material,
     * en ese orden) y el programa de assets/, en uno solo.
     */
    private String guionAdaptado() {
        if (guionAdaptado == null) {
            try {
                String css = leerRecurso("sgd-estructura.css") + "\n" + leerRecurso("sgd-material.css");
                String js = leerRecurso("sgd-movil.js");
                guionAdaptado = "window.__tdCss=" + org.json.JSONObject.quote(css) + ";\n" + js;
            } catch (java.io.IOException e) {
                guionAdaptado = "";
            }
        }
        return guionAdaptado;
    }

    /** Guion común, con o sin vista adaptada: archivos de la página y “atrás” (assets/sgd-comun.js). */
    private String guionComun() {
        try {
            return leerRecurso("sgd-comun.js");
        } catch (java.io.IOException e) {
            return "";
        }
    }

    /** Guion de la auditoría de diseño (assets/sgd-auditoria.js). */
    private String guionAuditoria() {
        if (guionAuditoria == null) {
            try {
                guionAuditoria = leerRecurso("sgd-auditoria.js");
            } catch (java.io.IOException e) {
                guionAuditoria = "";
            }
        }
        return guionAuditoria;
    }

    private boolean esDepuracion() {
        return (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
    }

    private boolean auditoriaActiva() {
        return esDepuracion() && preferencias.getBoolean(PREF_AUDITORIA, false);
    }

    private String leerRecurso(String nombre) throws java.io.IOException {
        try (java.io.InputStream entrada = getAssets().open(nombre)) {
            java.io.ByteArrayOutputStream salida = new java.io.ByteArrayOutputStream();
            byte[] bloque = new byte[8192];
            int n;
            while ((n = entrada.read(bloque)) > 0) salida.write(bloque, 0, n);
            return salida.toString("UTF-8");
        }
    }

    /** Colores de Material de la aplicación (los del fondo de pantalla, en claro u oscuro), para la vista adaptada. */
    private static final String[][] COLORES = {
            {"primary", "colorPrimary"}, {"on-primary", "colorOnPrimary"},
            {"primary-cont", "colorPrimaryContainer"}, {"on-primary-cont", "colorOnPrimaryContainer"},
            {"sec-cont", "colorSecondaryContainer"}, {"on-sec-cont", "colorOnSecondaryContainer"},
            {"error", "colorError"}, {"on-error", "colorOnError"},
            {"error-cont", "colorErrorContainer"}, {"on-error-cont", "colorOnErrorContainer"},
            {"surface", "colorSurface"}, {"on-surface", "colorOnSurface"},
            {"on-surface-var", "colorOnSurfaceVariant"},
            {"sc-lowest", "colorSurfaceContainerLowest"}, {"sc-low", "colorSurfaceContainerLow"},
            {"sc", "colorSurfaceContainer"}, {"sc-high", "colorSurfaceContainerHigh"},
            {"sc-highest", "colorSurfaceContainerHighest"},
            {"outline", "colorOutline"}, {"outline-var", "colorOutlineVariant"},
    };

    private String coloresTema() {
        org.json.JSONObject json = new org.json.JSONObject();
        try {
            json.put("oscuro", esOscuro());
            for (String[] par : COLORES) {
                if (getResources().getIdentifier(par[1], "attr", getPackageName()) == 0) continue;
                json.put(par[0], String.format(Locale.ROOT, "#%06x", 0xFFFFFF & colorDe(par[1])));
            }
        } catch (org.json.JSONException | android.content.res.Resources.NotFoundException e) {
            // Sin colores: la página usa los suyos.
        }
        return json.toString();
    }

    /** Solo en el servidor del SGD configurado y por HTTPS. */
    private boolean esPaginaDelSgd(String url) {
        if (url == null) return false;
        Uri pagina = Uri.parse(url);
        Uri sgd = Uri.parse(direccionSgd());
        return "https".equalsIgnoreCase(pagina.getScheme())
                && pagina.getHost() != null
                && pagina.getHost().equalsIgnoreCase(sgd.getHost());
    }

    private final class ClienteWeb extends WebViewClient {
        @Override
        public void onPageStarted(WebView vista, String url, android.graphics.Bitmap icono) {
            // Los botones se quedan, desactivados, hasta que la página nueva envíe los suyos.
            accionesRecibidas = false;
            hoja = false;
            ubicarAcciones();
            oscurecer(0);
            cargaActual++;
            if (preferencias.getBoolean(PREF_ADAPTADA, true) && esPaginaDelSgd(url)) {
                acciones.desactivar();
            } else {
                vaciarAcciones();
            }
        }

        @Override
        public void onPageFinished(WebView vista, String url) {
            // Página que no envió acciones (sin barra o sin vista adaptada): sin barra. Se
            // espera un momento, porque el aviso de la página puede llegar justo después.
            int carga = cargaActual;
            vista.postDelayed(() -> {
                if (carga == cargaActual && !accionesRecibidas) vaciarAcciones();
            }, 500);
            // Con el guion de inicio registrado, la página ya se adaptó al cargarse.
            if (guionInicio == null && preferencias.getBoolean(PREF_ADAPTADA, true) && esPaginaDelSgd(url)) {
                String guion = guionAdaptado();
                if (!guion.isEmpty()) vista.evaluateJavascript("window.__tdColores=" + coloresTema() + ";\n" + guion, null);
                if (auditoriaActiva() && !guionAuditoria().isEmpty()) vista.evaluateJavascript(guionAuditoria(), null);
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView vista, WebResourceRequest solicitud) {
            Uri url = solicitud.getUrl();
            String esquema = url.getScheme() == null ? "" : url.getScheme().toLowerCase(Locale.ROOT);
            switch (esquema) {
                case "tramitedoc":
                    atenderEnlace(url.toString());
                    return true;
                case "http":
                case "https":
                case "about":
                case "data":
                case "blob":
                case "javascript":
                    return false;
                default:
                    // mailto:, tel:, etc.: se pasan a la aplicación que corresponda.
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, url));
                    } catch (ActivityNotFoundException ignorado) {
                        // Sin aplicación que lo atienda.
                    }
                    return true;
            }
        }
    }

    private final class ClienteChrome extends WebChromeClient {
        @Override
        public void onProgressChanged(WebView vista, int avance) {
            progreso.setProgressCompat(avance, true);
            progreso.setVisibility(avance < 100 ? View.VISIBLE : View.INVISIBLE);
        }

        /** Selección de archivos en formularios del SGD (por ejemplo, para adjuntar anexos). */
        @Override
        public boolean onShowFileChooser(WebView vista, ValueCallback<Uri[]> retorno, FileChooserParams parametros) {
            if (retornoArchivos != null) {
                retornoArchivos.onReceiveValue(null);
            }
            retornoArchivos = retorno;
            try {
                selectorArchivos.launch(parametros.createIntent());
                return true;
            } catch (ActivityNotFoundException e) {
                retornoArchivos = null;
                return false;
            }
        }
    }

    // ------------------------------------------------------------------ retrollamadas del núcleo

    private final class Oyente implements OyenteNucleo {
        @Override
        public boolean abrir(String ruta) {
            runOnUiThread(() -> abrirArchivo(new File(ruta)));
            return true;
        }

        @Override
        public boolean confirmarServidores(String servidores) {
            if (isFinishing() || isDestroyed()) return false;
            CountDownLatch espera = new CountDownLatch(1);
            AtomicBoolean permitido = new AtomicBoolean(false);
            runOnUiThread(() -> new MaterialAlertDialogBuilder(ActividadPrincipal.this)
                    .setTitle("¿Permitir este servidor?")
                    .setMessage("Una página quiere conectarse con TramiteSGD desde:\n\n" + servidores
                            + "\n\nSi lo permite, ese sistema podrá descargar, abrir y subir documentos de "
                            + "la carpeta de TramiteSGD.\n\nPermítalo solo si es el sistema de trámite "
                            + "documentario de su entidad. La respuesta se recordará.")
                    .setPositiveButton("Permitir", (d, w) -> {
                        permitido.set(true);
                        espera.countDown();
                    })
                    .setNegativeButton("Rechazar", (d, w) -> espera.countDown())
                    .setCancelable(false)
                    .show());
            try {
                espera.await(5, TimeUnit.MINUTES);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return permitido.get();
        }

        @Override
        public void estado(int activas) {
            runOnUiThread(() -> mostrarEstado(activas));
        }
    }
}
