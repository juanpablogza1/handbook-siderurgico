/* Siderúrgica 2.0 — Industria: portada, ficha de cada empresa, ranking mundial y panorama.
   Precios (#/industria/precios) y plantas (#/industria/plantas) viven en precios.js y plantas.js. */
(function () {
  var esc = S.esc, find = S.buscarEn;
  var REGS = [['mx', 'México y Techint'], ['gl', 'Globales'], ['ca', 'Cadena de suministro']];
  function mt(id) { var v = 0; S.ranking.forEach(function (r) { if (r[4] === id) v = r[3]; }); return v; }
  function prodCorto(e) { var m = mt(e.id); return m ? S.miles(m, 1) + ' Mt' : e.prod && /^\d/.test(e.prod) ? e.prod.split(' (')[0] : ''; }
  function badgeEmp(e, grande) { return '<span class="badge"' + (grande ? '' : '') + '>' + esc(S.iniciales(e.n)) + '</span>'; }

  /* Mapa miniatura con las acerías que operan, como fondo de la tarjeta del mapa */
  var MR = 36000 / (2 * Math.PI), MY0 = MR * Math.log(Math.tan(Math.PI / 4 + 85 * Math.PI / 360));
  function my(lat) { return (MY0 - MR * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))) / 10; }
  S.miniMapa = function () {
    var x1 = 540, x2 = 3360, y1 = my(72), y2 = my(-48);
    return '<svg class="fondo" viewBox="' + x1 + ' ' + y1.toFixed(0) + ' ' + (x2 - x1) + ' ' + (y2 - y1).toFixed(0) + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<path d="' + (S.mapaMini || '') + '" fill="var(--capa-3)" stroke="none"/>' +
      S.acerias.map(function (a, i) { return S.activa('a', i) ? '<circle cx="' + ((a[4] + 180) * 10).toFixed(0) + '" cy="' + my(a[3]).toFixed(0) + '" r="' + (a[6] >= 8 ? 30 : 20) + '" fill="#3C6FE8"/>' : ''; }).join('') + '</svg>';
  };
  function activas() { return S.acerias.filter(function (a, i) { return S.activa('a', i); }).length + ' acerías y ' + (S.minas || []).filter(function (m, i) { return S.activa('m', i); }).length + ' minas'; }

  /* ================= Portada ================= */
  function portada() {
    var reg = S.lee('empresasReg', 'mx');
    var izq = S.cab({ t: 'Industria', s: 'En 2025 el mundo produjo 1 849 millones de toneladas de acero crudo. Más de la mitad, en China.' }) + S.preciosResumen() +
      '<div class="mosaico">' +
      '<a class="mos ancho" href="#/mapa">' + S.miniMapa() + S.ico('mapa', 'ico') + '<span><b>Mapa mundial</b><br><span>' + activas() + '<br>que operan hoy</span></span></a>' +
      '<a class="mos" href="#/industria/plantas">' + S.ico('planta', 'ico') + '<span><b>Plantas y minas</b><br><span>' + S.plantasCuenta() + ' con su detalle</span></span></a>' +
      '<a class="mos" href="#/industria/ranking">' + S.ico('barras', 'ico') + '<span><b>Ranking 2025</b><br><span>Los mayores productores</span></span></a>' +
      '<a class="mos cola" href="#/industria/panorama">' + S.ico('globo', 'ico') + '<span><b>Panorama</b><br><span>México, el mundo y lo que mueve al sector</span></span></a></div>';
    var der = '<h2 class="sec-t" style="margin-top:' + (S.dk ? '6px' : '28px') + '"><span>Empresas</span></h2><div class="seg" id="ereg" role="group" aria-label="Grupo de empresas">' + REGS.map(function (r) { return '<button type="button" data-r="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '</div><div id="elist"></div>' +
      '<p class="peq" style="margin-top:14px">Datos corporativos a ' + esc(S.ind.corte) + '. Producción de acero crudo 2025 según la World Steel Association.</p>';
    return { titulo: 'Industria', cls: 'ancho', html: '<div class="col2"><div>' + izq + '</div><div>' + der + '</div></div>', despues: function (root) {
      function pinta() {
        root.querySelectorAll('#ereg button').forEach(function (b) { b.classList.toggle('on', b.dataset.r === reg); b.setAttribute('aria-pressed', b.dataset.r === reg); });
        root.querySelector('#elist').innerHTML = S.lista(S.empresas.filter(function (e) { return e.reg === reg; }).map(function (e) { return S.fila({ h: '#/industria/' + e.id, t: esc(e.n), s: esc(e.res), m: esc(prodCorto(e)), b: badgeEmp(e) }); }), 'ico');
      }
      root.querySelector('#ereg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; reg = b.dataset.r; S.guarda('empresasReg', reg); pinta(); });
      pinta();
    } };
  }

  /* ================= Ficha de empresa ================= */
  function plantasHtml(e) {
    var ps = S.plantas && S.plantas[e.id]; if (!ps) return null;
    var xs = S.plantasDeEmpresa(e.id), k = 0, n = 0, h = '';
    ps.forEach(function (p) {
      if (typeof p === 'string') { h += (h ? '</div>' : '') + '<h3 class="pl-g">' + esc(p) + '</h3><div class="pl-grid">'; return; }
      if (!h) h = '<div class="pl-grid">';
      var x = xs[k++]; n++;
      var tg = S.plantaTags(p[0] + '. ' + p[2]);
      if (x && x.off && !tg.some(function (t) { return t[1]; })) tg.unshift([x.estTag, 'off']);
      h += '<div class="pl"><div class="h"><b>' + esc(p[0]) + '</b>' + (x ? '<a href="#/industria/plantas/' + x.key + '">Detalle</a>' : '') + '</div><span class="u">' + esc(p[1]) + '</span>' + S.etqs(tg) + '<p>' + p[2] + '</p></div>';
    });
    return { n: n, html: h + '</div><p class="peq" style="margin:10px 2px 0">Sitios principales; la lista no es exhaustiva. ' + S.toca() + ' «Detalle» para ver la planta en el mapa y en Google Maps.</p>' };
  }
  function clientesHtml(id) {
    var c = S.clientes && S.clientes[id]; if (!c) return null;
    return c.seg.map(function (g) {
      return '<div class="cli"><div class="h"><span>' + g[0] + '</span>' + (g[1] ? '<span>' + g[1] + ' de ventas</span>' : '') + '</div>' +
        (g[2].length ? '<div class="nm">' + g[2].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' : '') + '<p>' + g[3] + '</p></div>';
    }).join('') + '<p class="peq" style="margin:10px 2px 0">' + c.nota + '</p>';
  }
  function historia(items) {
    return '<ol class="hist">' + items.map(function (x) {
      var m = /^([^:]{2,30}):\s+([\s\S]+)$/.exec(x);
      return m ? '<li><b>' + m[1] + '</b><span>' + m[2].charAt(0).toUpperCase() + m[2].slice(1) + '</span></li>' : '<li class="uno"><span>' + x + '</span></li>';
    }).join('') + '</ol>';
  }
  function organigrama(id) {
    var o = S.org && S.org[id]; if (!o) return '';
    function nodo(x, j) { var tag = x[4] ? 'a' : 'div'; return '<' + tag + ' class="og-n' + (j ? ' j' : '') + '"' + (x[4] ? ' href="#/industria/' + x[4] + '"' : '') + '><small>' + x[1] + '</small><b>' + x[2] + '</b>' + (x[3] ? '<i>' + x[3] + '</i>' : '') + '</' + tag + '>'; }
    var top = o.n.filter(function (x) { return x[0] !== 'r'; }), rep = o.n.filter(function (x) { return x[0] === 'r'; });
    var h = '<div class="og">' + top.map(function (x, i) { return nodo(x, i > 0); }).join('');
    if (rep.length === 1) h += nodo(rep[0], true); else if (rep.length) h += '<div class="og-g">' + rep.map(function (x) { return nodo(x, false); }).join('') + '</div>';
    return h + '</div><p class="peq" style="margin:8px 2px 0">' + (o.x ? o.x + ' ' : '') + 'Primer nivel a ' + S.orgCorte + '; los cargos cambian.</p>';
  }
  function empresa(e) {
    var r = (S.resumen && S.resumen[e.id]) || [], pl = plantasHtml(e), cli = clientesHtml(e.id), og = organigrama(e.id);
    var nAc = S.acerias.filter(function (a) { return a[7] === e.id; }).length + (S.minas || []).filter(function (m) { return m[6] === e.id; }).length;
    var lab = ['Sede', 'Fundada', 'Acero crudo 2025', 'Ruta', 'Dirige', 'Controla'];
    var datos = lab.map(function (l, i) { return r[i] ? '<div class="dato"><small>' + l + '</small><b>' + r[i] + '</b></div>' : ''; }).join('');
    var secs = [];
    if (pl) secs.push(['plantas', 'Plantas', pl.n, pl.html]);
    if (cli) secs.push(['clientes', 'Clientes', '', cli]);
    if (e.hist.length) secs.push(['historia', 'Historia', '', historia(e.hist)]);
    if (e.lid.length || e.acc.length || og) secs.push(['gente', 'Quién dirige', '', (e.lid.length ? '<h3 class="grupo-t" style="margin-top:0">Dirección</h3>' + S.ul(e.lid) : '') + (e.acc.length ? '<h3 class="grupo-t">Accionistas</h3>' + S.ul(e.acc) : '') + (og ? '<h3 class="grupo-t">Organigrama</h3>' + og : '')]);
    if (e.esp.length) secs.push(['esp', e.reg === 'ca' || e.id === 'otros-mx' ? 'Quiénes son' : 'Especialidad', '', S.ul(e.esp)]);
    if (e.hoy.length) secs.push(['hoy', 'Hoy', '', S.ul(e.hoy)]);
    var h = '<div class="emp-cab"><span class="badge">' + esc(S.iniciales(e.n)) + '</span><div><h2 class="h1">' + esc(e.n) + '</h2><small>' + esc(e.pais || '') + (prodCorto(e) ? ' · ' + esc(prodCorto(e)) + ' en 2025' : '') + '</small></div></div>' +
      '<p class="sub lead" style="margin:0 0 12px">' + e.res + '</p>' + (datos ? '<div class="datos">' + datos + '</div>' : '') +
      (nAc ? '<div class="btns"><a class="btn pri" href="#/mapa/empresa/' + e.id + '">' + S.ico('mapa') + 'Ver en el mapa</a></div>' : '') +
      (secs.length > 1 ? '<nav class="anclas" id="anc">' + secs.map(function (s) { return '<a href="#" data-a="' + s[0] + '">' + s[1] + (s[2] ? ' ' + s[2] : '') + '</a>'; }).join('') + '</nav>' : '') +
      secs.map(function (s) { return '<section class="bloque" id="sec-' + s[0] + '">' + S.sec(s[1] + (s[2] ? ' · ' + s[2] : '')) + s[3] + '</section>'; }).join('') +
      '<p class="peq" style="margin-top:18px">Datos a ' + esc(S.ind.corte) + '.</p>';
    return { titulo: e.n, cls: 'ancho', html: h, item: { t: e.n, s: e.pais || '', tipo: 'Empresa' }, despues: function (root) {
      var anc = root.querySelector('#anc'); if (!anc) return;
      anc.addEventListener('click', function (ev) {
        var a = ev.target.closest('[data-a]'); if (!a) return; ev.preventDefault();
        var s = root.querySelector('#sec-' + a.dataset.a); if (s) try { s.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { s.scrollIntoView(); }
      });
      /* El ancla de la sección que se está leyendo se resalta */
      var links = anc.querySelectorAll('a'), secciones = root.querySelectorAll('section.bloque');
      function marca() {
        var top = (S.dk ? 60 : 110), act = secciones[0];
        for (var i = 0; i < secciones.length; i++) if (secciones[i].getBoundingClientRect().top - top <= 4) act = secciones[i];
        for (var j = 0; j < links.length; j++) {
          var on = 'sec-' + links[j].dataset.a === act.id; links[j].classList.toggle('on', on);
          if (on && !S.dk && anc.scrollWidth > anc.clientWidth) { var x = links[j].offsetLeft - 16; if (Math.abs(anc.scrollLeft - x) > 40) anc.scrollLeft = x; }
        }
      }
      var t = 0; function alMover() { if (!t) t = requestAnimationFrame(function () { t = 0; marca(); }); }
      window.addEventListener('scroll', alMover, { passive: true }); document.getElementById('vista').addEventListener('scroll', alMover, { passive: true });
      S._salir = function () { window.removeEventListener('scroll', alMover); document.getElementById('vista').removeEventListener('scroll', alMover); };
      marca();
    } };
  }

  /* ================= Ranking y panorama ================= */
  function ranking() {
    var max = S.ranking[0][3];
    var h = S.cab({ t: 'Ranking mundial 2025', s: 'Producción de acero crudo, en millones de toneladas. Lista parcial después del lugar 20.' }) + '<div class="barras">' + S.ranking.map(function (r) {
      var tag = r[4] ? 'a' : 'div';
      return '<' + tag + (r[4] ? ' href="#/industria/' + r[4] + '" class="ficha"' : ' class="r"') + '><span class="pos">' + r[0] + '</span><span class="nm"><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small><i style="width:' + Math.max(2, 100 * r[3] / max).toFixed(1) + '%"></i></span><span class="v">' + r[3].toFixed(1) + '</span></' + tag + '>';
    }).join('') + '</div><p class="peq" style="margin-top:12px">Fuente: World Steel Association, World Steel in Figures 2026. Nippon Steel consolida a U.S. Steel desde junio de 2025. Las empresas en naranja tienen ficha.</p>';
    return { titulo: 'Ranking 2025', html: h };
  }
  function panorama() {
    var izq = S.cab({ t: 'Panorama y mercado', s: 'Las cifras del acero en el mundo y en México, y los temas que mueven al sector.' }) +
      S.sec('El mundo en 2025') + S.kv(S.ind.mundo) + S.sec('México') + S.kv(S.ind.mexico);
    var der = '<h2 class="sec-t" style="margin-top:' + (S.dk ? '6px' : '28px') + '"><span>Temas que mueven al sector</span></h2>' + S.ind.temas.map(function (t) { return '<div class="tarjeta"><h3>' + t[0] + '</h3><p class="p2" style="margin:0">' + t[1] + '</p></div>'; }).join('') +
      S.sec('Cómo se gana dinero en acero') + S.ul(['El margen es la diferencia entre el precio del acero y el costo de la carga metálica (mineral y coque, o chatarra) más energía.', 'Es un negocio de costo fijo alto: la utilización de capacidad manda sobre la rentabilidad.', 'Integrarse hacia atrás (minas, chatarra, energía) estabiliza costos; hacia adelante (recubiertos, tubos, centros de servicio) captura valor agregado.', 'Las mini-acerías ajustan producción con rapidez; las integradas sufren más en los ciclos bajos.']) +
      S.lista([S.fila({ h: '#/industria/precios', t: 'Precios del acero y sus insumos', s: 'Rollo caliente, chatarra, mineral, metales, gas y tipo de cambio', b: S.badgeIco('precio') })], 'ico') +
      S.sec('Fuentes') + S.ul(S.ind.fuentes);
    return { titulo: 'Panorama', cls: 'ancho', html: '<div class="col2"><div>' + izq + '</div><div>' + der + '</div></div>' };
  }

  S.V.industria = function (p, q) {
    if (!p[0]) return portada();
    if (p[0] === 'precios') return S.vistaPrecios(q);
    if (p[0] === 'plantas') return S.vistaPlantas(p.slice(1), q);
    if (p[0] === 'ranking') return ranking();
    if (p[0] === 'panorama') return panorama();
    var e = find(S.empresas, p[0]);
    return e ? empresa(e) : null;
  };
})();
