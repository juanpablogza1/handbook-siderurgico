/* Plantas: une la lista de plantas de cada empresa (S.plantas) con las acerías y minas del mapa (S.acerias, S.minas)
   cuando son el mismo lugar. De ese índice salen la búsqueda de plantas, la ficha de cada planta y el directorio.
   Rutas: #/industria/plantas (directorio), #/industria/plantas/<clave> (ficha), #/industria/plantas/<clave>/mapa. */
(function () {
  var esc = S.esc, IDX = null;

  /* ---------- Comparación de nombres ---------- */
  var STOP = {};
  ('planta plantas centro industrial steel works iron acero aceros aceria acerias siderurgica siderurgicas usina complejo ' +
   'otras bases norte oeste este grupo largos planos especiales tubos barras placa recubiertos').split(' ').forEach(function (w) { STOP[w] = 1; });
  function limpio(s) { return S.norm(s || '').replace(/[’'`´]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function conj(a) { var o = {}; a.forEach(function (w) { o[w] = 1; }); return o; }
  function toks(s, fuera) { return limpio(s).split(' ').filter(function (w) { return w.length >= 4 && !STOP[w] && !(fuera && fuera[w]); }); }
  function igual(a, b) { return a === b || (a.length >= 5 && b.length >= 5 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)); }   // Duisburgo = Duisburg
  function cruza(ta, tb) { return ta.some(function (x) { return tb.some(function (y) { return igual(x, y); }); }); }
  function dentro(sub, sup) { return sub.length > 0 && sub.every(function (x) { return sup.some(function (y) { return igual(x, y); }); }); }
  function empresa(id) { var r = null; if (id) S.empresas.forEach(function (e) { if (e.id === id) r = e; }); return r; }

  var EXTRA = ['Guatemala', 'Colombia', 'Canadá', 'Italia', 'Rumania', 'Eslovaquia', 'Serbia', 'Indonesia', 'Vietnam', 'Tailandia', 'Suecia',
    'Finlandia', 'Malasia', 'Perú', 'Uruguay', 'Bélgica', 'Francia', 'Alemania', 'España', 'Polonia', 'Ucrania', 'Países Bajos', 'Reino Unido',
    'Estados Unidos', 'Corea del Sur', 'Japón', 'China', 'India', 'Brasil', 'Argentina', 'México', 'Liberia', 'Australia', 'Sudáfrica'];
  var ALIAS = { 'corea': 'Corea del Sur', 'eeuu': 'Estados Unidos', 'thailand': 'Tailandia' };
  var REGION = /europa|am[eé]rica|asia|centroam[eé]rica|norteam[eé]rica/i;

  function construir() {
    var L = [], por = {}, claves = {}, paises = {};
    S.acerias.concat(S.minas || []).forEach(function (a) { paises[limpio(a[2])] = a[2]; });
    EXTRA.forEach(function (p) { paises[limpio(p)] = paises[limpio(p)] || p; });
    Object.keys(ALIAS).forEach(function (k) { paises[k] = ALIAS[k]; });
    function clave(base) { var k = S.slug(base) || 'planta', kk = k, n = 2; while (claves[kk]) kk = k + '-' + n++; claves[kk] = 1; return kk; }
    function paisesEn(txt) { var t = ' ' + limpio(txt) + ' ', o = []; Object.keys(paises).forEach(function (p) { if (t.indexOf(' ' + p + ' ') >= 0 && o.indexOf(paises[p]) < 0) o.push(paises[p]); }); return o; }

    function est(t, i) { return S.estadoDe ? S.estadoDe(t, i) : null; }
    var sitios = S.acerias.map(function (a, i) { return { t: 'a', i: i, n: a[0], lab: a[1], pais: a[2], ruta: a[5], cap: a[6], emp: a[7], nota: a[8] || '', est: est('a', i), usos: [] }; })
      .concat((S.minas || []).map(function (m, i) { return { t: 'm', i: i, n: m[0], lab: m[1], pais: m[2], cap: m[5], emp: m[6], nota: m[7] || '', est: est('m', i), usos: [] }; }));

    /* 1. Plantas de las fichas de empresa, con sus sitios del mapa. Dos pasadas: primero por nombre;
          después, a las que no encontraron sitio, por ciudad, sin tomar sitios que ya son de otra planta por nombre. */
    var fichas = [];
    Object.keys(S.plantas || {}).forEach(function (id) {
      var e = empresa(id); if (!e) return;
      var fueraE = conj(toks(e.n + ' ' + e.id)), ne = limpio(e.n), grupo = '';
      var cand = sitios.filter(function (s) { return s.emp === id || (s.lab && limpio(s.lab).indexOf(ne) >= 0); });
      S.plantas[id].forEach(function (p) {
        if (typeof p === 'string') { grupo = p; return; }
        var x = { tipo: 'p', key: clave(id + ' ' + p[0]), n: p[0], lugar: p[1] || '', desc: p[2] || '', grupo: grupo, emp: e, sitios: [] };
        var nx = limpio(p[0]), tx = toks(p[0], fueraE);
        var m = cand.filter(function (s) { return limpio(s.n) === nx; });                                   // mismo nombre
        if (!m.length && tx.length) m = cand.filter(function (s) {                                          // palabras distintivas en común,
          var ns = limpio(s.n), ts = toks(s.n, conj(toks(s.lab || '').concat(Object.keys(fueraE))));      // o el nombre del sitio dentro del de la planta
          if (s.t === 'a' && ns.length >= 3 && (' ' + nx + ' ').indexOf(' ' + ns + ' ') >= 0) return true;  // «Dunkerque y Fos-sur-Mer»
          return s.t === 'm' ? dentro(ts, tx) : cruza(tx, ts);
        });
        m.forEach(function (s) { x.sitios.push(s); s.usos.push(x); s.fuerte = true; });
        fichas.push([x, cand, tx]); L.push(x);
      });
    });
    fichas.forEach(function (f) {
      var x = f[0], tx = f[2]; if (x.sitios.length) return;
      var segs = x.lugar.replace(/\(.*?\)/g, '').split(tx.length ? /,/ : /,|\sy\s/).map(limpio).filter(Boolean);
      if (tx.length) segs = segs.slice(0, 1);                                                               // nombre propio: solo la primera ciudad
      f[1].filter(function (s) {
        if (s.fuerte) return false;
        var ns = limpio(s.n);
        return segs.some(function (c) { return ns === c || (!tx.length && cruza(toks(c), toks(s.n))); });
      }).forEach(function (s) { x.sitios.push(s); s.usos.push(x); });
    });
    /* 2. Acerías y minas del mapa que no están en ninguna ficha: entrada propia */
    sitios.forEach(function (s) {
      if (s.usos.length) return;
      var lg = S.lugarNota ? S.lugarNota(s.nota) : '', resto = s.nota;
      if (lg && resto.indexOf(lg) === 0) resto = resto.slice(lg.length).replace(/^[.\s]+/, '');
      var x = { tipo: s.t, key: clave((s.t === 'm' ? 'mina ' : 'aceria ') + s.n), n: s.n, lugar: lg, desc: resto, grupo: '', emp: empresa(s.emp), sitios: [s] };
      s.usos.push(x); L.push(x);
    });
    /* 3. País, etiquetas de búsqueda */
    L.forEach(function (x) {
      var g = x.grupo, gl = limpio((g || '').replace(/\(.*?\)/g, '')), gp = g && paises[gl], enLugar = paisesEn(x.n + ' ' + x.lugar);
      x.region = g && !gp && (REGION.test(g) || paisesEn(g).length) ? g : '';
      x.segmento = g && !gp && !x.region ? g : '';
      var ep = x.emp && x.emp.pais && !/,|\sy\s/.test(x.emp.pais) ? x.emp.pais : '';             // país de la empresa, solo si es uno
      x.pais = x.sitios.length ? x.sitios.map(function (s) { return s.pais; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ')
        : enLugar.length > 1 ? 'Varios países' : enLugar[0] || gp || (x.region ? '' : ep);
      x.mina = x.tipo === 'm' || (x.sitios.length > 0 && x.sitios.every(function (s) { return s.t === 'm'; }));
      /* Inactiva si ninguno de sus sitios del mapa opera hoy (parados o en reconversión) */
      x.off = x.sitios.length > 0 && x.sitios.every(function (s) { return s.est && s.est.off; });
      x.estTag = x.off ? (x.sitios.every(function (s) { return s.est.e === x.sitios[0].est.e; }) ? x.sitios[0].est.tag : 'Inactiva') : '';
      x.quien = x.tipo === 'p' ? x.emp.n : x.sitios[0].lab || (x.emp ? x.emp.n : '');     // en sitios del mapa, quien opera
      var base = limpio(x.emp ? x.emp.n : x.quien);                                                      // quien ya aparece como empresa
      x.ops = x.sitios.map(function (s) { return s.lab; }).filter(function (v, i, a) { return v && a.indexOf(v) === i && limpio(v).indexOf(base) !== 0; });
      x.hay = S.norm([x.n, x.lugar, x.pais, g, x.desc, x.quien, x.mina ? 'mina' : ''].concat(x.ops)
        .concat(x.sitios.map(function (s) { return s.n + ' ' + s.nota + ' ' + (s.t === 'a' && S.rutas[s.ruta] ? S.rutas[s.ruta][0] : ''); })).join(' '));
      x.top = S.norm([x.quien].concat(x.ops).concat(x.sitios.map(function (s) { return s.n; })).concat([x.lugar]).join(' '));
      por[x.key] = x;
    });
    IDX = { L: L, por: por, sitios: sitios };
    return IDX;
  }
  function idx() { return IDX || construir(); }

  /* Clave de la ficha que corresponde a un sitio del mapa ('a' o 'm', índice) */
  S.plantaDeSitio = function (t, i) {
    var s = idx().sitios.filter(function (x) { return x.t === t && x.i === i; })[0];
    return s && s.usos.length ? s.usos[0].key : null;
  };

  /* ---------- Piezas ---------- */
  function fila(href, tt, ss, rt, rtc) {
    return '<li><a href="' + href + '"><span class="gr"><span class="tt">' + tt + '</span>' + (ss ? '<span class="ss">' + ss + '</span>' : '') + '</span>' + (rt ? '<span class="rt' + (rtc ? ' ' + rtc : '') + '">' + rt + '</span>' : '') + '<i class="chev"></i></a></li>';
  }
  function mt(v) { return String(Math.round(v * 10) / 10) + ' Mt'; }
  function capDe(x) { var c = 0; x.sitios.forEach(function (s) { c += s.cap || 0; }); return c; }
  function sub(x) { return [x.quien, x.lugar || x.pais].filter(Boolean).join(' · '); }
  function filaDe(x) {
    var c = capDe(x);
    if (x.off) return fila('#/industria/plantas/' + x.key, esc(x.n), esc(sub(x)), x.estTag, 'off');
    return fila('#/industria/plantas/' + x.key, esc(x.n), esc(sub(x)), x.mina ? (c ? '≈ ' + mt(c) : 'Mina') : c ? '≈ ' + mt(c) : '');
  }
  function lugarLargo(x) {
    var l = x.lugar, p = x.pais;
    if (!l) return p;
    return p && p !== 'Varios países' && limpio(l).indexOf(limpio(p)) < 0 ? l + ', ' + p : l;
  }
  function frases(t) {
    var f = String(t || '').replace(/\.\s+(?=[A-ZÁÉÍÓÚÑ0-9])/g, '.\u0001').split('\u0001').map(function (s) { return s.trim(); }).filter(Boolean);
    return f.map(function (s) { return /[.:]$/.test(s) ? s : s + '.'; });
  }
  function rutaDe(s) { return s.t === 'm' ? 'Mina de hierro' : S.rutas[s.ruta] ? S.rutas[s.ruta][0] : ''; }
  var PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a7 7 0 0 0-7 7c0 5.1 7 12 7 12s7-6.9 7-12a7 7 0 0 0-7-7Zm0 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z"/></svg>';
  var MAPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4Zm1 2.2 4 1.6v10l-4-1.6v-10Zm-5 1.6 3-1.2v10l-3 1.2V7.8Zm11 0 3-1.2v10l-3 1.2v-10Z"/></svg>';
  function gmaps(x) {
    var s = x.sitios[0], q;
    if (x.tipo !== 'p' && s) q = x.n + (s.lab && x.n.indexOf(s.lab) < 0 ? ' ' + s.lab : '') + (x.tipo === 'm' ? ' mina' : '') + (x.lugar ? ', ' + x.lugar : '') + ', ' + s.pais;
    else q = x.n + (x.emp && x.n.indexOf(x.emp.n) < 0 ? ' ' + x.emp.n : '') + ', ' + lugarLargo(x);
    return '<a class="mgm" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) + '" target="_blank" rel="noopener">' + PIN + 'Ver en Google Maps</a>';
  }

  /* ---------- Ficha de una planta ---------- */
  function ficha(x) {
    var s0 = x.sitios, ac = s0.filter(function (s) { return s.t === 'a'; }), mi = s0.filter(function (s) { return s.t === 'm'; });
    var compartido = ac.some(function (s) { return s.usos.length > 1; }), cap = 0, prod = 0;
    ac.forEach(function (s) { cap += s.cap || 0; }); mi.forEach(function (s) { prod += s.cap || 0; });
    if (ac.some(function (s) { return !s.cap; })) cap = 0;                                                 // sin cifra de algún sitio, no se suma
    if (mi.some(function (s) { return !s.cap; })) prod = 0;
    var rutas = ac.map(function (s) { return rutaDe(s); }).filter(function (v, i, a) { return v && a.indexOf(v) === i; });

    /* Etiquetas: procesos leídos de la descripción; para sitios del mapa, ruta y tipo */
    var estS = s0.filter(function (s) { return s.est; }), et = S.estadoTag || function () { return ''; };
    var tg = x.tipo === 'p' ? (S.plantaTags ? S.plantaTags(x.n + '. ' + x.desc) : '') :
      '<div class="tags">' + (estS.length ? et(estS[0].est) : '') + '<i>' + (x.tipo === 'm' ? 'Mina de hierro' : rutas[0] || 'Acería') + '</i></div>';
    /* En plantas de ficha, la etiqueta de estado solo si ningún sitio opera y la descripción no lo dice ya */
    if (x.tipo === 'p' && x.off && tg.indexOf('class="off"') < 0 && tg.indexOf('class="obra"') < 0) {
      var ti = et(estS[0].est);
      tg = tg ? tg.replace('<div class="tags">', '<div class="tags">' + ti) : '<div class="tags">' + ti + '</div>';
    }

    var t = [];
    if (x.emp) t.push(['Empresa', '<a href="#/industria/' + x.emp.id + '">' + esc(x.emp.n) + '</a>']);
    else if (x.quien) t.push(['Empresa', esc(x.quien)]);
    if (x.ops.length) t.push([x.ops.length > 1 ? 'Operan' : 'Opera', esc(x.ops.join(', '))]);
    if (rutas.length && x.tipo === 'p') t.push(['Ruta', rutas.join(', ')]);
    if (cap) t.push([compartido ? 'Capacidad del complejo' : 'Capacidad', '≈ ' + mt(cap) + ' al año']);
    if (prod) t.push(['Mineral', '≈ ' + mt(prod) + ' al año']);
    if (x.pais) t.push([x.pais.indexOf(',') > 0 ? 'Países' : 'País', esc(x.pais)]);
    if (x.segmento) t.push(['Negocio', esc(x.segmento)]);

    var h = '<h2>' + esc(x.n) + '</h2><p class="lead" style="margin-bottom:8px">' + esc(lugarLargo(x) || '') + '</p>' + tg +
      (t.length ? '<div class="tiles pd-t">' + t.map(function (r) { return '<div><b>' + r[0] + '</b><span>' + r[1] + '</span></div>'; }).join('') + '</div>' : '');

    /* Estado de operación, si algún sitio no opera con normalidad */
    if (estS.length) h += '<div class="alert pd-est' + (estS.some(function (s) { return s.est.off; }) ? ' off' : '') + '">' + estS.map(function (s) {
      var nombre = s0.length > 1 || limpio(s.n) !== limpio(x.n);                                             // el sitio, si la planta se llama distinto
      return '<p>' + (nombre ? '<b>' + esc(s.n) + ':</b> ' + esc(s.est.t.charAt(0).toLowerCase() + s.est.t.slice(1)) : esc(s.est.t)) + '.</p>';
    }).join('') + '</div>';

    /* Qué hace */
    var fr = frases(x.desc);
    if (fr.length) h += '<h3>' + (x.tipo === 'p' ? 'Qué hace' : 'Datos') + '</h3>' + (fr.length > 1 ? S.ul(fr) : '<p>' + fr[0] + '</p>');

    /* Dónde está */
    h += '<h3>Dónde está</h3>';
    if (s0.length) {
      h += '<ul class="rows">' + s0.map(function (s) {
        var d = [rutaDe(s), s.cap ? '≈ ' + mt(s.cap) + (s.t === 'm' ? ' de mineral' : '') + ' al año' : ''].filter(Boolean).join(', ');
        var nt = x.tipo === 'p' && s.nota ? s.nota : '';
        return fila('#/industria/plantas/' + x.key + '/mapa', esc(s.n), esc(d + (nt ? '. ' + nt : '')), 'Mapa');
      }).join('') + '</ul>';
    } else h += '<p class="small" style="margin:-4px 0 8px">Esta planta no está en el mapa de la app.</p>';
    h += '<div class="pd-bt">' + (s0.length ? '<a class="mgm app" href="#/industria/plantas/' + x.key + '/mapa">' + MAPA + 'Ver en el mapa</a>' : '') + gmaps(x) + '</div>';
    var izq = h; h = '';                                                                                   // en computadora, «Más…» va en otra columna

    /* Más plantas: de la misma empresa (mismo grupo primero) o, sin empresa, del mismo país */
    var L = idx().L, mas = [], tit = '';
    if (x.emp) {
      var misma = L.filter(function (y) { return y !== x && y.emp === x.emp; });
      var grp = x.grupo ? misma.filter(function (y) { return y.grupo === x.grupo; }) : [];
      mas = (grp.length ? grp : misma).slice(0, 8);
      tit = 'Más de ' + esc(x.emp.n) + (grp.length ? (x.segmento ? ': ' + esc(x.segmento.toLowerCase()) : ' en ' + esc(x.grupo)) : '');
      h += '<h3>' + tit + '</h3><ul class="rows">' + mas.map(filaDe).join('') +
        fila('#/industria/' + x.emp.id, 'Ficha de ' + esc(x.emp.n), 'Todas sus plantas, historia, líderes y clientes') + '</ul>';
    } else if (x.pais) {
      mas = L.filter(function (y) { return y !== x && y.pais === x.pais && y.mina === x.mina; })
        .sort(function (a, b) { return capDe(b) - capDe(a) || a.n.localeCompare(b.n, 'es'); }).slice(0, 8);
      if (mas.length) h += '<h3>Más ' + (x.mina ? 'minas' : 'plantas') + ' en ' + esc(x.pais) + '</h3><ul class="rows">' + mas.map(filaDe).join('') + '</ul>';
    }
    h = S.dk ? '<div class="dk-2 dk-pl"><div>' + izq + '</div><div>' + h + '</div></div>' : izq + h;
    var pie = (s0.length && x.tipo === 'p' && S.aceriasCorte === S.ind.corte ? ['Descripción, ubicación aproximada y capacidad nominal a ' + S.ind.corte + '.']
      : [s0.length ? 'Ubicación aproximada y capacidad nominal a ' + S.aceriasCorte + '.' : '', x.tipo === 'p' ? 'Descripción a ' + S.ind.corte + '.' : ''])
      .concat([s0.length && S.estadoCorte ? 'Estado de operación a ' + S.estadoCorte + '.' : '']).filter(Boolean).join(' ');
    h += '<p class="small" style="margin-top:14px">' + pie + '</p>';
    return { title: x.n, cls: 'ancho', html: h };
  }

  /* ---------- Directorio ---------- */
  function directorio() {
    var L = idx().L, grupos = [], porEmp = {};
    L.forEach(function (x) {
      var k = x.emp ? x.emp.id : x.mina ? '~m' : '~a';
      if (!porEmp[k]) { porEmp[k] = []; }
      porEmp[k].push(x);
    });
    S.empresas.forEach(function (e) { if (porEmp[e.id]) grupos.push([esc(e.n), porEmp[e.id]]); });
    function orden(a) { return a.slice().sort(function (p, q) { return p.pais.localeCompare(q.pais, 'es') || p.n.localeCompare(q.n, 'es'); }); }
    if (porEmp['~a']) grupos.push(['Otras acerías del mapa', orden(porEmp['~a'])]);
    if (porEmp['~m']) grupos.push(['Otras minas de hierro', orden(porEmp['~m'])]);
    var nEmp = grupos.length - (porEmp['~a'] ? 1 : 0) - (porEmp['~m'] ? 1 : 0);
    var h = '<p class="lead">' + L.length + ' plantas, acerías y minas: las de ' + nEmp + ' empresas con ficha y el resto del mapa. ' + S.toca() + ' una para ver su detalle.</p>' +
      '<input class="search" id="pq" type="search" placeholder="Buscar planta, empresa, ciudad o país" autocomplete="off" aria-label="Buscar planta" style="margin:2px 0 10px">' +
      '<div id="pres"></div><div id="pall">' +
      grupos.map(function (g) { return '<details class="sub"><summary><span class="st">' + g[0] + '</span><span class="ct">' + g[1].length + '</span></summary><div class="in"><ul class="rows">' + g[1].map(filaDe).join('') + '</ul></div></details>'; }).join('') +
      '</div><p class="small" style="margin-top:14px">Sitios principales; la lista no es exhaustiva. Las plantas de cada ficha se unen con su acería o mina del mapa cuando son el mismo lugar.</p>';
    return { title: 'Plantas y minas', html: h, after: function (root) {
      var q = root.querySelector('#pq'), res = root.querySelector('#pres'), all = root.querySelector('#pall');
      function pinta() {
        var t = S.norm(q.value.trim());
        S._pdq = q.value;
        if (t.length < 2) { res.innerHTML = ''; all.hidden = false; return; }
        all.hidden = true;
        var r = buscar(t, 80);
        res.innerHTML = r.length ? '<ul class="rows">' + r.map(function (x) { return filaDe(x[0]); }).join('') + '</ul>' : '<p class="lead" style="margin-top:6px">Ninguna planta coincide con «' + esc(q.value) + '». Prueba con el nombre de la ciudad, de la empresa o del país.</p>';
      }
      q.addEventListener('input', pinta);
      if (S._pdq) { q.value = S._pdq; pinta(); }
    } };
  }

  /* ---------- Búsqueda ---------- */
  function nota(x, t) {
    var n = ' ' + limpio(x.n) + ' ', tt = limpio(t);
    if (tt && n.indexOf(' ' + tt) >= 0) return 3;              // empieza una palabra del nombre
    if (S.norm(x.n).indexOf(t) >= 0) return 2.5;
    if (x.top.indexOf(t) >= 0) return 2;                         // empresa, operador, sitio o ciudad
    return 1;                                                    // solo en la descripción
  }
  function buscar(t, max) {
    var r = [];
    idx().L.forEach(function (x, i) { if (x.hay.indexOf(t) >= 0) r.push([x, nota(x, t), i]); });
    r.sort(function (a, b) { return b[1] - a[1] || a[2] - b[2]; });
    return r.slice(0, max);
  }
  /* Filas para el buscador de Inicio: [enlace, título, subtítulo, tipo, puntaje] */
  S.plantasBuscar = function (t, max) {
    return buscar(t, max || 30).map(function (r) {
      var x = r[0];
      return ['#/industria/plantas/' + x.key, esc(x.n), esc(sub(x)), x.off ? x.estTag : x.mina ? 'Mina' : 'Planta', r[1]];
    });
  };
  S.plantasCuenta = function () { return idx().L.length; };
  S.plantasIndice = function () { return idx(); };

  /* Router: #/industria/plantas[/<clave>[/mapa]] */
  S.plantaView = function (p) {
    if (!p[0]) return directorio();
    var x = idx().por[p[0]];
    if (!x) return { title: 'Plantas y minas', html: '<p class="lead">No encontré esa planta. Puede haber cambiado de nombre en una actualización.</p><ul class="rows">' + fila('#/industria/plantas', 'Ver todas las plantas', 'Directorio con buscador') + '</ul>' };
    if (p[1] === 'mapa' && x.sitios.length && S.vistaMapa) return S.vistaMapa(null, { n: x.n, key: x.key, s: x.sitios.map(function (s) { return [s.t, s.i]; }) });
    return ficha(x);
  };
})();
