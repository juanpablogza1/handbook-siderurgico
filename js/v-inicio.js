/* Siderúrgica 2.0 — Inicio, buscador, guardados, recientes, ajustes (con el historial de versiones) y glosario */
(function () {
  var esc = S.esc;
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  S.versionCompleta = (function () { var s = document.querySelector('script[src*="js/app.js"]'), m = s && /\?v=([\d.]+)/.exec(s.getAttribute('src')); return m ? m[1] : S.version; })();

  /* Reemplaza la ruta actual sin agregar un paso a «atrás» (buscador, filtros) */
  S.reemplazarRuta = function (h) {
    S.cur = h; if (S.pila.length) S.pila[S.pila.length - 1] = h; else S.pila.push(h);
    try { history.replaceState(null, '', h); sessionStorage.setItem('ac2.pila', JSON.stringify(S.pila)); } catch (e) {}
    S.guarda('ultima', { r: h, f: Date.now() });
  };

  /* ================= Inicio ================= */
  function delDia() {
    var d = new Date(), inicio = new Date(d.getFullYear(), 0, 0), n = Math.floor((d - inicio) / 864e5);
    var p = S.procesos[n % S.procesos.length], et = S.buscarEn(S.etapas, p.et);
    return '<a class="dia" href="#/procesos/' + p.id + '"><div class="esc">' + (S.anim[p.id] ? S.anim[p.id]() : '') + '</div>' +
      '<div class="pie"><span class="tx"><small>' + esc(et ? et.t : '') + ' · ' + esc(p.tt) + '</small><b>' + esc(p.t) + '</b><p>' + esc(p.r) + '</p></span><i class="ch"></i></div></a>';
  }
  S.V.inicio = function () {
    var d = new Date(), rec = S.recientes(), gua = S.guardados();
    var hola = '<div class="hola"><small>' + cap(DIAS[d.getDay()]) + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()] + '</small><h2 class="h1">Siderúrgica</h2><div class="escala" aria-hidden="true"></div></div>';
    var busca = S.dk ? '' : '<a class="campo" href="#/buscar">' + S.ico('buscar') + '<span>Buscar procesos, grados, normas, plantas…</span></a>';
    var acc = S.accesos([['#/aceros/calcular', 'calcular', 'Calcular'], ['#/aceros/comparar', 'comparar', 'Comparar'], ['#/procesos/ruta', 'ruta', 'Ruta'], ['#/mapa', 'mapa', 'Mapa']]);
    var precios = S.sec('Hoy en el acero') + (S.dk ? S.preciosTicker() : S.preciosTira());
    var cont = rec.length ? S.sec('Continuar', '<a href="#/recientes">Historial</a>') + S.lista(rec.slice(0, S.dk ? 5 : 2).map(function (x) { return S.filaItem(x); }), 'ico') : '';
    var guar = gua.length ? S.sec('Guardados', '<a href="#/guardados">Ver ' + (gua.length > 4 ? 'los ' + gua.length : 'todos') + '</a>') + S.lista(gua.slice(0, 4).map(function (x) { return S.filaItem(x); }), 'ico') : '';
    var dia = S.sec('Proceso del día') + delDia();
    var mas = '<ul class="lista ico" style="margin-top:24px">' + S.fila({ h: '#/glosario', t: 'Glosario', s: 'Los términos de la planta y del mercado', b: S.badgeIco('libro'), m: S.glosario.length }) +
      (S.dk ? S.fila({ h: '#/ajustes', t: 'Ajustes', s: 'Tema, tamaño de letra, versiones y fuentes', b: S.badgeIco('ajustes') }) : '') + '</ul>' + S.installBox();
    var h = S.dk ? hola + '<div class="col2"><div>' + acc + precios + S.repasoTarjeta() + dia + '</div><div>' + (cont || guar ? cont + guar : S.sec('Primeros pasos') + primeros()) + mas + '</div></div>'
      : hola + busca + acc + cont + precios + S.repasoTarjeta() + guar + dia + mas;
    return { titulo: 'Siderúrgica', corto: 'Inicio', cls: 'ancho', html: h, despues: function (root) {
      var svg = root.querySelector('.dia svg');
      if (svg && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) try { svg.pauseAnimations(); } catch (e) {}
    } };
  };
  function primeros() {
    return S.lista([
      S.fila({ h: '#/procesos/ruta', t: 'Sigue la ruta del acero', s: 'Elige un producto y ve cada paso, del mineral a la lámina', b: S.badgeIco('ruta') }),
      S.fila({ h: '#/mapa', t: 'Recorre el mapa', s: 'Acerías y minas del mundo, con su estado de operación', b: S.badgeIco('mapa') }),
      S.fila({ h: '#/buscar', t: 'Busca lo que sea', s: 'Presiona / desde cualquier pantalla', b: S.badgeIco('buscar') })], 'ico') +
      '<p class="peq" style="margin:10px 2px 0">Guarda con la estrella lo que consultes seguido; aparecerá aquí.</p>';
  }

  /* ================= Buscador ================= */
  var SUGERENCIAS = ['A36', '4140', 'Galvanizado', 'Alto horno', 'Ternium', 'Monterrey', 'Hojalata', 'API 5L', 'Chatarra', 'Inoxidable'];
  S.V.buscar = function (p, q) {
    var h = '<div class="busca-cab"><label class="campo">' + S.ico('buscar') + '<input id="bq" type="search" placeholder="Procesos, grados, normas, empresas, plantas…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Buscar en la app"></label>' +
      '<div class="chips" id="bt" role="group" aria-label="Tipo de resultado"></div></div><div id="br" aria-live="polite"></div>';
    return { titulo: 'Buscar', html: h, sinFoco: true, despues: function (root) {
      var inp = root.querySelector('#bq'), tipos = root.querySelector('#bt'), out = root.querySelector('#br'), tipo = S._bt || 'todo', lado = document.getElementById('lado-q-in');
      function guardarBusqueda() {
        var v = inp.value.trim(); if (v.length < 2) return;
        var b = S.lee('busquedas', []).filter(function (x) { return S.norm(x) !== S.norm(v); }); b.unshift(v); S.guarda('busquedas', b.slice(0, 8));
      }
      function vacio() {
        var b = S.lee('busquedas', []);
        tipos.innerHTML = ''; S._primerRes = null;
        out.innerHTML = (b.length ? S.sec('Búsquedas recientes', '<button type="button" id="bborrar">Borrar</button>') + S.lista(b.map(function (x) { return S.fila({ boton: 'data-q="' + esc(x) + '"', t: esc(x), b: S.badgeIco('reloj') }); }), 'ico') : '') +
          S.sec('Prueba con') + '<div class="etqs" style="margin-top:0">' + SUGERENCIAS.map(function (x) { return '<button type="button" class="chip" data-q="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
          (S.recientes().length ? S.sec('Visto hace poco') + S.lista(S.recientes().slice(0, 5).map(function (x) { return S.filaItem(x); }), 'ico') : '');
      }
      function pinta() {
        var v = inp.value, t = v.trim();
        S.reemplazarRuta(t ? '#/buscar?q=' + encodeURIComponent(t) : '#/buscar');
        if (lado && lado.value !== v && document.activeElement !== lado) lado.value = v;
        if (t.length < 2) { vacio(); return; }
        var r = S.buscar(t), cuenta = { todo: r.length };
        r.forEach(function (x) { var g = S.grupoTipo(x.tipo); cuenta[g] = (cuenta[g] || 0) + 1; });
        if (tipo !== 'todo' && !cuenta[tipo]) tipo = 'todo';
        tipos.innerHTML = S.TIPOS.filter(function (x) { return cuenta[x[0]]; }).map(function (x) { return '<button type="button" class="chip' + (x[0] === tipo ? ' on' : '') + '" data-t="' + x[0] + '" aria-pressed="' + (x[0] === tipo) + '">' + x[1] + ' <small>' + cuenta[x[0]] + '</small></button>'; }).join('');
        function fila(x) { return S.fila({ h: x.r, t: S.resaltar(x.t, t), s: esc(x.s ? S.sinTags(x.s) : ''), m: x.m ? esc(x.m) : '', mc: x.mc, b: x.x ? S.marca(x.x.mina ? 'm' : x.x.sitios.length ? 'a' : 'p', x.x.off) : S.badgeIco(S.tipoIco[x.tipo] || 'info') }); }
        if (!r.length) { S._primerRes = null; out.innerHTML = '<div class="vacio" style="margin-top:8px"><b>Sin resultados para «' + esc(t) + '»</b>Prueba con otra palabra: un proceso (alto horno), un grado (4140), una norma (A36), una empresa o una ciudad.</div>'; return; }
        S._primerRes = (tipo === 'todo' ? r : r.filter(function (x) { return S.grupoTipo(x.tipo) === tipo; }))[0].r;
        if (tipo !== 'todo') { out.innerHTML = S.lista(r.filter(function (x) { return S.grupoTipo(x.tipo) === tipo; }).slice(0, 150).map(fila), 'ico'); return; }
        var html = '', mejores = r.slice(0, 3);
        html += S.lista(mejores.map(fila), 'ico');
        S.TIPOS.slice(1).forEach(function (g) {
          var xs = r.slice(3).filter(function (x) { return S.grupoTipo(x.tipo) === g[0]; });
          if (!xs.length) return;
          html += '<p class="res-g"><span>' + g[1] + '</span>' + (xs.length > 4 ? '<button type="button" class="enl" data-t="' + g[0] + '" style="background:none;border:0;padding:0">Ver ' + cuenta[g[0]] + '</button>' : '') + '</p>' + S.lista(xs.slice(0, 4).map(fila), 'ico');
        });
        out.innerHTML = html;
      }
      S._buscaEn = function (v) { inp.value = v; pinta(); };
      inp.value = q.q || '';
      if (lado) lado.value = inp.value;
      inp.addEventListener('input', pinta);
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); if (S._primerRes) { guardarBusqueda(); S.ir(S._primerRes); } else inp.blur(); }
        if (e.key === 'Escape') { if (inp.value) { inp.value = ''; pinta(); } else S.atras(); }
      });
      tipos.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { tipo = S._bt = b.dataset.t; pinta(); } });
      out.addEventListener('click', function (e) {
        var b = e.target.closest('[data-t]'); if (b) { tipo = S._bt = b.dataset.t; pinta(); S.arriba(); return; }
        var qq = e.target.closest('[data-q]'); if (qq) { inp.value = qq.dataset.q; pinta(); if (!S.dk) inp.blur(); return; }
        if (e.target.closest('#bborrar')) { S.guarda('busquedas', []); vacio(); return; }
        if (e.target.closest('a.fila')) guardarBusqueda();
      }, true);
      pinta();
      if (S.dk && lado) { lado.focus(); var n = lado.value.length; try { lado.setSelectionRange(n, n); } catch (e) {} }
      else if (!q.q) try { inp.focus(); } catch (e) {}
    } };
  };

  /* ================= Guardados y recientes ================= */
  var ORDEN = ['Proceso', 'Grado', 'Norma', 'Elemento', 'Empresa', 'Planta', 'Mina', 'Fabricante', 'Designación', 'Página'];
  S.V.guardados = function () {
    var g = S.guardados();
    var h = S.cab({ t: 'Guardados', s: g.length ? g.length + (g.length === 1 ? ' elemento guardado' : ' elementos guardados') + ' en este dispositivo.' : '' }) + '<div id="gl"></div>';
    return { titulo: 'Guardados', html: h, despues: function (root) {
      var editar = false, box = root.querySelector('#gl');
      function pinta() {
        var g2 = S.guardados();
        if (!g2.length) { box.innerHTML = '<div class="vacio"><b>Aún no guardas nada</b>' + S.toca() + ' la estrella de arriba en cualquier proceso, grado, norma, empresa o planta y aparecerá aquí y en Inicio.</div>'; return; }
        var grupos = {};
        g2.forEach(function (x) { (grupos[x.tipo] = grupos[x.tipo] || []).push(x); });
        var tipos = Object.keys(grupos).sort(function (a, b) { return (ORDEN.indexOf(a) + 99) % 99 - (ORDEN.indexOf(b) + 99) % 99; });
        box.innerHTML = '<div class="btns" style="margin-top:0"><button type="button" class="btn' + (editar ? ' pri' : '') + '" id="ged">' + (editar ? 'Listo' : 'Editar') + '</button></div>' + tipos.map(function (t) {
          return '<h3 class="grupo-t">' + esc(t) + '</h3>' + S.lista(grupos[t].map(function (x) {
            if (!editar) return S.filaItem(x);
            return S.fila({ boton: 'data-quitar="' + esc(x.r) + '"', t: esc(x.t), s: esc(x.s || ''), m: '<span style="color:var(--alto);font-weight:600">Quitar</span>', b: S.badgeIco(S.tipoIco[x.tipo] || 'info') });
          }), 'ico');
        }).join('');
      }
      box.addEventListener('click', function (e) {
        if (e.target.closest('#ged')) { editar = !editar; pinta(); return; }
        var b = e.target.closest('[data-quitar]'); if (!b) return;
        S.guarda('guardados', S.guardados().filter(function (x) { return x.r !== b.dataset.quitar; })); S.aviso('Quitado de guardados'); pinta();
      });
      pinta();
    } };
  };
  S.V.recientes = function () {
    var r = S.recientes();
    var h = S.cab({ t: 'Historial', s: 'Lo último que abriste en este dispositivo.' }) +
      (r.length ? S.lista(r.map(function (x) { return S.filaItem(x, cuando(x.f)); }), 'ico') + '<div class="btns"><button type="button" class="btn" id="rb">' + S.ico('borrar') + 'Borrar historial</button></div>'
        : '<div class="vacio"><b>Sin historial</b>Las pantallas que abras aparecerán aquí.</div>');
    return { titulo: 'Historial', html: h, despues: function (root) {
      var b = root.querySelector('#rb'); if (b) b.addEventListener('click', function () { S.guarda('recientes', []); S.aviso('Historial borrado'); S.pintar(); });
    } };
  };
  function cuando(f) {
    var m = Math.round((Date.now() - f) / 60000);
    if (m < 1) return 'ahora'; if (m < 60) return 'hace ' + m + ' min';
    var h = Math.round(m / 60); if (h < 24) return 'hace ' + h + ' h';
    var d = Math.round(h / 24); return d === 1 ? 'ayer' : 'hace ' + d + ' días';
  }

  /* ================= Ajustes ================= */
  var VERSIONES = [
    ['3.4.2', '31 de diciembre de 2026', ['Plantas y minas: cada ficha dice en qué año se inauguró, y también se ve al tocarla en el mapa.']],
    ['3.4.1', '23 de diciembre de 2026', ['Calculadora: teclado numérico propio con el resultado pegado arriba, en lugar del teclado del teléfono.', 'Calculadora: los calibres llegan al 32, sin recubrir y galvanizada.']],
    ['3.4', '23 de diciembre de 2026', ['Calculadora: el espesor se escribe en milímetros, pulgadas (con fracciones) o calibre, sin recubrir o galvanizada.', 'Calculadora: el resultado y el teclado forman un solo panel; ya no se asoma la pantalla entre los dos.']],
    ['3.3', '23 de diciembre de 2026', ['Inicio ordenado por uso: calculadora, comparador, ruta y mapa a un toque, y los precios en un renglón. Ajustes sube a la barra.', 'Aceros empieza por Grados y Normas; Procesos, por la lista completa.', 'En cada proceso, el anterior y el siguiente quedan fijos junto al pulgar.', 'La ficha de grado abre con su resistencia y su soldabilidad.', 'Las fichas de empresa van por pestañas y el directorio de plantas, plegado por empresa.', 'La calculadora muestra el resultado sobre el teclado mientras escribes.', 'El buscador y los filtros se quedan arriba al bajar, con botones más grandes.']],
    ['3.2', '22 de diciembre de 2026', ['Animación guiada: el paso que eliges se enciende en el dibujo y su explicación se lee al lado, en los 21 procesos.', 'Comparador de dos grados: resistencia, química, soldabilidad y usos lado a lado.', 'Calculadora de peso, longitud y costo de rollo, hoja, barra y tubo, con el último precio del rollo caliente.', 'Energía y CO₂ por ruta, con datos de 2025 de worldsteel.', 'Repaso diario de 5 preguntas; las que falles vuelven a salir.', 'Grados con su límite elástico y agrupados por familia; normas ordenadas por su código.', 'Precios: cambio del mes además del año, y la gráfica comparativa muestra el último cierre.', 'El título de cada portada sube a la barra y la flecha dice a dónde regresa. Textos encimados corregidos en alto horno, reducción directa y minería.']],
    ['3.1.1', '15 de diciembre de 2026', ['Ícono nuevo: dos rodillos de laminación con el filete de incandescencia entre ellos, sobre fondo grafito.']],
    ['3.1', '15 de diciembre de 2026', ['Nuevo diseño «Brasa», mezcla de la versión 2.0 y de Colada: tema oscuro por defecto, naranja como único color de acción, títulos en Archivo condensado y esquinas suaves.', 'De Colada se conservan las líneas finas, las etiquetas con ícono y palabra, los íconos angulares, la pestaña activa con línea superior, el texto secundario con más contraste y la letra IBM Plex Sans en el texto.', 'Ícono de la app nuevo, colores de gráficas y del mapa ajustados al tema oscuro, y la versión 3.0.1 queda guardada tal cual para poder regresar a ella.']],
    ['3.0.1', '15 de diciembre de 2026', ['Las animaciones de Procesos adoptan el diseño Colada: marcadores cobalto, brasa solo en temperaturas, grises de acero y esquinas rectas; el botón Pausar ya no tapa el dibujo.', 'Mapa: acerías en rojo y minas en amarillo.']],
    ['3.0', '15 de diciembre de 2026', ['Nueva identidad visual «Colada»: tema claro por defecto (con Automático y Oscuro), un solo color de acción (cobalto), la brasa solo en temperaturas, esquinas rectas con un corte a 45° y líneas finas.', 'Letra IBM Plex Sans Condensed para títulos e IBM Plex Sans para el texto; íconos angulares nuevos y colores nuevos en mapa y gráficas.', 'La versión 2.0.1 queda guardada tal cual para poder regresar a ella.']],
    ['2.0.1', '14 de diciembre de 2026', ['Corrección: al abrir la ficha de una planta desde el mapa te quedas en Mapa; la pestaña Industria ya abre su página principal.']],
    ['2.0', '14 de diciembre de 2026', ['Rediseño completo: nueva navegación con cinco secciones (Inicio, Procesos, Aceros, Industria y Mapa), buscador en todas las pantallas y botón Atrás que regresa a donde estabas.', 'Guardados con la estrella, historial de lo que abriste y búsquedas recientes.', 'Mapa a pantalla completa, con hoja deslizable para la lista, la ficha de cada planta, el buscador y los filtros.', 'Química y Normas se unen en Aceros; cada grado muestra su composición, índices, alertas y grados parecidos.', 'Precios con una sola gráfica clara y la lista de todos los precios.', 'Tema claro u oscuro, letra más grande y botón para buscar actualizaciones.', 'Se quitó el simulador de aceros.']],
    ['1.20.1', '14 de diciembre de 2026', ['El mapa rotula cada punto con la empresa dueña de la planta.']],
    ['1.20', '14 de diciembre de 2026', ['Diseño de computadora en todas las vistas; el celular sigue igual.']],
    ['1.19', '14 de diciembre de 2026', ['Filtro de plantas activas en el mapa, con el estado de operación a diciembre de 2026.']],
    ['1.18', '14 de diciembre de 2026', ['Búsqueda de plantas y ficha de detalle de cada planta, acería y mina.']],
    ['1.17', '13 al 19 de noviembre de 2026', ['Botón «Ver en Google Maps» en cada acería, mina y planta.', 'La app abre con señal débil y lee los precios primero de su propio servidor.']],
    ['1.16', '12 de noviembre de 2026', ['Precios reales en dólares o pesos por tonelada: rollo caliente, chatarra, mineral, margen, metales, gas y tipo de cambio.']],
    ['1.14 y 1.15', '12 de noviembre de 2026', ['Tendencia de precios en Industria, actualizada cada día.']],
    ['1.12 y 1.13', '12 de noviembre de 2026', ['Portadas gráficas de Inicio y Procesos; ruta interactiva del acero y gráfica de temperaturas.']],
    ['1.9 a 1.11', '11 de noviembre de 2026', ['Organigramas de las empresas y portadas gráficas de Química y Normas.']],
    ['1.0 a 1.8', 'hasta noviembre de 2026', ['Procesos animados, química y simulador de aceros, normas, empresas y mapa mundial de acerías y minas.']]];
  function seg(id, op, val) { return '<div class="seg" id="' + id + '" role="group">' + op.map(function (o) { return '<button type="button" data-v="' + o[0] + '" class="' + (o[0] === val ? 'on' : '') + '" aria-pressed="' + (o[0] === val) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  S.V.ajustes = function () {
    var g = S.guardados().length;
    var h = S.cab({ t: 'Ajustes' }) + '<div class="col2"><div>' +
      '<h3 class="grupo-t" style="margin-top:0">Tema</h3>' + seg('aj-tema', [['auto', 'Automático'], ['oscuro', 'Oscuro'], ['claro', 'Claro']], S.lee('tema', 'oscuro')) +
      '<h3 class="grupo-t">Tamaño de letra</h3>' + seg('aj-letra', [['normal', 'Normal'], ['grande', 'Grande']], S.lee('letra', 'normal')) +
      '<h3 class="grupo-t">Tus datos en este dispositivo</h3>' + S.lista([
        S.fila({ h: '#/guardados', t: 'Guardados', b: S.badgeIco('estrella'), m: g }),
        S.fila({ boton: 'id="aj-borrar"', t: 'Borrar historial y búsquedas', s: 'Los guardados se conservan', b: S.badgeIco('borrar') })], 'ico') +
      S.sec('La app') + '<div class="ver"><img src="icons/icon-192.png" alt=""><div><b>Siderúrgica ' + esc(S.version) + '</b><small>Versión ' + esc(S.versionCompleta) + (S.isStandalone() ? ', instalada' : '') + '</small></div></div>' +
      '<div class="btns"><button type="button" class="btn" id="aj-act">' + S.ico('descarga') + 'Buscar actualización</button></div><p class="peq" id="aj-res" aria-live="polite" style="margin:4px 2px"></p>' + S.installBox() +
      '</div><div>' + S.sec('Historial de versiones') + '<div class="cambios">' + VERSIONES.map(function (v, i) {
        return '<details' + (i === 0 ? ' open' : '') + '><summary><span>' + v[0] + '</span><small>' + v[1] + '</small></summary>' + S.ul(v[2].map(esc)) + '</details>';
      }).join('') + '</div>' +
      '<div class="btns"><a class="btn" href="' + (/github\.io$/.test(location.hostname) ? 'v3/' : 'https://juanpablogza1.github.io/handbook-siderurgico/v3/') + '" target="_blank" rel="noopener">' + S.ico('historia') + 'Abrir la versión anterior (3.0.1, Colada)</a></div>' +
      '<div class="btns"><a class="btn" href="' + (/github\.io$/.test(location.hostname) ? 'v2/' : 'https://juanpablogza1.github.io/handbook-siderurgico/v2/') + '" target="_blank" rel="noopener">' + S.ico('historia') + 'Abrir la versión 2.0.1</a></div>' +
      '<div class="btns"><a class="btn" href="' + (/github\.io$/.test(location.hostname) ? 'v1/' : 'https://juanpablogza1.github.io/handbook-siderurgico/v1/') + '" target="_blank" rel="noopener">' + S.ico('historia') + 'Abrir la versión 1.20.1</a></div>' +
      '<p class="peq" style="margin:4px 2px">Las versiones 3.0.1, 2.0.1 y 1.20.1 quedan guardadas tal cual, cada una con su propia dirección, por si necesitas regresar a ellas. El código de cada una queda en el repositorio (ramas respaldo-v3, respaldo-v2 y respaldo-v1). La 3.1.1 está en la rama respaldo-v3.1, y la 3.2, en respaldo-v3.2.</p>' +
      S.sec('Alcance') + S.ul(['Los valores de proceso son rangos típicos de la industria; cada planta tiene los suyos.', 'Los valores de normas son mínimos representativos. Para comprar, diseñar o certificar rige la edición vigente del documento oficial.', 'Los índices de cada grado (carbono equivalente, templabilidad, PREN) usan correlaciones empíricas publicadas: orientan, no sustituyen un ensayo.', 'Los datos de empresas corresponden a ' + esc(S.ind.corte) + '. Directivos y accionistas cambian.', 'Los fabricantes de equipo son los más comunes de cada proceso, no todos.', 'El mapa ubica una selección de acerías y minas de hierro de forma aproximada, con capacidades nominales. Base cartográfica: Natural Earth.']) +
      S.sec('Fuentes de Industria') + S.ul(S.ind.fuentes.concat(['Global Energy Monitor, Global Iron and Steel Tracker y Global Iron Ore Mines Tracker (CC BY 4.0): años de inauguración, completados con la historia publicada por las empresas.', 'worldsteel, Sustainability Indicators Report 2026: energía y CO₂ por ruta, datos de 2025.'])) +
      S.sec('Sin conexión') + '<p class="p2">Una vez instalada, la app guarda todo su contenido en el dispositivo y funciona sin internet. Los precios se actualizan cuando hay conexión.</p>' +
      '<p class="peq">Letra IBM Plex, de IBM, con licencia SIL Open Font.</p></div></div>';
    return { titulo: 'Ajustes', cls: 'ancho', html: h, despues: function (root) {
      function segm(id, k, fn) {
        root.querySelector('#' + id).addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          S.guarda(k, b.dataset.v); this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
          fn();
        });
      }
      segm('aj-tema', 'tema', S.aplicarTema); segm('aj-letra', 'letra', S.aplicarTema);
      root.querySelector('#aj-borrar').addEventListener('click', function () { S.guarda('recientes', []); S.guarda('busquedas', []); S.aviso('Historial y búsquedas borrados'); });
      var res = root.querySelector('#aj-res');
      root.querySelector('#aj-act').addEventListener('click', function () {
        res.textContent = 'Buscando…';
        if (!window.fetch) { res.textContent = 'Este navegador no puede buscar actualizaciones.'; return; }
        fetch('index.html?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(); return r.text(); }).then(function (t) {
          var m = /estilo\.css\?v=([\d.]+)/.exec(t), v = m && m[1];
          if (!v) throw new Error();
          if (v === S.versionCompleta) { res.textContent = 'Tienes la versión más reciente (' + v + ').'; return; }
          res.innerHTML = 'Hay una versión nueva: ' + esc(v) + '. <button type="button" class="btn pri" id="aj-ya" style="min-height:34px;margin-left:6px">Actualizar</button>';
          root.querySelector('#aj-ya').addEventListener('click', function () {
            var fin = function () { location.reload(); };
            try { navigator.serviceWorker.getRegistration().then(function (rg) { return rg && rg.update(); }).then(fin, fin); } catch (e) { fin(); }
          });
        }).catch(function () { res.textContent = 'No pude conectarme con el servidor de la app. Revisa la conexión; si sigue igual, prueba otra red o apaga la VPN o el Relay privado de iCloud.'; });
      });
    } };
  };

  /* ================= Glosario ================= */
  S.V.glosario = function (p, q) {
    var g = S.glosario.slice().sort(function (a, b) { return a[0].localeCompare(b[0], 'es'); });
    var h = S.cab({ t: 'Glosario', s: g.length + ' términos de la planta y del mercado.' }) +
      '<label class="campo">' + S.ico('buscar') + '<input id="gq" type="search" placeholder="Filtrar términos" autocomplete="off" aria-label="Filtrar términos"></label><div id="gd"></div>';
    return { titulo: 'Glosario', html: h, despues: function (root) {
      var inp = root.querySelector('#gq'), box = root.querySelector('#gd');
      function pinta() {
        var t = S.norm(inp.value.trim()), xs = g.filter(function (x) { return !t || S.norm(x[0] + ' ' + x[1]).indexOf(t) >= 0; }), html = '', letra = '';
        xs.forEach(function (x, i) {
          var l = S.norm(x[0].charAt(0)).toUpperCase();
          if (l !== letra) { if (letra) html += '</dl>'; letra = l; html += '<p class="letra">' + l + '</p><dl class="glos">'; }
          html += '<dt>' + (t ? S.resaltar(x[0], inp.value.trim()) : esc(x[0])) + '</dt><dd>' + x[1] + '</dd>';
          if (i === xs.length - 1) html += '</dl>';
        });
        box.innerHTML = html || '<div class="vacio">Ningún término coincide.</div>';
      }
      inp.value = q.t || '';
      inp.addEventListener('input', pinta);
      pinta();
    } };
  };
})();
