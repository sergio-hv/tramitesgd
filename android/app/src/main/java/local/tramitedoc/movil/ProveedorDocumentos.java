package local.tramitedoc.movil;

import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.provider.DocumentsContract.Root;
import android.provider.DocumentsProvider;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;

/**
 * Ubicación “TramiteSGD” en el selector de archivos del sistema (aplicación Archivos,
 * Word, Gmail, etc.). Muestra la carpeta TDOCUMENTOS y permite abrir, guardar, crear,
 * renombrar y eliminar archivos dentro de ella. Nada fuera de esa carpeta es accesible.
 *
 * Identificadores de documento: "td:" para la carpeta raíz y "td:<ruta relativa>"
 * para su contenido (por ejemplo "td:2026/OFICIO-001.docx").
 */
public final class ProveedorDocumentos extends DocumentsProvider {

    private static final String RAIZ = "td";
    private static final String PREFIJO = RAIZ + ":";

    private static final String[] COLUMNAS_RAIZ = {
        Root.COLUMN_ROOT_ID, Root.COLUMN_FLAGS, Root.COLUMN_TITLE, Root.COLUMN_SUMMARY,
        Root.COLUMN_DOCUMENT_ID, Root.COLUMN_ICON, Root.COLUMN_AVAILABLE_BYTES,
    };

    private static final String[] COLUMNAS_DOCUMENTO = {
        Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME, Document.COLUMN_MIME_TYPE,
        Document.COLUMN_LAST_MODIFIED, Document.COLUMN_FLAGS, Document.COLUMN_SIZE,
    };

    static String autoridad(Context c) {
        return c.getPackageName() + ".documentos";
    }

    /** Avisa al selector de archivos que el contenido de la carpeta cambió. */
    static void avisarCambios(Context c) {
        Uri raiz = DocumentsContract.buildRootsUri(autoridad(c));
        c.getContentResolver().notifyChange(raiz, null);
        Uri hijos = DocumentsContract.buildChildDocumentsUri(autoridad(c), PREFIJO);
        c.getContentResolver().notifyChange(hijos, null);
    }

    private File base() {
        return Archivos.documentos(getContext());
    }

    private File archivoDe(String id) throws FileNotFoundException {
        if (id == null || !id.startsWith(PREFIJO)) throw new FileNotFoundException(id);
        String rel = id.substring(PREFIJO.length());
        File b = base();
        File f = rel.isEmpty() ? b : new File(b, rel);
        try {
            String raiz = b.getCanonicalPath();
            String ruta = f.getCanonicalPath();
            if (!ruta.equals(raiz) && !ruta.startsWith(raiz + File.separator)) {
                throw new FileNotFoundException("fuera de la carpeta");
            }
        } catch (IOException e) {
            throw new FileNotFoundException(e.getMessage());
        }
        return f;
    }

    private String idDe(File f) throws FileNotFoundException {
        try {
            String raiz = base().getCanonicalPath();
            String ruta = f.getCanonicalPath();
            if (ruta.equals(raiz)) return PREFIJO;
            if (!ruta.startsWith(raiz + File.separator)) throw new FileNotFoundException("fuera de la carpeta");
            return PREFIJO + ruta.substring(raiz.length() + 1);
        } catch (IOException e) {
            throw new FileNotFoundException(e.getMessage());
        }
    }

    private void agregarFila(MatrixCursor cursor, File f) throws FileNotFoundException {
        String id = idDe(f);
        boolean carpeta = f.isDirectory();
        boolean esRaiz = PREFIJO.equals(id);
        int banderas = 0;
        if (carpeta) {
            banderas |= Document.FLAG_DIR_SUPPORTS_CREATE;
        } else {
            banderas |= Document.FLAG_SUPPORTS_WRITE;
        }
        if (!esRaiz) {
            banderas |= Document.FLAG_SUPPORTS_DELETE | Document.FLAG_SUPPORTS_RENAME;
        }
        String tipo = carpeta ? Document.MIME_TYPE_DIR : Archivos.tipoMime(f.getName());
        if (tipo.startsWith("image/")) banderas |= Document.FLAG_SUPPORTS_THUMBNAIL;

        MatrixCursor.RowBuilder fila = cursor.newRow();
        fila.add(Document.COLUMN_DOCUMENT_ID, id);
        fila.add(Document.COLUMN_DISPLAY_NAME, esRaiz ? "TramiteSGD" : f.getName());
        fila.add(Document.COLUMN_MIME_TYPE, tipo);
        fila.add(Document.COLUMN_LAST_MODIFIED, f.lastModified());
        fila.add(Document.COLUMN_FLAGS, banderas);
        fila.add(Document.COLUMN_SIZE, carpeta ? null : f.length());
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public Cursor queryRoots(String[] proyeccion) {
        MatrixCursor cursor = new MatrixCursor(proyeccion != null ? proyeccion : COLUMNAS_RAIZ);
        Context c = getContext();
        MatrixCursor.RowBuilder fila = cursor.newRow();
        fila.add(Root.COLUMN_ROOT_ID, RAIZ);
        fila.add(Root.COLUMN_FLAGS, Root.FLAG_SUPPORTS_CREATE | Root.FLAG_SUPPORTS_IS_CHILD
                | Root.FLAG_SUPPORTS_RECENTS | Root.FLAG_LOCAL_ONLY);
        fila.add(Root.COLUMN_TITLE, "TramiteSGD");
        fila.add(Root.COLUMN_SUMMARY, "Documentos del SGD");
        fila.add(Root.COLUMN_DOCUMENT_ID, PREFIJO);
        fila.add(Root.COLUMN_ICON, R.mipmap.ic_launcher);
        fila.add(Root.COLUMN_AVAILABLE_BYTES, base().getUsableSpace());
        cursor.setNotificationUri(c.getContentResolver(), DocumentsContract.buildRootsUri(autoridad(c)));
        return cursor;
    }

    @Override
    public Cursor queryDocument(String id, String[] proyeccion) throws FileNotFoundException {
        MatrixCursor cursor = new MatrixCursor(proyeccion != null ? proyeccion : COLUMNAS_DOCUMENTO);
        File f = archivoDe(id);
        if (!f.exists()) throw new FileNotFoundException(id);
        agregarFila(cursor, f);
        return cursor;
    }

    @Override
    public Cursor queryChildDocuments(String idPadre, String[] proyeccion, String orden)
            throws FileNotFoundException {
        MatrixCursor cursor = new MatrixCursor(proyeccion != null ? proyeccion : COLUMNAS_DOCUMENTO);
        File carpeta = archivoDe(idPadre);
        File[] hijos = carpeta.listFiles();
        if (hijos != null) {
            for (File h : hijos) {
                if (h.getName().startsWith(".")) continue;
                agregarFila(cursor, h);
            }
        }
        Context c = getContext();
        cursor.setNotificationUri(c.getContentResolver(),
                DocumentsContract.buildChildDocumentsUri(autoridad(c), idPadre));
        return cursor;
    }

    @Override
    public Cursor queryRecentDocuments(String idRaiz, String[] proyeccion) throws FileNotFoundException {
        MatrixCursor cursor = new MatrixCursor(proyeccion != null ? proyeccion : COLUMNAS_DOCUMENTO);
        for (File f : ListaDocumentos.recientes(base(), 64)) {
            agregarFila(cursor, f);
        }
        return cursor;
    }

    @Override
    public ParcelFileDescriptor openDocument(String id, String modo, CancellationSignal senal)
            throws FileNotFoundException {
        File f = archivoDe(id);
        if (f.isDirectory()) throw new FileNotFoundException("es una carpeta");
        int banderas = ParcelFileDescriptor.parseMode(modo);
        if (modo.indexOf('w') < 0) {
            return ParcelFileDescriptor.open(f, banderas);
        }
        // Al cerrar el archivo después de escribir, se avisa al selector para que refresque.
        Context c = getContext();
        try {
            return ParcelFileDescriptor.open(f, banderas, new android.os.Handler(c.getMainLooper()),
                    error -> avisarCambios(c));
        } catch (IOException e) {
            throw new FileNotFoundException(e.getMessage());
        }
    }

    @Override
    public boolean isChildDocument(String idPadre, String id) {
        return idPadre != null && id != null && id.startsWith(idPadre)
                && (PREFIJO.equals(idPadre) || id.startsWith(idPadre + File.separator));
    }

    @Override
    public String getDocumentType(String id) throws FileNotFoundException {
        File f = archivoDe(id);
        return f.isDirectory() ? Document.MIME_TYPE_DIR : Archivos.tipoMime(f.getName());
    }

    @Override
    public String createDocument(String idPadre, String tipo, String nombre) throws FileNotFoundException {
        File carpeta = archivoDe(idPadre);
        if (!carpeta.isDirectory()) throw new FileNotFoundException("no es una carpeta");
        String limpio = nombreSeguro(nombre);
        File f = nombreLibre(carpeta, limpio);
        try {
            boolean ok = Document.MIME_TYPE_DIR.equals(tipo) ? f.mkdir() : f.createNewFile();
            if (!ok) throw new FileNotFoundException("no se pudo crear " + limpio);
        } catch (IOException e) {
            throw new FileNotFoundException(e.getMessage());
        }
        avisarCambios(getContext());
        return idDe(f);
    }

    @Override
    public String renameDocument(String id, String nombre) throws FileNotFoundException {
        File f = archivoDe(id);
        if (PREFIJO.equals(id)) throw new FileNotFoundException("no se puede renombrar la raíz");
        File destino = new File(f.getParentFile(), nombreSeguro(nombre));
        if (destino.exists()) throw new FileNotFoundException("ya existe " + destino.getName());
        if (!f.renameTo(destino)) throw new FileNotFoundException("no se pudo renombrar");
        avisarCambios(getContext());
        return idDe(destino);
    }

    @Override
    public void deleteDocument(String id) throws FileNotFoundException {
        if (PREFIJO.equals(id)) throw new FileNotFoundException("no se puede eliminar la raíz");
        File f = archivoDe(id);
        if (!borrar(f)) throw new FileNotFoundException("no se pudo eliminar " + f.getName());
        avisarCambios(getContext());
    }

    static boolean borrar(File f) {
        File[] hijos = f.listFiles();
        if (hijos != null) {
            for (File h : hijos) {
                if (!borrar(h)) return false;
            }
        }
        return f.delete();
    }

    private static String nombreSeguro(String nombre) {
        String n = nombre == null ? "" : nombre.replace('/', '_').replace('\\', '_').trim();
        if (n.isEmpty() || n.equals(".") || n.equals("..")) n = "documento";
        return n;
    }

    /** "Nombre.docx" → "Nombre (2).docx" si ya existe. */
    private static File nombreLibre(File carpeta, String nombre) {
        File f = new File(carpeta, nombre);
        if (!f.exists()) return f;
        int punto = nombre.lastIndexOf('.');
        String raiz = punto > 0 ? nombre.substring(0, punto) : nombre;
        String ext = punto > 0 ? nombre.substring(punto) : "";
        for (int i = 2; ; i++) {
            f = new File(carpeta, raiz + " (" + i + ")" + ext);
            if (!f.exists()) return f;
        }
    }
}
