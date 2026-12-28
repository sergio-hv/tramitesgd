/*
 * Vista adaptada del SGD (complemento de sgd-estructura.css y del tema de cada sistema).
 *
 * La aplicación define window.__tdCss con el texto de la hoja de estilos y ejecuta
 * este programa al inicio de cada página (antes de que se dibuje nada, para que no
 * se vea el SGD sin adaptar) o, si el sistema no lo permite, al terminar de cargarla.
 * Solo actúa en la página principal, no en los marcos internos. El programa:
 *   - añade la hoja y la clase html.td-movil;
 *   - pone a cada celda de las listas el nombre de su columna, para mostrarlas como
 *     tarjetas en el teléfono;
 *   - marca los elementos con un ancho fijo mayor que la pantalla;
 * y vuelve a hacerlo cada vez que el SGD carga una pantalla nueva dentro de la página.
 * No cambia datos ni comportamiento del SGD: solo clases y atributos de presentación.
 */
(function () {
  'use strict';
  if (window.top !== window) return;
  if (window.__tdMovil) {
    // Ya está activo en esta página: solo vuelve a aplicar. (Para probar cambios sin
    // recargar, quien lo inyecta puede pedir que se reemplace la versión anterior.)
    if (!window.__tdReemplazar) { window.__tdMovil.procesar(); return; }
    window.__tdReemplazar = false;
    window.__tdMovil.detener();
    var viejo = document.getElementById('td-movil-estilos');
    if (viejo) viejo.remove();
  }

  var raiz = document.documentElement;
  var telefono = window.matchMedia('(max-width: 599px), (max-width: 1023px) and (max-height: 499px)');
  /* Sistema de la aplicación (window.__tdPlataforma, lo pone la aplicación): 'ios' o
     'android' (por omisión). Se marca en html (td-ios / td-android) para que el tema
     pueda distinguirlos, y decide lo que solo se hace en uno de los dos. */
  var ios = window.__tdPlataforma === 'ios';
  var MAX_BOTONES = 5;
  /* Teléfono girado: la barra de la aplicación pone el ícono y el texto en una línea, y
     entran las acciones que quepan (hasta 8, para que no quede recargada). */
  var girado = window.matchMedia('(min-width: 600px) and (max-width: 1023px) and (max-height: 499px)');
  var MAX_GIRADO = 8;

  /* Cambia una clase solo si hace falta: así no se generan cambios que vuelvan a
     despertar al observador. */
  function clase(el, nombre, poner) {
    if (el.classList.contains(nombre) !== poner) el.classList.toggle(nombre, poner);
  }

  function ponerEstilos() {
    if (document.getElementById('td-movil-estilos') || !window.__tdCss) return;
    var s = document.createElement('style');
    s.id = 'td-movil-estilos';
    s.textContent = window.__tdCss;
    (document.head || raiz).appendChild(s);
  }

  function texto(el) {
    return (el.textContent || '').replace(/\s+/g, ' ').trim();
  }

  /* Solo las letras y los números, sin tildes ni mayúsculas, para comparar dos textos. */
  function esencia(el) {
    return texto(el).normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  /* Encabezados de una lista: los de su propia cabecera o, si DataTables la separó
     (desplazamiento horizontal) o el SGD la puso en otra tabla, los de esa. */
  function cabeceras(tabla) {
    var fila = null, otra = null;
    // DataTables con desplazamiento: la cabecera visible es otra tabla; la del cuerpo
    // solo sirve para medir.
    var cuerpo = tabla.closest('.dataTables_scrollBody');
    var cabSep = cuerpo && cuerpo.parentElement.querySelector('.dataTables_scrollHead table');
    if (cabSep && cabSep.tHead && cabSep.tHead.rows.length) {
      otra = cabSep;
      fila = cabSep.tHead.rows[cabSep.tHead.rows.length - 1];
    }
    if (!fila && tabla.tHead && tabla.tHead.rows.length && texto(tabla.tHead)) {
      fila = tabla.tHead.rows[tabla.tHead.rows.length - 1];
    }
    if (!fila) {
      var envoltura = tabla.closest('.dataTables_wrapper');
      var cab = envoltura && envoltura.querySelector('.dataTables_scrollHead thead');
      if (cab && cab.rows.length) fila = cab.rows[cab.rows.length - 1];
    }
    if (!fila && (tabla.classList.contains('ui-datatable-edit-data') || tabla.closest('.ui-datatable-scrollable-body'))) {
      // Tablas editables: la cabecera es una tabla.ui-state-default anterior.
      var p = tabla.parentElement;
      for (var i = 0; i < 4 && p && !otra; i++, p = p.parentElement) {
        otra = p.querySelector('table.ui-state-default');
      }
      if (otra && otra.rows.length) {
        fila = otra.rows[otra.rows.length - 1];
      }
    }
    if (!fila) return null;
    // Solo cuentan como ocultas las columnas que el propio SGD oculta; las de ancho
    // cero sin título se reconocen después. (No se mide el ancho: la lista puede estar
    // en una sección todavía oculta.)
    var cols = Array.prototype.map.call(fila.cells, function (c) {
      return { nombre: texto(c), oculta: c.style.display === 'none' || c.classList.contains('oculto') };
    });
    cols.otra = otra;
    return cols;
  }

  /* Columna de cada celda de una fila. Si la fila no tiene tantas celdas como la
     cabecera (el SGD a veces agrega celdas ocultas solo en el cuerpo), las celdas
     visibles se emparejan en orden con las columnas visibles. */
  var OCULTA = { oculta: true };
  function columnasDeFila(tr, cols) {
    if (tr.cells.length === cols.length) return cols;
    var visibles = cols.filter(function (c) { return !c.oculta; }), k = 0;
    return Array.prototype.map.call(tr.cells, function (td) {
      if (td.style.display === 'none' || td.classList.contains('oculto')) return OCULTA;
      return visibles[k++];
    });
  }

  function prepararLista(tabla) {
    if (!tabla.tBodies.length) return;
    var cols = tabla.__tdCols;
    var envoltura = tabla.closest('.dataTables_wrapper');
    var contenedor = envoltura || tabla;
    if (!cols) {
      // Se mide con la vista de tabla normal: en tarjetas, la cabecera está oculta.
      var enTarjetas = contenedor.classList.contains('td-tarjetas');
      if (enTarjetas) contenedor.classList.remove('td-tarjetas');
      cols = cabeceras(tabla);
      if (enTarjetas) contenedor.classList.add('td-tarjetas');
      if (!cols) return;
      tabla.__tdCols = cols; // se calcula una vez por tabla
    }
    // Pocas columnas (hasta 3 con título): se queda como tabla, ajustada al ancho.
    var conTitulo = cols.filter(function (c) { return !c.oculta && c.nombre; }).length;
    if (conTitulo <= 3) { prepararCompacta(tabla, cols); return; }
    if (cols.otra) clase(cols.otra, 'td-cabecera-oculta', true);
    Array.prototype.forEach.call(tabla.tBodies[0].rows, function (tr) {
      if (tr.__tdLista === cols) return;
      tr.__tdLista = cols;
      if (tr.querySelector('td.dataTables_empty')) return; // “No se encuentran registros”
      var porCelda = columnasDeFila(tr, cols);
      Array.prototype.forEach.call(tr.cells, function (td, i) {
        var c = porCelda[i];
        // Solo el ícono de estado de la fila (correcto / error), sin título (a veces
        // es una celda de más, sin columna en la cabecera).
        if ((!c || (!c.oculta && !c.nombre)) && !texto(td) &&
            td.querySelector(':scope > :is(.ui-state-highlight-text, .ui-state-error-text):only-child > .ui-icon')) {
          td.classList.add('td-estado'); return;
        }
        if (!c) return;
        if (c.oculta) { td.classList.add('td-oculta'); return; }
        if (c.nombre) td.setAttribute('data-td-etiqueta', c.nombre);
        else if (td.querySelector('button, a, input:not([type=hidden]), select, img')) td.classList.add('td-acciones');
        // Columna sin título ni controles: son datos internos que el SGD oculta en la
        // tabla con ancho cero.
        else td.classList.add('td-oculta');
      });
    });
    clase(contenedor, 'td-tarjetas', true);
  }

  /* Tabla pequeña: columnas de igual ancho en la cabecera y en el cuerpo (que en el
     SGD suelen ser tablas separadas), y fuera las columnas internas sin título. */
  function prepararCompacta(tabla, cols) {
    clase(tabla, 'td-compacta', true);
    if (cols.otra) clase(cols.otra, 'td-compacta', true);
    // Filas de cabecera: la de la otra tabla, si la hay, y las de la propia (en las
    // tablas con desplazamiento, la propia solo mide, pero también fija anchos).
    var filasCab = [];
    if (cols.otra && cols.otra.rows.length) filasCab.push(cols.otra.rows[cols.otra.rows.length - 1]);
    if (tabla.tHead) Array.prototype.forEach.call(tabla.tHead.rows, function (f) { filasCab.push(f); });
    Array.prototype.forEach.call(tabla.tBodies[0].rows, function (tr) {
      if (tr.__tdLista === cols) return;
      tr.__tdLista = cols;
      if (tr.querySelector('td.dataTables_empty')) return; // “No se encuentran registros”
      var porCelda = columnasDeFila(tr, cols);
      Array.prototype.forEach.call(tr.cells, function (td, i) {
        var c = porCelda[i];
        if (!c || c.oculta || c.nombre) return;
        var j = cols.indexOf(c);
        // Columna sin título con botones o íconos: angosta, del ancho de un botón.
        var nombreClase = td.querySelector('button, a, input:not([type=hidden]), select, img, .ui-icon') ? 'td-col-accion' : 'td-oculta';
        td.classList.add(nombreClase);
        filasCab.forEach(function (f) { if (f.cells[j]) clase(f.cells[j], nombreClase, true); });
      });
    });
    // De una a tres columnas de datos y un botón por fila (Referencia, …): lista de
    // Material. Las dos primeras forman la línea principal; las demás van debajo con
    // su título de columna (“F. Emisión: …”), y el botón queda al final de la fila.
    // Una columna con título (“Opciones”) cuyas celdas solo tienen botones también es
    // columna de acción.
    var filas = Array.prototype.filter.call(tabla.tBodies[0].rows, function (tr) { return !tr.querySelector('td.dataTables_empty'); });
    var conteo = cols.map(function () { return { n: 0, s: 0 }; });
    filas.forEach(function (tr) {
      var pc = columnasDeFila(tr, cols);
      Array.prototype.forEach.call(tr.cells, function (td, i) {
        var c = pc[i], j = cols.indexOf(c);
        if (!c || c.oculta || !c.nombre || j < 0) return;
        conteo[j].n++;
        if (!texto(td) && td.querySelector('button, a, input:not([type=hidden]), select, img, .ui-icon')) conteo[j].s++;
      });
    });
    var accion = cols.map(function (c, j) { return conteo[j].n > 0 && conteo[j].s === conteo[j].n; });
    var titulos = cols.filter(function (c, j) { return !c.oculta && c.nombre && !accion[j]; });
    var conBoton = accion.some(Boolean) || !!tabla.querySelector('tbody td.td-col-accion');
    // Sin botones (ventanas de búsqueda, donde se elige tocando la fila): también es lista;
    // el primer dato arriba y los demás debajo. Solo sigue como tabla la que tiene campos
    // para escribir.
    var datos = !conBoton && filas.length > 0 && !tabla.querySelector('tbody td :is(input:not([type=hidden]), select, textarea)');
    var lista = titulos.length >= 1 && titulos.length <= 3 && (conBoton || datos);
    clase(tabla, 'td-lista-acciones', lista);
    clase(tabla, 'td-lista-datos', lista && datos);
    if (cols.otra) clase(cols.otra, 'td-cabecera-oculta', lista);
    if (!lista) return;
    filas.forEach(function (tr) {
      var porCelda = columnasDeFila(tr, cols), primera = null;
      Array.prototype.forEach.call(tr.cells, function (td, i) {
        var c = porCelda[i];
        if (!c || c.oculta || !c.nombre) return;
        if (accion[cols.indexOf(c)]) { td.classList.add('td-col-accion'); return; }
        var k = titulos.indexOf(c);
        // Si la segunda columna dice lo mismo que la primera (Descripción y Nombre de
        // anexo), no se muestra en esa fila. El SGD guarda el nombre del archivo sin
        // espacios, tildes ni signos, así que se comparan solo las letras y los números;
        // si difieren en alguno, se ven ambas.
        if (k === 0) primera = esencia(td);
        clase(td, 'td-repetida', k === 1 && !!primera && esencia(td) === primera);
        if (datos) {
          var vacio = !texto(td);
          clase(td, 'td-lista-vacio', vacio);
          clase(td, 'td-lista-principal', !vacio && !tr.__tdPrincipal || tr.__tdPrincipal === td);
          if (!vacio && !tr.__tdPrincipal) tr.__tdPrincipal = td;
          if (k >= 2) td.setAttribute('data-td-titulo', c.nombre);
          return;
        }
        clase(td, 'td-lista-principal', k < 2);
        // Un dato corto y sin espacios (un número de documento) no se corta en el guion.
        // Uno largo (un nombre de archivo) sí, porque no cabría en la línea.
        clase(td, 'td-sin-cortes', k < 2 && /^\S{1,24}$/.test(texto(td)));
        if (k >= 2) td.setAttribute('data-td-titulo', c.nombre);
      });
    });
  }

  /* Contenedores más anchos que la pantalla (el SGD fija anchos en píxeles, en el
     propio elemento o en su hoja de estilos): se miden tal como se dibujan, así que no
     hace falta conocer cada uno por su nombre. */
  function marcarAnchos() {
    var limite = window.innerWidth + 4;
    var candidatos = document.querySelectorAll('#bcMain :is(div, table, fieldset, form, ul), .cuadrow :is(div, table, fieldset, form)');
    Array.prototype.forEach.call(candidatos, function (e) {
      if (e.classList.contains('td-ancho') || e.closest('.dataTables_wrapper, .td-tarjetas, .td-compacta, #menu, .td-barra, .ui-datepicker')) return;
      if (e.offsetWidth > limite || e.getBoundingClientRect().left < -4) e.classList.add('td-ancho');
    });
  }

  /* Sin esta etiqueta, el navegador dibuja la página a 980 px y la reduce. */
  function ponerVentana() {
    var m = document.querySelector('meta[name=viewport]');
    if (!m) {
      m = document.createElement('meta');
      m.name = 'viewport';
      (document.head || raiz).appendChild(m);
    }
    // iOS: la página se dibuja también detrás de la barra inferior, que flota; el tema le
    // deja el espacio al final (env(safe-area-inset-…)).
    var valor = 'width=device-width, initial-scale=1' + (ios ? ', viewport-fit=cover' : '');
    if (m.content !== valor) m.content = valor;
  }

  /* ------------------------------------------------------------ barras de botones */

  /* El SGD oculta botones según el estado del documento (estilo display:none). */
  function ocultoPorElSgd(b) {
    if (b.style.display === 'none' || b.hidden || b.classList.contains('hidden')) return true;
    for (var p = b.parentElement; p && !p.classList.contains('td-barra'); p = p.parentElement) {
      if (p.style.display === 'none' || p.classList.contains('hidden')) return true;
    }
    return false;
  }

  function visible(el) {
    for (var p = el; p && p !== document.body; p = p.parentElement) {
      if (getComputedStyle(p).display === 'none') return false;
    }
    return true;
  }

  function botonMas(barra) {
    var mas = barra.querySelector(':scope > .td-mas');
    if (mas) return mas;
    mas = document.createElement('button');
    mas.type = 'button';
    mas.className = 'btn td-mas';
    mas.innerHTML = '<span class="td-mas-icono">\u22EF</span>Más';
    mas.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      barra.classList.toggle('td-abierta');
    });
    barra.appendChild(mas);
    return mas;
  }

  /* En la barra inferior el texto va en dos líneas como mucho: “Atender/Derivar” se
     corta después de la barra, no a mitad de palabra (se agrega un punto de corte
     invisible; el texto no cambia). */
  function cortesEnBarras(b) {
    if (b.__tdCortes) return;
    b.__tdCortes = true;
    Array.prototype.slice.call(b.childNodes).forEach(function (n) {
      if (n.nodeType !== 3 || n.nodeValue.indexOf('/') < 0) return;
      var partes = n.nodeValue.split('/');
      var frag = document.createDocumentFragment();
      partes.forEach(function (p, i) {
        frag.appendChild(document.createTextNode(p + (i < partes.length - 1 ? '/' : '')));
        if (i < partes.length - 1) frag.appendChild(document.createElement('wbr'));
      });
      n.parentNode.replaceChild(frag, n);
    });
  }

  /* ------------------------------------------------------------ barra nativa */

  /* Si la aplicación dibuja la barra inferior con sus propios componentes (Android:
     objeto tdBarra; iOS: webkit.messageHandlers.tdBarra), las barras del SGD no se
     muestran: el programa le envía a la aplicación la lista de acciones de la barra
     activa (texto, símbolo, si está habilitada, sus opciones y si va en “Más”) cada
     vez que cambia, y la aplicación, al tocar una, pide hacer clic en el botón
     original (tocar). La lógica del SGD no cambia. */
  var canalBarra = (function () {
    if (window.tdBarra && typeof window.tdBarra.postMessage === 'function') {
      return function (s) { window.tdBarra.postMessage(s); };
    }
    var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.tdBarra;
    return h ? function (s) { h.postMessage(s); } : null;
  })();
  var ultimaBarra = null, nAcciones = 0;

  function idAccion(el) {
    var id = el.getAttribute('data-td-accion');
    if (!id) { id = 'a' + (++nAcciones); el.setAttribute('data-td-accion', id); }
    return id;
  }

  /* Nombre del símbolo que el tema le da al ícono (--td-simbolo, de iconos.py). */
  function simboloDe(el) {
    var ic = el.querySelector('.glyphicon, [class*="ui-icon"], .icon_pdf');
    return ic ? getComputedStyle(ic).getPropertyValue('--td-simbolo').replace(/["'\s]/g, '') : '';
  }

  function accionDe(el) {
    return {
      id: idAccion(el),
      texto: texto(el) || (el.getAttribute('title') || '').trim(),
      simbolo: simboloDe(el),
      activo: !el.disabled && !el.classList.contains('disabled') && !(el.parentElement && el.parentElement.classList.contains('disabled'))
    };
  }

  /* Opciones de la lista de un botón dividido, sin las que el SGD oculta. */
  function opcionesDe(menu) {
    return Array.prototype.filter.call(menu.querySelectorAll(':scope > li > a'), function (a) {
      var li = a.parentElement;
      return texto(a) && li.style.display !== 'none' && a.style.display !== 'none' && !li.classList.contains('hidden');
    }).map(accionDe);
  }

  /* Color de fondo de la página, como “rgb(r, g, b)”. */
  function fondoPagina() {
    var c = document.body ? getComputedStyle(document.body).backgroundColor : '';
    return /^rgb\(/.test(c) ? c : getComputedStyle(raiz).backgroundColor;
  }

  /* Cuánto oscurece la página lo que hay detrás de un aviso, de 0 a 1. La página solo puede
     oscurecer su recuadro: la aplicación oscurece igual el resto de la pantalla (la barra
     superior y los lados). Se mira junto al borde, donde no llega ningún aviso, de arriba
     hacia abajo hasta el primer elemento opaco: una ventana a pantalla completa tapa el velo. */
  function veloPagina() {
    var luz = 1, capas = document.elementsFromPoint(1, Math.round(window.innerHeight / 2));
    for (var i = 0; i < capas.length && capas[i] !== document.body && capas[i] !== raiz; i++) {
      var e = capas[i], c = getComputedStyle(e);
      var m = /^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)$/.exec(c.backgroundColor);
      if (!m) continue;
      var a = (m[4] === undefined ? 1 : +m[4]) * +c.opacity;
      if (a > .98) break;
      var negro = +m[1] + +m[2] + +m[3] < 30;
      if (a > 0 && negro && e.offsetWidth >= window.innerWidth - 1 && e.offsetHeight >= window.innerHeight - 1) luz *= 1 - a;
    }
    return Math.round((1 - luz) * 100) / 100;
  }

  /* (Solo Android.) Hoja inferior abierta: ocupa la pantalla hasta el borde, así que la
     aplicación oculta la barra de acciones y oscurece también la barra superior. La página
     crece al ocultarse la barra: la hoja espera a que termine para subir sin saltos, y la
     barra vuelve cuando la hoja ya bajó. 0: no hay; 1: abierta; 2: bajando. */
  var estadoHoja = 0, alturaHoja = 0, vueltaBarra = null;
  function avisarHoja(estado) {
    if (ios || !canalBarra || estadoHoja === estado) return;
    estadoHoja = estado;
    try { prepararBarras(); } catch (e) { /* no debe frenar el resto */ }
  }
  function trasAcomodar(fn) {
    var hecho = false;
    var una = function () {
      if (hecho) return;
      hecho = true;
      window.removeEventListener('resize', una);
      requestAnimationFrame(fn);
    };
    window.addEventListener('resize', una);
    setTimeout(una, 150);
  }
  function abreHoja(subir) {
    clearTimeout(vueltaBarra);
    if (ios || !canalBarra) { subir(); return; }
    if (estadoHoja) { avisarHoja(1); subir(); return; }
    alturaHoja = window.scrollY;
    avisarHoja(1);
    trasAcomodar(subir);
  }
  function cierraHoja() {
    // Una lista del propio panel de fechas (el año): el panel sigue abierto.
    if (!estadoHoja || (periodo && periodo.caja.isConnected)) return;
    avisarHoja(2);
    clearTimeout(vueltaBarra);
    vueltaBarra = setTimeout(function () {
      avisarHoja(0);
      // Al final de una página, crecer la desplaza un poco: vuelve a donde estaba.
      trasAcomodar(function () {
        var falta = alturaHoja - window.scrollY;
        if (!estadoHoja && falta > 0 && falta <= 160) window.scrollTo(0, alturaHoja);
      });
    }, 260);
  }
  function veloHoja() {
    var m = /([\d.]+)\)\s*$/.exec(getComputedStyle(raiz).getPropertyValue('--c-scrim'));
    return m ? +m[1] : .32;
  }

  /* Un aviso o “Procesando” encima de la página: no se puede tocar lo de atrás, así que las
     acciones se ven desactivadas. */
  function hayAviso() {
    return Array.prototype.some.call(document.querySelectorAll('.modal.in, #loadding'), function (e) {
      return getComputedStyle(e).display !== 'none';
    });
  }

  /* Hay un campo de texto en uso (con el teclado abierto, la aplicación oculta la barra). */
  function escribiendo() {
    var e = document.activeElement;
    if (!e || e === document.body || e.readOnly || e.disabled) return false;
    if (e.isContentEditable || e.tagName === 'TEXTAREA') return true;
    return e.tagName === 'INPUT' && !/^(button|submit|reset|checkbox|radio|file|image|range|color|hidden)$/.test(e.type);
  }

  function enviarBarra(barra, botones) {
    // Una ventana del SGD ocupa toda la pantalla: las acciones de la pantalla de atrás no
    // corresponden.
    var ventana = Array.prototype.some.call(document.querySelectorAll('.cuadrow'), function (v) { return v.offsetHeight && visible(v); });
    if (ventana && barra && !barra.closest('.cuadrow, .modal')) barra = null;
    var aviso = !!barra && hayAviso() && !barra.closest('.modal');
    var lista = !barra ? [] : botones.map(function (b) {
      var d = accionDe(b);
      if (aviso) d.activo = false;
      var n = b.nextElementSibling;
      if (n && n.classList.contains('dropdown-toggle')) {
        var menu = b.parentElement.querySelector(':scope > .dropdown-menu');
        if (menu) d.opciones = opcionesDe(menu);
        // La lista ya incluye la acción del botón: el botón solo abre la lista.
        if (b.classList.contains('td-abre-lista')) d.soloLista = true;
      }
      if (b.classList.contains('td-extra')) d.mas = true;
      return d;
    });
    clase(raiz, 'td-con-acciones', lista.length > 0);
    var datos = { botones: lista, velo: veloPagina() };
    if (estadoHoja) {
      datos.hoja = true;
      datos.velo = estadoHoja === 1 ? veloHoja() : 0;
    }
    if (ios) {
      datos.fondo = fondoPagina(); // la barra superior toma el color de la página
      datos.escribe = escribiendo();
    }
    var s = JSON.stringify(datos);
    if (s === ultimaBarra) return;
    ultimaBarra = s;
    try { canalBarra(s); } catch (e) { /* la aplicación no está escuchando */ }
  }

  function tocar(id) {
    var el = document.querySelector('[data-td-accion="' + String(id).replace(/[^a-z0-9]/gi, '') + '"]');
    if (el) el.click();
  }

  /* ------------------------------------------------------------ menús nativos */

  /* Los menús de la página (el principal y las listas de los botones con ▾) los abre la
     aplicación con su propio menú: el programa le envía las opciones y el lugar del botón,
     y al elegir una, hace clic en la opción original (tocar). Sin canal con la aplicación
     (un WebView de Android antiguo), se usan los de la página. */
  var menuNativo = !!canalBarra;

  /* Opciones de una lista, con las suyas si alguna abre otra. */
  function opcionesMenu(lista) {
    return Array.prototype.filter.call(lista.querySelectorAll(':scope > li'), function (li) {
      return li.style.display !== 'none' && !li.classList.contains('hidden') && !li.classList.contains('divider');
    }).map(function (li) {
      var a = li.querySelector(':scope > a');
      if (!a || !texto(a) || a.style.display === 'none') return null;
      var d = accionDe(a), sub = li.querySelector(':scope > div > ul, :scope > ul');
      if (li.classList.contains('disabled')) d.activo = false;
      if (sub) {
        d.opciones = opcionesMenu(sub);
        d.soloLista = d.opciones.length > 0;
      }
      return d;
    }).filter(Boolean);
  }

  function abrirMenuNativo(boton, lista) {
    var opciones = opcionesMenu(lista);
    if (!opciones.length) return false;
    var r = boton.getBoundingClientRect();
    try {
      canalBarra(JSON.stringify({ menu: {
        x: r.left, y: r.top, ancho: r.width, alto: r.height, pantalla: window.innerWidth, opciones: opciones
      } }));
    } catch (e) { return false; }
    return true;
  }

  // Fase de captura: antes que el SGD, que abriría el suyo.
  document.addEventListener('click', function (e) {
    if (!menuNativo || !e.target.closest || !raiz.classList.contains('td-movil')) return;
    var boton = e.target.closest('#menu ul.menu > li > a'), lista = null;
    if (boton) {
      lista = boton.parentElement.querySelector(':scope > div > ul');
    } else {
      boton = e.target.closest('.dropdown-toggle, [data-toggle="dropdown"]');
      if (!boton || boton.disabled || boton.classList.contains('disabled') || boton.closest('.td-barra')) return;
      lista = boton.parentElement.querySelector(':scope > .dropdown-menu');
    }
    if (!lista || !abrirMenuNativo(boton, lista)) return;
    e.preventDefault();
    e.stopPropagation();
  }, true);

  /* Ancho que ocupa una acción en una línea: ícono, texto, márgenes y, si abre una lista, su
     flecha. */
  var lapiz = null;
  function anchoAccion(rotulo, conLista) {
    if (!lapiz) {
      lapiz = document.createElement('canvas').getContext('2d');
      lapiz.font = '500 13px system-ui, sans-serif';
    }
    return Math.ceil(lapiz.measureText(rotulo).width) + 26 + 8 + 16 + (conLista ? 32 : 0);
  }

  function prepararBarras() {
    clase(raiz, 'td-barra-nativa', !!canalBarra);
    clase(raiz, 'td-menu-nativo', menuNativo);
    var activa = null, botonesActiva = [];
    var candidatas = document.querySelectorAll('[id^=divToolBar], #applicationPanel .btn-group-lg, .cuadrow .btn-group-lg');
    var hayVisible = false;
    Array.prototype.forEach.call(candidatas, function (barra) {
      if (barra.parentElement && barra.parentElement.closest('.td-barra, [id^=divToolBar]')) return;
      clase(barra, 'td-barra', true);
      var botones = Array.prototype.filter.call(barra.querySelectorAll('.btn'), function (b) {
        // El botón de flecha de un botón dividido (como Atender/Derivar ▾) va pegado
        // a su botón y no ocupa lugar propio.
        return !b.classList.contains('td-mas') && !b.classList.contains('dropdown-toggle') &&
          !b.closest('.dropdown-menu') && !ocultoPorElSgd(b);
      });
      // Los botones divididos (con ▾ al lado, como “Exportar ▾”) se quedan en la barra:
      // su lista de opciones no puede ir dentro de “Más”. Los demás llenan los lugares
      // libres en su orden, y el resto va a “Más”.
      var dividido = function (b) {
        var n = b.nextElementSibling;
        return !!(n && n.classList.contains('dropdown-toggle'));
      };
      // Botón dividido cuya lista ya incluye la acción del botón (“Exportar” = “Exportar
      // Excel”, con “Exportar PDF” al lado): en la barra es un solo botón que abre la
      // lista; la flecha se oculta. No se pierde ninguna opción.
      botones.forEach(function (b) {
        if (!dividido(b)) return;
        var flecha = b.nextElementSibling, menu = b.parentElement.querySelector(':scope > .dropdown-menu');
        var accion = (b.getAttribute('onclick') || '').replace(/\s+/g, '');
        var incluida = !!(menu && accion && Array.prototype.some.call(menu.querySelectorAll('a[onclick]'), function (a) {
          return a.getAttribute('onclick').replace(/\s+/g, '') === accion;
        }));
        clase(b, 'td-abre-lista', incluida);
        clase(flecha, 'td-flecha-unida', incluida);
      });
      var enLinea = !!canalBarra && girado.matches;
      var anchos = enLinea ? botones.map(function (b) { return anchoAccion(texto(b), dividido(b)); }) : [];
      var sitio = window.innerWidth - 72; // sin los márgenes de la barra
      var sobran = enLinea
        ? botones.length > MAX_GIRADO || anchos.reduce(function (t, a) { return t + a; }, 0) > sitio
        : (telefono.matches || !!canalBarra) && botones.length > MAX_BOTONES;
      var quedan = {}, libres = (enLinea ? MAX_GIRADO : MAX_BOTONES) - 1;
      if (enLinea) sitio -= anchoAccion('Más', false);
      var lleno = false;
      var dejar = function (i) {
        if (quedan[i] || lleno || libres <= 0) return;
        if (enLinea && anchos[i] > sitio) { lleno = true; return; }
        quedan[i] = true; libres--;
        if (enLinea) sitio -= anchos[i];
      };
      botones.forEach(function (b, i) { if (dividido(b)) dejar(i); });
      botones.forEach(function (b, i) { dejar(i); });
      var totalExtra = sobran ? botones.length - Object.keys(quedan).length : 0, nExtra = 0;
      botones.forEach(function (b, i) {
        cortesEnBarras(b);
        var extra = sobran && !quedan[i];
        clase(b, 'td-extra', extra);
        // Posición en la lista de “Más”, contada desde la barra hacia arriba.
        var k = extra ? String(totalExtra - 1 - nExtra++) : '';
        if (b.style.getPropertyValue('--td-i') !== k) {
          if (k) b.style.setProperty('--td-i', k); else b.style.removeProperty('--td-i');
        }
      });
      if (sobran) botonMas(barra);
      else {
        var mas = barra.querySelector(':scope > .td-mas');
        if (mas) mas.remove();
        clase(barra, 'td-abierta', false);
      }
      if (visible(barra)) hayVisible = true;
      // Barra activa para la barra nativa (que oculta las del SGD, así que se mira si el
      // SGD la muestra y si su contenedor está visible): la de una ventana abierta antes
      // que la de la pantalla de fondo.
      if (canalBarra && barra.style.display !== 'none' && !barra.classList.contains('hidden') &&
          barra.parentElement && visible(barra.parentElement) &&
          (!activa || barra.closest('.cuadrow, .modal') || !activa.closest('.cuadrow, .modal'))) {
        activa = barra;
        botonesActiva = botones;
      }
    });
    clase(raiz, 'td-con-barra', hayVisible && telefono.matches);
    if (canalBarra) enviarBarra(activa, botonesActiva);
  }

  // Lista de un botón de la barra: encima de su botón (centrada en él, sin salirse de
  // la pantalla), como los menús de Material, y no en una esquina.
  function ubicarListasBarra() {
    Array.prototype.forEach.call(document.querySelectorAll('.td-barra .open > .dropdown-menu'), function (m) {
      var g = m.parentElement;
      var b = Array.prototype.filter.call(g.querySelectorAll(':scope > .btn'), function (x) { return x.getClientRects().length; })[0];
      if (!b || getComputedStyle(m).position !== 'fixed') return;
      var r = b.getBoundingClientRect(), w = m.offsetWidth;
      var x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - 8 - w);
      m.style.setProperty('left', Math.round(x) + 'px', 'important');
    });
  }
  window.addEventListener('resize', ubicarListasBarra);
  // Botón que abre su lista (ver prepararBarras): el toque abre la lista en vez de
  // ejecutar la acción, que está en la lista.
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !raiz.classList.contains('td-movil')) return;
    if (e.target.closest('.td-barra .dropdown-toggle')) { setTimeout(ubicarListasBarra, 0); return; }
    var b = e.target.closest('.td-barra .btn.td-abre-lista');
    if (!b) return;
    var flecha = b.nextElementSibling;
    if (!flecha || !flecha.classList.contains('dropdown-toggle')) return;
    e.preventDefault();
    e.stopPropagation();
    flecha.click();
  }, true);

  /* Submenús del SGD: se abren al pasar el ratón, y en pantallas táctiles ese
     “ratón encima” no se va. Al elegir una opción se cierran; al tocar de nuevo un
     botón del menú, vuelven a funcionar. */
  document.addEventListener('click', function (e) {
    var menu = document.getElementById('menu');
    if (!menu || !e.target.closest) return;
    if (e.target.closest('#menu ul.menu > li > div a')) clase(menu, 'td-menu-cerrado', true);
  });
  document.addEventListener('pointerdown', function (e) {
    var menu = document.getElementById('menu');
    if (menu && e.target.closest && e.target.closest('#menu ul.menu > li > a')) clase(menu, 'td-menu-cerrado', false);
  }, true);

  /* Ayudas del SGD (“(?)” y similares): su texto está en el atributo title, que en
     una pantalla táctil nunca se muestra. Al tocarlas aparece en un aviso abajo. */
  var aviso = null, avisoHasta = 0;
  function mostrarAviso(txt) {
    if (!aviso) {
      aviso = document.createElement('div');
      aviso.id = 'td-aviso';
      aviso.setAttribute('role', 'status');
      aviso.addEventListener('click', function () { aviso.classList.remove('td-visible'); });
      document.body.appendChild(aviso);
    }
    aviso.textContent = txt;
    aviso.classList.add('td-visible');
    clearTimeout(avisoHasta);
    avisoHasta = setTimeout(function () { aviso.classList.remove('td-visible'); }, Math.max(4000, txt.length * 60));
  }
  /* La ayuda se muestra en un cuadro junto a la “(?)” (tooltip enriquecido de Material),
     debajo o, si no cabe, encima. Se cierra al tocar fuera, al volver a tocarla o al
     desplazarse. */
  var burbuja = null, burbujaDe = null;
  function cerrarAyuda() {
    if (burbuja) burbuja.classList.remove('td-visible');
    burbujaDe = null;
  }
  function mostrarAyuda(el, txt) {
    if (!burbuja) {
      burbuja = document.createElement('div');
      burbuja.id = 'td-burbuja';
      burbuja.setAttribute('role', 'tooltip');
      document.body.appendChild(burbuja);
    }
    if (burbujaDe === el) { cerrarAyuda(); return; }
    burbujaDe = el;
    burbuja.textContent = txt;
    ubicarAyuda();
    burbuja.classList.add('td-visible');
  }
  /* Junto a su “(?)”: debajo o, si no cabe, encima. Al desplazarse la acompaña (tocar
     la “(?)” puede desplazar la ventana para enfocarla); si sale de la pantalla, se cierra. */
  function ubicarAyuda() {
    if (!burbuja || !burbujaDe) return;
    var r = burbujaDe.getBoundingClientRect();
    /* Zona visible: la ventana menos las barras fijas pegadas arriba o abajo. */
    var arriba = 0, abajo = window.innerHeight;
    Array.prototype.forEach.call(document.querySelectorAll('.td-barra'), function (b) {
      if (getComputedStyle(b).position !== 'fixed') return;
      var rb = b.getBoundingClientRect();
      if (!rb.width || !rb.height) return;
      if (rb.top > window.innerHeight / 2) abajo = Math.min(abajo, rb.top);
      else arriba = Math.max(arriba, rb.bottom);
    });
    if (!r.width || r.bottom < arriba || r.top > abajo) { cerrarAyuda(); return; }
    burbuja.style.left = '0px';
    burbuja.style.top = '0px';
    var w = burbuja.offsetWidth, h = burbuja.offsetHeight, m = 8;
    var x = Math.min(Math.max(16, r.left + r.width / 2 - w / 2), window.innerWidth - 16 - w);
    var y = r.bottom + 4;
    if (y + h > abajo - m && r.top - 4 - h >= arriba + m) y = r.top - 4 - h;
    burbuja.style.left = Math.round(x) + 'px';
    burbuja.style.top = Math.round(y) + 'px';
  }
  document.addEventListener('click', function (e) {
    if (!raiz.classList.contains('td-movil') || !e.target.closest) return;
    var el = e.target.closest('[data-toggle="tooltip"], a.tooltipObligatorio');
    var txt = el && !el.matches('button, input, select, .btn')
      ? (el.getAttribute('data-td-ayuda') || el.getAttribute('title') || el.getAttribute('data-original-title') || '').trim() : '';
    if (!txt) {
      if (!(e.target.closest('#td-burbuja'))) cerrarAyuda();
      return;
    }
    e.preventDefault();
    // Ayudas “(?)” y marcas “(*)”: cuadro junto al elemento. Los demás: aviso abajo.
    if (el.hasAttribute('data-td-ayuda')) mostrarAyuda(el, txt);
    else mostrarAviso(txt);
  }, true);
  window.addEventListener('scroll', ubicarAyuda, true);
  window.addEventListener('resize', ubicarAyuda);

  /* Listas de opciones de Bootstrap (botones con ▾): si al abrirse se salen de la
     pantalla por la derecha, se alinean al borde derecho de su botón. */
  document.addEventListener('click', function () {
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll('.open > .dropdown-menu'), function (m) {
        if (m.closest('.td-barra')) return;
        m.classList.remove('td-menu-derecha');
        var r = m.getBoundingClientRect();
        if (r.width && r.right > window.innerWidth - 8) m.classList.add('td-menu-derecha');
      });
    }, 0);
  });

  /* Los avisos propios del SGD (“¡Cuidado! …”) a veces no se van solos: tocarlos los
     cierra, como un aviso de Material. */
  document.addEventListener('click', function (e) {
    var n = e.target.closest && e.target.closest('.notification.alert');
    if (n && raiz.classList.contains('td-movil')) n.style.display = 'none';
  });

  /* Tocar fuera del menú “Más”, o una de sus opciones, lo cierra. */
  document.addEventListener('click', function () {
    Array.prototype.forEach.call(document.querySelectorAll('.td-barra.td-abierta'), function (b) {
      b.classList.remove('td-abierta');
    });
  });

  /* Toda pantalla empieza arriba: al cargar o recargar la página, al entrar a una
     pantalla del SGD (que cambia dentro de la misma página), al regresar a la página de
     inicio y al abrir una ventana. También si el SGD pone el cursor en un
     campo de más abajo. */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var pantallaAnterior = null, ventanaAnterior = null, arribaHasta = 0;
  // Excepción: al regresar de un documento a su lista, se vuelve a la altura en que se
  // dejó. El SGD conserva el panel de la lista (solo lo oculta); al entrar de nuevo desde
  // el menú crea otro, que empieza arriba.
  var alturas = new WeakMap(), altura = 0;
  function fijarAltura() {
    var se = document.scrollingElement || raiz;
    // Mientras la lista se vuelve a cargar puede no llegar hasta esa altura.
    var y = se.scrollHeight - window.innerHeight >= altura ? altura : 0;
    if (Math.abs(se.scrollTop - y) < 1) return;
    window.scrollTo(0, y);
    se.scrollTop = y;
  }
  window.addEventListener('scroll', function () {
    if (Date.now() < arribaHasta) fijarAltura();
    else if (pantallaAnterior) alturas.set(pantallaAnterior, window.scrollY);
  }, true);
  // Si el usuario toca o desliza, se respeta lo que haga.
  ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach(function (t) {
    window.addEventListener(t, function () { arribaHasta = 0; }, { capture: true, passive: true });
  });
  // El SGD hace muchos de sus botones con enlaces a “#” (por ejemplo, el que despliega más
  // datos de búsqueda), que para el navegador es “ir al inicio de la página”. Se quita solo
  // ese salto: lo que hace el botón no cambia, y al cambiar de pantalla se va arriba igual.
  window.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#"]');
    if (a && raiz.classList.contains('td-movil')) e.preventDefault();
  });
  function irArribaSiCambio() {
    // La pantalla visible es el último panel del SGD que se ve (al editar, el SGD
    // muestra un panel nuevo y oculta la lista).
    var paneles = Array.prototype.filter.call(
      document.querySelectorAll('#applicationPanel .ui-panel'), function (p) { return p.getClientRects().length > 0; });
    var panel = paneles[paneles.length - 1] || null;
    if (!panel) {
      // Sin panel: la página de inicio (contadores de la bandeja).
      var inicio = document.getElementById('divBandejaEntrada');
      if (inicio && inicio.getClientRects().length) panel = inicio;
    }
    if (panel && panel !== pantallaAnterior) {
      pantallaAnterior = panel;
      altura = panel.id !== 'divBandejaEntrada' && alturas.get(panel) || 0;
      // El SGD enfoca un campo de la pantalla nueva, a veces bastante después de
      // mostrarla (cuando terminan de cargar sus listas), y el navegador baja hasta él.
      // Durante 8 s (o hasta que el usuario toque la pantalla), todo desplazamiento que
      // no haga él se deshace: con una conexión lenta, el SGD puede tardar eso.
      arribaHasta = Date.now() + 8000;
      fijarAltura();
    }
    // Ventana del SGD (Ver Anexos, avisos…): su contenido también empieza arriba.
    var ventanas = Array.prototype.filter.call(
      document.querySelectorAll('.cuadrow, .modal.in'), function (v) { return v.getClientRects().length > 0; });
    var ventana = ventanas[ventanas.length - 1] || null;
    if (ventana && ventana !== ventanaAnterior) {
      [ventana].concat(Array.prototype.slice.call(ventana.querySelectorAll('*'))).forEach(function (e) {
        if (e.scrollTop && !e.matches('textarea, select')) e.scrollTop = 0;
      });
    }
    ventanaAnterior = ventana;
  }

  /* Logotipo del encabezado: el SGD trae una sola imagen con el logotipo a la izquierda y
     un fondo claro. Se mide dónde termina el logotipo (lo que tiene tinta: oscuro o de
     color vivo, hasta el primer hueco grande) y se ajusta la escala para que quepa entero
     en 112 × 40. Si no se puede medir, quedan los valores de la hoja de estilos. */
  var LOGO_ANCHO = 112, LOGO_ALTO = 40, logoMedido = '';
  function medirLogotipo() {
    var h = document.getElementById('headPanel_top');
    var m = h && /url\((["']?)(.+?)\1\)/.exec(h.style.backgroundImage || getComputedStyle(h).backgroundImage);
    if (!m || m[2] === logoMedido) return;
    logoMedido = m[2];
    var img = new Image();
    img.onload = function () {
      var alto = img.naturalHeight, total = img.naturalWidth;
      if (!alto || !total) return;
      var ancho = Math.min(total, alto * 16), ini = -1, fin = -1;
      try {
        var c = document.createElement('canvas');
        c.width = ancho; c.height = alto;
        var g = c.getContext('2d');
        g.drawImage(img, 0, 0);
        var p = g.getImageData(0, 0, ancho, alto).data;
        for (var x = 0; x < ancho; x++) {
          var tinta = 0;
          for (var y = 0; y < alto; y++) {
            var i = (y * ancho + x) * 4, r = p[i], v = p[i + 1], a = p[i + 2];
            if (p[i + 3] > 128 && ((r * 3 + v * 6 + a) / 10 < 150 || Math.max(r, v, a) - Math.min(r, v, a) > 90)) tinta++;
          }
          if (tinta < Math.max(2, alto * 0.04)) continue;
          if (ini < 0) ini = x;
          else if (x - fin > alto * 0.8) break;
          fin = x;
        }
      } catch (e) { return; } // imagen de otro servidor: no se puede leer
      var aire = Math.round(alto * 0.1);
      var desde = Math.max(0, ini - aire), hasta = Math.min(total, fin + 1 + aire);
      // Sin logotipo reconocible (imagen lisa, o una foto que lo ocupa todo).
      if (ini < 0 || hasta - desde > alto * 12) return;
      var escala = Math.min(LOGO_ALTO / alto, LOGO_ANCHO / (hasta - desde));
      function px(n) { return Math.round(n * 100) / 100 + 'px'; }
      raiz.style.setProperty('--td-logo-ancho', px((hasta - desde) * escala));
      raiz.style.setProperty('--td-logo-alto', px(alto * escala));
      raiz.style.setProperty('--td-logo-escala', px(total * escala) + ' ' + px(alto * escala));
      raiz.style.setProperty('--td-logo-x', px(-desde * escala));
    };
    img.src = m[2];
  }

  /* Submenús del menú principal: alineados con el borde izquierdo de su botón, o corridos
     lo necesario para quedar a 16 del borde derecho de la pantalla. */
  function ubicarSubmenus() {
    var menu = document.getElementById('menu');
    if (!menu) return;
    var libre = window.innerWidth - 16 - menu.getBoundingClientRect().left;
    Array.prototype.forEach.call(menu.querySelectorAll('ul.menu > li'), function (li) {
      var hoja = li.querySelector(':scope > div');
      if (!hoja || !hoja.offsetWidth) return;
      var x = Math.round(Math.max(0, Math.min(li.offsetLeft, libre - hoja.offsetWidth))) + 'px';
      if (hoja.style.getPropertyValue('--td-menu-x') !== x) hoja.style.setProperty('--td-menu-x', x);
    });
  }

  /* ------------------------------------------------------------ selector de periodo */

  /* El SGD inserta el panel (una copia de #divSelectFecha) después del campo y lo quita al
     cerrarlo. En teléfonos se muestra como los menús de cada sistema: en iOS, sobre el campo,
     hacia donde haya espacio; en Android, como hoja inferior. Si no cabe, se desplaza por
     dentro, con las fechas y los botones siempre a la vista. Tocar fuera es “Cancelar”. */
  var periodo = null; // { caja, panel, velo, campo }

  function panelPeriodo() {
    var p = document.querySelector('.datePickerClass[style*="absolute"] .seleccionaFecha');
    return p && p.closest('.datePickerClass');
  }

  function cerrarPeriodo() {
    if (!periodo || !periodo.caja.isConnected) return false;
    var no = periodo.panel.querySelector('.selectContent .btn-default') || periodo.panel.querySelector('.selectContent .btn:last-of-type');
    if (!no) return false;
    no.click();
    return true;
  }

  function ubicarPeriodo() {
    if (!periodo) return;
    var p = periodo.panel, alto = window.innerHeight;
    var fijar = function (nombre, valor) {
      valor = Math.round(valor) + 'px';
      if (p.style.getPropertyValue(nombre) !== valor) p.style.setProperty(nombre, valor);
    };
    if (ios) {
      // Espacio libre: entre la barra superior y la inferior, que flota sobre la página.
      var seguro = parseFloat(getComputedStyle(periodo.velo).paddingBottom) || 0;
      if (canalBarra && /"id"/.test(ultimaBarra || '')) seguro = Math.max(seguro, 84);
      var fin = alto - seguro - 8;
      fijar('--td-alto', fin - 8);
      var c = periodo.campo.getBoundingClientRect(), h = p.offsetHeight, w = p.offsetWidth;
      var y = c.top;
      if (y + h > fin) y = c.bottom - h;             // no cabe hacia abajo: hacia arriba
      if (y < 8 || y + h > fin) y = Math.max(8, Math.min(c.top, fin - h)); // ni así: donde quepa
      fijar('--td-y', y);
      fijar('--td-x', Math.max(8, Math.min(c.left + c.width / 2 - w / 2, window.innerWidth - 8 - w)));
      fijar('--td-origen', Math.max(0, Math.min(h, c.top + c.height / 2 - y)));
    }
    clase(p, 'td-largo', p.scrollHeight > p.clientHeight + 1);
  }

  /* Al quitarlo, el SGD lo hace desaparecer de golpe: una copia sin función hace la salida. */
  function despedirPeriodo(caja, padre) {
    var copia = caja.cloneNode(true);
    [copia].concat(Array.prototype.slice.call(copia.querySelectorAll('[id], [name], [onclick], [onchange]'))).forEach(function (e) {
      ['id', 'name', 'onclick', 'onchange'].forEach(function (n) { e.removeAttribute(n); });
    });
    copia.setAttribute('aria-hidden', 'true');
    copia.inert = true;
    copia.className = 'td-periodo td-periodo-sale';
    var antes = caja.querySelector('.seleccionaFecha'), p = copia.querySelector('.seleccionaFecha');
    padre.appendChild(copia);
    p.scrollTop = periodo ? periodo.bajada : 0;
    if (antes) setTimeout(function () { copia.remove(); }, 260);
  }

  function prepararPeriodo() {
    if (periodo && !periodo.caja.isConnected) {
      if (periodo.padre.isConnected) despedirPeriodo(periodo.caja, periodo.padre);
      periodo = null;
      clase(raiz, 'td-con-periodo', false);
      cierraHoja();
    }
    if (periodo) { ubicarPeriodo(); return; }
    var caja = telefono.matches && raiz.classList.contains('td-movil') ? panelPeriodo() : null;
    if (!caja) return;
    var campo = caja.previousElementSibling;
    if (!campo || !campo.classList.contains('cajaFechas')) campo = caja.parentElement.querySelector('.cajaFechas') || caja.parentElement;
    var velo = document.createElement('div');
    velo.className = 'td-velo';
    // El SGD también cierra el panel al tocar fuera; aquí lo hace el velo, una sola vez.
    ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) {
      velo.addEventListener(t, function (e) {
        e.stopPropagation();
        if (t === 'click') cerrarPeriodo();
      });
    });
    velo.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    caja.insertBefore(velo, caja.firstChild);
    var panel = caja.querySelector('.seleccionaFecha');
    periodo = { caja: caja, panel: panel, velo: velo, campo: campo, padre: caja.parentElement, bajada: 0 };
    panel.addEventListener('scroll', function () { if (periodo) periodo.bajada = panel.scrollTop; }, { passive: true });
    // Al elegir “Año/Mes” o “Rango de fechas” aparece más contenido: se lleva a la vista.
    panel.addEventListener('click', function (e) {
      if (!e.target.closest('.selectContent li')) return;
      setTimeout(function () {
        if (!periodo) return;
        ubicarPeriodo();
        var extra = Array.prototype.filter.call(panel.querySelectorAll('.rangoFechas, .anioMes'), function (x) { return x.offsetHeight; })[0];
        if (extra) panel.scrollTo({ top: extra.offsetTop, behavior: 'smooth' });
      }, 0);
    });
    clase(caja, 'td-periodo', true);
    clase(raiz, 'td-con-periodo', true);
    if (!ios && canalBarra) clase(caja, 'td-espera', true);
    abreHoja(function () { clase(caja, 'td-espera', false); ubicarPeriodo(); });
    ubicarPeriodo();
  }

  /* El ícono de conexión del SGD (#appletIco) está a una altura fija pensada para el
     encabezado original: se centra con los botones de las secciones (con los de la primera
     línea, si hay más de una). */
  function centrarIconoConexion() {
    var base = document.getElementById('bcMain');
    var boton = Array.prototype.find.call(document.querySelectorAll('#menu ul.menu > li > a'), function (a) { return a.offsetHeight; });
    if (!base || !boton) return;
    var b = boton.getBoundingClientRect();
    var centro = Math.round((b.top + b.height / 2 - base.getBoundingClientRect().top) * 100) / 100 + 'px';
    if (raiz.style.getPropertyValue('--td-centro-menu') !== centro) raiz.style.setProperty('--td-centro-menu', centro);
  }

  /* ------------------------------------------------------------ colores */

  /* La aplicación pasa sus colores de Material (los del fondo de pantalla) en
     window.__tdColores = { oscuro: true|false, primary: '#rrggbb', … }. Sin ellos,
     se usan los de la hoja de estilos y el modo del sistema. */
  var coloresAplicados = null;
  var sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)');
  function aplicarColores() {
    var c = window.__tdColores;
    if (c && c !== coloresAplicados) {
      coloresAplicados = c;
      Object.keys(c).forEach(function (k) {
        if (k !== 'oscuro' && /^#[0-9a-f]{6}$/i.test(c[k])) raiz.style.setProperty('--c-' + k, c[k]);
      });
    }
    clase(raiz, 'td-oscuro', c ? !!c.oscuro : sistemaOscuro.matches);
  }
  if (sistemaOscuro.addEventListener) sistemaOscuro.addEventListener('change', aplicarColores);

  /* ------------------------------------------------------------ desplegables */

  /* (Solo Android.) La lista de opciones nativa del WebView tiene el aspecto de Android antiguo y no
     se puede cambiar. Al tocar cualquier desplegable se abre en su lugar una hoja
     inferior de Material con las mismas opciones; al elegir, se cambia el valor del
     desplegable original y se avisa al SGD como si se hubiera elegido allí. */
  function nombreDe(sel) {
    var t = '';
    if (sel.id) {
      var et = document.querySelector('label[for="' + sel.id + '"]');
      if (et) t = texto(et);
    }
    if (!t && sel.previousElementSibling && sel.previousElementSibling.classList.contains('td-etiqueta')) t = texto(sel.previousElementSibling);
    if (!t) {
      for (var n = sel.previousSibling; n && !t; n = n.previousSibling) {
        if (n.nodeType === 3) t = n.nodeValue.trim();
        else if (n.nodeType === 1 && !/^(INPUT|SELECT|BUTTON|BR)$/.test(n.tagName)) t = texto(n);
        else if (n.nodeType === 1) break;
      }
    }
    if (!t) {
      var td = sel.closest('td');
      if (td && td.previousElementSibling) t = texto(td.previousElementSibling);
    }
    if (!t) t = sel.title || '';
    return t.replace(/\(\*\)|\(\?\)/g, '').replace(/[:\s]+$/, '').trim();
  }

  function sinTildes(t) {
    return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function cerrarHoja() {
    var h = document.getElementById('td-hoja');
    if (!h) return;
    h.dataset.cerrada = '1';
    cierraHoja();
    h.classList.remove('td-visible');
    document.body.style.removeProperty('overflow');
    setTimeout(function () { h.remove(); }, 250);
  }

  /* Para el gesto “atrás”: cierra la lista de opciones o la ayuda que esté abierta. */
  function cerrarEncima() {
    var h = document.getElementById('td-hoja');
    if (h && h.classList.contains('td-visible')) { cerrarHoja(); return true; }
    if (burbujaDe) { cerrarAyuda(); return true; }
    if (cerrarPeriodo()) return true;
    var b = document.querySelector('.td-barra.td-abierta');
    if (b) { b.classList.remove('td-abierta'); return true; }
    return false;
  }

  function abrirHoja(sel) {
    cerrarHoja();
    var fondo = document.createElement('div');
    fondo.id = 'td-hoja';
    var hoja = document.createElement('div');
    hoja.className = 'td-hoja';
    hoja.setAttribute('role', 'dialog');
    hoja.setAttribute('aria-modal', 'true');
    var asa = document.createElement('div');
    asa.className = 'td-hoja-asa';
    hoja.appendChild(asa);
    var nombre = nombreDe(sel);
    if (nombre) {
      var tit = document.createElement('div');
      tit.className = 'td-hoja-titulo';
      tit.textContent = nombre;
      hoja.appendChild(tit);
      hoja.setAttribute('aria-label', nombre);
    }
    var lista = document.createElement('div');
    lista.className = 'td-hoja-lista';
    lista.setAttribute('role', 'listbox');
    var botones = [];
    Array.prototype.forEach.call(sel.children, function (hijo) {
      var opciones = hijo.tagName === 'OPTGROUP' ? hijo.children : [hijo];
      if (hijo.tagName === 'OPTGROUP') {
        var g = document.createElement('div');
        g.className = 'td-hoja-grupo';
        g.textContent = hijo.label;
        lista.appendChild(g);
      }
      Array.prototype.forEach.call(opciones, function (o) {
        if (o.tagName !== 'OPTION' || o.hidden || o.style.display === 'none') return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'td-hoja-op';
        b.setAttribute('role', 'option');
        b.setAttribute('aria-selected', o.selected ? 'true' : 'false');
        b.textContent = o.text.trim() || '\u2014';
        b.disabled = o.disabled;
        b.__opcion = o;
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          if (!o.selected) {
            o.selected = true;
            sel.dispatchEvent(new Event('input', { bubbles: true }));
            sel.dispatchEvent(new Event('change', { bubbles: true }));
          }
          cerrarHoja();
        });
        botones.push(b);
        lista.appendChild(b);
      });
    });
    if (botones.length > 10) {
      var buscar = document.createElement('input');
      buscar.type = 'search';
      buscar.className = 'td-hoja-buscar';
      buscar.placeholder = 'Buscar';
      buscar.setAttribute('aria-label', 'Buscar');
      var vacia = document.createElement('div');
      vacia.className = 'td-hoja-vacia';
      vacia.textContent = 'Sin resultados';
      vacia.hidden = true;
      buscar.addEventListener('input', function () {
        var q = sinTildes(buscar.value.trim()), alguno = false;
        botones.forEach(function (b) {
          var ver = !q || sinTildes(b.textContent).indexOf(q) >= 0;
          b.hidden = !ver;
          alguno = alguno || ver;
        });
        Array.prototype.forEach.call(lista.querySelectorAll('.td-hoja-grupo'), function (g) { g.hidden = !!q; });
        vacia.hidden = alguno;
      });
      hoja.appendChild(buscar);
      lista.appendChild(vacia);
    }
    hoja.appendChild(lista);
    fondo.appendChild(hoja);
    fondo.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === fondo) cerrarHoja(); });
    // Que los toques en la hoja no lleguen al SGD (por ejemplo, el calendario se
    // cerraría al creer que se tocó fuera de él).
    ['mousedown', 'pointerdown', 'touchstart'].forEach(function (t) {
      fondo.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
    });
    hoja.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarHoja(); });
    document.body.appendChild(fondo);
    document.body.style.overflow = 'hidden';
    // Se abre con un pequeño retraso para que la animación de entrada se vea.
    abreHoja(function () {
      requestAnimationFrame(function () {
        if (fondo.dataset.cerrada) return;
        fondo.classList.add('td-visible');
        var elegido = lista.querySelector('[aria-selected="true"]');
        if (elegido) elegido.scrollIntoView({ block: 'center' });
      });
    });
  }

  // El toque que abriría la lista nativa abre la hoja (fase de captura: antes que el SGD).
  // En iOS no: su selector nativo (la rueda o el menú de iOS) ya es el correcto.
  document.addEventListener('mousedown', function (e) {
    var sel = e.target && e.target.closest && e.target.closest('select');
    if (ios || !sel || !raiz.classList.contains('td-movil') || sel.multiple || sel.disabled ||
        (sel.size && sel.size > 1) || sel.closest('#td-hoja')) return;
    e.preventDefault();
    sel.focus({ preventScroll: true });
    abrirHoja(sel);
  }, true);
  document.addEventListener('keydown', function (e) {
    var sel = e.target;
    if (!ios && sel && sel.tagName === 'SELECT' && raiz.classList.contains('td-movil') && !sel.multiple &&
        (e.key === 'Enter' || e.key === ' ' || (e.altKey && e.key === 'ArrowDown'))) {
      e.preventDefault();
      abrirHoja(sel);
    }
  }, true);

  /* Casillas y opciones (checkbox, radio) con su texto al lado: se agrupan en una
     etiqueta, alineadas y del mismo tamaño en todo el SGD, y tocar el texto marca la
     casilla. No cambia el texto ni los campos. */
  function prepararCasillas() {
    var casillas = document.querySelectorAll('#bcMain input[type=checkbox], #bcMain input[type=radio], .cuadrow input[type=checkbox], .cuadrow input[type=radio]');
    Array.prototype.forEach.call(casillas, function (cb) {
      if (cb.__tdCasilla || cb.closest('label, .td-tarjetas, .dataTable, .td-compacta, .ui-datatable-edit-data, .dynatree-container, .td-barra')) return;
      cb.__tdCasilla = true;
      // Lo que sigue a la casilla hasta el próximo campo o salto de línea es su texto.
      var partes = [], n = cb.nextSibling;
      while (n) {
        if (n.nodeType === 1) {
          if (n.matches('input[type=hidden]')) { partes.push(n); n = n.nextSibling; continue; }
          // Un enlace con acción propia (como la flecha de “Más datos”) no es parte del texto.
          if (n.matches('input, select, textarea, button, .btn, br, table, div, fieldset, label, [onclick]')) break;
        } else if (n.nodeType !== 3) break;
        partes.push(n);
        n = n.nextSibling;
      }
      if (!partes.some(function (x) { return x.nodeType === 1 ? texto(x) : x.nodeValue.trim(); })) return;
      var etiqueta = document.createElement('label');
      etiqueta.className = 'td-casilla';
      cb.parentNode.insertBefore(etiqueta, cb);
      // El espacio suelto de antes de la casilla dejaría una línea en blanco.
      var antes = etiqueta.previousSibling;
      if (antes && antes.nodeType === 3 && !antes.nodeValue.replace(/[\s\u00a0]/g, '')) antes.nodeValue = '';
      etiqueta.appendChild(cb);
      partes.forEach(function (x) {
        if (x.nodeType === 3) x.nodeValue = x.nodeValue.replace(/^[\s\u00a0]+|[\s\u00a0]+$/g, ' ');
        etiqueta.appendChild(x);
      });
    });
  }

  /* Campos de solo lectura con un texto más largo que el campo: un campo no puede
     ocupar varias líneas, así que se muestra al lado una copia del valor que sí se
     ajusta, y el campo original queda oculto (sigue en la página, con su valor).
     Lo mismo con las listas que no se pueden cambiar (desactivadas o con una sola
     opción): se leen como texto, completo, en vez de un campo con flecha recortado.
     Si la lista se activa o recibe más opciones, vuelve a mostrarse. */
  var espejos = [];
  // Una sola opción y con texto: no hay nada que elegir. (Una sola opción vacía suele
  // ser una lista que el SGD llena después: se deja como campo.)
  function listaFija(i) { return i.disabled || (i.options.length === 1 && !!i.options[0].text.trim()); }
  function prepararEspejos() {
    var campos = document.querySelectorAll(
      ':is(#bcMain, .cuadrow) input[readonly]:is([type=text], :not([type])):not(.hasDatepicker), ' +
      ':is(#bcMain, .cuadrow) select:not([multiple]):not([size]), :is(#bcMain, .cuadrow) select[size="1"]');
    Array.prototype.forEach.call(campos, function (i) {
      if (i.__tdEspejo || !visible(i) || i.closest('.td-barra, .td-en-linea')) return;
      if (i.tagName === 'SELECT') { if (!listaFija(i)) return; }
      else if (i.scrollWidth <= i.clientWidth + 1) return;
      var v = document.createElement('span');
      v.className = 'td-valor';
      v.addEventListener('click', function () { i.click(); });
      i.parentNode.insertBefore(v, i.nextSibling);
      i.__tdEspejo = v;
      espejos.push(i);
      sincronizarEspejos();
    });
  }
  function sincronizarEspejos() {
    espejos = espejos.filter(function (i) { return i.isConnected; });
    espejos.forEach(function (i) {
      var lista = i.tagName === 'SELECT', activo = !lista || listaFija(i);
      var t = (lista ? (i.selectedIndex >= 0 ? i.options[i.selectedIndex].text.trim() : '') : i.value) || '\u2014';
      if (i.__tdEspejo.textContent !== t) i.__tdEspejo.textContent = t;
      if (i.classList.contains('td-con-espejo') !== activo) i.classList.toggle('td-con-espejo', activo);
      var oculto = !activo || i.style.display === 'none';
      if (i.__tdEspejo.hidden !== oculto) i.__tdEspejo.hidden = oculto;
    });
  }
  // El SGD cambia valores sin avisar (sin eventos): se revisan cada poco.
  setInterval(function () { if (espejos.length) sincronizarEspejos(); }, 700);

  /* Tablas de formulario con títulos de columna (como la de ubigeos: una fila
     “Nombre | Código” y luego “Departamento: [campo] [campo]”). En el teléfono, cada
     fila queda con su etiqueta arriba y sus campos lado a lado, cada uno con el título
     de su columna encima. */
  var CONTROL = 'input:not([type=hidden]), select, textarea, button, .btn';
  function prepararRejillas() {
    var tablas = document.querySelectorAll('#bcMain table, .cuadrow table');
    Array.prototype.forEach.call(tablas, function (t) {
      if (t.__tdRejilla !== undefined || !t.tBodies.length || t.closest('.td-tarjetas, .td-compacta, .dataTable, .ui-datatable-edit-data')) return;
      var filas = t.tBodies[0].rows;
      if (filas.length < 2) return;
      var cab = filas[0];
      var titulos = Array.prototype.map.call(cab.cells, function (c) { return c.querySelector(CONTROL) ? null : texto(c); });
      // Un título de columna no termina en “:” (eso es una etiqueta de campo).
      var conTitulo = titulos.filter(function (x) { return x; }).length; if (titulos.some(function (x) { return x && /:$/.test(x); })) conTitulo = 0;
      // Primera celda vacía (sobre las etiquetas de fila) y al menos dos títulos.
      t.__tdRejilla = !titulos.some(function (x) { return x === null; }) && !titulos[0] && conTitulo >= 2 &&
        Array.prototype.slice.call(filas, 1).some(function (f) {
          return Array.prototype.some.call(f.cells, function (c, i) { return titulos[i] && c.querySelector(CONTROL); });
        });
      if (!t.__tdRejilla) return;
      t.classList.add('td-rejilla');
      cab.classList.add('td-rejilla-cab');
      Array.prototype.slice.call(filas, 1).forEach(function (f) {
        Array.prototype.forEach.call(f.cells, function (c, i) {
          if (i === 0) { c.classList.add('td-rejilla-etiqueta'); return; }
          if (titulos[i]) c.setAttribute('data-td-etiqueta', titulos[i]);
          var campo = c.querySelector('input:not([type=hidden]), select');
          var largo = campo && parseInt(campo.getAttribute('maxlength'), 10);
          if (largo && largo <= 4) c.classList.add('td-corto');
          if (!campo && c.querySelector('.btn, button')) c.classList.add('td-rejilla-botones');
        });
      });
    });
  }

  /* Colores que el SGD pone al pasar el ratón por encima (:hover). Con el dedo no hay
     ratón: el navegador los deja puestos donde se tocó por última vez, aunque ahí haya
     aparecido otra cosa, y parecen una selección. Se quitan de sus hojas de estilos solo
     los colores; lo demás (por ejemplo, mostrar un menú) queda como está. */
  var hojasSinRaton = new WeakSet();
  var COLORES_RATON = ['background', 'background-color', 'background-image', 'color', 'border-color', 'outline', 'box-shadow'];
  function quitarColoresDeRaton() {
    function recorrer(reglas) {
      Array.prototype.forEach.call(reglas, function (r) {
        if (r.styleSheet) { try { recorrer(r.styleSheet.cssRules); } catch (e) { /* de otro sitio */ } return; }
        if (!r.selectorText) { if (r.cssRules) recorrer(r.cssRules); return; }
        if (r.selectorText.indexOf(':hover') < 0 || r.selectorText.indexOf('td-movil') >= 0) return;
        var otros = r.selectorText.split(',').filter(function (s) { return s.indexOf(':hover') < 0; });
        if (otros.length) { r.selectorText = otros.join(','); return; }
        COLORES_RATON.forEach(function (p) { r.style.removeProperty(p); });
      });
    }
    Array.prototype.forEach.call(document.styleSheets, function (h) {
      if (hojasSinRaton.has(h)) return;
      try { recorrer(h.cssRules); hojasSinRaton.add(h); } catch (e) { /* aún sin cargar, o de otro sitio */ }
    });
  }

  function procesar() {
    ponerVentana();
    ponerEstilos();
    try { quitarColoresDeRaton(); } catch (e) { /* no debe frenar el resto */ }
    aplicarColores();
    clase(raiz, 'td-movil', true);
    var listas = document.querySelectorAll('table.dataTable, table.ui-datatable-edit-data, .ui-datatable-scrollable-body > table');
    Array.prototype.forEach.call(listas, function (t) {
      // DataTables con desplazamiento duplica la tabla para la cabecera: se omite.
      if (t.closest('.dataTables_scrollHead')) return;
      try { prepararLista(t); } catch (e) { /* una lista rara no debe frenar el resto */ }
    });
    marcarAnchos();
    try { prepararBarras(); } catch (e) { /* no debe frenar el resto */ }
    irArribaSiCambio();
    centrarIconoConexion();
    if (!menuNativo) ubicarSubmenus();
    try { prepararPeriodo(); } catch (e) { /* no debe frenar el resto */ }
    try { medirLogotipo(); } catch (e) { /* no debe frenar el resto */ }
    try { prepararCasillas(); } catch (e) { /* no debe frenar el resto */ }
    try { prepararEspejos(); } catch (e) { /* no debe frenar el resto */ }
    try { prepararRejillas(); } catch (e) { /* no debe frenar el resto */ }
    // Campo de texto o lista con un botón al lado, en el mismo contenedor.
    // Uno solo: campo y botón en la misma línea. Varios (filas como la de
    // destinatarios): cada campo deja sitio a su botón al lado.
    Array.prototype.forEach.call(document.querySelectorAll('#applicationPanel .btn'), function (b) {
      var p = b.parentElement;
      if (p && p.classList.contains('input-group-btn')) p = p.parentElement;
      if (!p || p.closest('.td-barra')) return;
      var campos = p.querySelectorAll(':scope > input[type=text], :scope > input:not([type]), :scope > select, :scope > textarea').length;
      clase(p, 'td-con-boton', campos === 1);
      clase(p, 'td-varios', campos > 1);
      // Las etiquetas son texto suelto: se envuelven para ponerlas en su propia línea,
      // encima del campo como en el resto (no cambia el texto ni los campos).
      if (campos >= 1) {
        Array.prototype.forEach.call(p.childNodes, function (n) {
          // Un span o label sin clase y solo con texto (“Grupo :”) ya es la etiqueta.
          if (n.nodeType === 1 && n.matches('span:not([class]), label:not([class])') && !n.children.length && n.textContent.trim()) {
            n.classList.add('td-etiqueta');
          } else if (n.nodeType === 3 && n.nodeValue.trim()) {
            n.nodeValue = n.nodeValue.replace(/^[\s\u00a0]+|[\s\u00a0]+$/g, '');
            var e = document.createElement('span');
            e.className = 'td-etiqueta';
            n.parentNode.insertBefore(e, n);
            e.appendChild(n);
          }
        });
      }
    });
    // Campos cortos con su etiqueta en la misma celda (“Número: 123 - 2026 - SIGLAS”,
    // “Atender en: 0 días”): la etiqueta arriba, como en el resto de campos, y los
    // campos en una línea, cada uno con el ancho que pide el SGD (atributo size).
    Array.prototype.forEach.call(document.querySelectorAll('#bcMain input[type=text], .cuadrow input[type=text]'), function (i) {
      var p = i.parentElement;
      if (!p || !p.matches('td, div') || p.__tdLinea || p.classList.contains('td-varios') || p.classList.contains('td-con-boton') ||
          p.closest('.td-tarjetas, .td-compacta, .dataTable, .ui-datatable-edit-data, .td-barra')) return;
      if (p.querySelector(':scope > select, :scope > textarea, :scope > .btn, :scope > button, :scope > .input-group-btn')) return;
      var campos = p.querySelectorAll(':scope > input[type=text]');
      var primero = campos[0], etiqueta = null;
      for (var n = p.firstChild; n && n !== primero; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue.trim()) { etiqueta = n; break; }
        if (n.nodeType === 1 && !n.matches('input[type=hidden]')) return; // otra estructura
      }
      // Texto después del último campo (“0 días”): unidad, va en la misma línea.
      var sufijo = false;
      for (var m = campos[campos.length - 1].nextSibling; m; m = m.nextSibling) {
        if (m.nodeType === 3 && m.nodeValue.trim()) sufijo = true;
        else if (m.nodeType === 1 && !m.matches('input[type=hidden], br')) { sufijo = false; break; }
      }
      if (campos.length < 2 && !etiqueta && !sufijo) return;
      p.__tdLinea = true;
      if (etiqueta) {
        var span = document.createElement('span');
        span.className = 'td-etiqueta';
        etiqueta.nodeValue = etiqueta.nodeValue.replace(/^[\s\u00a0]+|[\s\u00a0]+$/g, '');
        p.insertBefore(span, etiqueta);
        span.appendChild(etiqueta);
      }
      Array.prototype.forEach.call(campos, function (c) {
        var t = parseInt(c.getAttribute('size'), 10);
        if (t) c.style.setProperty('--td-ch', Math.max(t, 2));
        clase(c, 'td-corto', t && t <= 3 && !c.readOnly);
      });
      clase(p, 'td-en-linea', true);
    });
    // Celdas que solo contienen “:” (ver CSS).
    Array.prototype.forEach.call(document.querySelectorAll('#bcMain td:not(:has(*)), .cuadrow td:not(:has(*))'), function (td) {
      if (!td.__tdDosPuntos && td.textContent.trim() === ':') { td.__tdDosPuntos = true; td.classList.add('td-dos-puntos'); }
    });
    // Campos de solo lectura vacíos: un guion, para que no parezca que falta algo.
    Array.prototype.forEach.call(document.querySelectorAll(
      ':is(#bcMain, .cuadrow) input:is([readonly], :disabled):is([type=text], :not([type])):not(.hasDatepicker):not([placeholder]), ' +
      ':is(#bcMain, .cuadrow) textarea:is([readonly], :disabled):not([placeholder])'), function (i) {
      i.setAttribute('placeholder', '\u2014');
    });
    // Enlaces que el SGD usa como botón y solo tienen un ícono (la flecha de “Más
    // datos” de los filtros): mismo botón de ícono que los demás.
    Array.prototype.forEach.call(document.querySelectorAll('#bcMain a[onclick], .cuadrow a[onclick]'), function (a) {
      if (a.__tdIcono || a.classList.contains('btn') || a.closest('.td-barra, #menu, .dropdown-menu, .td-tarjetas, .dataTable')) return;
      a.__tdIcono = true;
      if (!texto(a) && a.querySelector('.glyphicon, .fa, [class*=ui-icon], img')) a.classList.add('td-boton-icono');
    });
    // Ayudas “(?)”: se marcan para dibujarlas como botón de ícono. Si el SGD dejó los
    // dos puntos de la etiqueta después de la “(?)”, se pasan antes, junto al nombre.
    Array.prototype.forEach.call(document.querySelectorAll(
      '#bcMain a.tooltipObligatorio, #bcMain a[data-toggle="tooltip"], .cuadrow a.tooltipObligatorio, .cuadrow a[data-toggle="tooltip"]'), function (a) {
      if (a.__tdAyuda || !/^\(\?\)$/.test(texto(a))) return;
      a.__tdAyuda = true;
      a.classList.add('td-ayuda');
      a.setAttribute('role', 'button');
      // El texto pasa del title (que el navegador mostraría además en su propio globo)
      // a un atributo propio; sigue siendo el nombre accesible del botón.
      var t = (a.getAttribute('title') || a.getAttribute('data-original-title') || '').trim();
      if (t) { a.setAttribute('data-td-ayuda', t); a.setAttribute('aria-label', t); a.removeAttribute('title'); }
      var sig = a.nextSibling;
      while (sig && sig.nodeType === 3 && !sig.nodeValue.trim()) sig = sig.nextSibling;
      if (sig && sig.nodeType === 3 && /^\s*:\s*$/.test(sig.nodeValue)) {
        sig.nodeValue = '';
        var ant = a.previousSibling;
        while (ant && ant.nodeType === 3 && !ant.nodeValue.trim()) ant = ant.previousSibling;
        if (ant && ant.nodeType === 3) ant.nodeValue = ant.nodeValue.replace(/\s*$/, ':');
        else if (ant && ant.nodeType === 1 && !/:\s*$/.test(ant.textContent)) ant.appendChild(document.createTextNode(':'));
      }
    });
    // Títulos de sección vacíos.
    Array.prototype.forEach.call(document.querySelectorAll(':is(#applicationPanel, .cuadrow) legend'), function (l) {
      clase(l, 'td-sin-texto', !texto(l));
    });
    // Marca de obligatorio “(*)” (td-marca: se dibuja como asterisco): al tocarla muestra su texto (“Campo Obligatorio”) en
    // el mismo cuadro que las ayudas “(?)”; el texto pasa del title a un atributo propio
    // (el globo de jQuery UI vacía el title al pasar por encima). Si va después del
    // campo, pasa al final de su etiqueta (“Tipo: (*)”), como el asterisco de Material,
    // cuando la etiqueta es la celda anterior con solo texto. El texto no cambia.
    Array.prototype.forEach.call(document.querySelectorAll(
      ':is(#bcMain, .cuadrow) a.tooltipObligatorio:not(.td-ayuda)'), function (a) {
      if (!/^\(\*\)$/.test(texto(a))) return;
      // Las clases se revisan en cada pasada: si el SGD reescribe las de la marca,
      // se vuelven a poner (el traslado se hace una sola vez).
      if (a.__tdObligatorio) {
        clase(a, 'td-marca', true);
        if (a.__tdObligatorio === 'movida') clase(a, 'td-obligatorio', true);
        return;
      }
      a.__tdObligatorio = true;
      var t = (a.getAttribute('title') || a.getAttribute('data-original-title') || '').trim();
      if (t) { a.setAttribute('data-td-ayuda', t); a.setAttribute('aria-label', t); a.removeAttribute('title'); }
      a.setAttribute('role', 'button');
      a.classList.add('td-marca');
      var et = a.parentElement.tagName === 'TD' && a.parentElement.previousElementSibling;
      if (!et || et.tagName !== 'TD' || et.children.length || !/:\s*$/.test(et.textContent)) return;
      et.appendChild(document.createTextNode(' '));
      et.appendChild(a);
      a.classList.add('td-obligatorio');
      a.__tdObligatorio = 'movida';
    });
    // Cajas de alto fijo con desplazamiento interno que recortan su contenido: crecen
    // con él. La marca no se quita (una vez libre, ya no desborda y no se puede medir).
    Array.prototype.forEach.call(document.querySelectorAll(
      ':is(#bcMain, .cuadrow) :is(div, ul, fieldset, section)[style*="height"], :is(#bcMain, .cuadrow) :is(.dataTables_scrollBody, .ui-datatable-scrollable-body, .bx_sb, ul.dynatree-container)'), function (e) {
      if (e.classList.contains('td-alto-libre') || !e.clientHeight || e.closest('#menu, .td-barra, .dropdown-menu, .ui-datepicker')) return;
      // Paneles que se pliegan (Bootstrap): su alto lo anima el SGD.
      if (e.matches('.collapse, .collapsing, .panel-collapse')) return;
      var oy = getComputedStyle(e).overflowY;
      // Las cajas con desplazamiento propio (listas) se liberan siempre: con poco
      // contenido, la altura fija deja un hueco; con mucho, lo recorta.
      if (/(auto|scroll)/.test(oy) || (oy === 'hidden' && e.scrollHeight > e.clientHeight + 2)) e.classList.add('td-alto-libre');
    });
    // Listas vacías (“No se encuentran registros.”): sin cabecera ni bordes, solo el
    // aviso, como texto de apoyo. Se revisa siempre: la misma tabla se llena después.
    Array.prototype.forEach.call(document.querySelectorAll('#bcMain table, .cuadrow table'), function (t) {
      if (!t.tBodies.length) return;
      var filas = t.tBodies[0].rows;
      var vacia = filas.length === 1 && !!filas[0].querySelector('td.dataTables_empty');
      // Tablas editables sin ninguna fila (solo la plantilla oculta): el SGD no pone
      // aviso; no se muestra la cabecera sola.
      if (t.classList.contains('ui-datatable-edit-data')) {
        var conFilas = Array.prototype.some.call(filas, function (f) {
          return !f.classList.contains('oculto') && f.style.display !== 'none';
        });
        var caja = t.closest('.ui-datatable');
        if (caja) clase(caja, 'td-sin-filas', !conFilas);
      }
      if (!vacia && !t.classList.contains('td-vacia')) return;
      clase(t, 'td-vacia', vacia);
      var envoltura = t.closest('.dataTables_wrapper, .ui-datatable');
      if (envoltura) clase(envoltura, 'td-con-vacia', vacia);
    });
    // Botón suelto junto a un bloque (tabla, recuadro): se marca el lado que necesita aire.
    function vecino(el, dir) {
      var v = el[dir];
      while (v && (v.matches('input[type=hidden], script, style, br') || !v.getClientRects().length)) v = v[dir];
      return v;
    }
    function esBloque(e) {
      return !!e && !e.matches('.btn, .btn-group, button, legend') &&
        /^(block|flex|grid|table|flow-root|list-item)$/.test(getComputedStyle(e).display);
    }
    Array.prototype.forEach.call(document.querySelectorAll('#bcMain .btn, .cuadrow .btn'), function (b) {
      var u = b.closest('.btn-group:not(.td-barra)') || b;
      if (u.__tdAire || b.closest('.td-barra, .input-group, .dropdown-menu, .modal-footer, .panel-footer, td, th, .td-tarjetas')) return;
      var padre = u.parentElement;
      if (!padre || /flex|grid/.test(getComputedStyle(padre).display)) return;
      u.__tdAire = true;
      clase(u, 'td-aire-abajo', esBloque(vecino(u, 'nextElementSibling')));
      clase(u, 'td-aire-arriba', esBloque(vecino(u, 'previousElementSibling')));
    });
    // Etiqueta escrita en la misma celda, justo antes de su campo (“Tipo:” de Destinatario):
    // el mismo espacio que cuando la etiqueta tiene su propia celda.
    Array.prototype.forEach.call(document.querySelectorAll('#applicationPanel form td > :is(select, textarea, input[type=text]), .cuadrow td > :is(select, textarea, input[type=text])'), function (c) {
      var t = c.previousSibling;
      clase(c, 'td-bajo-etiqueta', !!t && t.nodeType === 3 && !!t.nodeValue.trim() && !/flex|grid/.test(getComputedStyle(c.parentElement).display));
    });
    // Botones que solo tienen ícono: forma cuadrada redondeada.
    Array.prototype.forEach.call(document.querySelectorAll('#bcMain .btn, .cuadrow .btn'), function (b) {
      if (b.closest('.td-barra')) return;
      var soloIcono = !Array.prototype.some.call(b.childNodes, function (n) {
        return (n.nodeType === 3 && n.nodeValue.trim()) || (n.nodeType === 1 && !n.matches('.glyphicon, .caret, .fa, [class*=ui-icon], img, .sr-only') && texto(n));
      });
      clase(b, 'td-solo-icono', soloIcono);
      // Botones seguidos que el SGD deja pegados (sin grupo ni contenedor flexible):
      // 8 px entre ellos, como pide Material para botones vecinos.
      var antes = b.previousElementSibling, padre = b.parentElement;
      clase(b, 'td-separado', !!(antes && padre && antes.matches('.btn, button') &&
        !/flex|grid/.test(getComputedStyle(padre).display)));
    });
    // Menú: elementos sin nombre ni ícono (el SGD deja uno vacío al final).
    Array.prototype.forEach.call(document.querySelectorAll('#menu ul.menu > li'), function (li) {
      clase(li, 'td-vacio', !texto(li) && !li.querySelector('img, i, svg, .glyphicon'));
    });
    // Página de inicio: contadores en cero.
    Array.prototype.forEach.call(document.querySelectorAll('#divTablaBandejaEntrada > a .badge'), function (n) {
      clase(n.parentElement, 'td-cero', texto(n) === '0');
    });
  }

  var pendiente = null;
  function programar() {
    if (pendiente) return;
    pendiente = setTimeout(function () { pendiente = null; procesar(); }, 120);
  }

  // También los cambios de estilo y clase: el SGD muestra u oculta botones así.
  // El inicio de la pantalla se fija al momento, antes de dibujar, para que no se vea
  // aparecer por el medio; el resto se agrupa.
  var observador = new MutationObserver(function () {
    try {
      prepararPeriodo(); // antes de que se dibuje, para que no salte de lugar
      irArribaSiCambio();
      if (altura && Date.now() < arribaHasta) fijarAltura();
    } catch (e) { /* no debe frenar el resto */ }
    programar();
  });
  window.__tdMovil = {
    procesar: procesar,
    tocar: tocar,
    cerrarEncima: cerrarEncima,
    detener: function () { observador.disconnect(); window.removeEventListener('resize', programar); }
  };
  /* Arranque. Si el programa entra al inicio de la página (el documento todavía se
     está leyendo), pone ya la hoja de estilos y los colores, y mantiene el contenido
     invisible (td-preparando) hasta adaptarlo, cuando el documento esté completo: así
     nunca se ve el SGD sin adaptar. Si algo falla, se muestra igual a los 2,5 s. */
  var tope = null;
  function mostrar() {
    clearTimeout(tope);
    raiz.classList.remove('td-preparando');
  }
  function marcarPlataforma() {
    clase(raiz, 'td-ios', ios);
    clase(raiz, 'td-android', !ios);
  }

  function arrancar() {
    marcarPlataforma();
    try { procesar(); } finally { mostrar(); }
    observador.observe(document.body || raiz, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class']
    });
    window.addEventListener('resize', programar);
    if (ios && canalBarra) {
      ['focusin', 'focusout'].forEach(function (t) {
        document.addEventListener(t, function () {
          setTimeout(function () { try { prepararBarras(); } catch (e) { /* no debe frenar el resto */ } }, 0);
        }, true);
      });
    }
    // El velo de un aviso aparece y se va poco a poco: se mide otra vez al terminar.
    ['transitionend', 'animationend'].forEach(function (t) {
      document.addEventListener(t, function (e) { if (/opacity|velo/.test(e.propertyName || e.animationName)) programar(); }, true);
    });
  }
  if (document.readyState === 'loading') {
    ponerEstilos();
    aplicarColores();
    clase(raiz, 'td-movil', true);
    marcarPlataforma();
    clase(raiz, 'td-preparando', true);
    tope = setTimeout(mostrar, 2500);
    document.addEventListener('DOMContentLoaded', arrancar, { once: true });
  } else {
    arrancar();
  }
})();
