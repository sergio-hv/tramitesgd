package local.tramitedoc.movil;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.List;

/**
 * Entrega archivos de TramiteSGD a otras aplicaciones mediante direcciones
 * content://<identificador de la aplicación>.archivos/docs/... (documentos) y .../logs/... (registros).
 * Solo sirve archivos dentro de esas carpetas y, solo para leer, la actualización
 * descargada (.../actualizacion/...). Con permiso de escritura, la otra
 * aplicación (por ejemplo, Word) puede guardar los cambios en el mismo archivo.
 */
public final class ProveedorArchivos extends ContentProvider {

    private static final String RAIZ_DOCS = "docs";
    private static final String RAIZ_LOGS = "logs";
    private static final String RAIZ_ACTUALIZACION = "actualizacion";

    static String autoridad(Context c) {
        return c.getPackageName() + ".archivos";
    }

    /** Donde se descarga una versión nueva. Es caché: Android puede borrarla cuando quiera. */
    static File actualizaciones(Context c) {
        return new File(c.getCacheDir(), "actualizacion");
    }

    /** Dirección content:// de un archivo de la aplicación, o null si está fuera de sus carpetas. */
    static Uri uriPara(Context c, File archivo) {
        String[][] raices = {
            {RAIZ_DOCS, Archivos.documentos(c).getAbsolutePath()},
            {RAIZ_LOGS, Archivos.registros(c).getAbsolutePath()},
            {RAIZ_ACTUALIZACION, actualizaciones(c).getAbsolutePath()},
        };
        String ruta;
        try {
            ruta = archivo.getCanonicalPath();
        } catch (IOException e) {
            return null;
        }
        for (String[] r : raices) {
            String base;
            try {
                base = new File(r[1]).getCanonicalPath();
            } catch (IOException e) {
                continue;
            }
            if (ruta.startsWith(base + File.separator)) {
                Uri.Builder b = new Uri.Builder().scheme("content").authority(autoridad(c)).appendPath(r[0]);
                for (String parte : ruta.substring(base.length() + 1).split(File.separator)) {
                    b.appendPath(parte);
                }
                return b.build();
            }
        }
        return null;
    }

    private File resolver(Uri uri) throws FileNotFoundException {
        Context c = getContext();
        List<String> partes = uri.getPathSegments();
        if (c == null || partes.size() < 2) throw new FileNotFoundException(uri.toString());
        File base;
        if (RAIZ_DOCS.equals(partes.get(0))) {
            base = Archivos.documentos(c);
        } else if (RAIZ_LOGS.equals(partes.get(0))) {
            base = Archivos.registros(c);
        } else if (RAIZ_ACTUALIZACION.equals(partes.get(0))) {
            base = actualizaciones(c);
        } else {
            throw new FileNotFoundException(uri.toString());
        }
        File f = base;
        for (String parte : partes.subList(1, partes.size())) {
            f = new File(f, parte);
        }
        try {
            String raiz = base.getCanonicalPath() + File.separator;
            if (!f.getCanonicalPath().startsWith(raiz)) throw new FileNotFoundException("fuera de la carpeta");
        } catch (IOException e) {
            throw new FileNotFoundException(e.getMessage());
        }
        return f;
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String modo) throws FileNotFoundException {
        File f = resolver(uri);
        if (RAIZ_ACTUALIZACION.equals(uri.getPathSegments().get(0)) && !"r".equals(modo)) {
            throw new FileNotFoundException("solo lectura");
        }
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.parseMode(modo));
    }

    @Override
    public Cursor query(Uri uri, String[] proyeccion, String seleccion, String[] argumentos, String orden) {
        File f;
        try {
            f = resolver(uri);
        } catch (FileNotFoundException e) {
            return null;
        }
        String[] columnas = proyeccion != null ? proyeccion : new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor cursor = new MatrixCursor(columnas, 1);
        Object[] fila = new Object[columnas.length];
        for (int i = 0; i < columnas.length; i++) {
            if (OpenableColumns.DISPLAY_NAME.equals(columnas[i])) fila[i] = f.getName();
            else if (OpenableColumns.SIZE.equals(columnas[i])) fila[i] = f.length();
        }
        cursor.addRow(fila);
        return cursor;
    }

    @Override
    public String getType(Uri uri) {
        List<String> partes = uri.getPathSegments();
        if (!partes.isEmpty() && RAIZ_ACTUALIZACION.equals(partes.get(0))) {
            return "application/vnd.android.package-archive";
        }
        return partes.isEmpty() ? null : Archivos.tipoMime(partes.get(partes.size() - 1));
    }

    @Override
    public Uri insert(Uri uri, ContentValues valores) {
        return null;
    }

    @Override
    public int delete(Uri uri, String seleccion, String[] argumentos) {
        return 0;
    }

    @Override
    public int update(Uri uri, ContentValues valores, String seleccion, String[] argumentos) {
        return 0;
    }
}
