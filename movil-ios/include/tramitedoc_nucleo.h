// Interfaz C del núcleo de TramiteSGD para iOS (biblioteca libtramitedoc_ios.a).
// Corresponde a movil-ios/src/lib.rs: si cambia algo allá, hay que cambiarlo aquí.

#ifndef TRAMITEDOC_NUCLEO_H
#define TRAMITEDOC_NUCLEO_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/// Retrollamadas de la aplicación. Se invocan desde hilos del núcleo, nunca desde el
/// hilo principal. `contexto` se devuelve tal cual en cada una.
typedef struct {
    void *contexto;
    /// Abrir un documento con otra aplicación. Devuelve si se pudo.
    bool (*abrir)(void *contexto, const char *ruta);
    /// “¿Permitir este servidor?”: servidores nuevos, uno por línea. Puede bloquear.
    bool (*confirmar_servidores)(void *contexto, const char *servidores);
    /// Número de sesiones activas con el SGD.
    void (*estado)(void *contexto, int32_t activas);
} TdOyente;

/// Prepara el núcleo. carpeta_datos guarda configuración, registros y servidores aprobados.
void td_inicializar(const char *carpeta_datos);

/// Atiende un enlace Tramitedoc: en segundo plano. Devuelve false si el enlace no es válido.
bool td_atender_enlace(const char *enlace, const char *carpeta_documentos, TdOyente oyente);

/// Cierra todas las sesiones con el SGD.
void td_detener_todo(void);

/// Número de sesiones activas con el SGD.
int32_t td_sesiones_activas(void);

/// Las licencias (LICENCIAS.md) preparadas para mostrarlas, en JSON. `md` puede ser nulo si no
/// se pudo leer. El resultado se devuelve con td_liberar_texto; puede ser nulo.
char *td_licencias(const char *md, const char *version);
void td_liberar_texto(char *texto);

#ifdef __cplusplus
}
#endif

#endif
