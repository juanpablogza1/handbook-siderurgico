/* Siderúrgica 2.0 — precios del acero y sus insumos, en dólares (o pesos) por tonelada métrica.
   Datos: data/precios.json (formato 2), que GitHub Actions actualiza cada día hábil desde CME (vía Yahoo Finance) y FRED.
   Vista: #/industria/precios. Piezas para Inicio e Industria: S.preciosTicker(), S.preciosResumen(). */
(function () {
  var esc = S.esc;
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var ST = 0.90718474, GT = 1.0160469;
  var RANGOS = [['2', '2 años', 24], ['5', '5 años', 60], ['t', 'Desde 2015', 0]];
  var META = {
    hrc: { n: 'Rollo caliente EE. UU.', k: 'Rollo caliente', c: '#e8792b', u: 't', cot: [ST, 'tonelada corta'], uso: 'Lámina rolada en caliente' },
    bus: { n: 'Chatarra busheling', k: 'Chatarra', c: '#2fae73', u: 't', cot: [GT, 'tonelada larga'], uso: 'Recorte de lámina limpia' },
    mineral: { n: 'Mineral de hierro 62 %', k: 'Mineral', c: '#4f93e8', u: 't', uso: 'Finos en puerto de China' },
    zinc: { n: 'Zinc', k: 'Zinc', uso: 'Galvanizado', u: 't' },
    estano: { n: 'Estaño', k: 'Estaño', uso: 'Hojalata', u: 't' },
    niquel: { n: 'Níquel', k: 'Níquel', uso: 'Inoxidable', u: 't' },
    aluminio: { n: 'Aluminio', k: 'Aluminio', uso: 'Calmado y Galvalume', u: 't' },
    gas: { n: 'Gas natural', k: 'Gas natural', uso: 'Reducción directa', u: 'MMBtu', dec: 2 },
    mxn: { n: 'Tipo de cambio', k: 'Dólar', uso: 'Pesos por dólar', u: 'fx', dec: 2 }
  };
  var PRINC = ['hrc', 'bus', 'mineral'], OTROS = ['zinc', 'estano', 'niquel', 'aluminio', 'gas', 'mxn'], COL_O = '#9a8cf0', COL_M = '#8f9daa';
  var EVENTOS = [[2020, 4, 'Pandemia'], [2022, 3, 'Guerra en Ucrania'], [2025, 6, 'Arancel de 50 % en EE. UU.']];

  function D() { return S.preciosData; }
  function n() { var j = D(); return (+j.fin.slice(0, 4) - j.inicio[0]) * 12 + (+j.fin.slice(5, 7) - j.inicio[1]) + 1; }
  function ix(y, m) { return (y - D().inicio[0]) * 12 + (m - D().inicio[1]); }
  function ym(i) { var t = D().inicio[1] - 1 + i; return [D().inicio[0] + Math.floor(t / 12), t % 12]; }
  function fecha(i) { var a = ym(i); return MES[a[1]] + ' ' + a[0]; }
  function fechaL(i) { var a = ym(i); return MESL[a[1]] + ' de ' + a[0]; }
  function ixIso(f) { return ix(+f.slice(0, 4), +f.slice(5, 7)); }
  function dia(f) { return +f.slice(8, 10) + ' ' + MES[+f.slice(5, 7) - 1] + ' ' + f.slice(0, 4); }
  var num = S.miles;
  function pct(v) { return (v >= 0 ? '+' : '−') + num(Math.abs(v), Math.abs(v) < 10 ? 1 : 0) + ' %'; }
  function lee() {
    var v = S.lee('precios', null);
    if (v && v.r && v.s && v.mon) return v;
    return { r: '5', s: 'comp', mon: 'USD' };
  }
  function guarda(v) { S.guarda('precios', v); }

  /* ---------- Series ----------
     En pesos, cada mes al tipo de cambio promedio de ese mes (FRED, Reserva Federal). */
  function fxEn(i) { var d = D().series.mxn.d; for (var k = Math.min(i, d.length - 1); k >= 0; k--) if (d[k]) return d[k]; return null; }
  function serie(id, mon) {
    if (id === 'margen') return margen(mon);
    var s = D().series[id], m = META[id], N = n(), E = {}, conv = mon === 'MXN' && id !== 'mxn';
    if (!s) return null;
    ((s.est && s.est.m) || []).forEach(function (f) { E[ixIso(f)] = 1; });
    var d = [];
    for (var i = 0; i < N; i++) { var v = s.d[i]; d.push(v == null ? null : conv ? v * fxEn(i) : v); }
    var ult = null;
    if (s.ultimo && s.ultimo.f) { var iu = ixIso(s.ultimo.f); ult = { f: s.ultimo.f, i: iu, v: conv ? s.ultimo.v * fxEn(iu) : s.ultimo.v, diario: s.fuente === 'yahoo' }; }
    return { id: id, m: m, d: d, E: E, ult: ult, s: s, mon: conv ? 'MXN' : 'USD' };
  }
  function margen(mon) {
    var a = serie('hrc', mon), b = serie('bus', mon), d = [], E = {};
    a.d.forEach(function (v, i) { d.push(v != null && b.d[i] != null ? v - b.d[i] : null); if (b.E[i]) E[i] = 1; });
    var ult = a.ult && b.ult && a.ult.i === b.ult.i ? { f: a.ult.f < b.ult.f ? a.ult.f : b.ult.f, i: a.ult.i, v: a.ult.v - b.ult.v, diario: true } : null;
    return { id: 'margen', m: { n: 'Margen rollo − chatarra', k: 'Margen', c: COL_M, u: 't', uso: 'Rollo menos chatarra' }, d: d, E: E, ult: ult, mon: a.mon };
  }
  function ultimoI(s) { for (var i = s.d.length - 1; i >= 0; i--) if (s.d[i] != null) return i; return -1; }
  function unidad(s, corta) {
    var mon = s.mon || 'USD';
    if (s.m.u === 'fx') return 'MXN por USD';
    if (s.m.u === 'MMBtu') return mon + '/MMBtu';
    return corta ? mon + '/t' : (mon === 'MXN' ? 'pesos' : 'dólares') + ' por tonelada';
  }
  function dec(s) { return s.m.dec || 0; }
  function color(s) { return s.m.c || COL_O; }
  /* Precio más reciente: el cierre diario si existe; si no, el promedio (o estimado) del último mes */
  function actual(s) {
    var L = ultimoI(s);
    if (s.ult && s.ult.i >= L) return { v: s.ult.v, i: s.ult.i, txt: s.ult.diario ? 'Cierre del ' + dia(s.ult.f) : 'Promedio de ' + fecha(s.ult.i), est: false };
    return { v: s.d[L], i: L, txt: (s.E[L] ? 'Estimado para ' : 'Promedio de ') + fecha(L), est: !!s.E[L] };
  }
  function cambio(s, k, en) { var L = en == null ? ultimoI(s) : en, a = s.d[L], b = s.d[L - k]; return a != null && b != null && b !== 0 ? 100 * (a / b - 1) : null; }
  function cb(v, txt) { return v == null ? '' : '<span class="cb ' + (v >= 0 ? 'up' : 'dn') + '">' + pct(v) + '</span>' + (txt ? ' <span class="peq">' + txt + '</span>' : ''); }

  /* ---------- Datos en línea ----------
     La app lee data/precios.json del mismo servidor y, si falla o está atrasado, directo de GitHub.
     Sin red usa lo último que descargó y, si nunca se conectó, los datos incluidos en la app. */
  var RAW = 'https://raw.githubusercontent.com/juanpablogza1/handbook-siderurgico/main/data/precios.json', CACHE = 'ac2.preciosData';
  var est = { origen: 'incluido', error: false };
  function valido(j) {
    if (!j || j.v !== 2 || !j.series || !j.inicio || !/^\d{4}-\d{2}$/.test(j.fin || '')) return false;
    var N = (+j.fin.slice(0, 4) - j.inicio[0]) * 12 + (+j.fin.slice(5, 7) - j.inicio[1]) + 1;
    return N > 60 && PRINC.concat(['mxn']).every(function (k) {
      var s = j.series[k]; return s && s.d && s.d.length === N && s.d.filter(function (v) { return typeof v === 'number' && v > 0; }).length > 60;
    }) && OTROS.every(function (k) { var s = j.series[k]; return !s || (s.d && s.d.length === N); });
  }
  function marca(j) { return (j.actualizado || '') + '|' + j.fin; }
  try {
    var g0 = JSON.parse(localStorage.getItem(CACHE) || localStorage.getItem('sid.preciosData2') || 'null');
    if (valido(g0) && marca(g0) >= marca(D())) { S.preciosData = g0; est.origen = 'guardado'; }
  } catch (e) {}
  function bajar(url) {
    return new Promise(function (ok, no) {
      var ctl = window.AbortController ? new AbortController() : null;
      var t = setTimeout(function () { if (ctl) ctl.abort(); no(new Error('tiempo')); }, 8000);
      fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now(), { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (j) { clearTimeout(t); ok(j); }, function (e) { clearTimeout(t); no(e); });
    });
  }
  /* Si llegan datos nuevos y la pantalla los muestra, se vuelve a pintar en el mismo lugar */
  function repintar(hayNuevos) {
    var el = document.getElementById('pz-est'); if (el) el.innerHTML = estadoTxt();
    if (!hayNuevos) return;
    if (S._alPrecios) try { S._alPrecios(); } catch (e) {}   // la calculadora toma el precio nuevo sin borrar lo escrito
    var p = S.partes(S.cur).p;
    if (!p.length || (p[0] === 'industria' && (!p[1] || p[1] === 'precios'))) { S.scrolls[S.cur] = S.scroller().scrollTop; S.pintar(true); }
  }
  S.preciosRefrescar = function () {
    if (!window.fetch || !window.Promise) return null;
    if (S._pzCarga) return S._pzCarga;
    var antes = marca(D());
    S._pzCarga = bajar('data/precios.json').then(function (j) { if (!valido(j) || marca(j) < antes) throw new Error('viejo'); return j; })
      .catch(function () { return bajar(RAW); }).then(function (j) {
        if (!valido(j)) throw new Error('datos inválidos');
        if (marca(j) < antes) throw new Error('datos más viejos que los guardados');
        S.preciosData = j; est = { origen: 'en línea', error: false };
        try { localStorage.setItem(CACHE, JSON.stringify(j)); } catch (e) {}
        S._pzHora = Date.now(); repintar(marca(j) !== antes);
      }).catch(function () { est.error = true; repintar(false); }).then(function () { S._pzCarga = null; });
    return S._pzCarga;
  };
  function estadoTxt() {
    var h = serie('hrc'), ult = h.ult ? dia(h.ult.f) : fecha(ultimoI(h));
    if (est.origen === 'en línea') return '<b class="up">Al día.</b> Último cierre del rollo: ' + ult + '.';
    var q = est.origen === 'guardado' ? 'lo guardado en la última consulta' : 'los datos incluidos en la app';
    return (est.error ? '<b>Sin conexión.</b> ' : 'Buscando precios nuevos… ') + 'Muestra ' + q + ', con cierre del ' + ult + '.';
  }

  /* ---------- Trazos ----------
     Una serie se corta donde no hay dato y va punteada donde es estimada */
  function trazo(s, desde, hasta, x, y) {
    var real = '', es = '', puntos = [], ultR = -2, ultE = -2;
    for (var i = desde; i <= hasta; i++) {
      var v = s.d[i];
      if (v == null) continue;
      var izq = i > desde && s.d[i - 1] != null, der = i < hasta && s.d[i + 1] != null;
      if (!izq && !der) puntos.push(i);
      if (!izq) continue;
      var p0 = x(i - 1).toFixed(1) + ' ' + y(s.d[i - 1]).toFixed(1), p1 = 'L' + x(i).toFixed(1) + ' ' + y(v).toFixed(1);
      if (s.E[i] || s.E[i - 1]) { es += (ultE === i - 1 ? '' : 'M' + p0) + p1; ultE = i; }
      else { real += (ultR === i - 1 ? '' : 'M' + p0) + p1; ultR = i; }
    }
    return { real: real, est: es, puntos: puntos };
  }
  function spark(s, k, w, h) {
    var L = ultimoI(s), desde = Math.max(0, L - k + 1), lo = 1e15, hi = -1e15;
    for (var i = desde; i <= L; i++) if (s.d[i] != null) { lo = Math.min(lo, s.d[i]); hi = Math.max(hi, s.d[i]); }
    var r = hi - lo || 1;
    var t = trazo(s, desde, L, function (i) { return (i - desde) * w / (L - desde); }, function (v) { return h - 3 - (v - lo) * (h - 6) / r; });
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">' +
      (t.real ? '<path d="' + t.real + '" fill="none" stroke="' + color(s) + '" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' : '') +
      (t.est ? '<path d="' + t.est + '" fill="none" stroke="' + color(s) + '" stroke-width="2" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>' : '') + '</svg>';
  }

  /* ---------- Piezas para otras pantallas ---------- */
  /* Inicio: rollo, chatarra, mineral y dólar, con su cambio en el mes y la tendencia de 2 años */
  S.preciosTicker = function () {
    if (!S.preciosData) return '';
    var ids = ['hrc', 'bus', 'mineral', 'mxn'], h = serie('hrc');
    return '<div class="tick">' + ids.map(function (id) {
      var s = serie(id, 'USD'), a = actual(s), c = cambio(s, 12);
      return '<a class="tk" href="#/industria/precios?s=' + id + '"><small>' + esc(s.m.k) + '</small><b>' + num(a.v, dec(s)) + '<u>' + (id === 'mxn' ? 'MXN' : 'USD/t') + '</u></b>' +
        '<span class="c2">' + [[cambio(s, 1), 'mes'], [c, 'año']].map(function (z) { return z[0] == null ? '' : '<span class="cb ' + (z[0] >= 0 ? 'up' : 'dn') + '">' + pct(z[0]) + ' <span class="peq">' + z[1] + '</span></span>'; }).join('') + '</span>' + spark(s, 24, 100, 26) + '</a>';
    }).join('') + '</div><p class="tk-pie"><span>' + (h.ult ? 'Cierre del ' + dia(h.ult.f) : 'Promedio de ' + fecha(ultimoI(h))) + '</span><a href="#/industria/precios" class="enl">Todos los precios</a></p>';
  };
  /* Inicio en teléfono: los cuatro precios en un renglón, con su cambio del mes */
  S.preciosTira = function () {
    if (!S.preciosData) return '';
    var K = { hrc: 'Rollo', bus: 'Chatarra', mineral: 'Mineral', mxn: 'Dólar' }, h = serie('hrc');
    return '<div class="px">' + Object.keys(K).map(function (id) {
      var s = serie(id, 'USD'), c = cambio(s, 1);
      return '<a href="#/industria/precios?s=' + id + '" aria-label="' + esc(s.m.n) + ', ' + num(actual(s).v, dec(s)) + (id === 'mxn' ? ' pesos' : ' dólares por tonelada') + '"><small>' + K[id] + '</small><b>' + num(actual(s).v, dec(s)) + '</b>' + (c == null ? '' : '<span class="cb ' + (c >= 0 ? 'up' : 'dn') + '">' + pct(c) + '</span>') + '</a>';
    }).join('') + '</div><p class="tk-pie"><span>Cambio en el mes. ' + (h.ult ? 'Cierre del ' + dia(h.ult.f) : 'Promedio de ' + fecha(ultimoI(h))) + '</span><a href="#/industria/precios" class="enl">Ver más</a></p>';
  };
  /* Industria: tarjeta con el rollo caliente y su tendencia de 5 años */
  S.preciosResumen = function () {
    if (!S.preciosData) return '';
    var A = serie('hrc'), C = serie('bus'), M = serie('mineral'), a = actual(A), c = cambio(A, 12);
    return '<a class="tarjeta pz-res" href="#/industria/precios"><span class="pz-lect"><span><small>Rollo caliente EE. UU.</small><b class="num">' + num(a.v, 0) + '<u>USD/t</u></b></span>' +
      '<span class="cb ' + (c >= 0 ? 'up' : 'dn') + '">' + (c == null ? '' : pct(c) + '<br><span class="peq">en 12 meses</span>') + '</span></span>' +
      '<span class="pz-sp">' + spark(A, 60, 300, 56) + '</span><span class="peq">Chatarra ' + num(actual(C).v, 0) + ' USD/t · mineral ' + num(actual(M).v, 0) + ' USD/t. ' + a.txt + '.</span></a>';
  };

  /* ---------- Gráfica: un solo eje, en unidades reales ---------- */
  function paso(r) { var m = Math.pow(10, Math.floor(Math.log(r) / Math.LN10)); return [1, 2, 2.5, 5, 10].map(function (k) { return k * m; }).filter(function (p) { return p >= r; })[0]; }
  function grafica(ss, rango, cero, eventos) {
    var W = S.dk ? 720 : 360, H = S.dk ? 300 : 232, X0 = 44, X1 = W - 10, Y0 = H - 26, Y1 = 28;
    var L = Math.max.apply(null, ss.map(ultimoI)), r = RANGOS.filter(function (x) { return x[0] === rango; })[0] || RANGOS[1];
    var desde = r[2] ? Math.max(0, L + 1 - r[2]) : 0, lo = 1e15, hi = -1e15;
    ss.forEach(function (s) { for (var i = desde; i <= L; i++) if (s.d[i] != null) { lo = Math.min(lo, s.d[i]); hi = Math.max(hi, s.d[i]); } });
    if (cero && lo > 0) lo = 0;
    var p = paso((hi - lo) / 4 || 1); lo = Math.floor(lo / p) * p; hi = Math.ceil(hi / p) * p; if (hi === lo) hi = lo + p;
    function x(i) { return X0 + (X1 - X0) * (i - desde) / Math.max(1, L - desde); }
    function y(v) { return Y0 - (Y0 - Y1) * (v - lo) / (hi - lo); }
    var dp = p < 1 ? (p < 0.1 ? 2 : 1) : 0, g = '';
    for (var t = lo; t <= hi + p / 2; t += p) g += '<path class="gr" d="M' + X0 + ' ' + y(t).toFixed(1) + 'H' + X1 + '"/><text x="' + (X0 - 6) + '" y="' + (y(t) + 3.5).toFixed(1) + '" text-anchor="end">' + num(t, dp) + '</text>';
    var a0 = ym(desde)[0], a1 = ym(L)[0], cada = a1 - a0 > (S.dk ? 10 : 6) ? 2 : 1;
    for (var a = a0 + 1; a <= a1; a++) if ((a - a0) % cada === 0) { var i0 = ix(a, 1); if (i0 > desde) g += '<path class="gr" d="M' + x(i0).toFixed(1) + ' ' + Y0 + 'v5"/><text x="' + x(i0).toFixed(1) + '" y="' + (Y0 + 17) + '" text-anchor="middle">' + a + '</text>'; }
    var ev = [], prevX = null;
    (eventos || []).forEach(function (e) {
      var i = ix(e[0], e[1]); if (i < desde || i > L) return;
      ev.push(e); var xe = x(i), cy = prevX !== null && xe - prevX < 20 ? Y1 - 2 : Y1 - 16; prevX = xe; xe = xe.toFixed(1);
      g += '<path class="gr" d="M' + xe + ' ' + (cy + 8) + 'V' + Y0 + '" stroke-dasharray="2 3"/><circle cx="' + xe + '" cy="' + cy + '" r="8.5" class="ev-c"/><text x="' + xe + '" y="' + (cy + 3.5) + '" text-anchor="middle" class="ev-t">' + ev.length + '</text>';
    });
    var hayEst = false;
    ss.forEach(function (s) {
      var tr = trazo(s, desde, L, x, y), c = color(s);
      if (tr.est) hayEst = true;
      g += '<path d="' + tr.real + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
        (tr.est ? '<path d="' + tr.est + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-dasharray="4 3"/>' : '') +
        tr.puntos.map(function (i) { return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(s.d[i]).toFixed(1) + '" r="3" fill="' + c + '"/>'; }).join('');
    });
    /* Rótulo directo al final de cada línea, si hay más de una */
    if (ss.length > 1) {
      var ys = ss.map(function (s) { var Ls = ultimoI(s); return { s: s, y: y(s.d[Ls]) }; }).sort(function (p1, p2) { return p1.y - p2.y; });
      for (var k = 1; k < ys.length; k++) if (ys[k].y - ys[k - 1].y < 12) ys[k].y = ys[k - 1].y + 12;
      g += ys.map(function (o) { return '<text x="' + (X1 - 2) + '" y="' + (o.y - 6).toFixed(1) + '" text-anchor="end" class="rot">' + esc(o.s.m.k) + '</text>'; }).join('');
    }
    g += '<g class="pz-cur" style="display:none"><path class="cur-l"/>' + ss.map(function (s) { return '<circle data-s="' + s.id + '" r="5" fill="' + color(s) + '" class="cur-p"/>'; }).join('') + '</g>';
    g += '<rect class="pz-hit" x="' + (X0 - 8) + '" y="0" width="' + (X1 - X0 + 16) + '" height="' + H + '" fill="transparent"/>';
    return { svg: '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Precio mensual de ' + esc(ss.map(function (s) { return s.m.n; }).join(', ')) + '">' + g + '</svg>',
      ev: ev, desde: desde, L: L, x: x, y: y, ss: ss, hayEst: hayEst, W: W, Y0: Y0, Y1: Y1, X0: X0, X1: X1 };
  }
  /* Deslizar el dedo, o pasar el cursor, sobre la gráfica: cursor y lectura del mes */
  function montar(box, G, leer) {
    var svg = box.querySelector('svg'), cur = svg.querySelector('.pz-cur'), hit = svg.querySelector('.pz-hit');
    function pon(i) {
      leer(i);
      if (i < 0) { cur.style.display = 'none'; return; }
      cur.style.display = ''; var xi = G.x(i).toFixed(1);
      cur.querySelector('path').setAttribute('d', 'M' + xi + ' ' + G.Y1 + 'V' + G.Y0);
      G.ss.forEach(function (s) {
        var k = cur.querySelector('circle[data-s="' + s.id + '"]'), v = s.d[i];
        k.style.display = v == null ? 'none' : ''; if (v != null) { k.setAttribute('cx', xi); k.setAttribute('cy', G.y(v).toFixed(1)); }
      });
    }
    function mover(e) {
      var f = S.localFrac(svg, e.clientX, e.clientY)[0];
      var i = Math.round(G.desde + (f * G.W - G.X0) / (G.X1 - G.X0) * (G.L - G.desde));
      pon(Math.max(G.desde, Math.min(G.L, i)));
    }
    hit.addEventListener('pointerdown', mover);
    hit.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons || e.pressure) mover(e); });
    svg.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') pon(-1); });
    pon(-1);
  }

  /* ---------- Lectura: el número grande arriba de la gráfica ---------- */
  function lectura(G, i, mon) {
    var ss = G.ss;
    if (ss.length === 1) {
      var s = ss[0], a = actual(s), v = i < 0 ? a.v : s.d[i], at = i < 0 ? a.txt : (s.E[i] ? 'Estimado para ' : 'Promedio de ') + fecha(i);
      var k = i < 0 ? ultimoI(s) : i;
      if (s.id === 'margen') {
        var p12 = s.d[k - 12], dif = p12 != null && s.d[k] != null ? s.d[k] - p12 : null;
        return '<span><small>' + at + '</small><b class="num">' + (v == null ? 'sin dato' : num(v, 0)) + '<u>' + unidad(s, true) + '</u></b></span><span class="cb">' +
          (dif == null ? '' : '<span class="' + (dif >= 0 ? 'up' : 'dn') + '">' + (dif >= 0 ? '+' : '−') + num(Math.abs(dif), 0) + '</span><br><span class="peq">contra un año antes</span>') + '</span>';
      }
      var c1 = cambio(s, 1, k), c12 = cambio(s, 12, k);
      return '<span><small>' + at + '</small><b class="num">' + (v == null ? 'sin dato' : num(v, dec(s))) + '<u>' + unidad(s, true) + '</u></b></span><span class="cb">' +
        (c1 == null ? '' : cb(c1, 'en el mes') + '<br>') + (c12 == null ? '' : cb(c12, 'en 12 meses')) + '</span>';
    }
    return '<span style="flex:1"><small>' + (i < 0 ? 'Último dato de cada uno' : fecha(i)) + ', ' + unidad(ss[0], true) + '</small><span class="pz-ley">' + ss.map(function (s) {
      var Ls = i < 0 ? ultimoI(s) : i, v = i < 0 ? actual(s).v : s.d[Ls];
      return '<span><i style="background:' + color(s) + '"></i>' + esc(s.m.k) + ' <b class="num">' + (v == null ? '—' : num(v, dec(s))) + '</b>' + (v != null && s.E[Ls] ? ' <span class="peq">est.</span>' : '') + '</span>';
    }).join('') + '</span></span>';
  }

  /* ---------- Textos ---------- */
  function claves() {
    var A = serie('hrc'), C = serie('bus'), M = serie('mineral'), G = margen('USD'), LA = ultimoI(A), pk = 0;
    A.d.forEach(function (v, i) { if (v != null && v > (A.d[pk] || 0)) pk = i; });
    var i50 = ix(2025, 5), base = [];
    for (var i = ix(2015, 1); i <= ix(2019, 12); i++) if (G.d[i] != null) base.push(G.d[i]);
    var gBase = base.reduce(function (a, b) { return a + b; }, 0) / (base.length || 1), gHoy = G.d[ultimoI(G)];
    function desde(s) { var L = ultimoI(s); return s.d[i50] && s.d[L] ? pct(100 * (s.d[L] / s.d[i50] - 1)) : 'sin dato'; }
    return S.ul([
      '<b>El rollo caliente</b> promedia ' + num(A.d[LA], 0) + ' USD/t en ' + fecha(LA) + ', ' + pct(cambio(A, 12)) + ' en 12 meses. Es la referencia de la lámina en Norteamérica.',
      '<b>Desde el arancel de 50 %</b>, en vigor desde junio de 2025, el rollo va ' + desde(A) + ', la chatarra ' + desde(C) + ' y el mineral ' + desde(M) + ' (contra mayo de 2025).',
      '<b>El margen rollo − chatarra</b> es de ' + num(gHoy, 0) + ' USD/t, contra ' + num(gBase, 0) + ' USD/t en promedio de 2015 a 2019: lo que le queda a una acería eléctrica por tonelada para pagar energía, electrodos, mano de obra y laminación.',
      '<b>El máximo del rollo</b> fue en ' + fechaL(pk) + ', con ' + num(A.d[pk], 0) + ' USD/t, por la demanda pospandemia. Hoy está ' + pct(100 * (A.d[LA] / A.d[pk] - 1)) + ' respecto a ese pico.',
      '<b>El mineral no sigue al acero de EE. UU.:</b> su precio lo marca la demanda de China, que produce la mitad del acero del mundo.']);
  }
  function fuentes() {
    var b = D().series.bus, e = b.est, r = e && e.r ? num(e.r, 2) : null;
    function f(t, quien, filas) { return '<div class="fuente"><b>' + t + '</b><small>' + quien + '</small>' + filas.map(function (x) { return '<p><b>' + x[0] + '.</b> ' + x[1] + '</p>'; }).join('') + '</div>'; }
    return '<p class="p2">Todos los precios son públicos y gratuitos. El acero y la chatarra vienen de los futuros que cotizan en CME, la bolsa de Chicago, tomados de Yahoo Finance. Los demás vienen de FRED, la base de datos de la Reserva Federal de San Luis. Todo se convierte a toneladas métricas.</p>' +
      f('Rollo caliente EE. UU.', 'Futuro de rollo caliente del Medio Oeste de CME (clave HRC), que liquida contra el índice de CRU', [
        ['Qué mide', 'El precio de lámina rolada en caliente en rollo, entregada en el Medio Oeste de EE. UU.'],
        ['Cómo se toma', 'Contrato del mes en curso: el precio del día es su cierre; el del mes, el promedio de los cierres.'],
        ['Unidades', 'CME cotiza por tonelada corta (907 kg). Por tonelada métrica el precio es 10 % mayor.']]) +
      f('Chatarra busheling', 'Futuros de chatarra No. 1 busheling de CME, que liquidan contra Fastmarkets', [
        ['Qué mide', 'Recortes de lámina limpia de las estampadoras, con poco cobre: la carga preferida del horno eléctrico para hacer lámina.'],
        ['Cambio de contrato', 'Hasta diciembre de 2025, el contrato del Medio Oeste (BUS); desde 2026, su sucesor de Chicago (BCH). La app guarda cada mes y la historia real crece sola.'],
        ['Meses estimados', e && e.m && e.m.length ? 'De ' + fechaL(ixIso(e.m[0])) + ' a ' + fechaL(ixIso(e.m[e.m.length - 1])) + ' no hay cotización pública; se estiman con el índice de precios al productor de chatarra de la Oficina de Estadísticas Laborales de EE. UU. (serie ' + esc(e.codigo) + ').' + (r ? ' De 2015 a 2025, los cambios mensuales del índice y de la busheling tuvieron una correlación de ' + r + '.' : '') + ' En la gráfica van punteados.' : 'Si falta la cotización de algún mes, se estima con el índice de precios al productor de chatarra y se marca como estimado.'],
        ['Unidades', 'Cotiza por tonelada larga (1 016 kg).']]) +
      f('Mineral de hierro', 'Fondo Monetario Internacional, vía FRED', [
        ['Qué mide', 'Finos con 62 % de hierro entregados en puerto de China, promedio del mes. China compra la mayor parte del mineral que se vende por mar.'],
        ['Cuándo sale', 'A principios del mes siguiente: va uno o dos meses atrás del acero.']]) +
      f('Metales, gas y tipo de cambio', 'FMI, Administración de Información Energética de EE. UU. y Reserva Federal, vía FRED', [
        ['Zinc, estaño, níquel y aluminio', 'Precios del FMI basados en la Bolsa de Metales de Londres, promedio del mes. Cada compra lleva además un premio por entrega y forma.'],
        ['Gas natural', 'Henry Hub, Luisiana: la referencia del gas que México importa y que alimenta la reducción directa.'],
        ['Tipo de cambio', 'Promedio del mes del peso por dólar de la Reserva Federal (EXMXUS), muy cercano al FIX de Banxico.']]) +
      S.sec('Lo que estas cifras no dicen') + S.ul([
        '<b>No son el precio en México.</b> Son la referencia pública más cercana: los contratos de lámina en México suelen ligarse al rollo de EE. UU., más o menos un diferencial.',
        '<b>Un futuro no es una factura.</b> El precio real de cada operación depende de volumen, calidad y flete.',
        '<b>No descuentan la inflación.</b> Son precios corrientes de cada mes.']) +
      '<p class="peq">Cada día hábil, al cierre del mercado, un proceso automático en GitHub descarga los precios y los guarda en el archivo de datos de la app. Sin conexión, la app usa lo último que descargó.</p>';
  }

  /* ---------- Vista ---------- */
  var SELS = [['comp', 'Comparar']].concat(PRINC.concat(['margen'], OTROS).map(function (id) { return [id, id === 'margen' ? 'Margen' : META[id].k]; }));
  S.vistaPrecios = function (q) {
    var sel = lee(), mon = sel.mon, hay = function (id) { return id === 'comp' || id === 'margen' || !!D().series[id]; };
    if (q && q.s && hay(q.s)) sel.s = q.s;
    if (!hay(sel.s)) sel.s = 'comp';
    var lista = PRINC.concat(['margen'], OTROS.filter(function (id) { return D().series[id]; })).map(function (id) {
      var s = serie(id, mon), a = actual(s), c = id === 'margen' ? null : cambio(s, 12);
      return S.fila({ boton: 'data-s="' + id + '"', t: esc(s.m.n), s: esc(s.m.uso + ' · ' + a.txt.charAt(0).toLowerCase() + a.txt.slice(1)), m: '<b class="num">' + num(a.v, dec(s)) + '</b> <span class="peq">' + unidad(s, true) + '</span>' + (c == null ? '' : '<br>' + cb(c)),
        b: '<span class="badge" style="background:color-mix(in srgb,' + color(s) + ' 22%,var(--capa-2))"><i style="display:block;width:14px;height:3px;border-radius:0;background:' + color(s) + '"></i></span>' });
    });
    var h = S.cab({ t: 'Precios', s: 'Referencias del acero y de lo que se usa para hacerlo. Se actualizan solas cada día hábil.' }) +
      '<div class="seg" id="pz-mon" role="group" aria-label="Moneda"><button type="button" data-m="USD">Dólares</button><button type="button" data-m="MXN">Pesos</button></div>' +
      '<p class="peq" id="pz-est" style="margin:-4px 2px 12px">' + estadoTxt() + '</p>' +
      '<div class="col2"><div><div class="pz-ser" id="pz-sel" role="group" aria-label="Qué graficar">' + SELS.filter(function (x) { return hay(x[0]); }).map(function (x) { return '<button type="button" class="chip" data-s="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="pz-graf"><div class="pz-lect" id="pz-lect" aria-live="polite"></div><div id="pz-g"></div>' +
      '<div class="pz-rangos" id="pz-r">' + RANGOS.map(function (r) { return '<button type="button" data-r="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '</div>' +
      '<p class="pz-est" id="pz-nota"></p></div>' +
      '<p class="peq" style="margin:0 2px">' + (S.dk ? 'Pasa el cursor' : 'Desliza el dedo') + ' sobre la gráfica para leer cada mes.</p></div>' +
      '<div><h2 class="sec-t" style="margin-top:' + (S.dk ? '0' : '24px') + '"><span>Todos los precios</span></h2>' + S.lista(lista, 'ico pz-lista') + '<p class="peq" style="margin:8px 2px 0">' + S.toca() + ' uno para verlo en la gráfica.</p></div></div>' +
      S.sec('Cómo leer estos precios') + claves() + S.sec('De dónde salen') + fuentes();
    return { titulo: 'Precios', cls: 'ancho', html: h, despues: function (root) {
      function pintar() {
        var ss = sel.s === 'comp' ? PRINC.map(function (id) { return serie(id, mon); }) : [serie(sel.s, mon)];
        var cero = sel.s !== 'mxn' && sel.s !== 'margen', G = grafica(ss, sel.r, cero, sel.s === 'comp' || PRINC.indexOf(sel.s) >= 0 || sel.s === 'margen' ? EVENTOS : null);
        root.querySelector('#pz-g').innerHTML = G.svg;
        var notas = G.ev.map(function (e, k) { return '<b>' + (k + 1) + '</b> ' + e[2] + ' (' + MES[e[1] - 1] + ' ' + e[0] + ')'; });
        if (G.hayEst) notas.push('Línea punteada: chatarra estimada, en meses sin cotización pública.');
        if (sel.s === 'hrc' && mon === 'USD') notas.push('En CME: ' + num(actual(ss[0]).v * ST, 0) + ' USD por tonelada corta.');
        if (sel.s === 'margen') notas.push('Lo que cobra el rollo por encima de su carga de chatarra: guía del margen de una acería eléctrica.');
        root.querySelector('#pz-nota').innerHTML = notas.join(' · ');
        root.querySelectorAll('#pz-sel .chip').forEach(function (b) { b.classList.toggle('on', b.dataset.s === sel.s); b.setAttribute('aria-pressed', b.dataset.s === sel.s ? 'true' : 'false'); });
        root.querySelectorAll('#pz-r button').forEach(function (b) { b.classList.toggle('on', b.dataset.r === sel.r); });
        root.querySelectorAll('.pz-lista .fila').forEach(function (b) { b.classList.toggle('on', b.dataset.s === sel.s); });
        var lect = root.querySelector('#pz-lect');
        montar(root.querySelector('#pz-g'), G, function (i) { lect.innerHTML = lectura(G, i, mon); });
      }
      function elegir(s, bajar) {
        sel.s = s; guarda(sel); pintar();
        try { history.replaceState(null, '', '#/industria/precios?s=' + s); S.cur = '#/industria/precios?s=' + s; S.pila[S.pila.length - 1] = S.cur; } catch (e) {}
        if (bajar) { var g = root.querySelector('.pz-graf'); try { g.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }
        var c = root.querySelector('#pz-sel .chip.on'), cont = root.querySelector('#pz-sel'); if (c && cont && !S.dk) cont.scrollLeft = Math.max(0, c.offsetLeft - 60);
      }
      root.querySelector('#pz-sel').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) elegir(b.dataset.s, false); });
      root.querySelector('.pz-lista').addEventListener('click', function (e) { var b = e.target.closest('.fila'); if (b) elegir(b.dataset.s, !S.dk); });
      root.querySelector('#pz-r').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; sel.r = b.dataset.r; guarda(sel); pintar(); });
      root.querySelectorAll('#pz-mon button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mon); b.setAttribute('aria-pressed', b.dataset.m === mon ? 'true' : 'false'); });
      root.querySelector('#pz-mon').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.dataset.m === sel.mon) return;
        sel.mon = b.dataset.m; guarda(sel); S.scrolls[S.cur] = S.scroller().scrollTop; S.pintar(true);
      });
      pintar();
      var c = root.querySelector('#pz-sel .chip.on'), cont = root.querySelector('#pz-sel'); if (c && cont && !S.dk) cont.scrollLeft = Math.max(0, c.offsetLeft - 60);
      if (!S._pzHora || Date.now() - S._pzHora > 600000) S.preciosRefrescar();
    } };
  };
})();
