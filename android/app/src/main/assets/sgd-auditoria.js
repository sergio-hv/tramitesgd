/*
 * Auditoría de diseño de la vista adaptada (solo para desarrollo).
 *
 * Revisa cada pantalla del SGD tal como se dibuja y marca lo que se sale del sistema
 * visual de la vista adaptada: desbordes, zonas táctiles pequeñas, campos con otro alto,
 * tipografía fuera de la escala, etiquetas al costado del campo, espaciados fuera de la
 * escala de 4 px y colores que no vienen de la paleta. Las medidas y la letra son las de
 * cada sistema: Material en Android, las de Apple en iOS (window.__tdPlataforma).
 *
 * Se activa desde Configuración (solo en compilaciones de depuración). Los
 * problemas se marcan con un contorno sobre la página y se listan en un panel; también
 * se pueden leer con window.__tdAuditar() (devuelve los problemas agrupados).
 */
(function () {
  'use strict';
  if (window.__tdAuditoria) { window.__tdAuditoria.revisar(); return; }

  var raiz = document.documentElement;
  var SISTEMA = window.__tdPlataforma === 'ios' ? {
    // Estilos de texto de iOS (de 11 a 34 pt) y 24 para los botones que son un ícono.
    letra: [11, 12, 13, 15, 16, 17, 20, 22, 24, 28, 34],
    fuente: /-apple-system|sf pro|system-ui/i,
    zona: 44,
    campo: 44,
    // Medidas propias de iOS: 11 (fila de 44 con texto de 22), 14 y 18 (cápsulas).
    espacios: [2, 6, 11, 14, 18]
  } : {
    letra: [11, 12, 13, 14, 15, 16, 20, 22, 24, 28],
    fuente: /roboto|google sans|system-ui/i,
    zona: 40,
    campo: 48,
    espacios: [2, 6]
  };
  var TIPOS = {
    desborde: 'Se sale de la pantalla',
    tactil: 'Zona táctil menor de ' + SISTEMA.zona + ' px',
    campo: 'Campo que no mide ' + SISTEMA.campo + ' px de alto',
    letra: 'Tamaño de letra fuera de la escala',
    fuente: 'Tipo de letra fuera del sistema',
    etiqueta: 'Etiqueta al costado del campo',
    espacio: 'Espaciado fuera de la escala de 4 px',
    color: 'Color que no viene de la paleta',
    recorte: 'Contenido recortado por una altura fija'
  };

  function visible(e) {
    if (!e.getClientRects().length) return false;
    var s = getComputedStyle(e);
    return s.visibility !== 'hidden' && s.opacity !== '0';
  }
  function nombre(e) {
    var n = e.tagName.toLowerCase();
    if (e.id) n += '#' + e.id;
    var c = String(e.className || '').split(/\s+/).filter(function (x) { return x && !/^td-aud/.test(x); }).slice(0, 2);
    if (c.length) n += '.' + c.join('.');
    return n;
  }
  function px(v) { return parseFloat(v) || 0; }
  // Partes propias de la vista adaptada o ajenas a la página: no se auditan.
  function excluido(e) {
    return !!e.closest('#td-aud-panel, #td-aud-boton, #td-hoja, #td-aviso, script, style, svg');
  }

  // Colores de la paleta: los de las variables --c-* y los neutros.
  function paleta() {
    var p = {}, s = getComputedStyle(raiz);
    var tmp = document.createElement('span');
    document.body.appendChild(tmp);
    for (var i = 0; i < s.length; i++) {
      var prop = s[i];
      if (prop.indexOf('--c-') !== 0) continue;
      tmp.style.color = s.getPropertyValue(prop).trim();
      p[getComputedStyle(tmp).color] = true;
    }
    tmp.remove();
    ['rgb(255, 255, 255)', 'rgb(0, 0, 0)', 'rgba(0, 0, 0, 0)'].forEach(function (c) { p[c] = true; });
    return p;
  }
  function sinAlfa(c) {
    // color-mix() se calcula como “color(srgb r g b / a)”, con valores de 0 a 1.
    var k = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.e-]+))?\)$/.exec(c);
    if (k) {
      if (k[4] !== undefined && parseFloat(k[4]) === 0) return 'rgba(0, 0, 0, 0)';
      return 'rgb(' + [k[1], k[2], k[3]].map(function (x) { return Math.round(parseFloat(x) * 255); }).join(', ') + ')';
    }
    var m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(c);
    if (!m) return c;
    if (m[4] !== undefined && parseFloat(m[4]) === 0) return 'rgba(0, 0, 0, 0)';
    return 'rgb(' + m[1] + ', ' + m[2] + ', ' + m[3] + ')';
  }

  function auditar() {
    var problemas = [];
    function anotar(tipo, e, detalle) { problemas.push({ tipo: tipo, elemento: e, detalle: detalle }); }
    var colores = paleta();
    var ancho = window.innerWidth;
    // Si hay una ventana abierta, solo cuenta la de encima (lo de abajo no se ve).
    var capas = Array.prototype.filter.call(document.querySelectorAll('.cuadrow, .modal.in, .ui-dialog'), visible);
    var capa = capas.length ? capas[capas.length - 1] : document.getElementById('bcMain') || document.body;
    var todos = capa.querySelectorAll('*');

    Array.prototype.forEach.call(todos, function (e) {
      if (excluido(e) || !visible(e)) return;
      var r = e.getBoundingClientRect(), s = getComputedStyle(e);

      // Desbordes: solo el elemento más externo que se sale (no cada hijo).
      if (r.width && (r.right > ancho + 1 || r.left < -1)) {
        var p = e.parentElement, padreSale = false;
        while (p && p !== document.body) {
          var q = p.getBoundingClientRect(), sp = getComputedStyle(p);
          if (/(auto|scroll|hidden)/.test(sp.overflowX)) { padreSale = true; break; } // se desplaza dentro de su caja
          if (q.right > ancho + 1 || q.left < -1) { padreSale = true; break; }
          p = p.parentElement;
        }
        if (!padreSale && !e.closest('#menu')) anotar('desborde', e, Math.round(r.right - ancho) + ' px');
      }

      // Contenido que no se ve entero: caja con desplazamiento vertical interno.
      if (/(auto|scroll|hidden)/.test(s.overflowY) && e.clientHeight && e.scrollHeight > e.clientHeight + 2 &&
          !e.matches('textarea, select, body, html') && !e.closest('#td-hoja, .dropdown-menu')) {
        anotar('recorte', e, (e.scrollHeight - e.clientHeight) + ' px ocultos');
      }

      // Zonas táctiles.
      var tocable = e.matches('button, .btn, select, a[href]:not([href="#"]), a[onclick], [role=button], input[type=checkbox], input[type=radio]');
      if (tocable && !e.closest('label')) {
        var enTexto = e.tagName === 'A' && !e.classList.contains('btn') && s.display === 'inline';
        var casilla = e.matches('input[type=checkbox], input[type=radio]');
        if (!enTexto && !casilla && (r.height < SISTEMA.zona - 0.5 || r.width < SISTEMA.zona - 0.5)) {
          anotar('tactil', e, Math.round(r.width) + '×' + Math.round(r.height));
        }
      }

      // Campos editables.
      if (e.matches('input:is([type=text], [type=password], [type=number], :not([type])):not([readonly]):not(:disabled), select:not(:disabled):not([multiple])') &&
          !e.closest('.td-tarjetas, .td-compacta') && Math.abs(r.height - SISTEMA.campo) > 1) {
        anotar('campo', e, Math.round(r.height) + ' px');
      }

      // Tipografía: solo elementos con texto propio.
      var conTexto = Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      if (conTexto || e.matches('input, select, textarea, button')) {
        var tam = Math.round(px(s.fontSize) * 2) / 2;
        if (tam && SISTEMA.letra.indexOf(tam) < 0) anotar('letra', e, tam + ' px');
        if (!SISTEMA.fuente.test(s.fontFamily) && !e.closest('.glyphicon, .fa, [class*=ui-icon]') &&
            !e.matches('.glyphicon, .fa, [class*=ui-icon]')) {
          anotar('fuente', e, s.fontFamily.split(',')[0]);
        }
        var c = sinAlfa(s.color);
        if (!colores[c] && !e.matches('input[type=checkbox], input[type=radio]')) anotar('color', e, 'texto ' + s.color);
      }
      var fondo = sinAlfa(s.backgroundColor);
      if (!colores[fondo]) anotar('color', e, 'fondo ' + s.backgroundColor);

      // Espaciados (márgenes, rellenos y separaciones) fuera de la escala de 4 px.
      ['marginTop', 'marginBottom', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'rowGap', 'columnGap'].forEach(function (k) {
        var v = px(s[k]);
        if (v > 0 && v % 4 !== 0 && SISTEMA.espacios.indexOf(v) < 0) anotar('espacio', e, k + ' ' + v + ' px');
      });

      // Etiquetas: texto suelto a la izquierda del campo, en la misma línea.
      if (e.matches('input:is([type=text], :not([type])), select, textarea') && r.width < ancho * 0.6 &&
          !e.closest('.td-tarjetas, .td-compacta, .td-en-linea, .dataTables_length, .td-rejilla')) {
        var prev = e.previousSibling;
        while (prev && prev.nodeType === 3 && !prev.nodeValue.trim()) prev = prev.previousSibling;
        // Un campo en medio de una frase (“Mostrar [50] registros por página”) es parte
        // del texto, no un campo con etiqueta.
        var sig = e.nextSibling;
        while (sig && sig.nodeType === 3 && !sig.nodeValue.trim()) sig = sig.nextSibling;
        var enFrase = sig && sig.nodeType === 3;
        if (!enFrase && prev && (prev.nodeType === 3 || (prev.nodeType === 1 && prev.matches('label, span, strong, b')))) {
          var rango = document.createRange();
          rango.selectNodeContents(prev);
          var rt = rango.getBoundingClientRect();
          if (rt.width && rt.right <= r.left + 2 && rt.bottom > r.top && rt.top < r.bottom) {
            anotar('etiqueta', e, (prev.textContent || '').trim().slice(0, 30));
          }
        }
      }
    });
    return problemas;
  }

  /* ---------------------------------------------------------------- presentación */
  var estilo = document.createElement('style');
  estilo.id = 'td-aud-estilo';
  estilo.textContent =
    '.td-aud-marca{outline:2px dashed #d0021b!important;outline-offset:-1px!important}' +
    '#td-aud-boton{position:fixed;left:12px;top:72px;z-index:2147483600;border:0;border-radius:16px;' +
    'padding:6px 12px;font:500 12px/16px system-ui,sans-serif;background:#d0021b;color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.3)}' +
    '#td-aud-boton.td-aud-ok{background:#1e7a34}' +
    '#td-aud-panel{position:fixed;left:8px;right:8px;top:108px;max-height:60vh;overflow:auto;z-index:2147483600;' +
    'background:#fff;color:#191c20;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.35);padding:8px 12px;' +
    'font:12px/16px system-ui,sans-serif;display:none}' +
    '#td-aud-panel.td-aud-abierto{display:block}' +
    '#td-aud-panel h4{margin:8px 0 4px;font-size:13px}#td-aud-panel li{margin:2px 0;cursor:pointer}' +
    '#td-aud-panel code{font-size:11px;color:#555}';
  document.head.appendChild(estilo);

  var boton = document.createElement('button');
  boton.id = 'td-aud-boton';
  boton.type = 'button';
  var panel = document.createElement('div');
  panel.id = 'td-aud-panel';
  document.body.appendChild(boton);
  document.body.appendChild(panel);
  boton.addEventListener('click', function (e) { e.stopPropagation(); panel.classList.toggle('td-aud-abierto'); });

  var ultimo = [];
  function agrupar(lista) {
    var g = {};
    lista.forEach(function (p) {
      var k = p.tipo + '|' + nombre(p.elemento) + '|' + p.detalle;
      (g[k] = g[k] || { tipo: p.tipo, elemento: nombre(p.elemento), detalle: p.detalle, veces: 0, nodos: [] });
      g[k].veces++;
      g[k].nodos.push(p.elemento);
    });
    return Object.keys(g).map(function (k) { return g[k]; });
  }
  function pintar(lista) {
    Array.prototype.forEach.call(document.querySelectorAll('.td-aud-marca'), function (e) { e.classList.remove('td-aud-marca'); });
    lista.forEach(function (p) { p.elemento.classList.add('td-aud-marca'); });
    var grupos = agrupar(lista);
    boton.textContent = lista.length ? 'Auditoría: ' + lista.length : 'Auditoría: sin problemas';
    boton.classList.toggle('td-aud-ok', !lista.length);
    panel.innerHTML = '';
    Object.keys(TIPOS).forEach(function (t) {
      var del = grupos.filter(function (g) { return g.tipo === t; });
      if (!del.length) return;
      var h = document.createElement('h4');
      h.textContent = TIPOS[t] + ' (' + del.length + ')';
      var ul = document.createElement('ul');
      del.forEach(function (g) {
        var li = document.createElement('li');
        li.innerHTML = '<code></code> ';
        li.firstChild.textContent = g.elemento;
        li.appendChild(document.createTextNode(g.detalle + (g.veces > 1 ? ' ×' + g.veces : '')));
        li.addEventListener('click', function () { g.nodos[0].scrollIntoView({ block: 'center' }); });
        ul.appendChild(li);
      });
      panel.appendChild(h);
      panel.appendChild(ul);
    });
  }

  var espera = 0, observando = true;
  function revisar() {
    observando = false;
    ultimo = auditar();
    pintar(ultimo);
    if (ultimo.length && window.console) console.warn('[auditoría]', agrupar(ultimo).map(function (g) { return g.tipo + ' ' + g.elemento + ' ' + g.detalle; }));
    setTimeout(function () { observando = true; }, 0);
  }
  new MutationObserver(function (cambios) {
    if (!observando) return;
    // Los cambios que hace la propia auditoría no cuentan (las marcas se ponen con
    // observando = false; los avisos de este observador llegan antes de reactivarlo).
    if (cambios.every(function (c) { return c.target.closest && c.target.closest('#td-aud-panel, #td-aud-boton'); })) return;
    clearTimeout(espera);
    espera = setTimeout(revisar, 600);
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
  window.addEventListener('resize', function () { clearTimeout(espera); espera = setTimeout(revisar, 600); });

  window.__tdAuditoria = { revisar: revisar };
  window.__tdAuditar = function () {
    revisar();
    return agrupar(ultimo).map(function (g) { return { tipo: g.tipo, elemento: g.elemento, detalle: g.detalle, veces: g.veces }; });
  };
  setTimeout(revisar, 800);
})();
