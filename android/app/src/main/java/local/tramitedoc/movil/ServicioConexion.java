package local.tramitedoc.movil;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;

/**
 * Servicio en primer plano con una notificación fija “Conectado al SGD”.
 *
 * Mientras está activo, Android no congela ni cierra la aplicación en segundo plano,
 * así que la conexión con el SGD y la sesión del navegador se mantienen aunque se
 * cambie a otra aplicación (por ejemplo, para editar un documento en Word).
 * Se inicia cuando hay una sesión activa y se detiene cuando ya no hay ninguna.
 */
public final class ServicioConexion extends Service {

    static final String ACCION_DESCONECTAR = "local.tramitedoc.movil.DESCONECTAR";
    private static final String CANAL = "conexion";
    private static final int ID_NOTIFICACION = 1;
    /** ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE (Android 14 o posterior). */
    private static final int TIPO_USO_ESPECIAL = 0x40000000;

    static void iniciar(Context c) {
        try {
            c.startForegroundService(new Intent(c, ServicioConexion.class));
        } catch (RuntimeException e) {
            // Android no permite iniciarlo si la aplicación ya está en segundo plano;
            // se volverá a intentar al regresar a la aplicación.
        }
    }

    static void detener(Context c) {
        c.stopService(new Intent(c, ServicioConexion.class));
    }

    @Override
    public int onStartCommand(Intent intencion, int banderas, int id) {
        if (intencion != null && ACCION_DESCONECTAR.equals(intencion.getAction())) {
            Nucleo.detenerTodo();
            getSharedPreferences("tramitedoc", MODE_PRIVATE).edit().remove("ultimo_enlace").apply();
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
            return START_NOT_STICKY;
        }
        Notification n = crearNotificacion();
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(ID_NOTIFICACION, n, TIPO_USO_ESPECIAL);
        } else {
            startForeground(ID_NOTIFICACION, n);
        }
        return START_NOT_STICKY;
    }

    private Notification crearNotificacion() {
        NotificationManager gestor = getSystemService(NotificationManager.class);
        if (gestor != null && gestor.getNotificationChannel(CANAL) == null) {
            NotificationChannel canal = new NotificationChannel(CANAL, "Conexión con el SGD", NotificationManager.IMPORTANCE_LOW);
            canal.setDescription("Se muestra mientras TramiteSGD está conectado con el Sistema de Gestión Documental.");
            canal.setShowBadge(false);
            gestor.createNotificationChannel(canal);
        }
        PendingIntent abrir = PendingIntent.getActivity(this, 0,
                new Intent(this, ActividadPrincipal.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        PendingIntent desconectar = PendingIntent.getService(this, 1,
                new Intent(this, ServicioConexion.class).setAction(ACCION_DESCONECTAR),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new Notification.Builder(this, CANAL)
                .setSmallIcon(R.drawable.ic_notificacion)
                .setContentTitle("Conectado al SGD")
                .setContentText("TramiteSGD mantiene la conexión mientras usa otras aplicaciones.")
                .setContentIntent(abrir)
                .addAction(new Notification.Action.Builder(null, "Desconectar", desconectar).build())
                .setOngoing(true)
                .setCategory(Notification.CATEGORY_SERVICE)
                .setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE)
                .build();
    }

    @Override
    public IBinder onBind(Intent intencion) {
        return null;
    }
}
