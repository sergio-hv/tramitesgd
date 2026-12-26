package local.tramitedoc.movil;

import java.io.File;
import java.util.ArrayList;
import java.util.List;

/** Recorre la carpeta de documentos (sin dependencias de Android, para poder probarse aparte). */
final class ListaDocumentos {
    private ListaDocumentos() {}

    /** Todos los archivos bajo {@code base}, del más reciente al más antiguo. Hasta {@code limite} (0 = todos). */
    static List<File> recientes(File base, int limite) {
        List<File> salida = new ArrayList<>();
        recorrer(base, salida, 0);
        salida.sort((a, b) -> Long.compare(b.lastModified(), a.lastModified()));
        if (limite > 0 && salida.size() > limite) {
            return new ArrayList<>(salida.subList(0, limite));
        }
        return salida;
    }

    private static void recorrer(File carpeta, List<File> salida, int nivel) {
        File[] hijos = carpeta.listFiles();
        if (hijos == null || nivel > 8) return;
        for (File h : hijos) {
            if (h.getName().startsWith(".")) continue;
            if (h.isDirectory()) {
                recorrer(h, salida, nivel + 1);
            } else if (h.isFile()) {
                salida.add(h);
            }
        }
    }

    /** Carpeta del archivo relativa a {@code base} ("2026", "TEMP"), o "" si está en la raíz. */
    static String carpetaRelativa(File base, File archivo) {
        String raiz = base.getAbsolutePath();
        String padre = archivo.getParentFile() == null ? "" : archivo.getParentFile().getAbsolutePath();
        if (padre.equals(raiz)) return "";
        if (padre.startsWith(raiz + File.separator)) return padre.substring(raiz.length() + 1);
        return padre;
    }

    /** Tamaño legible: "850 B", "12 KB", "3,4 MB". */
    static String tamano(long bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return Math.round(bytes / 1024.0) + " KB";
        double mb = bytes / (1024.0 * 1024.0);
        return String.format(java.util.Locale.ROOT, "%.1f MB", mb).replace('.', ',');
    }
}
