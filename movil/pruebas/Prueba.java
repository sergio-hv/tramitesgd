import local.tramitedoc.movil.*;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;

public class Prueba {
    public static void main(String[] a) throws Exception {
        System.load(a[0]);
        String datos = a[1], docs = a[2]; int puerto = Integer.parseInt(a[3]);
        Files.createDirectories(Path.of(datos));
        Files.writeString(Path.of(datos, "config.toml"), "permitir_sin_cifrar = true\nal_firmar = \"abrir\"\n");
        List<String> abiertos = new CopyOnWriteArrayList<>(), preguntas = new CopyOnWriteArrayList<>();
        List<Integer> estados = new CopyOnWriteArrayList<>(); List<String> hilos = new CopyOnWriteArrayList<>();
        OyenteNucleo o = new OyenteNucleo() {
            public boolean abrir(String r) { abiertos.add(r); hilos.add(Thread.currentThread().getName()); return true; }
            public boolean confirmarServidores(String s) { preguntas.add(s); hilos.add(Thread.currentThread().getName()); return true; }
            public void estado(int n) { estados.add(n); }
        };
        Nucleo.inicializar(datos);
        Nucleo.inicializar(datos); // idempotente
        boolean malo = Nucleo.atenderEnlace("http:otra-cosa", docs, o);
        String enlace = "Tramitedoc:accion=TraDoc?ws=ws://127.0.0.1:" + puerto + "/chat/abc/?urlBase=http://127.0.0.1:" + puerto + "/sgd/?rutaPri=";
        boolean ok = Nucleo.atenderEnlace(enlace, docs, o);
        long fin = System.currentTimeMillis() + 20000;
        while (System.currentTimeMillis() < fin && !(Nucleo.sesionesActivas() == 0 && !abiertos.isEmpty())) Thread.sleep(200);
        Thread.sleep(500);
        System.out.println("enlace_invalido=" + malo + " enlace_valido=" + ok);
        System.out.println("preguntas=" + preguntas);
        System.out.println("abiertos=" + abiertos);
        System.out.println("hilos=" + hilos);
        System.out.println("estados=" + estados + " activas_al_final=" + Nucleo.sesionesActivas());
        System.out.println("aprobados=" + Files.readString(Path.of(datos, "servidores_aprobados.txt")).trim().replace("\n", " | "));
        Nucleo.detenerTodo();
    }
}
