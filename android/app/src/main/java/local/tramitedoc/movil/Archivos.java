package local.tramitedoc.movil;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.webkit.MimeTypeMap;

import java.io.File;
import java.util.Locale;

/** Carpetas y tipos de archivo de la aplicación. */
final class Archivos {
    private Archivos() {}

    /** Documentos del SGD: TDOCUMENTOS/<año>, TDOCUMENTOS/TEMP (igual que en escritorio). */
    static File documentos(Context c) {
        File base = c.getExternalFilesDir(null);
        if (base == null) base = c.getFilesDir();
        File f = new File(base, "TDOCUMENTOS");
        //noinspection ResultOfMethodCallIgnored
        f.mkdirs();
        return f;
    }

    /** Configuración, registros y servidores aprobados (privados de la aplicación). */
    static File datos(Context c) {
        File f = new File(c.getFilesDir(), "datos");
        //noinspection ResultOfMethodCallIgnored
        f.mkdirs();
        return f;
    }

    static File registros(Context c) {
        return new File(datos(c), "logs");
    }

    static String tipoMime(String nombre) {
        int punto = nombre.lastIndexOf('.');
        String ext = punto >= 0 ? nombre.substring(punto + 1).toLowerCase(Locale.ROOT) : "";
        String tipo = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        if (tipo != null) return tipo;
        switch (ext) {
            case "docx": return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            case "xlsx": return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            case "pptx": return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
            case "doc": return "application/msword";
            case "pdf": return "application/pdf";
            case "txt": return "text/plain";
            default: return "application/octet-stream";
        }
    }

    /** Abre el archivo en la aplicación que corresponda (con permiso de escritura). Devuelve un mensaje de error o null. */
    static String abrir(Context c, File archivo) {
        Uri uri = ProveedorArchivos.uriPara(c, archivo);
        if (uri == null) return "No se puede abrir ese archivo.";
        Intent abrir = new Intent(Intent.ACTION_VIEW);
        abrir.setDataAndType(uri, tipoMime(archivo.getName()));
        abrir.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        try {
            c.startActivity(abrir);
            return null;
        } catch (ActivityNotFoundException e) {
            return "No hay ninguna aplicación para abrir “" + archivo.getName() + "”.";
        }
    }

    /** Hoja para compartir el archivo (correo, WhatsApp, Drive…). Devuelve un mensaje de error o null. */
    static String compartir(Context c, File archivo) {
        Uri uri = ProveedorArchivos.uriPara(c, archivo);
        if (uri == null) return "No se puede compartir ese archivo.";
        Intent enviar = new Intent(Intent.ACTION_SEND);
        enviar.setType(tipoMime(archivo.getName()));
        enviar.putExtra(Intent.EXTRA_STREAM, uri);
        enviar.setClipData(ClipData.newRawUri(archivo.getName(), uri));
        enviar.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try {
            c.startActivity(Intent.createChooser(enviar, archivo.getName()));
            return null;
        } catch (ActivityNotFoundException e) {
            return "No hay ninguna aplicación para compartir.";
        }
    }
}
