/* Siderúrgica 3.2 — Herramientas: comparador de grados, calculadora, energía y CO₂ por ruta, y repaso diario */
(function () {
  var esc = S.esc, find = S.buscarEn;

  /* ================= Comparador de grados ================= */
  var CA = 'var(--acento)', CB = 'var(--info)';
  function sinPrefijo(n) { return n.replace(/^(SAE|ASTM|API)\s+/, '').replace(/\s*\(.*\)$/, ''); }
  S.vComparar = function (q) {
    var ult = S.lee('comparar', {}), a = find(S.grados, q.a) || find(S.grados, ult.a) || find(S.grados, 'a36'), b = find(S.grados, q.b);
    if (!b && q.a) { var par = S.parecidos(a.c, 4).filter(function (x) { return x.g !== a; }); b = par.length ? par[0].g : null; }
    if (!b) b = find(S.grados, ult.b) || find(S.grados, 'a572');
    if (a === b) b = find(S.grados, a.id === 'a572' ? 'a36' : 'a572');
    function sel(id, g, otro) {
      return '<label class="cmp-g" style="--c:' + (id === 'ca' ? CA : CB) + '"><b>' + esc(g.n) + '</b><span>' + esc(g.fam) + '</span><u>Cambiar</u><select id="' + id + '" aria-label="' + (id === 'ca' ? 'Primer grado' : 'Segundo grado') + '">' +
        S.famsGrado().map(function (F) { return '<optgroup label="' + esc(F.t) + '">' + F.g.map(function (x) { return '<option value="' + x.id + '"' + (x === g ? ' selected' : '') + (x === otro ? ' disabled' : '') + '>' + esc(x.n) + '</option>'; }).join('') + '</optgroup>'; }).join('') + '</select></label>';
    }
    return { titulo: 'Comparar grados', corto: 'Comparar', cls: 'ancho', html: S.cab({ t: 'Comparar grados' }) + '<div id="cmp"></div>', despues: function (root) {
      var box = root.querySelector('#cmp');
      function cuerpo() {
        var x = S.propsGrado(a), y = S.propsGrado(b), na = esc(sinPrefijo(a.n)), nb = esc(sinPrefijo(b.n));
        function fila(t, u, va, vb) {
          if (!va && !vb) return '';
          var M = Math.max(va ? va.hi : 0, vb ? vb.hi : 0);
          function barra(v, c) { return '<div class="cb2"><i style="width:' + (v ? Math.max(2, 72 * v.hi / M).toFixed(1) : 0) + '%;background:' + c + '"></i><b>' + (v ? S.rango(v) : '<em>Sin dato</em>') + '</b></div>'; }
          return '<div class="cmp-r"><small>' + t + '<em>' + u + '</em></small>' + barra(va, CA) + barra(vb, CB) + '</div>';
        }
        /* Frase con la diferencia que más importa */
        var f = '', k = x.fy && y.fy ? 'fy' : x.rm && y.rm ? 'rm' : '';
        if (k) {
          var r = y[k].lo / x[k].lo, mas = r >= 1, R = mas ? r : 1 / r, fin = k === 'fy' ? ' antes de deformarse de forma permanente' : ' antes de romperse';
          f = Math.abs(R - 1) < .03 ? 'Los dos aguantan prácticamente la misma carga' + fin + '.' : '<b>' + (mas ? nb : na) + '</b> aguanta ' + (R >= 2 ? R.toFixed(1) + ' veces la carga de ' + (mas ? na : nb) : Math.round(100 * (R - 1)) + ' % más carga que ' + (mas ? na : nb)) + fin + '.';
        }
        var hd = x.hd && y.hd && x.hd.u === y.hd.u ? fila('Dureza', x.hd.u, x.hd, y.hd) : x.hd || y.hd ? '<p class="peq cmp-d">Dureza: ' + [[x, na], [y, nb]].filter(function (z) { return z[0].hd; }).map(function (z) { return z[1] + ', ' + S.rango(z[0].hd) + ' ' + z[0].hd.u; }).join('; ') + '.</p>' : '';
        var ks = []; [a, b].forEach(function (g) { Object.keys(g.c).forEach(function (e) { if (ks.indexOf(e) < 0) ks.push(e); }); });
        var orden = S.elementos.map(function (e) { return e.s; }); ks.sort(function (p, q) { return (orden.indexOf(p) + 99) % 99 - (orden.indexOf(q) + 99) % 99; });
        var ia = S.indices(a.c, S.clasificar(a.c)), ib = S.indices(b.c, S.clasificar(b.c)), ix = ia.filter(function (i) { return ib.some(function (j) { return j[0] === i[0]; }); });
        var cond = x.cond || y.cond ? '<p class="peq">Condición: ' + na + ', ' + esc((x.cond || 'típica').toLowerCase()) + '; ' + nb + ', ' + esc((y.cond || 'típica').toLowerCase()) + '.' + (x.cond !== y.cond ? ' No están en la misma condición: compara con cuidado.' : '') + '</p>' : '';
        var izq = '<div class="cmp-h">' + sel('ca', a, b) + sel('cb', b, a) + '</div>' + (f ? '<p class="cmp-c">' + f + '</p>' : '') +
          S.sec('Resistencia') + '<div class="tarjeta">' + (fila('Límite elástico', 'MPa', x.fy, y.fy) + fila('Resistencia a la tensión', 'MPa', x.rm, y.rm) + fila('Elongación', '%', x.el, y.el) + hd || '<p class="p2" style="margin:0">Estos grados no se especifican por resistencia. ' + esc(a.p) + '. ' + esc(b.p) + '.</p>') + '</div>' + cond;
        var der = S.sec('Química') + '<div class="tarjeta" style="padding-block:6px"><table class="cmp-t"><tr><th>% en peso</th><td style="color:var(--acento-tx)">' + na + '</td><td style="color:' + CB + '">' + nb + '</td></tr>' +
          ks.map(function (e) { return '<tr><th><a href="#/aceros/elementos/' + e + '">' + e + '</a></th><td>' + (a.c[e] != null ? a.c[e] : '—') + '</td><td>' + (b.c[e] != null ? b.c[e] : '—') + '</td></tr>'; }).join('') +
          ix.map(function (i) { var j = ib.filter(function (z) { return z[0] === i[0]; })[0]; return '<tr class="ce"><th>' + esc(i[0]) + '</th><td>' + esc(i[1]) + '</td><td>' + esc(j[1]) + '</td></tr>'; }).join('') + '</table></div>' +
          S.sec('Usos') + '<div class="cmp-u"><p><b style="color:var(--acento-tx)">' + na + '</b>' + esc(a.u) + '</p><p><b style="color:' + CB + '">' + nb + '</b>' + esc(b.u) + '</p></div>' +
          '<div class="btns"><a class="btn" href="#/aceros/grados/' + a.id + '">Ficha de ' + na + '</a><a class="btn" href="#/aceros/grados/' + b.id + '">Ficha de ' + nb + '</a></div>';
        box.innerHTML = '<div class="col2"><div>' + izq + '</div><div>' + der + '</div></div>';
        S.guarda('comparar', { a: a.id, b: b.id });
        S.reemplazarRuta('#/aceros/comparar?a=' + a.id + '&b=' + b.id); S.titulos[S.cur] = 'Comparar';
      }
      box.addEventListener('change', function (e) { if (e.target.id === 'ca') a = find(S.grados, e.target.value); if (e.target.id === 'cb') b = find(S.grados, e.target.value); var id = e.target.id; cuerpo(); var s = box.querySelector('#' + id); if (s) s.focus({ preventScroll: true }); });
      cuerpo();
    } };
  };

  /* ================= Calculadora ================= */
  var DEN = 7850;   // kg/m³
  var TIPOS = [['rollo', 'Rollo'], ['hoja', 'Hoja'], ['barra', 'Barra'], ['tubo', 'Tubo']];
  var CAMPOS = {
    rollo: [['e', 'Espesor', 'mm', '2.0'], ['w', 'Ancho', 'mm', '1220'], ['m', 'Peso', 't', '20'], ['d', 'Diám. interior', 'mm', '610']],
    hoja: [['e', 'Espesor', 'mm', '6.35'], ['w', 'Ancho', 'mm', '1220'], ['l', 'Largo', 'mm', '2440'], ['n', 'Piezas', '', '10']],
    barra: [['d', 'Diámetro', 'mm', '12.7'], ['l', 'Largo', 'm', '12'], ['n', 'Piezas', '', '100']],
    tubo: [['e', 'Espesor', 'mm', '6.02'], ['d', 'Diám. exterior', 'mm', '114.3'], ['l', 'Largo', 'm', '6'], ['n', 'Piezas', '', '10']]
  };
  var PULG = [['3/8"', 9.525], ['1/2"', 12.7], ['5/8"', 15.875], ['3/4"', 19.05], ['1"', 25.4], ['1 1/4"', 31.75]];
  /* Espesor en mm, pulgadas o calibre. Calibres en pulgadas: sin recubrir, del 3 al 32 (Manufacturers' Standard Gauge),
     y galvanizada, del 8 al 32 (Galvanized Sheet Gauge, que incluye el zinc) */
  var CAL = {
    negra: { de: 3, v: [.2391, .2242, .2092, .1943, .1793, .1644, .1495, .1345, .1196, .1046, .0897, .0747, .0673, .0598, .0538, .0478, .0418, .0359, .0329, .0299, .0269, .0239, .0209, .0179, .0164, .0149, .0135, .0120, .0105, .0097] },
    galv: { de: 8, v: [.1681, .1532, .1382, .1233, .1084, .0934, .0785, .0710, .0635, .0575, .0516, .0456, .0396, .0366, .0336, .0306, .0276, .0247, .0217, .0202, .0187, .0172, .0157, .0142, .0134] }
  };
  var UNI = [['mm', 'mm'], ['in', 'Pulg.'], ['cal', 'Calibre']], FRAC = ['1/8', '3/16', '1/4', '5/16', '3/8', '1/2', '5/8', '3/4', '1'], CALC = [7, 8, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32];
  function dos(x) { return (x + 1e-9).toFixed(2); }
  function corta(x, d) { return String(+x.toFixed(d)); }
  function calMax(tb) { return CAL[tb].de + CAL[tb].v.length - 1; }
  function calMM(n, tb) { var T = CAL[tb], p = T.v[n - T.de]; return p ? p * 25.4 : 0; }
  function calCerca(mm, tb) { var T = CAL[tb], m = 0; T.v.forEach(function (p, i) { if (Math.abs(p * 25.4 - mm) < Math.abs(T.v[m] * 25.4 - mm)) m = i; }); return m + T.de; }
  /* Texto escrito -> mm; 0 si no se entiende */
  S.espesorMM = function (txt, u, tb) {
    txt = String(txt).trim();
    if (u === 'cal') return /^\d{1,2}$/.test(txt) ? calMM(+txt, tb || 'negra') : 0;
    var f = /^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(txt), x = f ? (+f[1] || 0) + (+f[3] ? f[2] / f[3] : 0) : lee(txt);
    return u === 'in' ? x * 25.4 : x;
  };
  /* Acepta 1,220 y 1220 (miles) y también 2,5 (decimal) */
  function lee(v) { v = String(v).replace(/\s/g, ''); v = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(v) ? v.replace(/,/g, '') : v.replace(',', '.'); var x = parseFloat(v); return isFinite(x) && x > 0 ? x : 0; }
  function precioHoy(id) { var s = S.preciosData && S.preciosData.series[id]; if (!s) return 0; if (s.ultimo && s.ultimo.v) return s.ultimo.v; for (var i = s.d.length - 1; i >= 0; i--) if (s.d[i] != null) return s.d[i]; return 0; }
  function kilos(v) { return v >= 1000 ? S.miles(v / 1000, v < 1e5 ? 2 : 1) + '<u>t</u>' : S.miles(v, v < 100 ? 2 : 1) + '<u>kg</u>'; }
  S.calcularAcero = function (t, v) {   // v en las unidades de los campos; regresa SI
    var r = {};
    if (t === 'rollo') { r.kgm = v.e / 1000 * v.w / 1000 * DEN; r.kg = v.m * 1000; r.L = r.kgm ? r.kg / r.kgm : 0; r.D = Math.sqrt(Math.pow(v.d / 1000, 2) + 4 * v.e / 1000 * r.L / Math.PI); r.kgm2 = v.e / 1000 * DEN; r.ok = v.e && v.w && v.m && v.d; }
    if (t === 'hoja') { r.kgm2 = v.e / 1000 * DEN; r.pza = r.kgm2 * v.w / 1000 * v.l / 1000; r.kg = r.pza * v.n; r.area = v.w * v.l / 1e6 * v.n; r.ok = v.e && v.w && v.l && v.n; }
    if (t === 'barra') { r.kgm = Math.PI / 4 * Math.pow(v.d / 1000, 2) * DEN; r.pza = r.kgm * v.l; r.kg = r.pza * v.n; r.ok = v.d && v.l && v.n; }
    if (t === 'tubo') { r.mal = v.e && v.d && v.e >= v.d / 2; r.kgm = Math.PI * (v.d - v.e) * v.e / 1e6 * DEN; r.pza = r.kgm * v.l; r.kg = r.pza * v.n; r.ok = v.d && v.e && v.l && v.n && !r.mal; }
    return r;
  };
  function dibujo(t, v, r) {
    var g = '', k;
    if (t === 'rollo') { var R = 62, ri = Math.max(8, R * (v.d / 1000) / r.D); for (k = 1; k < 11; k++) g += '<circle cx="70" cy="70" r="' + (ri + (R - ri) * k / 11).toFixed(1) + '" class="v"/>'; return '<circle cx="70" cy="70" r="' + R + '" class="o"/>' + g + '<circle cx="70" cy="70" r="' + ri.toFixed(1) + '" class="i"/>'; }
    if (t === 'hoja') { var e = Math.max(3, Math.min(22, v.e * 1.2)), f = Math.min(1, v.w / v.l), h = 34 + 30 * f; return '<path class="o" d="M10 ' + (62 + h / 2) + 'L' + (10 + h) + ' ' + (62 - h / 2) + 'H132L' + (132 - h) + ' ' + (62 + h / 2) + 'Z"/><path class="i" d="M10 ' + (62 + h / 2) + 'H' + (132 - h) + 'V' + (62 + h / 2 + e) + 'H10Z"/><path class="i" d="M' + (132 - h) + ' ' + (62 + h / 2) + 'L132 ' + (62 - h / 2) + 'V' + (62 - h / 2 + e) + 'L' + (132 - h) + ' ' + (62 + h / 2 + e) + 'Z"/>'; }
    if (t === 'barra') { return '<path class="i" d="M34 40L104 12V84L34 112Z" /><circle cx="104" cy="48" r="36" class="i"/><circle cx="42" cy="76" r="36" class="o"/>'; }
    var ro = 60, ti = Math.max(3, ro * v.e / (v.d / 2)); return '<circle cx="70" cy="70" r="' + ro + '" class="o"/><circle cx="70" cy="70" r="' + Math.max(0, ro - ti).toFixed(1) + '" class="i"/>';
  }
  S.vCalcular = function (t) {
    if (!t) t = S.lee('calcTipo', 'rollo'); if (!CAMPOS[t]) return null; S.guarda('calcTipo', t);
    var gu = S.lee('calc', {}), v0 = gu[t] || {};
    var h = S.cab({ t: 'Peso, longitud y costo' }) + '<div class="seg" id="ct">' + TIPOS.map(function (x) { return '<button type="button" data-t="' + x[0] + '" class="' + (x[0] === t ? 'on' : '') + '" aria-pressed="' + (x[0] === t) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var tac = !S.dk && !!window.matchMedia && matchMedia('(pointer: coarse)').matches;   // táctil: campos con teclado propio
    function caja(id, v, extra) { return tac ? '<button type="button" class="cal-b" id="' + id + '" value="' + esc(v) + '" aria-controls="tk"' + (extra || '') + '></button>' : '<input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" value="' + esc(v) + '"' + (extra || '') + '>'; }
    var conE = CAMPOS[t][0][0] === 'e', uE = conE && v0.u || 'mm', tb = S.lee('calcTabla', 'negra');
    var esp = !conE ? '' : '<div class="cal-u"><label class="cal-f"><small>Espesor</small><span>' + caja('c-e', v0.e || CAMPOS[t][0][3]) + '<u id="ue"></u></span></label>' +
      '<div class="cal-s"><small id="ul">Unidad</small><div class="seg" id="un" role="group" aria-labelledby="ul">' + UNI.map(function (x) { return '<button type="button" data-u="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div></div><div id="ex"></div><p class="cal-q" id="eq"></p>';
    var izq = esp + '<div class="cal-g tres">' + CAMPOS[t].slice(conE ? 1 : 0).map(function (c) { return '<label class="cal-f"><small>' + c[1] + '</small><span>' + caja('c-' + c[0], v0[c[0]] || c[3]) + '<u>' + c[2] + '</u></span></label>'; }).join('') + '</div>' +
      (t === 'barra' ? '<div class="chips" id="pul" role="group" aria-label="Diámetros comunes">' + PULG.map(function (x) { return '<button type="button" class="chip" data-d="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '</div>' : '');
    var pr = S.lee('calcPrecio', null), hrc = Math.round(precioHoy('hrc'));
    var der = '<div id="cres" aria-live="polite"></div><div class="tarjeta cal-p"><small>Valor del material</small><b id="cval"></b><label><span>a</span>' + caja('c-p', String(pr || hrc), tac ? '' : ' aria-label="Precio en dólares por tonelada"') + '<span>USD/t</span></label><p class="peq" id="cnot"></p></div>' +
      '<p class="peq">Peso teórico con densidad de 7.85 g/cm³, la del acero al carbono; el real cambia con las tolerancias. El valor no incluye extras, flete ni arancel.</p>';
    var tira = tac ? TECLADO : '';
    return { titulo: 'Calculadora', cls: 'ancho', html: h + '<div class="col2"><div>' + izq + '</div><div>' + der + '</div></div>' + tira, despues: function (root) {
      function $(i) { return root.querySelector('#' + i); }
      var tk = tac ? teclado(root, function (id) { return id === 'c-n' ? 'ent' : id !== 'c-e' || uE === 'mm' ? 'dec' : uE === 'in' ? 'pulg' : 'ent'; }) : null;
      function resumen(h) { if (tk) $('tk').firstChild.innerHTML = h; }
      /* Bajo el espesor: medidas comunes y a cuánto equivale */
      function opciones() {
        root.querySelectorAll('#un button').forEach(function (b) { var on = b.dataset.u === uE; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        $('ue').textContent = uE === 'mm' ? 'mm' : uE === 'in' ? 'pulg' : 'cal.'; $('c-e').inputMode = uE === 'cal' ? 'numeric' : 'decimal';
        $('ex').innerHTML = uE === 'mm' ? '' : '<div class="chips" id="ce" role="group" aria-label="' + (uE === 'in' ? 'Fracciones de pulgada' : 'Calibres comunes') + '">' + (uE === 'in' ? FRAC : CALC.filter(function (n) { return n >= CAL[tb].de; })).map(function (x) { return '<button type="button" class="chip" data-e="' + x + '">' + x + (uE === 'in' ? '"' : '') + '</button>'; }).join('') + '</div>' +
          (uE === 'cal' ? '<div class="seg cal-t" id="ct2" role="group" aria-label="Tabla de calibres">' + [['negra', 'Sin recubrir'], ['galv', 'Galvanizada']].map(function (x) { return '<button type="button" data-tb="' + x[0] + '" class="' + (x[0] === tb ? 'on' : '') + '" aria-pressed="' + (x[0] === tb) + '">' + x[1] + '</button>'; }).join('') + '</div>' : '');
      }
      function equivale(mm) {
        var q = '', c;
        if (mm) {
          if (uE === 'cal') q = dos(mm) + ' mm, ' + (mm / 25.4).toFixed(4) + ' pulg' + (t === 'tubo' ? '. En tubo de EE. UU. el calibre puede ser BWG, con otro espesor.' : '');
          else { c = calCerca(mm, 'negra'); q = (uE === 'mm' ? (mm / 25.4).toFixed(4) + ' pulg' : dos(mm) + ' mm') + (Math.abs(calMM(c, 'negra') / mm - 1) < .08 ? ', cerca del calibre ' + c + ' (' + dos(calMM(c, 'negra')) + ' mm)' : ''); }
        }
        $('eq').textContent = q ? '= ' + q : '';
        var chs = root.querySelectorAll('#ce .chip'); chs.forEach(function (b) { b.classList.toggle('on', !!mm && Math.abs(S.espesorMM(b.dataset.e, uE, tb) - mm) < .004); });
      }
      function centra() { var ch = $('ce'), on = ch && ch.querySelector('.on'); if (on) ch.scrollLeft = Math.max(0, on.offsetLeft - ch.clientWidth / 2 + on.offsetWidth / 2); }
      var previo = null;   // lo último que se escribió, para regresar sin redondeos
      function cambiaU(u) {
        if (u === uE) return; var i = $('c-e'), mm = S.espesorMM(i.value, uE, tb), antes = { u: uE, x: i.value };
        if (previo && previo.u === u && previo.sale === i.value) i.value = previo.x;
        else { if (!mm) mm = lee(CAMPOS[t][0][3]); i.value = u === 'mm' ? corta(mm, 2) : u === 'in' ? corta(mm / 25.4, 4) : calCerca(mm, tb); previo = { u: antes.u, x: antes.x, sale: i.value }; }
        uE = u; opciones(); pinta(); centra(); if (tk) tk.mira(true);
      }
      function pinta() {
        if (tk) tk.mira();
        var v = {}, crudo = {}; CAMPOS[t].forEach(function (c) { crudo[c[0]] = $('c-' + c[0]).value; v[c[0]] = lee(crudo[c[0]]); });
        var malCal = '';
        if (conE) {
          crudo.u = uE; v.e = S.espesorMM(crudo.e, uE, tb);
          if (uE === 'cal' && !v.e && crudo.e.trim()) malCal = 'La tabla ' + (tb === 'galv' ? 'galvanizada' : 'sin recubrir') + ' va del ' + CAL[tb].de + ' al ' + calMax(tb) + '.';
          equivale(v.e);
        }
        gu[t] = crudo; S.guarda('calc', gu);
        var r = S.calcularAcero(t, v), p = lee($('c-p').value), fx = precioHoy('mxn');
        root.querySelectorAll('#pul .chip').forEach(function (b) { b.classList.toggle('on', Math.abs(+b.dataset.d - v.d) < .06); });
        if (!r.ok) { $('cres').innerHTML = '<div class="vacio" style="margin-bottom:8px">' + (malCal ? '<b>Ese calibre no está en la tabla</b>' + malCal : r.mal ? '<b>El espesor no cabe en ese diámetro</b>Debe ser menor que la mitad del diámetro exterior.' : '<b>Falta un dato</b>Llena todos los campos con números mayores que cero.') + '</div>'; $('cval').innerHTML = '—'; $('cnot').textContent = ''; resumen('<p>' + (malCal ? 'Usa un calibre del ' + CAL[tb].de + ' al ' + calMax(tb) : r.mal ? 'El espesor no cabe en ese diámetro' : 'Falta un dato') + '</p>'); return; }
        var g1 = t === 'rollo' ? ['Longitud del rollo', S.miles(Math.round(r.L)) + '<u>m</u>', 'Diámetro exterior', S.miles(r.D, 2) + '<u>m</u>'] : ['Peso total', kilos(r.kg), 'Por pieza', kilos(r.pza)];
        var ds = t === 'rollo' ? [['Peso por metro', S.miles(r.kgm, 2) + ' kg/m'], ['Peso por área', S.miles(r.kgm2, 2) + ' kg/m²']] : t === 'hoja' ? [['Peso por área', S.miles(r.kgm2, 2) + ' kg/m²'], ['Área total', S.miles(r.area, 1) + ' m²']] : [['Peso por metro', S.miles(r.kgm, 3) + ' kg/m'], ['Longitud total', S.miles(v.l * v.n, v.l * v.n % 1 ? 1 : 0) + ' m']];
        $('cres').innerHTML = '<div class="tarjeta cal-r"><svg viewBox="0 0 140 140" aria-hidden="true">' + dibujo(t, v, r) + '</svg><div><small>' + g1[0] + '</small><b>' + g1[1] + '</b><small>' + g1[2] + '</small><b class="b2">' + g1[3] + '</b></div></div><div class="datos">' + ds.map(function (d) { return '<div class="dato"><small>' + d[0] + '</small><b>' + d[1] + '</b></div>'; }).join('') + '</div>';
        var usd = r.kg / 1000 * p;
        $('cval').innerHTML = p ? S.miles(usd, usd < 100 ? 2 : 0) + '<u>USD</u>' : '—';
        resumen([[t === 'rollo' ? 'Longitud' : 'Peso total', g1[1]], [t === 'rollo' ? 'Diámetro' : 'Por pieza', g1[3]], ['Valor', $('cval').innerHTML]].map(function (x) { return '<div><small>' + x[0] + '</small><b>' + x[1] + '</b></div>'; }).join(''));
        $('cnot').textContent = (p && fx ? S.miles(Math.round(usd * fx)) + ' MXN, a ' + fx.toFixed(2) + ' por dólar. ' : '') + (Math.round(p) === hrc ? (t === 'rollo' || t === 'hoja' ? 'Precio: último dato del rollo caliente en EE. UU.' : 'Es el precio del rollo caliente; para ' + (t === 'barra' ? 'varilla y barra' : 'tubo') + ' escribe tu cotización.') : 'Precio escrito por ti.');
      }
      $('ct').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b && b.dataset.t !== t) S.ir('#/aceros/calcular/' + b.dataset.t, { reemplazar: true }); });
      if (conE) {
        $('un').addEventListener('click', function (e) { var b = e.target.closest('[data-u]'); if (b) cambiaU(b.dataset.u); });
        $('ex').addEventListener('click', function (e) {
          var b = e.target.closest('[data-e]'), c = e.target.closest('[data-tb]');
          if (b) { $('c-e').value = b.dataset.e; previo = null; pinta(); if (tk) tk.mira(true); }
          if (c && c.dataset.tb !== tb) { tb = c.dataset.tb; S.guarda('calcTabla', tb); opciones(); pinta(); centra(); }
        });
      }
      if (t === 'barra') $('pul').addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (b) { $('c-d').value = b.dataset.d; pinta(); if (tk) tk.mira(true); } });
      root.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches('.cal-f input,input#c-p')) try { e.target.select(); } catch (x) {} });
      var vis = root.querySelector('.col2'); vis.addEventListener('input', function (e) { if (e.target.id === 'c-p') { var p = lee(e.target.value); S.guarda('calcPrecio', p && Math.round(p) !== hrc ? p : null); } pinta(); });
      if (conE) opciones(); pinta(); if (conE) centra();
      S._alPrecios = function () { var c = $('c-p'); if (!c || !c.isConnected) { S._alPrecios = null; return; } var antes = hrc; hrc = Math.round(precioHoy('hrc')); if (Math.round(lee(c.value)) === antes && document.activeElement !== c && !c.classList.contains('act')) c.value = hrc; pinta(); };
    } };
  };
  /* Teclado propio en pantallas táctiles. El del iPhone tapa la página y recorre lo que está fijo, así que no hay modo confiable
     de pegarle el resultado; con este, el resultado y las teclas son una sola pieza abajo de la pantalla */
  function tq(k, c, n) { return '<button type="button" tabindex="-1" data-k="' + k + '" class="' + (c || '') + '"' + (n ? ' aria-label="' + n + '"' : '') + '>'; }
  var TECLADO = '<div class="tk" id="tk" role="group" aria-label="Teclado numérico" hidden><div class="tk-r"></div><div class="tk-g">' +
    [1, 2, 3, 'B', 4, 5, 6, 'C', 7, 8, 9, 'S', '.', 0].map(function (k) {
      if (k === 'B') return tq(k, 'g', 'Borrar') + '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10 7H24V21H10L4 14ZM13.5 11L19.5 17M19.5 11L13.5 17"/></svg></button>';
      if (k === 'C') return tq(k, 'g', 'Cerrar el teclado') + '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M7 11L14 18L21 11"/></svg></button>';
      return tq(k, k === 'S' ? 's' : k === '.' ? 'p' : '') + (k === 'S' ? 'Siguiente' : k) + '</button>';
    }).join('') + tq('00', 'dc') + '00</button><div class="fr">' + tq('/', '', 'Diagonal') + '/</button>' + tq(' ', '', 'Espacio') + '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M7 14V19H21V14"/></svg></button></div></div></div>';
  function teclado(root, tipo) {
    var k = root.querySelector('#tk'), sig = k.querySelector('.s'), pto = k.querySelector('.p'), ins = [].slice.call(root.querySelectorAll('.cal-b')), vista = document.getElementById('vista'), act = null, nuevo = false, hecho = null, lar = 0;
    function mira(otra) {
      if (otra) nuevo = true;
      ins.forEach(function (b) { b.innerHTML = '<i>' + esc(b.value) + '</i>'; b.classList.toggle('act', b === act); b.classList.toggle('sel', b === act && nuevo && !!b.value); b.setAttribute('aria-expanded', b === act); });
      if (act) { var m = tipo(act.id); k.dataset.m = m; pto.disabled = m === 'ent'; }
    }
    function abre(b) {
      act = b; nuevo = true; k.hidden = false; sig.textContent = b === ins[ins.length - 1] ? 'Listo' : 'Siguiente'; mira();
      vista.style.paddingBottom = k.offsetHeight + 28 + 'px';
      if (document.documentElement.classList.contains('rot')) { b.parentNode.scrollIntoView({ block: 'center' }); return; }
      var c = b.parentNode.getBoundingClientRect(), tope = document.querySelector('#barra').getBoundingClientRect().bottom + 34, baja = c.bottom + 14 - k.getBoundingClientRect().top, sube = tope - c.top;
      if (baja > 0 || sube > 0) S.scroller().scrollTop += baja > 0 ? baja : -sube;
    }
    function cierra() { act = null; k.hidden = true; vista.style.paddingBottom = ''; clearTimeout(lar); mira(); }
    function escribe(x) {
      if (!act) return;
      if (x === 'C') return cierra();
      if (x === 'S') { var n = ins[ins.indexOf(act) + 1]; return n ? abre(n) : cierra(); }
      var v = act.value, m = k.dataset.m;
      if (x === 'B') v = nuevo ? '' : v.slice(0, -1);
      else {
        if (nuevo) v = '';
        if (x === '.' && (m === 'ent' || /\.\d*$/.test(v) || v.indexOf('/') >= 0)) return;
        if ((x === '/' || x === ' ') && (m !== 'pulg' || !/\d$/.test(v) || v.indexOf(x) >= 0 || v.indexOf('/') >= 0)) return;
        if (x === '.' && !/\d$/.test(v)) x = '0.';
        if ((v + x).length > 9) return;
        v += x;
      }
      nuevo = false; act.value = v; act.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function toque(e) {
      var b = e.target.closest('.cal-b'); if (b) return abre(b);
      if (act && !e.target.closest('#tk,.chips,.seg,label')) cierra();
    }
    vista.addEventListener('click', toque);
    /* La tecla responde al tocar, no al soltar; el clic queda para lectores de pantalla */
    k.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('[data-k]'); if (!b || b.disabled) return; e.preventDefault(); clearTimeout(lar); hecho = b; escribe(b.dataset.k);
      if (b.dataset.k === 'B') lar = setTimeout(function () { nuevo = true; escribe('B'); }, 500);   // dejar oprimido borra todo
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { k.addEventListener(n, function () { clearTimeout(lar); }); });
    k.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; if (hecho === b) { hecho = null; return; } escribe(b.dataset.k); });
    function fisico(e) {   // teclado físico conectado
      if (!act || e.metaKey || e.ctrlKey || e.altKey) return;
      var x = /^[0-9./ ]$/.test(e.key) ? e.key : e.key === ',' ? '.' : e.key === 'Backspace' ? 'B' : e.key === 'Enter' ? 'S' : e.key === 'Escape' ? 'C' : '';
      if (x) { e.preventDefault(); e.stopPropagation(); escribe(x); }
    }
    document.addEventListener('keydown', fisico, true);
    S._salir = function () { act = null; clearTimeout(lar); vista.style.paddingBottom = ''; vista.removeEventListener('click', toque); document.removeEventListener('keydown', fisico, true); };
    return { mira: mira };
  }

  /* ================= Energía y CO₂ por ruta =================
     worldsteel, Sustainability Indicators Report 2026 (datos de 2025): [ruta, t CO₂/t, GJ/t, color] */
  var EN = [['Alto horno y convertidor', 2.38, 24.36, '#E04A12'], ['Reducción directa y horno eléctrico', 1.47, 22.60, '#F0913A'], ['Chatarra y horno eléctrico', 0.73, 10.02, '#3FA877']], PROM = [0, 1.95, 21.19];
  S.energiaMini = function () { return '<span class="en-mini" aria-hidden="true">' + EN.map(function (r) { return '<i style="height:' + Math.round(100 * r[1] / EN[0][1]) + '%;background:' + r[3] + '"></i>'; }).join('') + '</span>'; };
  S.vEnergia = function () {
    function graf(k, max, dec) {
      return '<div class="tarjeta"><div class="en">' + EN.map(function (r) { return '<div class="en-r"><span>' + r[0] + '</span><div><i style="width:' + (100 * r[k] / max).toFixed(1) + '%;background:' + r[3] + '"></i><b>' + r[k].toFixed(dec) + '</b></div></div>'; }).join('') + '<div class="en-p" style="--x:' + (PROM[k] / max).toFixed(4) + '"><em>Promedio mundial ' + PROM[k].toFixed(dec) + '</em></div></div></div>';
    }
    var menos = Math.round(100 * (1 - EN[2][1] / EN[0][1]));
    var izq = S.cab({ t: 'Energía y CO₂ por ruta', s: 'La ruta decide la huella: con chatarra se emite ' + menos + ' % menos CO₂ que con alto horno.' }) + S.sec('CO₂, t por t de acero') + graf(1, 2.8, 2) + S.sec('Energía, GJ por t de acero') + graf(2, 28.6, 1);
    var der = S.sec('Por qué cambia tanto') + S.ul([
      '<b>Alto horno:</b> el coque quita el oxígeno del mineral y también da el calor. Ese carbono sale como CO₂.',
      '<b>Reducción directa:</b> el gas natural aporta hidrógeno además de carbono, así que parte del oxígeno sale como agua y no como CO₂. Gasta casi la misma energía porque también parte de mineral.',
      '<b>Chatarra:</b> el hierro ya está reducido; solo hay que fundirlo. Buena parte de su huella viene de cómo se genera la electricidad.']) +
      S.lista([S.fila({ h: '#/procesos/ruta', t: 'Ver la ruta del acero', s: 'Cada paso, del mineral o la chatarra al producto', b: S.badgeIco('ruta') }), S.fila({ h: '#/procesos/eaf', t: 'Horno de arco eléctrico', s: 'Cómo se funde la chatarra', b: S.badgeIco('procesos') })], 'ico" style="margin-top:14px') +
      '<p class="peq" style="margin-top:14px">Promedios de 2025 por tonelada de acero crudo, con alcances 1, 2 y parte del 3. Una planta puede estar lejos de su promedio. Fuente: worldsteel, Sustainability Indicators Report 2026.</p>';
    return { titulo: 'Energía y CO₂', cls: 'ancho', html: '<div class="col2"><div>' + izq + '</div><div>' + der + '</div></div>', item: { t: 'Energía y CO₂ por ruta', s: 'Alto horno, reducción directa y chatarra', tipo: 'Página' } };
  };

  /* ================= Repaso ================= */
  var B = [   // [pregunta, correcta, [otras], por qué, ruta]
    ['¿Qué proceso le quita el oxígeno al mineral sin fundirlo?', 'Reducción directa', ['Alto horno', 'Horno de arco eléctrico', 'Peletizado y sinterizado'], 'El mineral se reduce en estado sólido con hidrógeno y monóxido de carbono. Sale hierro esponja.', '#/procesos/reduccion-directa'],
    ['¿Qué quema el carbono del arrabio en el convertidor BOF?', 'Un chorro supersónico de oxígeno', ['Una llama de gas natural', 'Un arco eléctrico', 'Aire caliente'], 'El oxígeno quema carbono, silicio y fósforo, y baja el carbono de 4.5 % a cerca de 0.05 %.', '#/procesos/bof'],
    ['¿De dónde sale el calor que funde la chatarra en el BOF?', 'De quemar el carbono, el silicio y el fósforo del arrabio', ['De electrodos de grafito', 'De quemadores de gas', 'Del coque'], 'El convertidor no usa combustible: le basta el calor de esas reacciones.', '#/procesos/bof'],
    ['¿Qué queda al calentar carbón metalúrgico sin aire?', 'Coque', ['Arrabio', 'Escoria', 'Hierro esponja'], 'El carbón pierde sus volátiles y queda carbono poroso y resistente.', '#/procesos/coque'],
    ['¿Por qué el mineral fino se aglomera antes de ir al horno?', 'Porque tapa el paso del gas', ['Porque funde demasiado rápido', 'Porque trae mucho azufre', 'Porque se evapora'], 'Un horno de cuba necesita que el gas suba entre la carga. Por eso los finos se vuelven pélets o sínter.', '#/procesos/peletizado'],
    ['¿Qué líquido sale del alto horno?', 'Arrabio', ['Acero líquido', 'Hierro esponja', 'Zinc fundido'], 'Es hierro saturado de carbono, con 4 a 4.7 %. Se vuelve acero hasta el convertidor.', '#/procesos/alto-horno'],
    ['¿Qué parte del acero mundial pasa por colada continua?', 'Más del 96 %', ['Cerca del 30 %', 'Cerca del 50 %', 'Cerca del 70 %'], 'Sustituyó casi por completo al vaciado en lingotes.', '#/procesos/colada-continua'],
    ['¿Qué ajusta la metalurgia secundaria?', 'La química y la temperatura finales', ['El espesor de la lámina', 'El recubrimiento', 'La rugosidad'], 'Se hace en el cucharón, entre el horno y la colada: también limpia y quita gases.', '#/procesos/metalurgia-secundaria'],
    ['¿Qué quita el decapado?', 'La cascarilla de óxido', ['La capa de zinc', 'El carbono sobrante', 'La pintura'], 'Un baño de ácido clorhídrico deja limpia la superficie para laminar en frío o galvanizar.', '#/procesos/decapado'],
    ['¿Para qué se recuece la lámina rolada en frío?', 'Para devolverle ductilidad', ['Para subir su carbono', 'Para quitarle óxido', 'Para hacerla más dura'], 'La laminación en frío alarga y endurece los granos; el calor los recristaliza.', '#/procesos/recocido'],
    ['¿Cómo se une el tubo con costura (ERW)?', 'Con los bordes calientes y forjados, sin metal de aporte', ['Con electrodo revestido', 'Con remaches', 'Con soplete y varilla de aporte'], 'Corriente de alta frecuencia calienta solo los bordes y unos rodillos los aprietan.', '#/procesos/tubos-erw'],
    ['¿Con qué metal se recubre la hojalata?', 'Estaño', ['Zinc', 'Aluminio', 'Níquel'], 'Se deposita por electrólisis en una capa muy delgada. Es el material de las latas.', '#/procesos/hojalata'],
    ['¿Por qué el zinc protege al acero incluso en los cortes?', 'Porque se corroe antes que el acero', ['Porque es más duro', 'Porque sella el corte con calor', 'Porque contiene cromo'], 'Es protección por sacrificio: mientras haya zinc cerca, el acero expuesto no se oxida.', '#/procesos/galvanizado'],
    ['¿Qué ruta emite menos CO₂ por tonelada de acero?', 'Chatarra y horno eléctrico', ['Alto horno y convertidor', 'Reducción directa y horno eléctrico', 'Todas emiten lo mismo'], 'Emite 0.73 t de CO₂ por tonelada, contra 1.47 de la reducción directa y 2.38 del alto horno.', '#/procesos/energia'],
    ['¿A qué temperatura funde el hierro puro?', '1 538 °C', ['727 °C', '1 147 °C', '2 000 °C'], 'Con carbono funde antes: el arrabio, con 4.3 %, desde 1 147 °C.', '#/aceros/fe-c'],
    ['¿Hasta cuánto carbono puede tener un acero?', '2.1 %', ['0.8 %', '4.3 %', '6.7 %'], 'Con más carbono ya es hierro fundido.', '#/aceros/fe-c'],
    ['¿Qué elemento hace inoxidable al acero arriba de 10.5 %?', 'Cromo', ['Níquel', 'Molibdeno', 'Manganeso'], 'Forma una capa de óxido delgada y estable que se repara sola.', '#/aceros/elementos/Cr'],
    ['Si sube el número de calibre, ¿qué pasa con la lámina?', 'Es más delgada', ['Es más gruesa', 'Es más ancha', 'Es más dura'], 'A mayor calibre, menor espesor.', '#/glosario?t=Calibre'],
    ['¿Qué indica el límite elástico?', 'La carga por área a la que se deforma para siempre', ['La carga a la que se rompe', 'La energía que absorbe en un golpe', 'Cuánto se estira antes de romper'], 'Debajo de ese valor el acero regresa a su forma. Con él se diseñan las estructuras.', '#/aceros/propiedades'],
    ['¿Para qué sirve el carbono equivalente?', 'Para estimar qué tan fácil es soldarlo', ['Para medir su huella de CO₂', 'Para fijar su precio', 'Para calcular su peso'], 'Suma el carbono y los elementos que endurecen la zona soldada. Arriba de 0.45 suele hacer falta precalentar.', '#/glosario?t=CE'],
    ['¿De qué semiproducto sale la lámina?', 'Planchón', ['Palanquilla', 'Tocho', 'Alambrón'], 'El planchón es plano; la palanquilla y el tocho son para largos.', '#/procesos/laminacion-caliente'],
    ['¿De qué semiproducto sale la varilla?', 'Palanquilla', ['Planchón', 'Rollo negro', 'Fleje'], 'Pasa por cajas con canales que cambian su sección hasta darle forma.', '#/procesos/largos']];
  var EL = ['Mn', 'Cr', 'Nb', 'B', 'S', 'H', 'Ca', 'Al'], NO = ['astm-a36', 'astm-a992', 'astm-a500', 'astm-a653', 'astm-a1008', 'astm-a1011', 'astm-a615', 'astm-a416', 'astm-a123', 'astm-a240', 'astm-a370', 'astm-a623', 'astm-a106'];
  var US = ['1215', 'a992', 'x70', '22mnb5', '4340', '52100', '9ni', '316l', '409', 'h13', 'hadfield', 'go'], GX = ['CE', 'HRD / DRI', 'CRU, Platts', 'Fundido y vaciado'];
  function semilla(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h += 0x6D2B79F5; var t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mezcla(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function otros(l, k, r) { return mezcla(l.filter(function (x) { return x !== k; }), r).slice(0, 3); }
  /* Arma la pregunta de una clave; la misma clave y día dan siempre el mismo orden */
  function arma(clave, dia) {
    var r = semilla(clave + dia), t = clave[0], k = clave.slice(2), q;
    if (t === 'b') { var b = B[+k]; if (!b) return null; q = { q: b[0], ok: b[1], no: b[2], ex: b[3], h: b[4] }; }
    if (t === 'e') { var N = {}; S.elementos.forEach(function (e) { N[e.s] = e; }); if (!N[k]) return null; q = { q: '¿Qué elemento hace esto en el acero?', d: N[k].res, ok: N[k].n, no: otros(EL, k, r).map(function (x) { return N[x].n; }), ex: N[k].n + ' (' + k + '). ' + S.sinTags(N[k].ef[0] || ''), h: '#/aceros/elementos/' + k }; }
    if (t === 'g') { var G = S.glosario.filter(function (g) { return GX.indexOf(g[0]) < 0; }), g0 = G.filter(function (g) { return g[0] === k; })[0]; if (!g0) return null; q = { q: '¿Cómo se le llama a esto?', d: g0[1], ok: k, no: otros(G.map(function (g) { return g[0]; }), k, r), ex: k + ': ' + g0[1], h: '#/glosario?t=' + encodeURIComponent(k) }; }
    if (t === 'n') { var n = find(S.normas, k); if (!n) return null; q = { q: '¿Qué norma cubre este producto?', d: n.t, ok: S.normaNombre(n), no: otros(NO, k, r).map(function (x) { return S.normaNombre(find(S.normas, x)); }), ex: S.normaNombre(n) + ': ' + n.t.charAt(0).toLowerCase() + n.t.slice(1) + '.', h: '#/aceros/normas/' + k }; }
    if (t === 'u') { var g = find(S.grados, k); if (!g) return null; q = { q: '¿Qué grado usarías para esto?', d: g.u, ok: g.n, no: otros(US, k, r).map(function (x) { return find(S.grados, x).n; }), ex: g.n + ', ' + g.fam.toLowerCase() + '. ' + g.p + '.', h: '#/aceros/grados/' + k }; }
    if (t === 't') {
      var P = mezcla(S.procesos.filter(function (p) { return p.temp != null; }), r), sel = [];
      P.forEach(function (p) { if (sel.length < 4 && sel.every(function (s) { return Math.abs(s.temp - p.temp) >= 90; })) sel.push(p); });
      sel.sort(function (a, b) { return b.temp - a.temp; });
      q = { q: '¿Cuál de estos procesos trabaja más caliente?', ok: sel[0].t, no: sel.slice(1).map(function (p) { return p.t; }), ex: sel.map(function (p) { return p.t + ', ' + p.tt.charAt(0).toLowerCase() + p.tt.slice(1); }).join('; ') + '.', h: '#/procesos/temperaturas' };
    }
    if (!q) return null; q.k = clave; q.o = mezcla([q.ok].concat(q.no), r); return q;
  }
  function hoy() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function estado() { var e = S.lee('repaso', null); return e && e.k ? e : { f: '', k: [], r: [], fallas: [], dias: [] }; }
  function nuevo(e, extra) {
    var f = hoy(), sem = f + (extra ? '-' + (e.v || 0) : ''), r = semilla('set' + sem), usadas = extra ? e.k : [];
    function una(p, l) { l = l.map(function (x) { return p + ':' + x; }).filter(function (x) { return usadas.indexOf(x) < 0; }); return l[Math.floor(r() * l.length)]; }
    var ks = [], falla = e.fallas.filter(function (x) { return usadas.indexOf(x) < 0 && arma(x, sem); })[0]; if (falla) ks.push(falla);
    var idx = B.map(function (x, i) { return i; }), gen = mezcla(['e', 'g', 'n', 'u', 't'], r);
    var L = { e: EL, g: S.glosario.map(function (g) { return g[0]; }).filter(function (x) { return GX.indexOf(x) < 0; }), n: NO, u: US, t: [sem] };
    for (var i = 0; i < 60 && ks.length < 5; i++) { var c = ks.length % 2 === 0 ? una('b', idx) : una(gen[i % 5], L[gen[i % 5]]); if (c && ks.indexOf(c) < 0) ks.push(c); }
    e.f = f; e.sem = sem; e.k = mezcla(ks, r); e.r = []; e.v = (e.v || 0) + 1; S.guarda('repaso', e); return e;
  }
  function racha(e) { var n = 0, d = new Date(); if (e.dias.indexOf(hoy()) < 0) d.setDate(d.getDate() - 1); for (;;) { var s = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); if (e.dias.indexOf(s) < 0) return n; n++; d.setDate(d.getDate() - 1); } }
  function aciertos(e) { return e.k.filter(function (k, i) { var q = arma(k, e.sem); return q && q.o[e.r[i]] === q.ok; }).length; }
  S.repasoTarjeta = function () {
    var e = estado(), h = e.f === hoy(), fin = h && e.r.length >= e.k.length, n = racha(e);
    var s = fin ? aciertos(e) + ' de ' + e.k.length + ' correctas' + (n > 1 ? ', ' + n + ' días seguidos' : '') : h && e.r.length ? 'Vas en la ' + (e.r.length + 1) + ' de ' + e.k.length : '5 preguntas, 2 minutos' + (n > 1 ? ', ' + n + ' días seguidos' : '');
    return '<a class="rp-c' + (fin ? ' fin' : '') + '" href="#/repaso">' + S.ico('repaso', 'ico') + '<span><b>Repaso de hoy</b><span>' + s + '</span></span><i class="ch"></i></a>';
  };
  S.V.repaso = function () {
    var e = estado(); if (e.f !== hoy()) e = nuevo(e);
    return { titulo: 'Repaso', html: '<div id="rp"></div>', despues: function (root) {
      var box = root.querySelector('#rp'), i = Math.min(e.r.length, e.k.length), visto = false;
      function barra() { return '<div class="rp-b" role="img" aria-label="Pregunta ' + Math.min(i + 1, e.k.length) + ' de ' + e.k.length + '">' + e.k.map(function (k, j) { var q = arma(k, e.sem); return '<i class="' + (j < e.r.length ? (q.o[e.r[j]] === q.ok ? 'on' : 'mal') : j === i ? 'ac' : '') + '"></i>'; }).join('') + '</div>'; }
      function pinta() {
        if (i >= e.k.length) return final();
        var q = arma(e.k[i], e.sem), s = visto ? e.r[i] : null;
        box.innerHTML = barra() + '<p class="rp-n">Pregunta ' + (i + 1) + ' de ' + e.k.length + '</p><h2 class="rp-q">' + esc(q.q) + '</h2>' + (q.d ? '<p class="rp-d">' + esc(q.d) + '</p>' : '') +
          '<div class="rp-o">' + q.o.map(function (o, j) { var c = s == null ? '' : o === q.ok ? 'si' : j === s ? 'no' : 'ap'; return '<button type="button" data-j="' + j + '" class="' + c + '"' + (s == null ? '' : ' disabled') + '><span>' + esc(o) + '</span>' + (c === 'si' ? '<svg viewBox="0 0 16 16" role="img" aria-label="Correcta"><path d="M3 8.5L6.5 12L13 4.5"/></svg>' : c === 'no' ? '<svg viewBox="0 0 16 16" role="img" aria-label="Tu respuesta, incorrecta"><path d="M4 4L12 12M12 4L4 12"/></svg>' : '') + '</button>'; }).join('') + '</div>' +
          (s == null ? '' : '<div class="tarjeta rp-e" role="status"><b>' + (q.o[s] === q.ok ? 'Correcto' : 'Respuesta: ' + esc(q.ok)) + '</b><p>' + esc(q.ex) + '</p><a class="enl" href="' + q.h + '">Ver más sobre esto</a></div><button type="button" class="btn pri rp-s">' + (i + 1 < e.k.length ? 'Siguiente pregunta' : 'Ver resultado') + '</button>');
      }
      function final() {
        var ok = aciertos(e), n = racha(e), mal = e.k.map(function (k, j) { var q = arma(k, e.sem); return q.o[e.r[j]] === q.ok ? null : q; }).filter(Boolean);
        box.innerHTML = barra() + '<p class="rp-n">Repaso de hoy' + (n > 1 ? ', ' + n + ' días seguidos' : '') + '</p><h2 class="rp-q">' + ok + ' de ' + e.k.length + ' correctas</h2>' +
          (mal.length ? S.sec('Para repasar') + S.lista(mal.map(function (q) { return S.fila({ h: q.h, t: esc(q.ok), s: esc(q.d || q.q), b: S.badgeIco('repaso') }); }), 'ico') + '<p class="peq" style="margin:10px 2px 18px">Estas preguntas volverán a salir en los próximos repasos.</p>' : '<p class="p2" style="margin:0 0 18px">Todas bien. Mañana hay otras cinco.</p>') +
          '<button type="button" class="btn rp-s" id="rpotra">Hacer otras 5</button>';
      }
      box.addEventListener('click', function (ev) {
        var b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.j != null && !visto) {
          var q = arma(e.k[i], e.sem), bien = q.o[+b.dataset.j] === q.ok; e.r[i] = +b.dataset.j; visto = true;
          e.fallas = e.fallas.filter(function (x) { return x !== q.k; }); if (!bien) e.fallas = e.fallas.concat(q.k).slice(-20);
          if (e.r.length >= e.k.length && e.dias.indexOf(hoy()) < 0) e.dias = e.dias.concat(hoy()).slice(-60);
          S.guarda('repaso', e); pinta(); var s = box.querySelector('.rp-s'); if (s) try { s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) {} return;
        }
        if (b.id === 'rpotra') { e = nuevo(e, true); i = 0; visto = false; pinta(); S.arriba(); return; }
        if (b.classList.contains('rp-s')) { i++; visto = false; pinta(); S.arriba(); }
      });
      pinta();
    } };
  };
  S._repasoClaves = function () { return B.map(function (x, i) { return 'b:' + i; }).concat(EL.map(function (x) { return 'e:' + x; }), S.glosario.filter(function (g) { return GX.indexOf(g[0]) < 0; }).map(function (g) { return 'g:' + g[0]; }), NO.map(function (x) { return 'n:' + x; }), US.map(function (x) { return 'u:' + x; }), ['t:a', 't:b', 't:c']).map(function (k) { return arma(k, 'x'); }); };
})();
