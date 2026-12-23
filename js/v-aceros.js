/* Siderúrgica 2.0 — Aceros: grados, normas, elementos, diagrama hierro-carbono, tratamientos, microestructuras,
   propiedades, familias, designaciones y organismos (antes, las pestañas Química y Normas). */
(function () {
  var esc = S.esc, find = S.buscarEn;
  S.normaNombre = function (n) { return n.cod.indexOf(n.org) === 0 ? n.cod : n.org + ' ' + n.cod; };
  function pts(a, fx, fy) { return a.map(function (p) { return fx(p[0]).toFixed(1) + ' ' + fy(p[1]).toFixed(1); }).join('L'); }
  function colEl(s) { var e = null; S.elementos.forEach(function (x) { if (x.s === s) e = x; }); return e ? S.grupos[e.g][1] : '#8E9BA8'; }
  var ORG = { ASTM: '#f58a2e', EN: '#6aa3d8', JIS: '#ef6b5a', GB: '#a3b2be', NMX: '#7fc8a0', API: '#ffc53d', SAE: '#b9d6e2' };
  function ocol(o) { return ORG[o] || '#8E9BA8'; }
  function badgeOrg(o) { return '<span class="badge" style="background:color-mix(in srgb,' + ocol(o) + ' 20%,var(--capa-2));color:var(--tx);font-size:' + (o.length > 4 ? '.6' : '.68') + 'rem">' + esc(o) + '</span>'; }

  /* Familias para filtrar grados */
  var FAMS = [['carbono', 'Carbono', /carbono|maquinado/i], ['hsla', 'HSLA y AHSS', /hsla|ahss|patinable/i], ['aleado', 'Aleados', /aleado|cr-mo|criog|maraging|manganeso/i],
    ['inox', 'Inoxidables', /inoxidable/i], ['herr', 'Herramienta', /herramienta|r[aá]pido/i], ['otros', 'Eléctricos y hierros', /el[eé]ctrico|hierro/i]];
  function famDe(g) { for (var i = 0; i < FAMS.length; i++) if (FAMS[i][2].test(g.fam)) return FAMS[i][0]; return 'otros'; }
  function badgeNorma(n) { return '<span class="badge cod' + (n.cod.length > 8 ? ' lar' : '') + '" style="--c:' + ocol(n.org) + '"><span><small>' + esc(n.org) + '</small>' + esc(n.cod.replace(/^(EN|GB\/T)\s+/, '').replace(' y ', ', ')) + '</span></span>'; }
  function filaNorma(n, t) { return S.fila({ h: '#/aceros/normas/' + n.id, t: t || esc(n.t), b: badgeNorma(n) }); }
  /* Propiedades de un grado leídas de su texto: solo la primera condición (p. ej. «Laminado en caliente») */
  function num1(re, p) { var m = re.exec(p); if (!m) return null; function k(x) { return x ? +x.replace(/\D/g, '') : null; } var a = k(m[1]), b = k(m[2]); return { lo: a, hi: b || a, r: !!b }; }
  var NUM = '(\\d{1,3}(?:[\\s\u00a0\u202f]\\d{3})+|\\d+)', RAN = '\\s*[≈≥]?\\s*' + NUM + '(?:\\s*–\\s*' + NUM + ')?\\s*';
  var RFY = new RegExp('Fy' + RAN + 'MPa'), RRM = new RegExp('Rm' + RAN + 'MPa'), REL = new RegExp('elongación' + RAN + '%'), RHD = new RegExp(NUM + '(?:–' + NUM + ')?\\s*(HRC|HB)');
  S.propsGrado = function (g) {
    var p = g.p.split(/\.\s+(?=[A-ZÁÉÍÓÚ])/)[0], i = p.indexOf(':'), hd = num1(RHD, p); if (hd) hd.u = RHD.exec(p)[3];
    return { cond: i > 0 && i < 46 ? p.slice(0, i) : '', fy: num1(RFY, p), rm: num1(RRM, p), el: num1(REL, p), hd: hd };
  };
  S.rango = function (v) { return v ? S.miles(v.lo) + (v.r ? '–' + S.miles(v.hi) : '') : '—'; };
  S.famsGrado = function () { return FAMS.map(function (F) { return { id: F[0], t: F[1], g: S.grados.filter(function (g) { return famDe(g) === F[0]; }) }; }); };
  function filaGrado(g, t, extra) {
    var x = S.propsGrado(g), v = x.fy || x.hd || x.rm, u = x.fy ? 'MPa' : x.hd ? x.hd.u : x.rm ? 'MPa Rm' : '';
    var der = extra != null ? '<b class="ex">' + extra + '</b>' : v ? '<b>' + (x.fy ? S.miles(v.lo) : S.rango(v)) + '<u>' + u + '</u></b>' + (x.fy ? '<i><s style="width:' + Math.max(2, Math.min(100, x.fy.lo / 12)).toFixed(0) + '%"></s></i>' : '') : '';
    return '<li><a class="fila" href="#/aceros/grados/' + g.id + '"><span class="tx"><span class="t">' + (t || esc(g.n)) + '</span><span class="s">' + esc(g.fam) + (g.c.C != null ? ', C\u00a0' + g.c.C + '\u00a0%' : '') + '</span></span><span class="gr-b">' + der + '</span><i class="ch"></i></a></li>';
  }

  /* ================= Portada ================= */
  function heroFeC() {
    var X0 = 30, X1 = 350, Y0 = 150, Y1 = 14, CM = 2.14, T0 = 500, T1 = 1600;
    function fx(c) { return X0 + (X1 - X0) * c / CM; }
    function fy(t) { return Y0 - (Y0 - Y1) * (t - T0) / (T1 - T0); }
    function area(a, col, op) { return '<path d="M' + pts(a, fx, fy) + 'Z" fill="' + col + '" fill-opacity="' + op + '"/>'; }
    function linea(a, dash) { return '<path class="lin" d="M' + pts(a, fx, fy) + '"' + (dash ? ' stroke-dasharray="3 3"' : '') + '/>'; }
    function txt(c, t, s, cl, anc) { return '<text x="' + fx(c).toFixed(1) + '" y="' + fy(t).toFixed(1) + '" text-anchor="' + (anc || 'middle') + '"' + (cl ? ' class="' + cl + '"' : '') + '>' + s + '</text>'; }
    var liqC = 1346, g = '';
    g += area([[0, 1600], [CM, 1600], [CM, liqC], [0.53, 1495], [0, 1538]], '#E04A12', 0.4);
    g += area([[0, 1538], [0.53, 1495], [CM, liqC], [CM, 1147], [0.17, 1495], [0.09, 1495]], '#9E2410', 0.3);
    g += area([[0, 1538], [0.09, 1495], [0.17, 1495], [CM, 1147], [0.76, 727], [0, 912]], '#FFC24D', 0.2);
    g += area([[0, 912], [0.76, 727], [0, 727]], '#8FB0DB', 0.18);
    g += area([[0.76, 727], [CM, 1147], [CM, 727]], '#E04A12', 0.14);
    g += area([[0, 727], [0.76, 727], [0.76, 500], [0, 500]], '#3C6FE8', 0.22);
    g += area([[0.76, 727], [CM, 727], [CM, 500], [0.76, 500]], '#3C6FE8', 0.36);
    g += linea([[0, 1538], [0.53, 1495], [CM, liqC]]) + linea([[0, 1538], [0.09, 1495], [0.17, 1495], [CM, 1147]]) +
      linea([[0, 912], [0.76, 727], [CM, 1147]]) + linea([[0, 727], [CM, 727]]) + linea([[0.76, 727], [0.76, 500]], true);
    g += '<circle cx="' + fx(0.76).toFixed(1) + '" cy="' + fy(727).toFixed(1) + '" r="3.2" fill="#FFC24D"/>';
    [600, 900, 1200, 1500].forEach(function (t) { g += '<text x="' + (X0 - 4) + '" y="' + (fy(t) + 3.5).toFixed(1) + '" text-anchor="end" class="ax">' + t + '</text>'; });
    [[0, '0'], [0.5, '0.5'], [1, '1.0'], [1.5, '1.5'], [2, '2.0 % C']].forEach(function (c) { g += '<text x="' + fx(c[0]).toFixed(1) + '" y="' + (Y0 + 12) + '" text-anchor="' + (c[0] ? 'middle' : 'start') + '" class="ax">' + c[1] + '</text>'; });
    g += txt(1.35, 1505, 'Líquido') + txt(0.98, 1010, 'Austenita γ') + txt(0.38, 585, 'Ferrita + perlita', 'sm') + txt(1.45, 585, 'Perlita + cementita', 'sm') + txt(CM - 0.03, 742, '727 °C', 'ax', 'end');
    return '<a class="tarjeta fec" href="#/aceros/fe-c" style="padding:8px 6px 10px"><svg viewBox="0 0 360 166" aria-hidden="true">' + g + '</svg>' +
      '<span class="pf-pie" style="padding:6px 10px 0"><span><b>Diagrama hierro-carbono</b><span class="peq">Interactivo: ' + (S.dk ? 'pasa el cursor' : 'toca o arrastra') + ' para ver la fase a cada temperatura.</span></span><i class="ch"></i></span></a>';
  }
  function elementosGrid(link) {
    var orden = Object.keys(S.grupos), es = S.elementos.slice().sort(function (a, b) { return orden.indexOf(a.g) - orden.indexOf(b.g); });
    return '<div class="etqs" style="margin:0 0 10px">' + orden.map(function (k) { return '<span class="etq"><i style="--c:' + S.grupos[k][1] + '"></i>' + S.grupos[k][0] + '</span>'; }).join('') + '</div>' +
      '<div class="elg">' + es.map(function (e) { return '<a href="#/aceros/elementos/' + e.s + '" style="--c:' + S.grupos[e.g][1] + '"><b>' + e.s + '</b><span>' + esc(e.n) + '</span></a>'; }).join('') + '</div>';
  }
  function portada() {
    var sub = 'El acero es hierro con hasta 2.1 % de carbono. Décimas de punto de otros elementos, y el camino térmico, deciden si será una lata o un riel.';
    var puertas = '<div class="doors"><a href="#/aceros/grados"><b>Grados</b><span>' + S.grados.length + ' aceros: resistencia, química y usos</span>' + S.ico('aceros') + '</a><a href="#/aceros/normas"><b>Normas</b><span>' + S.normas.length + ' normas: ASTM, NMX, API, EN, JIS</span>' + S.ico('doc') + '</a></div>' +
      S.accesos([['#/aceros/comparar', 'comparar', 'Comparar'], ['#/aceros/calcular', 'calcular', 'Calcular'], ['#/aceros/designaciones', 'libro', 'Leer un código']], 'tres');
    var metal = S.sec('Metalurgia') + S.lista([
      S.fila({ h: '#/aceros/fe-c', t: 'Diagrama hierro-carbono', s: 'Fases según carbono y temperatura', b: S.badgeIco('temp') }),
      S.fila({ h: '#/aceros/tratamientos', t: 'Tratamientos térmicos', s: 'Temple, revenido, recocido, normalizado…', m: S.tratamientos.length, b: S.badgeIco('temp') }),
      S.fila({ h: '#/aceros/microestructuras', t: 'Microestructuras', s: 'Ferrita, perlita, bainita, martensita…', m: S.micro.length, b: S.badgeIco('capas') }),
      S.fila({ h: '#/aceros/propiedades', t: 'Propiedades mecánicas', s: 'Qué mide cada una y cómo se endurece el acero', m: S.propiedades.length, b: S.badgeIco('barras') }),
      S.fila({ h: '#/aceros/familias', t: 'Familias de aceros', s: 'Del bajo carbono a los inoxidables', m: S.familias.length, b: S.badgeIco('capas') }),
      S.fila({ h: '#/aceros/elementos', t: 'Elementos de aleación', s: 'Efecto de cada elemento', m: S.elementos.length, b: S.badgeIco('matraz') }),
      S.fila({ h: '#/aceros/organismos', t: 'Organismos', s: 'Quién emite las normas', m: S.orgs.length, b: S.badgeIco('globo') })], 'ico');
    var elem = S.sec('Qué aporta cada elemento') + elementosGrid();
    return { titulo: 'Aceros', cls: 'ancho', html: S.dk ? '<div class="col2"><div>' + S.cab({ t: 'Aceros', s: sub }) + puertas + metal + '</div><div>' + heroFeC() + elem + '</div></div>' : S.cab({ t: 'Aceros' }) + puertas + metal + elem };
  }

  /* ================= Grados ================= */
  function grados(q) {
    var f = q.f || S.lee('gradosFam', '');
    var h = S.cab({ t: 'Grados comunes', s: S.grados.length + ' aceros con su composición nominal, propiedades típicas, usos e índices metalúrgicos.' }) +
      S.fijo('<label class="campo">' + S.ico('buscar') + '<input id="gq" type="search" placeholder="Grado, norma o uso: 1045, inoxidable, resortes" autocomplete="off" enterkeyhint="search" aria-label="Filtrar grados"></label>' +
      '<div class="chips" id="gf"><button type="button" class="chip" data-f="">Todos <small>' + S.grados.length + '</small></button>' + FAMS.map(function (x) {
        var n = S.grados.filter(function (g) { return famDe(g) === x[0]; }).length; return '<button type="button" class="chip" data-f="' + x[0] + '">' + x[1] + ' <small>' + n + '</small></button>';
      }).join('') + '</div>') + '<div id="gl"></div>';
    return { titulo: 'Grados', html: h, despues: function (root) {
      var inp = root.querySelector('#gq'), box = root.querySelector('#gl');
      function pinta() {
        var t = S.norm(inp.value.trim()); S._gq = inp.value;
        root.querySelectorAll('#gf .chip').forEach(function (b) { b.classList.toggle('on', b.dataset.f === f); b.setAttribute('aria-pressed', b.dataset.f === f); });
        var xs = S.grados.filter(function (g) { return (!f || famDe(g) === f) && (t.length < 1 || S.norm(g.n + ' ' + g.std + ' ' + g.fam + ' ' + g.u).indexOf(t) >= 0); });
        box.innerHTML = xs.length ? FAMS.map(function (F) {
          var ys = xs.filter(function (g) { return famDe(g) === F[0]; }), fy = ys.filter(function (g) { return S.propsGrado(g).fy; }).length;
          return ys.length ? '<h3 class="grupo-t col" data-f="' + F[0] + '"><span>' + F[1] + ' · ' + ys.length + '</span><em>' + (fy > ys.length / 2 ? 'Límite elástico' : 'Dureza') + '</em></h3>' + S.lista(ys.map(function (g) { return filaGrado(g, t ? S.resaltar(g.n, inp.value.trim()) : ''); }), 'gl') : '';
        }).join('')
          : '<div class="vacio"><b>Ningún grado coincide</b>Prueba con otra palabra o quita el filtro de familia.</div>';
      }
      inp.value = S._gq || '';
      var cont = root.querySelector('#gf'), fij = root.querySelector('.fij');
      function centra() { var on = cont.querySelector('.on'); if (on && !S.dk) { var x = Math.max(0, on.offsetLeft - 60); if (Math.abs(cont.scrollLeft - x) > 30) cont.scrollLeft = x; } }
      /* Sin filtro, el botón encendido sigue a la familia que se está viendo */
      function sigue() {
        if (f) return;
        var y = fij.getBoundingClientRect().bottom + 12, k = '';
        box.querySelectorAll('.grupo-t').forEach(function (h) { if (h.getBoundingClientRect().top <= y) k = h.dataset.f; });
        cont.querySelectorAll('.chip').forEach(function (b) { b.classList.toggle('on', b.dataset.f === k); }); centra();
      }
      var t = 0; function alMover() { if (!t) t = requestAnimationFrame(function () { t = 0; if (box.isConnected) sigue(); }); }
      window.addEventListener('scroll', alMover, { passive: true }); document.getElementById('vista').addEventListener('scroll', alMover, { passive: true });
      S._salir = function () { window.removeEventListener('scroll', alMover); document.getElementById('vista').removeEventListener('scroll', alMover); };
      inp.addEventListener('input', function () { pinta(); S.alFijo(root); });
      cont.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; f = b.dataset.f; S.guarda('gradosFam', f); pinta(); S.alFijo(root); centra(); });
      pinta(); centra();
    } };
  }
  /* Máximo de cada elemento entre todos los grados, para escalar las barras de composición */
  var MAXEL = null;
  function maxEl(s) {
    if (!MAXEL) { MAXEL = {}; S.grados.forEach(function (g) { Object.keys(g.c).forEach(function (k) { MAXEL[k] = Math.max(MAXEL[k] || 0, +g.c[k] || 0); }); }); }
    return MAXEL[s] || 1;
  }
  function normasDeGrado(g) {
    var tok = g.n.replace(/\(.*?\)/g, ' ').split(/[\s\/,]+/).filter(function (w) { return /\d/.test(w) && w.length >= 3; }).map(S.norm);
    if (!tok.length) return [];
    return S.normas.filter(function (n) {
      var txt = ' ' + S.norm(S.normaNombre(n) + ' ' + n.gr.map(function (x) { return x[0]; }).join(' ') + ' ' + (n.eq || '')).replace(/[^a-z0-9]+/g, ' ') + ' ';
      return tok.some(function (w) { return txt.indexOf(' ' + w.replace(/[^a-z0-9]+/g, ' ').trim() + ' ') >= 0; });
    }).slice(0, 6);
  }
  /* Lo esencial de un grado: resistencia (o dureza) y soldabilidad (o resistencia a picaduras en inoxidables) */
  function esencial(g, ix) {
    var x = S.propsGrado(g), t = [], w = '';
    function dato(l, v, u) { var n = S.rango(v); t.push('<div' + (n.length > 9 ? ' class="lar"' : '') + '><small>' + l + '</small><b>' + n + '<u>' + u + '</u></b></div>'); }
    if (x.fy) dato('Límite elástico', x.fy, 'MPa');
    if (x.rm) dato('Tensión', x.rm, 'MPa');
    if (x.hd && t.length < 2) dato('Dureza', x.hd, x.hd.u);
    if (x.el && t.length === 1) dato('Elongación', x.el, '%');
    var i = ix[0];
    if (i && /^Carbono equivalente/.test(i[0]) && g.fam.indexOf('ctrico') < 0) {   // en aceros eléctricos, con 3 % de silicio, el índice no aplica
      var p = i[2].replace(/^Soldabilidad /, '').split('; ');
      w = '<div class="w"><small>Soldabilidad</small><b class="' + i[3] + '">' + p[0].charAt(0).toUpperCase() + p[0].slice(1) + '<u>CE ' + i[1] + '</u></b>' + (p[1] ? '<span>' + p[1].charAt(0).toUpperCase() + p[1].slice(1) + '</span>' : '') + '</div>';
    } else if (i && i[0] === 'PREN') w = '<div class="w"><small>Resistencia a picaduras</small><b class="' + i[3] + '">' + i[1] + '<u>PREN</u></b><span>' + esc(i[2]) + '</span></div>';
    return (t.length || w ? '<div class="kpi' + (t.length === 1 ? ' uno' : '') + '">' + t.join('') + w + '</div>' : '') + '<p class="uso"><b>Usos.</b> ' + g.u + '</p><p class="peq" style="margin:0 2px">' + g.p + '.</p>';
  }
  function grado(g) {
    var cl = S.clasificar(g.c), ks = Object.keys(g.c), ix = S.indices(g.c, cl), al = S.alertas(g.c, cl);
    var par = S.parecidos(g.c, 4).filter(function (x) { return x.g !== g; });
    var comp = '<div class="comp">' + ks.map(function (k) {
      var v = +g.c[k], w = Math.max(3, Math.min(100, 100 * Math.sqrt(v / maxEl(k))));
      return '<div class="r" style="--c:' + colEl(k) + '"><b>' + k + '</b><span class="bar"><i style="width:' + w.toFixed(0) + '%"></i></span><span>' + v + ' %</span></div>';
    }).join('') + '</div><p class="peq" style="margin:0 2px 6px">% en peso, nominal; el resto es hierro. La barra compara con el grado de la app que más tiene de ese elemento.</p>';
    var izq = S.cab({ ctx: esc(g.fam), t: esc(g.n), s: esc(g.std), acc: '<a class="btn" href="#/aceros/comparar?a=' + g.id + '">' + S.ico('comparar') + 'Comparar</a>' }) + esencial(g, ix) + S.sec('Composición') + comp;
    var der = '<h2 class="sec-t" style="margin-top:' + (S.dk ? '6px' : '28px') + '"><span>Por qué se comporta así</span></h2><div class="tarjeta"><b>' + esc(cl.fam) + '</b><p class="p2" style="margin:4px 0 0">' + cl.why + '</p></div>';
    if (ix.length) der += S.sec('Índices metalúrgicos') + '<div class="idx">' + ix.map(function (x) { return '<div class="ix ' + (x[3] || '') + '"><small>' + esc(x[0]) + '</small><b>' + esc(x[1]) + '</b>' + (x[2] ? '<span>' + esc(x[2]) + '</span>' : '') + '</div>'; }).join('') + '</div>' +
      '<p class="peq" style="margin:0 2px">Correlaciones empíricas con la composición nominal: orientan, no sustituyen un ensayo.</p>';
    if (al.length) der += S.sec('Qué vigilar') + al.map(function (a) { return '<div class="aviso"><p>' + esc(a) + '</p></div>'; }).join('');
    var ns = normasDeGrado(g);
    if (ns.length) der += S.sec('Normas relacionadas') + S.lista(ns.map(function (n) { return filaNorma(n); }), 'nl');
    if (par.length) der += S.sec('Grados parecidos') + S.lista(par.slice(0, 3).map(function (x) { return filaGrado(x.g, '', x.sim + '\u00a0% similar'); }), 'gl') +
      '<p class="peq" style="margin:8px 2px 0">Por distancia entre composiciones; no implica que sean intercambiables.</p>';
    return { titulo: g.n, cls: 'ancho', html: '<div class="col2"><div>' + izq + '</div><div>' + der + '</div></div>', item: { t: g.n, s: g.fam, tipo: 'Grado' } };
  }

  /* ================= Normas ================= */
  var EQ = [
    ['ASTM', [['astm-a36', 'A36', 'A36'], ['astm-a572', 'Grado 50', 'A572-50'], ['astm-a572', 'Grado 65', 'A572-65'], ['astm-a514', 'A514', 'A514']]],
    ['EN', [['en-en-10025', 'S235', 'S235'], ['en-en-10025', 'S275', 'S275'], ['en-en-10025', 'S355', 'S355'], ['en-en-10025', 'S460', 'S460'], ['en-en-10025', 'S690Q', 'S690Q']]],
    ['JIS', [['jis-g-3101', 'SS400', 'SS400'], ['jis-g-3101', 'SS490', 'SS490'], ['jis-g-3101', 'SS540', 'SS540']]],
    ['GB', [['gb-gb-t-700-y-1591', 'Q235', 'Q235'], ['gb-gb-t-700-y-1591', 'Q355', 'Q355']]],
    ['NMX', [['nmx-b-254', 'B-254', 'B-254'], ['nmx-b-284', 'Grado 345', 'B-284 345'], ['nmx-b-284', 'Grado 450', 'B-284 450']]]];
  function fyDe(id, gr) {
    var n = find(S.normas, id); if (!n) return 0;
    for (var i = 0; i < n.gr.length; i++) if (n.gr[i][0] === gr) { var m = String(n.gr[i][1]).replace(/\s/g, '').match(/\d+/); return m ? +m[0] : 0; }
    return 0;
  }
  /* Equivalencias estructurales: límite elástico mínimo por sistema, en columnas */
  function equivalencias() {
    var V0 = 205, VA = 480, VB = 665, V1 = 715, K = 0.55, GAP = 26, PAD = 12, H = (VA - V0 + V1 - VB) * K + GAP + 2 * PAD, n = EQ.length;
    function top(v) { return v >= VB ? PAD + (V1 - v) * K : PAD + (V1 - VB) * K + GAP + (VA - Math.min(v, VA)) * K; }
    var h = '<div class="eqv-h">' + EQ.map(function (c) { return '<b style="color:' + ocol(c[0]) + '">' + c[0] + '</b>'; }).join('') + '</div><div class="eqv" style="height:' + H + 'px">';
    [250, 350, 450, 690].forEach(function (v) { h += '<i class="eqv-gl" style="top:' + top(v) + 'px"></i><em style="top:' + top(v) + 'px">' + v + '</em>'; });
    h += '<i class="eqv-cut" style="top:' + (PAD + (V1 - VB) * K + GAP / 2) + 'px"></i>';
    EQ.forEach(function (c, i) {
      var chips = c[1].map(function (x) { return { x: x, v: fyDe(x[0], x[1]) }; }).filter(function (o) { return o.v; }).sort(function (a, b) { return b.v - a.v; }), last = -1e9;
      chips.forEach(function (o) { var t = Math.max(top(o.v), last + 22); o.t = t; last = t; });
      h += chips.map(function (o) {
        return '<a class="eqv-c" href="#/aceros/normas/' + o.x[0] + '" style="top:' + o.t + 'px;left:calc(30px + (100% - 30px) * ' + i + ' / ' + n + ');width:calc((100% - 30px) / ' + n + ' - 5px);--c:' + ocol(c[0]) + '" aria-label="' + esc(c[0] + ' ' + o.x[2] + ', ' + o.v + ' MPa') + '">' + esc(o.x[2]) + '</a>';
      }).join('');
    });
    return '<div class="tarjeta"><b>Equivalencias estructurales</b><p class="peq" style="margin:2px 0 10px">Límite elástico mínimo, MPa. ' + S.toca() + ' un grado para abrir su norma. Mismo nivel no significa sustituible: compara química, espesor y pruebas.</p>' + h + '</div></div>';
  }
  function normas(q) {
    var cnt = {}; S.normas.forEach(function (n) { cnt[n.org] = (cnt[n.org] || 0) + 1; });
    var orgs = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }), o = q.org != null ? q.org : (S._nf || '');
    var izq = S.cab({ t: 'Normas', s: 'Una norma fija qué debe cumplir el producto: química, propiedades, tolerancias y pruebas. ' + S.normas.length + ' normas de ' + orgs.length + ' organismos.' }) +
      S.fijo('<label class="campo">' + S.ico('buscar') + '<input id="nq" type="search" placeholder="Código, grado o uso: A572, S355, tubería" autocomplete="off" enterkeyhint="search" aria-label="Filtrar normas"></label>' +
      '<div class="chips" id="nf"><button type="button" class="chip" data-o="">Todas <small>' + S.normas.length + '</small></button>' + orgs.map(function (x) { return '<button type="button" class="chip" data-o="' + x + '"><i style="width:8px;height:8px;border-radius:50%;background:' + ocol(x) + '"></i>' + x + ' <small>' + cnt[x] + '</small></button>'; }).join('') + '</div>') + '<div id="nl"></div>';
    var der = (S.dk ? '' : S.sec('Equivalencias')) + equivalencias() + S.lista([
      S.fila({ h: '#/aceros/designaciones', t: 'Cómo leer una designación', s: 'Qué significa cada número de SAE, ASTM, EN y JIS', b: S.badgeIco('libro') }),
      S.fila({ h: '#/aceros/organismos', t: 'Organismos', s: 'Quién emite cada norma', b: S.badgeIco('globo') })], 'ico');
    return { titulo: 'Normas', cls: 'ancho', html: S.dk ? '<div class="col2"><div>' + izq + '</div><div class="fijo">' + der + '</div></div>' : izq + der, despues: function (root) {
      var inp = root.querySelector('#nq'), box = root.querySelector('#nl');
      function pinta() {
        var t = S.norm(inp.value.trim()), out = '';
        S._nf = o; S._nq = inp.value;
        root.querySelectorAll('#nf .chip').forEach(function (b) { b.classList.toggle('on', b.dataset.o === o); });
        S.normaCats.forEach(function (c) {
          var ns = S.normas.filter(function (n) { return n.cat === c && (!o || n.org === o) && (!t || S.norm(S.normaNombre(n) + ' ' + n.t + ' ' + n.usos + ' ' + (n.eq || '') + ' ' + n.gr.map(function (g) { return g[0]; }).join(' ')).indexOf(t) >= 0); });
          if (ns.length) out += '<h3 class="grupo-t">' + esc(c) + ' · ' + ns.length + '</h3>' + S.lista(ns.map(function (n) { return filaNorma(n, t ? S.resaltar(n.t, inp.value.trim()) : ''); }), 'nl');
        });
        box.innerHTML = out || '<div class="vacio"><b>Ninguna norma coincide</b>Prueba con otro código o quita el filtro.</div>';
      }
      inp.value = S._nq || '';
      inp.addEventListener('input', function () { pinta(); S.alFijo(root); });
      root.querySelector('#nf').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; o = b.dataset.o; pinta(); S.alFijo(root); });
      pinta();
    } };
  }
  function norma(n) {
    var org = find(S.orgs, n.org);
    var izq = S.cab({ ctx: esc(n.cat) + ' · ' + esc(n.org), c: ocol(n.org), t: esc(S.normaNombre(n)), s: esc(n.t) }) + S.sec('Alcance') + '<p>' + n.alc + '</p>';
    if (n.gr.length) izq += S.sec('Grados y resistencia mínima') + '<div class="scroll"><table class="tb"><tr><th>Grado</th><th class="n">Fy, MPa</th><th class="n">Rm, MPa</th><th>Nota</th></tr>' +
      n.gr.map(function (g) { return '<tr><td><b>' + g[0] + '</b></td><td class="n">' + g[1] + '</td><td class="n">' + g[2] + '</td><td>' + g[3] + '</td></tr>'; }).join('') + '</table></div>' +
      '<p class="peq">Fy: límite elástico. Rm: resistencia a la tensión. Valores mínimos o rangos; dependen del espesor y de la edición.</p>';
    var der = (n.cl && n.cl.length ? '<h2 class="sec-t" style="margin-top:' + (S.dk ? '6px' : '28px') + '"><span>Qué hay que saber</span></h2>' + S.ul(n.cl) : '') + (n.x || '') +
      S.sec('Usos') + '<p>' + n.usos + '</p>' +
      (n.eq ? S.sec('Equivalentes y afines') + '<p>' + n.eq + '</p><p class="peq">Las equivalencias son aproximadas: nunca sustituyas sin comparar química, propiedades y pruebas.</p>' : '') +
      (org ? '<div class="tarjeta" style="margin-top:18px"><b>' + esc(org.n) + '</b><p class="p2" style="margin:4px 0 0">' + org.d + '</p></div>' : '');
    var mismas = S.normas.filter(function (x) { return x !== n && x.cat === n.cat; }).slice(0, 5);
    if (mismas.length) der += S.sec('Más normas de ' + esc(n.cat.toLowerCase())) + S.lista(mismas.map(function (x) { return filaNorma(x); }), 'nl');
    return { titulo: S.normaNombre(n), cls: 'ancho', html: '<div class="col2"><div>' + izq + '</div><div>' + der + '</div></div>', item: { t: S.normaNombre(n), s: n.t, tipo: 'Norma' } };
  }

  /* ================= Elementos ================= */
  function elementos() {
    return { titulo: 'Elementos', html: S.cab({ t: 'Elementos de aleación', s: 'Lo que aporta cada elemento al acero. ' + S.toca() + ' uno para ver sus efectos y los grados donde destaca.' }) + elementosGrid() };
  }
  function elemento(e) {
    var con = S.grados.filter(function (g) { return (g.c[e.s] || 0) > 0 && ['P', 'S', 'Al', 'Si', 'Mn', 'C'].indexOf(e.s) < 0; }).sort(function (a, b) { return b.c[e.s] - a.c[e.s]; }).slice(0, 6);
    var c = S.grupos[e.g][1];
    var h = '<div class="emp-cab"><span class="badge el" style="--c:' + c + ';width:64px;height:64px;font-size:1.7rem;border-radius:0;">' + e.s + '</span><div><p class="ctx" style="margin:0 0 2px;font:600 .82rem var(--txt);color:var(--tx-2)">' + S.grupos[e.g][0] + '</p><h2 class="h1">' + esc(e.n) + '</h2></div></div>' +
      '<p class="sub lead">' + e.res + '</p><div class="datos" style="margin-top:12px"><div class="dato ancho"><small>Contenido típico</small><b>' + e.rango + '</b></div></div>' +
      S.sec('Efectos') + S.ul(e.ef) + (e.nota ? '<div class="aviso"><p>' + e.nota + '</p></div>' : '') +
      (con.length ? S.sec('Grados donde destaca') + S.lista(con.map(function (g) { return filaGrado(g, '', g.c[e.s] + '\u00a0% ' + e.s); }), 'gl') : '');
    return { titulo: e.n, html: h, item: { t: e.n + ' (' + e.s + ')', s: S.grupos[e.g][0], tipo: 'Elemento' } };
  }

  /* ================= Diagrama hierro-carbono ================= */
  var X0 = 34, X1 = 350, FY0 = 232, FY1 = 14, CMAX = 5, TMIN = 400, TMAX = 1600;
  function fpx(c) { return X0 + (X1 - X0) * c / CMAX; }
  function fpy(t) { return FY0 - (FY0 - FY1) * (t - TMIN) / (TMAX - TMIN); }
  function P(c, t) { return fpx(c).toFixed(1) + ' ' + fpy(t).toFixed(1); }
  function liq(c) { return c <= 0.53 ? 1538 - 43 * c / 0.53 : c <= 4.3 ? 1495 - 348 * (c - 0.53) / 3.77 : 1147 + 44.3 * (c - 4.3); }
  function sol(c) { return c <= 0.09 ? 1538 - 43 * c / 0.09 : c <= 0.17 ? 1495 : c <= 2.14 ? 1495 - 348 * (c - 0.17) / 1.97 : 1147; }
  function a3(c) { return 912 - 185 * c / 0.76; }
  function acm(c) { return 727 + 420 * (c - 0.76) / 1.38; }
  S.fase = function (c, t) {
    if (t >= liq(c)) return ['Líquido', 'Todo el metal está fundido. En la acería se trabaja 15–30 °C arriba de esta línea para colar.'];
    if (t > sol(c)) {
      if (c < 0.53 && t > 1495) return ['Líquido + ferrita δ', 'Empieza la solidificación como ferrita delta. A 1 495 °C ocurre la reacción peritéctica.'];
      if (c <= 4.3) return ['Líquido + austenita', 'Crecen dendritas de austenita dentro del líquido. Es el rango de solidificación en la colada continua.'];
      return ['Líquido + cementita', 'Hierros hipereutécticos: la cementita primaria solidifica primero.'];
    }
    if (t > 727) {
      if (c <= 0.76) {
        if (t > 1394 && c < 0.09 * (t - 1394) / 101) return ['Ferrita δ', 'Hierro cúbico centrado en el cuerpo de alta temperatura.'];
        if (t >= a3(c)) return ['Austenita', 'Una sola fase que disuelve todo el carbono. Es la zona de laminación en caliente y de austenizado para temple.'];
        if (c <= 0.022 * (912 - t) / 185) return ['Ferrita', 'Hierro casi puro, blando y magnético.'];
        return ['Ferrita + austenita', 'Zona intercrítica. Recocer aquí y enfriar rápido produce aceros doble fase.'];
      }
      if (c <= 2.14) {
        if (t >= acm(c)) return ['Austenita', 'Una sola fase que disuelve todo el carbono.'];
        return ['Austenita + cementita', 'La cementita precipita en los límites de grano de la austenita. Aceros hipereutectoides.'];
      }
      return ['Austenita + cementita (ledeburita)', 'Hierro fundido blanco entre el eutéctico y el eutectoide.'];
    }
    if (c <= 0.02) return ['Ferrita', 'Hierro casi puro: muy blando y dúctil. Aceros IF y de ultra bajo carbono.'];
    if (c < 0.74) { var p = Math.round(100 * (c - 0.022) / (0.76 - 0.022)); return ['Ferrita + perlita', 'Acero hipoeutectoide. Por regla de la palanca: ≈ ' + p + ' % de perlita y ' + (100 - p) + ' % de ferrita. Más perlita, más resistencia.']; }
    if (c <= 0.78) return ['Perlita', 'Composición eutectoide: 100 % perlita. Rieles y alambre de alta resistencia.'];
    if (c <= 2.14) { var q = Math.round(100 * (6.67 - c) / (6.67 - 0.76)); return ['Perlita + cementita', 'Acero hipereutectoide: ≈ ' + q + ' % de perlita con red de cementita. Herramientas y rodamientos.']; }
    return ['Perlita + cementita (ledeburita transformada)', 'Hierro fundido blanco. Con silicio alto el carbono saldría como grafito: hierro gris o nodular.'];
  };
  var MARCAS = [['IF', 0.003], ['1018', 0.18], ['1045', 0.45], ['1080', 0.8], ['52100', 1.0], ['D2', 1.5], ['Gris', 3.4]];
  function fec() {
    var g = '';
    g += '<path d="M' + P(0, 912) + 'L' + P(0, 1394) + 'L' + P(0.17, 1495) + 'L' + P(2.14, 1147) + 'L' + P(0.76, 727) + 'Z" fill="#E04A12" opacity=".18"/>';
    g += '<path d="M' + P(0, 1538) + 'L' + P(0.53, 1495) + 'L' + P(4.3, 1147) + 'L' + P(5, 1178) + 'L' + P(5, 1600) + 'L' + P(0, 1600) + 'Z" fill="#FFC24D" opacity=".16"/>';
    g += '<rect x="' + fpx(0) + '" y="' + fpy(727) + '" width="' + (fpx(2.14) - fpx(0)) + '" height="' + (fpy(400) - fpy(727)) + '" fill="#3C6FE8" opacity=".14"/>';
    [400, 600, 800, 1000, 1200, 1400, 1600].forEach(function (t) { g += '<path class="gr" d="M' + X0 + ' ' + fpy(t).toFixed(1) + 'H' + X1 + '"/><text class="ax" x="' + (X0 - 4) + '" y="' + (fpy(t) + 3).toFixed(1) + '" text-anchor="end">' + t + '</text>'; });
    [0, 1, 2, 3, 4, 5].forEach(function (c) { g += '<path class="gr" d="M' + fpx(c).toFixed(1) + ' ' + FY0 + 'V' + FY1 + '"/><text class="ax" x="' + fpx(c).toFixed(1) + '" y="' + (FY0 + 11) + '" text-anchor="middle">' + c + '</text>'; });
    g += '<text class="ax" x="' + X1 + '" y="' + (FY0 + 22) + '" text-anchor="end">% de carbono en peso</text><text class="ax" x="4" y="10">°C</text>';
    g += '<path class="lin" d="M' + P(0, 1538) + 'L' + P(0.53, 1495) + 'L' + P(4.3, 1147) + 'L' + P(5, 1178) + '"/>';
    g += '<path class="lin" d="M' + P(0, 1538) + 'L' + P(0.09, 1495) + 'L' + P(0.53, 1495) + 'M' + P(0.09, 1495) + 'L' + P(0, 1394) + 'L' + P(0.17, 1495) + 'L' + P(2.14, 1147) + 'L' + P(5, 1147) + '"/>';
    g += '<path class="lin" d="M' + P(0, 912) + 'L' + P(0.76, 727) + 'L' + P(2.14, 1147) + 'M' + P(0, 912) + 'L' + P(0.022, 727) + 'L' + P(0.008, 400) + 'M' + P(0.022, 727) + 'L' + P(5, 727) + '"/>';
    g += '<path d="M' + P(2.14, 1147) + 'V' + FY0 + 'M' + P(0.76, 727) + 'V' + FY0 + 'M' + P(4.3, 1147) + 'V' + FY0 + '" class="gr" stroke-dasharray="3 3"/>';
    function T(c, t, s) { return '<text x="' + fpx(c).toFixed(1) + '" y="' + fpy(t).toFixed(1) + '" text-anchor="middle">' + s + '</text>'; }
    g += T(3.2, 1440, 'Líquido') + T(0.95, 1080, 'Austenita γ') + T(1.9, 1290, 'L + γ') + T(3.3, 930, 'γ + Fe₃C') + T(1.25, 560, 'Perlita + Fe₃C') + T(3.5, 560, 'Hierros fundidos') + T(0.4, 520, 'α + P');
    g += '<text x="' + (fpx(5) - 2) + '" y="' + (fpy(727) - 4) + '" text-anchor="end" class="ax">A₁ 727 °C</text><text x="' + (fpx(5) - 2) + '" y="' + (fpy(1147) + 11) + '" text-anchor="end" class="ax">1 147 °C</text>';
    g += '<text x="' + fpx(1.07) + '" y="' + (FY1 + 9) + '" text-anchor="middle" class="ax">Aceros</text><text x="' + fpx(3.6) + '" y="' + (FY1 + 9) + '" text-anchor="middle" class="ax">Hierros fundidos</text>';
    g += '<g><path id="fecx" fill="none" stroke="var(--acento)" stroke-width="1" stroke-dasharray="2 3" d=""/><circle id="fecdot" r="6" fill="var(--acento)" stroke="var(--capa)" stroke-width="2"/></g>';
    var dia = '<div class="fec"><svg viewBox="0 0 360 258" id="fecsvg" role="img" aria-label="Diagrama hierro-carbono">' + g + '</svg></div>';
    var izq = S.cab({ t: 'Diagrama hierro-carbono', s: (S.dk ? 'Pasa el cursor sobre el diagrama, o haz clic,' : 'Toca o arrastra sobre el diagrama') + ' para ver qué fases existen a cada composición y temperatura.' }) + dia +
      '<div class="fec-out" id="fecout" aria-live="polite"></div><h3 class="grupo-t">Ir al carbono de un grado</h3><div class="chips" id="fecm">' + MARCAS.map(function (m) { return '<button type="button" class="chip" data-c="' + m[1] + '">' + m[0] + ' <small>' + m[1] + ' %</small></button>'; }).join('') + '</div>';
    var der = '<h2 class="sec-t" style="margin-top:' + (S.dk ? '6px' : '28px') + '"><span>Puntos clave</span></h2>' + S.kv([['Eutectoide', '0.76 % C, 727 °C: austenita → perlita'], ['Límite acero / hierro fundido', '2.14 % C: máxima solubilidad en austenita'], ['Eutéctico', '4.3 % C, 1 147 °C: líquido → austenita + cementita'], ['Peritéctico', '0.17 % C, 1 495 °C: líquido + δ → austenita'], ['A₃ del hierro puro', '912 °C: ferrita ↔ austenita'], ['Fusión del hierro', '1 538 °C']]) +
      S.sec('Cómo leerlo') + S.ul(['El diagrama describe el equilibrio: enfriamiento lento. Al templar aparecen martensita y bainita, que no están en él.', 'A₁ y A₃ son las temperaturas críticas. Los aleantes las mueven: Ni y Mn las bajan; Cr, Mo y Si las suben.', 'El carbono de un acero comercial casi siempre es menor a 1 %: la esquina izquierda es la que importa en la siderurgia.', 'Líneas simplificadas con tramos rectos entre los puntos invariantes.']) +
      S.lista([S.fila({ h: '#/aceros/tratamientos', t: 'Tratamientos térmicos', s: 'Cómo se usa el diagrama para templar, revenir o recocer', b: S.badgeIco('temp') }), S.fila({ h: '#/aceros/microestructuras', t: 'Microestructuras', s: 'Qué es cada fase y qué aporta', b: S.badgeIco('capas') })], 'ico');
    return { titulo: 'Diagrama Fe-C', cls: 'ancho', html: '<div class="col2"><div class="fijo">' + izq + '</div><div>' + der + '</div></div>', item: { t: 'Diagrama hierro-carbono', s: 'Fases según carbono y temperatura', tipo: 'Página' }, despues: function (root) {
      var svg = root.querySelector('#fecsvg'), out = root.querySelector('#fecout'), C0 = 0.4, T00 = 850;
      function set(c, t) {
        c = Math.min(CMAX, Math.max(0, c)); t = Math.min(TMAX, Math.max(TMIN, t)); C0 = c; T00 = t;
        var f = S.fase(c, t), x = fpx(c), y = fpy(t);
        svg.querySelector('#fecdot').setAttribute('cx', x); svg.querySelector('#fecdot').setAttribute('cy', y);
        svg.querySelector('#fecx').setAttribute('d', 'M' + x + ' ' + FY0 + 'V' + y + 'H' + X0);
        out.innerHTML = '<small>' + c.toFixed(2) + ' % C a ' + S.miles(Math.round(t / 5) * 5) + ' °C</small><b>' + f[0] + '</b><p>' + f[1] + '</p>';
      }
      function ev(e) { var f = S.localFrac(svg, e.clientX, e.clientY); set((f[0] * 360 - X0) / (X1 - X0) * CMAX, TMIN + (FY0 - f[1] * 258) / (FY0 - FY1) * (TMAX - TMIN)); }
      var down = false;
      svg.addEventListener('pointerdown', function (e) { down = true; try { svg.setPointerCapture(e.pointerId); } catch (x) {} ev(e); });
      svg.addEventListener('pointermove', function (e) { if (down || e.pointerType === 'mouse') ev(e); });
      svg.addEventListener('pointerup', function () { down = false; });
      svg.addEventListener('pointercancel', function () { down = false; });
      root.querySelector('#fecm').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) set(+b.dataset.c, T00); });
      set(C0, T00);
    } };
  }

  /* ================= Metalurgia ================= */
  function ciclos() {
    function y(t) { return (160 - t * 0.15).toFixed(1); }
    var R = '#3C6FE8', N = '#0E9A8C', T = '#E04A12';
    var g = '<path class="gr" d="M30 ' + y(727) + 'H352" stroke-dasharray="3 3"/><text x="352" y="' + (y(727) - 4) + '" text-anchor="end" class="ax">A₁ 727 °C</text>' +
      '<path class="lin" d="M14 ' + y(25) + 'L62 ' + y(850) + 'H112" stroke-width="2.4"/>' +
      '<text x="87" y="' + (y(850) - 6) + '" text-anchor="middle" class="sm">Austenizado 850 °C</text>' +
      '<path d="M112 ' + y(850) + 'C205 ' + y(830) + ' 290 ' + y(620) + ' 352 ' + y(300) + '" fill="none" stroke="' + R + '" stroke-width="2.4"/>' +
      '<path d="M112 ' + y(850) + 'C150 ' + y(640) + ' 185 ' + y(130) + ' 300 ' + y(60) + '" fill="none" stroke="' + N + '" stroke-width="2.4"/>' +
      '<path d="M112 ' + y(850) + 'C117 ' + y(420) + ' 121 ' + y(80) + ' 140 ' + y(30) + 'H160L186 ' + y(550) + 'H236C254 ' + y(250) + ' 280 ' + y(60) + ' 330 ' + y(30) + '" fill="none" stroke="' + T + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<text x="211" y="' + (y(550) - 6) + '" text-anchor="middle" class="sm">Revenido 550 °C</text>' +
      '<path class="gr" d="M14 ' + y(0) + 'H352"/><text x="352" y="' + (+y(0) + 12) + '" text-anchor="end" class="ax">tiempo, sin escala</text>';
    var ley = [[R, 'Recocido, en horno', 'perlita gruesa: blando y maquinable'], [N, 'Normalizado, al aire', 'perlita fina: grano afinado'], [T, 'Temple y revenido', 'martensita revenida: duro y tenaz']];
    return '<div class="tarjeta fec"><b style="display:block;padding:4px 8px 0">La misma química, tres aceros</b><p class="peq" style="margin:2px 8px 6px">Según cómo se enfría desde la austenita.</p><svg viewBox="0 0 360 176" aria-hidden="true">' + g + '</svg>' +
      '<ul class="lista" style="background:none">' + ley.map(function (l) { return '<li><div class="fila" style="min-height:40px;padding:6px 8px"><i style="width:16px;height:4px;border-radius:0;flex:none;background:' + l[0] + '"></i><span class="tx"><span class="t">' + l[1] + '</span><span class="s">' + l[2] + '</span></span></div></li>'; }).join('') + '</ul></div>';
  }
  var BAN = [
    ['IF', 260, 380, 38, 50, 'c', -14, 0], ['Suave', 270, 420, 28, 42, 'c', 0, 4], ['HSLA', 400, 650, 16, 30, 'c', 0, 0],
    ['DP', 500, 1200, 8, 28, 'a', 22, 4], ['TRIP', 600, 1000, 20, 34, 'a', 0, -2], ['CP', 800, 1250, 6, 14, 'a', 18, 2],
    ['Martensítico', 1000, 1750, 2, 9, 'a', 10, 2], ['TWIP', 850, 1150, 48, 64, 'u', 0, 0], ['Inox. austenítico', 500, 780, 40, 60, 'u', 0, 0]];
  var BCOL = { c: ['#3C6FE8', 'Convencionales'], a: ['#E04A12', 'Avanzados (AHSS)'], u: ['#0E9A8C', 'Austeníticos'] };
  function banana() {
    var X0b = 34, X1b = 352, Y0b = 160, Y1b = 10, R0 = 200, R1 = 1800, E1 = 70;
    function fx(r) { return X0b + (X1b - X0b) * (r - R0) / (R1 - R0); }
    function fy(e) { return Y0b - (Y0b - Y1b) * e / E1; }
    var g = '';
    [0, 20, 40, 60].forEach(function (e) { g += '<path class="gr" d="M' + X0b + ' ' + fy(e).toFixed(1) + 'H' + X1b + '"/><text x="' + (X0b - 4) + '" y="' + (fy(e) + 3.5).toFixed(1) + '" text-anchor="end" class="ax">' + e + '</text>'; });
    [400, 800, 1200, 1600].forEach(function (r) { g += '<text x="' + fx(r).toFixed(1) + '" y="' + (Y0b + 12) + '" text-anchor="middle" class="ax">' + r + '</text>'; });
    g += '<text x="' + X1b + '" y="' + (Y0b + 24) + '" text-anchor="end" class="ax">resistencia a la tensión, MPa</text><text x="' + (X0b + 2) + '" y="' + (Y1b + 2) + '" class="ax">elongación, %</text>';
    BAN.forEach(function (b) {
      var cx = (fx(b[1]) + fx(b[2])) / 2, cy = (fy(b[3]) + fy(b[4])) / 2, rx = (fx(b[2]) - fx(b[1])) / 2, ry = (fy(b[3]) - fy(b[4])) / 2, c = BCOL[b[5]][0];
      g += '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="' + c + '" fill-opacity=".2" stroke="' + c + '" stroke-opacity=".85" stroke-width="1.2"/>';
    });
    BAN.forEach(function (b) { g += '<text x="' + ((fx(b[1]) + fx(b[2])) / 2 + b[6]).toFixed(1) + '" y="' + ((fy(b[3]) + fy(b[4])) / 2 + 3.5 + b[7]).toFixed(1) + '" text-anchor="middle" class="sm">' + b[0] + '</text>'; });
    return '<div class="tarjeta fec"><b style="display:block;padding:4px 8px 0">Resistencia contra ductilidad</b><p class="peq" style="margin:2px 8px 6px">Lámina para autos: al subir la resistencia se pierde elongación, salvo en los aceros que transforman o maclan al deformarse.</p>' +
      '<svg viewBox="0 0 360 188" aria-hidden="true">' + g + '</svg><div class="etqs" style="padding:0 8px 4px">' + Object.keys(BCOL).map(function (k) { return '<span class="etq"><i style="--c:' + BCOL[k][0] + '"></i>' + BCOL[k][1] + '</span>'; }).join('') + '</div></div>';
  }
  function tarjetas(arr) { return arr.map(function (x) { return '<div class="tarjeta"><h3>' + x.t + '</h3><p>' + x.d + '</p>' + (x.p ? '<p class="peq" style="margin:0">' + x.p + '</p>' : '') + '</div>'; }).join(''); }
  function tratamientos() {
    return { titulo: 'Tratamientos térmicos', html: S.cab({ t: 'Tratamientos térmicos', s: 'Calentar y enfriar de forma controlada cambia la microestructura sin cambiar la química.' }) + ciclos() + tarjetas(S.tratamientos) +
      S.lista([S.fila({ h: '#/aceros/fe-c', t: 'Diagrama hierro-carbono', s: 'Las temperaturas críticas de cada tratamiento', b: S.badgeIco('temp') })], 'ico') };
  }
  function micro() { return { titulo: 'Microestructuras', html: S.cab({ t: 'Microestructuras', s: 'Las fases que forman el acero y lo que aporta cada una.' }) + tarjetas(S.micro) }; }
  function propiedades() {
    return { titulo: 'Propiedades', html: S.cab({ t: 'Propiedades mecánicas', s: 'Qué mide cada propiedad y por qué importa.' }) + banana() +
      S.propiedades.map(function (x) { return '<div class="tarjeta"><h3>' + x[0] + '</h3><p style="margin:0">' + x[1] + '</p></div>'; }).join('') +
      S.sec('Cómo se endurece un acero') + S.ul(['<b>Solución sólida:</b> átomos de C, Mn, Si o P distorsionan la red.', '<b>Afino de grano:</b> el único mecanismo que sube resistencia y tenacidad a la vez.', '<b>Precipitación:</b> carbonitruros finos de Nb, V y Ti frenan las dislocaciones.', '<b>Deformación en frío:</b> más dislocaciones; se pierde ductilidad.', '<b>Transformación:</b> perlita, bainita o martensita según la velocidad de enfriamiento.']) };
  }
  function familias() {
    return { titulo: 'Familias de aceros', html: S.cab({ t: 'Familias de aceros', s: 'Se conocen más de 3 500 grados. Casi todos caben en estas familias.' }) +
      S.familias.map(function (f) { return '<div class="tarjeta"><h3>' + f.t + '</h3><p>' + f.d + '</p>' + S.ul(f.it) + '</div>'; }).join('') +
      S.lista([S.fila({ h: '#/aceros/grados', t: 'Ver los grados', s: 'Filtra por familia', b: S.badgeIco('aceros') })], 'ico') };
  }
  function designaciones(i) {
    if (i != null && S.sistemas[+i]) { var s = S.sistemas[+i]; return { titulo: s.t, html: S.cab({ ctx: 'Cómo leer una designación', t: esc(s.t) }) + s.h, item: { t: s.t, s: 'Designación', tipo: 'Designación' } }; }
    return { titulo: 'Designaciones', html: S.cab({ t: 'Cómo leer una designación', s: 'Cada sistema codifica algo distinto: química, resistencia o uso.' }) +
      '<div class="tarjeta" style="display:flex;align-items:center;gap:16px"><span style="font:600 2.6rem/1 var(--disp);"><span style="color:#3C6FE8">41</span><span style="color:var(--acento-tx)">40</span></span><span class="peq" style="color:var(--tx-2)"><b style="color:#3C6FE8">41</b>: familia cromo-molibdeno<br><b style="color:var(--acento-tx)">40</b>: 0.40 % de carbono</span></div>' +
      S.lista(S.sistemas.map(function (x, k) { return S.fila({ h: '#/aceros/designaciones/' + k, t: esc(x.t), b: S.badgeIco('libro') }); }), 'ico') };
  }
  function organismos() {
    var cnt = {}; S.normas.forEach(function (n) { cnt[n.org] = (cnt[n.org] || 0) + 1; });
    return { titulo: 'Organismos', html: S.cab({ t: 'Organismos', s: 'Quién emite las normas del acero.' }) + S.orgs.map(function (o) {
      return '<div class="tarjeta"><div style="display:flex;align-items:center;gap:12px">' + badgeOrg(o.id || o.n.split(' ')[0]) + '<h3 style="margin:0;flex:1">' + esc(o.n) + '</h3></div><p class="p2" style="margin:8px 0 0">' + o.d + '</p>' +
        (cnt[o.id] ? '<a class="enl" href="#/aceros/normas?org=' + encodeURIComponent(o.id) + '" style="display:inline-block;margin-top:8px">Ver sus ' + cnt[o.id] + ' normas</a>' : '') + '</div>';
    }).join('') };
  }

  S.V.aceros = function (p, q) {
    var k = p[0];
    if (k === 'grados') { if (p[1]) { var g = find(S.grados, p[1]); return g ? grado(g) : null; } return grados(q); }
    if (k === 'normas') { if (p[1]) { var n = find(S.normas, p[1]); if (n) return norma(n); if (/^cat-\d+$/.test(p[1])) return normas({}); return null; } return normas(q); }
    if (k === 'elementos') { if (p[1]) { var e = null; S.elementos.forEach(function (x) { if (x.s === p[1]) e = x; }); return e ? elemento(e) : null; } return elementos(); }
    if (k === 'comparar') return S.vComparar(q);
    if (k === 'calcular') return S.vCalcular(p[1]);
    if (k === 'fe-c') return fec();
    if (k === 'tratamientos') return tratamientos();
    if (k === 'microestructuras') return micro();
    if (k === 'propiedades') return propiedades();
    if (k === 'familias') return familias();
    if (k === 'designaciones') return designaciones(p[1]);
    if (k === 'organismos') return organismos();
    if (k) return null;
    return portada();
  };
})();
