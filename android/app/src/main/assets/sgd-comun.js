/*
 * Lo que la aplicación necesita en cualquier página del SGD, también sin la vista
 * adaptada (común a Android e iOS). Entra al inicio de cada página y ofrece:
 *
 *  - window.__tdPedirArchivo(url, id): envía a la aplicación un archivo que el SGD creó
 *    dentro de la página (direcciones blob:), por ejemplo un PDF. El navegador integrado
 *    no sabe mostrarlos, y el SGD los libera apenas los pide: por eso se conservan un
 *    minuto más.
 *  - window.__tdAtras(): lo que hace el gesto “atrás”. Cierra lo que esté encima o toca
 *    el botón del propio SGD para regresar; el SGD pregunta si hay cambios sin grabar.
 *  - window.__tdInicio(): el botón “Inicio” de la aplicación. Cierra las ventanas que
 *    estén encima y toca el “Salir” de la pantalla, en un solo paso. No cierra la sesión.
 */
(function () {
  'use strict';
  if (window.__tdPedirArchivo) return;

  /* ------------------------------------------------------------ archivos de la página */

  // Con marcos, los archivos se anotan en la página principal, donde los busca la aplicación.
  var archivos = {};
  try { archivos = window.top.__tdArchivos = window.top.__tdArchivos || {}; } catch (e) { /* otro origen */ }
  var nombreDe = new WeakMap(); // nombre que dio el servidor a cada archivo

  function nombreEnCabecera(cd) {
    var m = /filename\*\s*=\s*(?:UTF-8'')?"?([^";]+)/i.exec(cd || '') || /filename\s*=\s*"?([^";]+)/i.exec(cd || '');
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
  }

  var pedir = window.fetch;
  if (pedir) {
    window.fetch = function () {
      return pedir.apply(window, arguments).then(function (r) {
        var nombre = '';
        try { nombre = nombreEnCabecera(r.headers.get('Content-Disposition')); } catch (e) { /* sin nombre */ }
        if (nombre) {
          var leer = r.blob;
          r.blob = function () {
            return leer.call(r).then(function (b) { nombreDe.set(b, nombre); return b; });
          };
        }
        return r;
      });
    };
  }

  var crear = URL.createObjectURL, liberar = URL.revokeObjectURL;
  URL.createObjectURL = function (b) {
    var u = crear.apply(URL, arguments);
    if (b instanceof Blob) archivos[u] = { blob: b, nombre: nombreDe.get(b) || b.name || '' };
    return u;
  };
  URL.revokeObjectURL = function (u) {
    setTimeout(function () { delete archivos[u]; }, 60000);
    return liberar.apply(URL, arguments);
  };

  function recordarNombre(e) {
    var a = e && e.closest ? e.closest('a[download]') : null;
    if (a && a.download && archivos[a.href]) archivos[a.href].nombre = a.download;
  }
  // Clic de la persona, clic del programa y clic simulado (enlaces que no están en la página).
  document.addEventListener('click', function (ev) { recordarNombre(ev.target); }, true);
  var clic = HTMLElement.prototype.click;
  HTMLElement.prototype.click = function () { recordarNombre(this); return clic.call(this); };
  var emitir = EventTarget.prototype.dispatchEvent;
  HTMLAnchorElement.prototype.dispatchEvent = function (ev) {
    if (ev && ev.type === 'click') recordarNombre(this);
    return emitir.call(this, ev);
  };

  var PARTE = 786432; // 768 KB (múltiplo de 3: cada parte es base64 completo)

  window.__tdPedirArchivo = function (u, id) {
    var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.tdArchivo;
    var canal = window.tdArchivo || h;
    if (!canal) return 'sin canal';
    function enviar(o) { o.id = id; canal.postMessage(JSON.stringify(o)); }
    function fallar(e) { enviar({ error: String(e) }); }
    var a = archivos[u];
    (a ? Promise.resolve(a.blob) : pedir.call(window, u).then(function (r) { return r.blob(); })).then(function (b) {
      enviar({ tipo: b.type || '', bytes: b.size, nombre: a ? a.nombre : '' });
      var i = 0;
      (function seguir() {
        if (i >= b.size) { enviar({ fin: true }); return; }
        var l = new FileReader();
        l.onerror = function () { fallar(l.error); };
        l.onload = function () {
          enviar({ parte: l.result.slice(l.result.indexOf(',') + 1) });
          i += PARTE;
          seguir();
        };
        l.readAsDataURL(b.slice(i, i + PARTE));
      })();
    }).catch(fallar);
    return 'ok';
  };

  /* ------------------------------------------------------------ atrás */

  function enPantalla(e) {
    return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  }

  /* El SGD muestra el botón. Con la barra nativa, la barra del SGD está oculta por la
     vista adaptada: se mira lo que oculta el SGD (estilo propio) y su contenedor. */
  function ofrecido(b) {
    if (b.disabled || b.classList.contains('disabled')) return false;
    var barra = b.closest('.td-barra');
    if (!barra) return enPantalla(b);
    for (var p = b; p; p = p.parentElement) {
      if (p.style.display === 'none' || p.hidden || p.classList.contains('hidden')) return false;
      if (p === barra) break;
    }
    return enPantalla(barra.parentElement);
  }

  function rotulo(b) { return (b.textContent || b.value || '').replace(/\s+/g, ' ').trim(); }
  function accion(b) { return b.getAttribute('onclick') || ''; }

  // Nunca se tocan botones que graban, envían o cierran la sesión.
  var PROHIBIDO = /\bsalir\s*\(|logout|enviar|grabar|guardar|anular|emitir\s*\(|eliminar|archivar|recibir\s*\(|firmar/i;

  function capaSuperior() {
    var capas = Array.prototype.filter.call(document.querySelectorAll('.modal.in, .modal.show, .ui-dialog, .cuadrow'), enPantalla);
    var mejor = null, alto = -1;
    capas.forEach(function (c) {
      var z = 0;
      for (var p = c; p && p !== document.body; p = p.parentElement) z = Math.max(z, parseInt(getComputedStyle(p).zIndex, 10) || 0);
      if (z >= alto) { alto = z; mejor = c; }
    });
    return mejor;
  }

  /* Cierra una ventana con su “X” o con su botón de cancelar; si es un aviso con un solo
     botón (Aceptar), con ese. Nunca elige una respuesta que haga algo. */
  function cerrarCapa(c) {
    var x = c.querySelector('.btn_close_modal, .bootbox-close-button, .ui-dialog-titlebar-close, .close[data-dismiss], .modal-header .close');
    if (x && !PROHIBIDO.test(accion(x))) { x.click(); return true; }
    var botones = Array.prototype.filter.call(c.querySelectorAll('button, a.btn, input[type=button]'), enPantalla);
    var no = botones.filter(function (b) { return /^(cancelar|cerrar|no|salir|regresar|volver)$/i.test(rotulo(b)) && !PROHIBIDO.test(accion(b)); })[0];
    if (!no && c.matches('.modal') && botones.length === 1) no = botones[0];
    if (no) { no.click(); return true; }
    return false;
  }

  // Botones para dejar una pantalla, por su función en el SGD o, si no, por su texto.
  var CERRAR = [/regresar\w*\s*\(/i, /^(cerrar|regresar|volver)$/i];
  var SALIR = [/(cerrarPantalla\w*|fu_Exit)\s*\(/, /^salir$/i];
  function botonDe(panel, reglas) {
    var botones = Array.prototype.filter.call(panel.querySelectorAll('button, a.btn, input[type=button]'), function (b) {
      return !PROHIBIDO.test(accion(b)) && ofrecido(b);
    });
    return botones.filter(function (b) { return reglas[0].test(accion(b)); })[0] ||
      botones.filter(function (b) { return reglas[1].test(rotulo(b)); })[0] || null;
  }
  function ocupado(panel) { return Array.prototype.some.call(panel.children, enPantalla); }
  function sinPanel() {
    return document.querySelector('#dlglogin_principal, input[type=password]') ? 'inicio' : 'pagina';
  }

  /* Respuesta: “hecho” (se cerró o se regresó algo), “inicio” (no hay a dónde volver
     dentro del SGD), “pagina” (no es una pantalla del SGD: sirve el historial) o “nada”
     (hay algo abierto que la persona debe resolver). */
  window.__tdAtras = function () {
    if (window.__tdMovil && window.__tdMovil.cerrarEncima && window.__tdMovil.cerrarEncima()) return 'hecho';
    var lista = Array.prototype.filter.call(document.querySelectorAll('.open > .dropdown-menu'), enPantalla)[0];
    if (lista) { lista.parentElement.classList.remove('open'); return 'hecho'; }
    var calendario = document.getElementById('ui-datepicker-div');
    if (enPantalla(calendario) && window.jQuery && window.jQuery.datepicker) {
      window.jQuery.datepicker._hideDatepicker();
      return 'hecho';
    }
    if (enPantalla(document.getElementById('loadding'))) return 'hecho'; // cargando: se espera
    var capa = capaSuperior();
    if (capa) return cerrarCapa(capa) ? 'hecho' : 'nada';

    var panel = document.getElementById('applicationPanel');
    if (!panel) return sinPanel();
    // Primero, regresar a la lista de la que se vino (“Cerrar”); si no, dejar la pantalla
    // y volver a la página de inicio (“Salir”).
    var b = botonDe(panel, CERRAR) || botonDe(panel, SALIR);
    if (b) { b.click(); return 'hecho'; }
    return ocupado(panel) ? 'nada' : 'inicio';
  };

  /* ------------------------------------------------------------ inicio */

  var turno = 0;

  /* Respuestas: “inicio” (ya se está ahí), “pagina” (no es una pantalla del SGD: hay que
     cargar la de inicio) o “hecho” (en camino). */
  window.__tdInicio = function () {
    var panel = document.getElementById('applicationPanel');
    if (!panel) return sinPanel();
    if (!capaSuperior() && !ocupado(panel)) { window.scrollTo(0, 0); return 'inicio'; }

    var mio = ++turno, limite = Date.now() + 15000;
    var capaTocada = null, cerrado = null, espera = 0;
    function luego() { setTimeout(paso, 120); }
    // Falso cuando algo lleva más de 3 s sin cambiar.
    function esperar() {
      if (!espera) espera = Date.now();
      return Date.now() - espera < 3000;
    }
    function paso() {
      if (mio !== turno || Date.now() > limite) return;
      if (enPantalla(document.getElementById('loadding'))) { espera = 0; luego(); return; }
      if (window.__tdMovil && window.__tdMovil.cerrarEncima) window.__tdMovil.cerrarEncima();
      var capa = capaSuperior();
      if (capa) {
        // Después de tocar “Cerrar”, una ventana es una pregunta del SGD (cambios sin
        // grabar): la responde la persona.
        if (cerrado) return;
        if (capa !== capaTocada) {
          capaTocada = capa;
          espera = 0;
          if (!cerrarCapa(capa)) return;
        } else if (!esperar()) return;
        luego();
        return;
      }
      var salir = botonDe(panel, SALIR);
      if (salir) { salir.click(); return; }
      if (!ocupado(panel)) return; // ya está en el inicio
      // Sin “Salir”: se regresa a la lista, que sí lo tiene.
      var cerrar = botonDe(panel, CERRAR);
      if (cerrar && cerrar !== cerrado) {
        cerrado = cerrar;
        espera = 0;
        cerrar.click();
        luego();
        return;
      }
      if (esperar()) { luego(); return; }
      if (window.confirm('¿Volver a la página de inicio? Se perderá lo que no haya grabado en esta pantalla.')) location.reload();
    }
    paso();
    return 'hecho';
  };
})();
