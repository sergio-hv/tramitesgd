package local.tramitedoc.movil;

import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.text.format.DateUtils;
import android.util.Log;
import android.view.View;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.lifecycle.Lifecycle;

import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.google.android.material.progressindicator.LinearProgressIndicator;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Busca, descarga e instala versiones nuevas desde GitHub, al abrir la aplicación y como
 * máximo una vez al día. Solo existe en la versión que se descarga de GitHub.
 *
 * <p>No comprueba la firma del APK: lo hace Android, que solo acepta una actualización
 * firmada con la misma clave que la versión instalada.
 */
final class Actualizador {
    static final boolean DISPONIBLE = true;
    static final String PREF_BUSCAR = "buscar_actualizaciones";
    private static final String PREF_IGNORADA = "actualizacion_ignorada";
    private static final String PREF_RECORDAR = "actualizacion_recordar_desde";
    private static final String PREF_ULTIMA = "actualizacion_ultima_busqueda";

    private static final String LISTA =
            "https://github.com/sergio-hv/tramitesgd/releases/latest/download/latest.json";
    private static final String TIPO_APK = "application/vnd.android.package-archive";
    private static final int ESPERA = 30_000;
    private static final int MAXIMO_LISTA = 1 << 20;

    private static final ExecutorService HILO = Executors.newSingleThreadExecutor();
    private static final Handler PANTALLA = new Handler(Looper.getMainLooper());
    private static boolean buscando;

    interface AlTerminar {
        void resultado(String texto);
    }

    private static final class Version {
        String numero;
        String direccion;
        List<String> novedades;
    }

    private Actualizador() { }

    private static SharedPreferences preferencias(AppCompatActivity a) {
        return a.getSharedPreferences("tramitedoc", AppCompatActivity.MODE_PRIVATE);
    }

    /** Se llama cada vez que se ve la pantalla principal; busca si toca. */
    static void alMostrar(AppCompatActivity a) {
        SharedPreferences p = preferencias(a);
        long ahora = System.currentTimeMillis();
        long ultima = p.getLong(PREF_ULTIMA, 0);
        // Si pidió que se le recordara más tarde, se busca cuando llega ese momento.
        long recordar = p.getLong(PREF_RECORDAR, 0);
        boolean toca = ahora < ultima || (ultima < recordar ? ahora >= recordar
                : ahora - ultima >= DateUtils.DAY_IN_MILLIS);
        if (!p.getBoolean(PREF_BUSCAR, true) || !toca || buscando) return;
        buscar(a, false, texto -> { });
    }

    /** “Buscar ahora”: muestra la versión aunque se haya ignorado, y dice si no hay ninguna. */
    static void buscarAhora(AppCompatActivity a, AlTerminar alTerminar) {
        if (buscando) {
            // La búsqueda diaria está en curso: se espera a que termine.
            PANTALLA.postDelayed(() -> {
                if (visible(a)) buscarAhora(a, alTerminar);
            }, 500);
            return;
        }
        buscar(a, true, alTerminar);
    }

    static String ultimaBusqueda(AppCompatActivity a) {
        long ultima = preferencias(a).getLong(PREF_ULTIMA, 0);
        return ultima == 0 ? "Todavía no se ha buscado."
                : "Última búsqueda: " + DateUtils.getRelativeTimeSpanString(ultima) + ".";
    }

    private static void buscar(AppCompatActivity a, boolean pedida, AlTerminar alTerminar) {
        buscando = true;
        HILO.execute(() -> {
            Version v = null;
            String resultado;
            try {
                v = leer(new String(descargar(LISTA), StandardCharsets.UTF_8));
                resultado = null;
            } catch (IOException | JSONException e) {
                Log.w("TramiteSGD", "No se pudo buscar actualizaciones", e);
                // Sin respuesta, lo probable es que falte la conexión. Si GitHub respondió, no lo es.
                resultado = e instanceof JSONException || e instanceof RespuestaInvalida
                        ? "No se pudo consultar la lista de versiones. Inténtelo más tarde."
                        : "No se pudo buscar. Compruebe su conexión a internet.";
            }
            Version encontrada = v;
            String fallo = resultado;
            PANTALLA.post(() -> {
                buscando = false;
                if (fallo != null) {
                    alTerminar.resultado(fallo);
                    return;
                }
                SharedPreferences p = preferencias(a);
                long ahora = System.currentTimeMillis();
                p.edit().putLong(PREF_ULTIMA, ahora).apply();
                String instalada = instalada(a);
                if (!esNueva(encontrada.numero, instalada)) {
                    alTerminar.resultado("TramiteSGD está al día.");
                    return;
                }
                alTerminar.resultado("Hay una versión nueva: " + encontrada.numero + ".");
                boolean avisar = pedida || (!encontrada.numero.equals(p.getString(PREF_IGNORADA, null))
                        && ahora >= p.getLong(PREF_RECORDAR, 0));
                if (avisar && visible(a)) ofrecer(a, encontrada, instalada);
            });
        });
    }

    private static boolean visible(AppCompatActivity a) {
        return !a.isFinishing() && !a.isDestroyed();
    }

    private static String instalada(AppCompatActivity a) {
        try {
            return a.getPackageManager()
                    .getPackageInfo(a.getPackageName(), PackageManager.PackageInfoFlags.of(0)).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "0";
        }
    }

    // ------------------------------------------------------------------ ventanas

    private static void ofrecer(AppCompatActivity a, Version v, String instalada) {
        StringBuilder texto = new StringBuilder("TramiteSGD " + v.numero + ". Usted tiene la " + instalada + ".");
        if (!v.novedades.isEmpty()) texto.append("\n\nNovedades");
        for (String n : v.novedades) texto.append("\n•  ").append(n);
        SharedPreferences p = preferencias(a);
        Runnable despues = () -> p.edit()
                .putLong(PREF_RECORDAR, System.currentTimeMillis() + DateUtils.DAY_IN_MILLIS).apply();
        new MaterialAlertDialogBuilder(a)
                .setTitle("Hay una versión nueva")
                .setMessage(texto)
                .setPositiveButton("Instalar ahora", (d, b) -> bajar(a, v))
                .setNegativeButton("Recordar más tarde", (d, b) -> despues.run())
                .setNeutralButton("Ignorar esta versión",
                        (d, b) -> p.edit().putString(PREF_IGNORADA, v.numero).apply())
                .setOnCancelListener(d -> despues.run())
                .show();
    }

    private static void bajar(AppCompatActivity a, Version v) {
        AtomicBoolean cancelada = new AtomicBoolean();
        View vista = a.getLayoutInflater().inflate(R.layout.dialogo_descarga, null);
        LinearProgressIndicator avance = vista.findViewById(R.id.avance);
        AlertDialog dialogo = new MaterialAlertDialogBuilder(a)
                .setTitle("Descargando la actualización")
                .setView(vista)
                .setCancelable(false)
                .setNegativeButton("Cancelar", (d, b) -> cancelada.set(true))
                .show();
        File apk = new File(carpeta(a), "TramiteSGD.apk");
        HILO.execute(() -> {
            String fallo = null;
            try {
                guardar(v.direccion, apk, cancelada, p -> PANTALLA.post(() -> avance.setProgressCompat(p, true)));
            } catch (IOException e) {
                Log.w("TramiteSGD", "No se pudo descargar la actualización", e);
                fallo = e.getMessage();
            }
            String detalle = fallo;
            PANTALLA.post(() -> {
                if (!visible(a)) return;
                dialogo.dismiss();
                if (cancelada.get()) return;
                if (detalle == null) {
                    alDescargar(a, apk);
                } else {
                    new MaterialAlertDialogBuilder(a)
                            .setTitle("No se pudo actualizar")
                            .setMessage("La versión que usa ahora sigue funcionando.\n\nDetalle: " + detalle)
                            .setPositiveButton("Cerrar", null)
                            .show();
                }
            });
        });
    }

    /** Android no deja abrir su instalador si la persona está en otra aplicación: se espera a que vuelva. */
    private static void alDescargar(AppCompatActivity a, File apk) {
        if (a.getLifecycle().getCurrentState().isAtLeast(Lifecycle.State.RESUMED)) {
            instalar(a, apk);
            return;
        }
        new MaterialAlertDialogBuilder(a)
                .setTitle("La actualización está lista")
                .setPositiveButton("Actualizar", (d, b) -> instalar(a, apk))
                .setNegativeButton("Más tarde", null)
                .show();
    }

    /** Abre el instalador de Android, que pide confirmación y, al terminar, ofrece abrir la aplicación. */
    private static void instalar(AppCompatActivity a, File apk) {
        Uri uri = ProveedorArchivos.uriPara(a, apk);
        if (uri == null) return;
        Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(uri, TIPO_APK);
        i.setClipData(ClipData.newRawUri("", uri));
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        a.startActivity(i);
    }

    // ------------------------------------------------------------------ descarga

    private interface Avance {
        void porcentaje(int p);
    }

    private static File carpeta(AppCompatActivity a) {
        File c = ProveedorArchivos.actualizaciones(a);
        c.mkdirs();
        return c;
    }

    /** El servidor respondió, pero no con lo que se le pidió. */
    private static final class RespuestaInvalida extends IOException {
        RespuestaInvalida(String mensaje) {
            super(mensaje);
        }
    }

    private static HttpURLConnection abrir(String direccion) throws IOException {
        URL url = new URL(direccion);
        if (!"https".equals(url.getProtocol())) throw new IOException("dirección no segura");
        HttpURLConnection c = (HttpURLConnection) url.openConnection();
        c.setConnectTimeout(ESPERA);
        c.setReadTimeout(ESPERA);
        if (c.getResponseCode() != 200) {
            c.disconnect();
            throw new RespuestaInvalida("el servidor respondió " + c.getResponseCode());
        }
        return c;
    }

    private static byte[] descargar(String direccion) throws IOException {
        HttpURLConnection c = abrir(direccion);
        try (InputStream e = c.getInputStream(); ByteArrayOutputStream s = new ByteArrayOutputStream()) {
            byte[] bloque = new byte[8192];
            for (int n = e.read(bloque); n >= 0; n = e.read(bloque)) {
                s.write(bloque, 0, n);
                if (s.size() > MAXIMO_LISTA) throw new RespuestaInvalida("respuesta demasiado grande");
            }
            return s.toByteArray();
        } finally {
            c.disconnect();
        }
    }

    private static void guardar(String direccion, File destino, AtomicBoolean cancelada, Avance avance)
            throws IOException {
        HttpURLConnection c = abrir(direccion);
        long total = c.getContentLengthLong();
        long hecho = 0;
        int ultimo = -1;
        try (InputStream e = c.getInputStream(); OutputStream s = new FileOutputStream(destino)) {
            byte[] bloque = new byte[64 * 1024];
            for (int n = e.read(bloque); n >= 0 && !cancelada.get(); n = e.read(bloque)) {
                s.write(bloque, 0, n);
                hecho += n;
                int p = total > 0 ? (int) (hecho * 100 / total) : 0;
                if (p != ultimo) avance.porcentaje(ultimo = p);
            }
        } finally {
            c.disconnect();
        }
        if (cancelada.get()) {
            destino.delete();
        } else if (total > 0 && hecho != total) {
            throw new IOException("la descarga quedó incompleta");
        }
    }

    // ------------------------------------------------------------------ lista de versiones

    private static Version leer(String json) throws JSONException {
        JSONObject o = new JSONObject(json);
        Version v = new Version();
        v.numero = o.getString("version");
        v.direccion = o.getJSONObject("platforms").getJSONObject("android").getString("url");
        v.novedades = novedades(o.optString("notes"));
        return v;
    }

    /** Compara número a número: 0.10.0 es más nueva que 0.9.0. */
    static boolean esNueva(String nueva, String actual) {
        String[] a = nueva.split("\\.");
        String[] b = actual.split("\\.");
        for (int i = 0; i < Math.max(a.length, b.length); i++) {
            int x = i < a.length ? numero(a[i]) : 0;
            int y = i < b.length ? numero(b[i]) : 0;
            if (x != y) return x > y;
        }
        return false;
    }

    private static int numero(String t) {
        try {
            return Integer.parseInt(t.trim());
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    /** Las viñetas de las secciones de CAMBIOS.md que nombran Android o valen para todos. */
    static List<String> novedades(String notas) {
        List<String> lista = new ArrayList<>();
        boolean interesa = true;
        boolean enVineta = false;
        for (String linea : notas.split("\n")) {
            String l = linea.trim();
            if (l.startsWith("#")) {
                interesa = l.contains("Android") || l.toLowerCase().contains("todas");
                enVineta = false;
            } else if (l.startsWith("- ") || l.startsWith("* ")) {
                enVineta = interesa;
                if (interesa) lista.add(l.substring(2));
            } else if (l.isEmpty()) {
                enVineta = false;
            } else if (enVineta) {
                int ultima = lista.size() - 1;
                lista.set(ultima, lista.get(ultima) + " " + l);
            }
        }
        lista.replaceAll(t -> t.replace("**", "").replace("`", "").replaceAll("\\[([^\\]]*)\\]\\([^)]*\\)", "$1"));
        return lista;
    }
}
