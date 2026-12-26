package local.tramitedoc.movil;

import android.webkit.MimeTypeMap;
import android.webkit.WebView;

import androidx.webkit.ScriptHandler;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Base64;
import java.util.Collections;
import java.util.Date;
import java.util.HashSet;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

/**
 * Archivos que el SGD crea dentro de la página (direcciones blob: y data:), por ejemplo
 * al ver un PDF. El gestor de descargas de Android no puede leerlos: se piden a la misma
 * página, que los envía por partes (assets/sgd-comun.js), y se guardan en TDOCUMENTOS/TEMP.
 *
 * Solo se acepta lo que envía el servidor del SGD configurado y como respuesta a un
 * pedido de la aplicación. Se usa desde el hilo principal.
 */
final class DescargaPagina {

    interface Resultado {
        void listo(File archivo, boolean sePuedeAbrir);
        void error(String mensaje);
    }

    private static final String CANAL = "tdArchivo";
    private static final long MAXIMO = 200L * 1024 * 1024;
    /** Tipos que se abren solos (los mismos que en escritorio). */
    private static final Set<String> ABRIBLES = new HashSet<>(Arrays.asList(
            "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "ods", "odp", "rtf", "txt",
            "csv", "png", "jpg", "jpeg", "gif", "tif", "tiff", "bmp", "xml", "msg", "eml", "mp3",
            "mp4", "wav"));

    private final WebView web;
    private final File carpeta;
    private final Resultado resultado;
    private final String guion;
    private String origen;
    private ScriptHandler guionInicio;

    /** Pedido en curso (uno a la vez). */
    private String id;
    private String nombre;
    private String tipo;
    private File provisional;
    private FileOutputStream salida;
    private byte[] inicio;
    private long recibidos;
    private long esperados;

    DescargaPagina(WebView web, File documentos, String guion, Resultado resultado) {
        this.web = web;
        this.carpeta = new File(documentos, "TEMP");
        this.guion = guion;
        this.resultado = resultado;
    }

    /** Prepara la página del SGD para enviar archivos. Vale desde la siguiente carga. */
    void registrar(String nuevoOrigen) {
        if (Objects.equals(nuevoOrigen, origen)) return;
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return;
        if (origen != null) WebViewCompat.removeWebMessageListener(web, CANAL);
        if (guionInicio != null) {
            guionInicio.remove();
            guionInicio = null;
        }
        origen = nuevoOrigen;
        if (origen == null) return;
        Set<String> origenes = Collections.singleton(origen);
        WebViewCompat.addWebMessageListener(web, CANAL, origenes, (vista, mensaje, fuente, principal, respuesta) -> {
            if (principal && mensaje.getData() != null) recibir(mensaje.getData());
        });
        if (!guion.isEmpty() && WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            guionInicio = WebViewCompat.addDocumentStartJavaScript(web, guion, origenes);
        }
    }

    static boolean esDePagina(String url) {
        return url != null && (url.regionMatches(true, 0, "blob:", 0, 5) || url.regionMatches(true, 0, "data:", 0, 5));
    }

    /** Pide el archivo a la página; termina en {@link Resultado}. */
    void pedir(String url) {
        cancelar();
        String nuevo = UUID.randomUUID().toString();
        id = nuevo;
        String pedido = "window.__tdPedirArchivo(" + JSONObject.quote(url) + ",'" + nuevo + "')";
        // El guion entra al inicio de cada página; se repite por si el navegador no lo permite.
        web.evaluateJavascript(guion + "\n" + pedido, r -> {
            if (!"\"ok\"".equals(r) && nuevo.equals(id)) fallar("La página no permite descargar este archivo.");
        });
    }

    private void recibir(String mensaje) {
        try {
            JSONObject m = new JSONObject(mensaje);
            if (id == null || !id.equals(m.optString("id"))) return;
            if (m.has("error")) {
                fallar("No se pudo descargar el archivo del SGD.");
            } else if (m.has("bytes")) {
                esperados = m.getLong("bytes");
                if (esperados > MAXIMO) {
                    fallar("El archivo es demasiado grande.");
                    return;
                }
                if (salida != null) return;
                nombre = m.optString("nombre");
                tipo = m.optString("tipo");
                //noinspection ResultOfMethodCallIgnored
                carpeta.mkdirs();
                provisional = new File(carpeta, "." + id + ".parcial");
                salida = new FileOutputStream(provisional);
            } else if (m.has("parte") && salida != null) {
                byte[] parte = Base64.getDecoder().decode(m.getString("parte").getBytes(StandardCharsets.US_ASCII));
                if (inicio == null) inicio = Arrays.copyOf(parte, Math.min(parte.length, 5));
                recibidos += parte.length;
                if (recibidos > MAXIMO) {
                    fallar("El archivo es demasiado grande.");
                    return;
                }
                salida.write(parte);
            } else if (m.has("fin") && salida != null) {
                terminar();
            }
        } catch (JSONException | IOException | IllegalArgumentException e) {
            fallar("No se pudo guardar el archivo del SGD.");
        }
    }

    private void terminar() throws IOException {
        salida.close();
        salida = null;
        if (recibidos == 0 || recibidos != esperados) {
            fallar("El archivo del SGD llegó vacío o incompleto.");
            return;
        }
        File destino = libre(nombreFinal());
        if (!provisional.renameTo(destino)) throw new IOException("renombrar");
        provisional = null;
        limpiar();
        resultado.listo(destino, ABRIBLES.contains(extension(destino.getName())));
    }

    /** Nombre que le da la página o, si no hay, “Documento” con la fecha; siempre con su extensión. */
    private String nombreFinal() {
        String limpio = nombre == null ? "" : nombre.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_").trim();
        while (limpio.startsWith(".")) limpio = limpio.substring(1);
        String ext = extension(limpio);
        if (ext.isEmpty()) {
            boolean pdf = inicio != null && new String(inicio, StandardCharsets.US_ASCII).equals("%PDF-");
            String base = tipo == null ? "" : tipo.split(";")[0].trim().toLowerCase(Locale.ROOT);
            String deducida = pdf ? "pdf" : MimeTypeMap.getSingleton().getExtensionFromMimeType(base);
            ext = deducida == null ? "bin" : deducida;
            if (limpio.isEmpty()) {
                limpio = "Documento " + new SimpleDateFormat("yyyy-MM-dd HH.mm.ss", Locale.ROOT).format(new Date());
            }
        } else {
            limpio = limpio.substring(0, limpio.length() - ext.length() - 1);
        }
        if (limpio.length() > 100) limpio = limpio.substring(0, 100);
        return limpio + "." + ext;
    }

    /** Extensión en minúsculas, o "" si no tiene una reconocible. */
    private static String extension(String n) {
        int p = n.lastIndexOf('.');
        String e = p > 0 ? n.substring(p + 1).toLowerCase(Locale.ROOT) : "";
        return e.matches("[a-z0-9]{1,5}") && !e.matches("[0-9]+") ? e : "";
    }

    private File libre(String n) {
        File f = new File(carpeta, n);
        int p = n.lastIndexOf('.');
        for (int i = 2; f.exists(); i++) f = new File(carpeta, n.substring(0, p) + " (" + i + ")" + n.substring(p));
        return f;
    }

    private void fallar(String texto) {
        cancelar();
        resultado.error(texto);
    }

    private void cancelar() {
        try {
            if (salida != null) salida.close();
        } catch (IOException ignorado) {
            // Se borra de todos modos.
        }
        //noinspection ResultOfMethodCallIgnored
        if (provisional != null) provisional.delete();
        limpiar();
    }

    private void limpiar() {
        id = null;
        nombre = null;
        tipo = null;
        provisional = null;
        salida = null;
        inicio = null;
        recibidos = 0;
        esperados = 0;
    }
}
