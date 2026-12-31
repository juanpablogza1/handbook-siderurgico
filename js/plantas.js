/* Siderúrgica 2.0 — plantas: estado de operación, índice que une las plantas de cada empresa con las acerías y minas
   del mapa cuando son el mismo lugar, buscador, directorio y ficha de cada planta.
   Rutas: #/industria/plantas (directorio) y #/industria/plantas/<clave> (ficha). */
(function () {
  var esc = S.esc, IDX = null;

  /* ---------- Estado de operación ----------
     null = opera con normalidad. off = hoy no produce (parada o en reconversión). */
  var EST = { p: 'Parada', r: 'En reconversión', a: 'Acería en arranque', v: 'Opera en parte' };
  S.estadoDe = function (t, i) {
    var a = t === 'm' ? (S.minas || [])[i] : S.acerias[i], m = t === 'm' ? S.estadoMinas : S.estadoAcerias, x = a && m && m[a[0]];
    return x ? { e: x[0], tag: EST[x[0]] || '', t: x[1], off: x[0] === 'p' || x[0] === 'r' } : null;
  };
  S.activa = function (t, i) { var x = S.estadoDe(t, i); return !x || !x.off; };
  S.etqEstado = function (x) { return x ? S.etq(x.tag, x.off ? 'off' : 'obra') : ''; };
  /* Lugar al inicio de la nota de un sitio del mapa («Monclova, Coahuila. …») */
  S.lugarNota = function (nota) {
    var t = (nota || '').replace(/\b(Ste|St|Sta|Sto|Cd|Gral)\. /g, '$1\u0002').split('.')[0].replace(/\u0002/g, '. ').trim();
    return t && t.length <= 32 && !/\d/.test(t) && !/única|cuna|capacidad|proceso|reconversión|antes|considerada|grupo|planta|opera/i.test(t) ? t : '';
  };
  S.gmaps = function (q) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); };
  /* Marcador como el del mapa: círculo rojo (acería), rombo amarillo (mina), hueco gris (no opera) */
  S.marca = function (tipo, off) { return '<span class="badge mk"><i class="mk-' + (tipo === 'm' ? 'm' : tipo === 'a' ? 'a' : 'p') + (off ? ' off' : '') + '"></i></span>'; };

  /* ---------- Procesos de cada planta, deducidos de su descripción, en orden de flujo ----------
     Las frases sobre lo que está parado, en obra o en reconversión no generan etiquetas de proceso. */
  var TAGS = [[/(^|[^a-záéíóúñ])minas?(?![a-záéíóúñ])|miner[ií]a/i, 'Minería'], [/pélet|peletizadora/i, 'Pélet'], [/coquer[ií]a/i, 'Coque'], [/reducci[oó]n directa|hierro esponja|\bHBI\b/i, 'Reducción directa'],
    [/integradas?|altos? hornos?/i, 'Integrada'], [/acer[ií]as? el[eé]ctricas?|hornos? el[eé]ctricos?|miniacer[ií]as?/i, 'Horno eléctrico'],
    [/en caliente|rollo caliente/i, 'Laminación en caliente'], [/(?<!acabado )en fr[ií]o|(^|[\s:])fr[ií]o y/i, 'Laminación en frío'], [/acabado en fr[ií]o/i, 'Acabado en frío'], [/galvan/i, 'Galvanizado'], [/pintado|prepintado/i, 'Pintado'], [/hojalata|esta[ñn]ado/i, 'Hojalata'],
    [/acero el[eé]ctrico|silicio|grano orientado/i, 'Acero eléctrico'], [/inoxidable/i, 'Inoxidable'], [/\bplaca\b/i, 'Placa'], [/\btub(o|os|er[ií]a)\b/i, 'Tubería'], [/\bplanos\b/i, 'Planos'],
    [/varilla|alambr[oó]n|\blargos\b|\bbarras?\b|vigas|rieles|perfiles (estructurales|comerciales|pesados|especiales|H\b)/i, 'Largos'], [/\balambres?\b|trefilado|malla|clavo/i, 'Alambre'],
    [/chatarra|reciclaje/i, 'Chatarra'], [/centros? de servicio|corte (longitudinal|a medida)/i, 'Centro de servicio']];
  var NOPROC = /parad[ao]s?\b|cerrad[ao]s?\b|apag|sin alto horno|se sustituye|en construcci[oó]n|conversi[oó]n|transici[oó]n/i;
  /* Devuelve [[texto, clase]] */
  S.plantaTags = function (txt) {
    var cl = String(txt).split(/[.;]\s+(?=[A-ZÁÉÍÓÚ])|;\s*/), live = [], out = [], obra = false, off = false;
    cl.forEach(function (c) {
      if (!NOPROC.test(c)) { live.push(c); return; }
      if (/en construcci[oó]n|conversi[oó]n|transici[oó]n|se sustituye/i.test(c)) obra = true;
      if (/(^|\s)(parad[ao]s?|cerrad[ao]s?) (desde|entre|en)\b/i.test(c) && !/área/i.test(c)) off = true;
    });
    var t = live.join('. ');
    var fb = [[/laminaci[oó]n|laminador/i, 'Laminación'], [/l[aá]mina|rollo/i, 'Planos'], [/recubiert/i, 'Recubiertos'], [/estructuras|edificios/i, 'Estructuras']];
    TAGS.forEach(function (x) { if (out.length < 5 && x[0].test(t)) out.push([x[1], '']); });
    fb.forEach(function (x) { if (!out.length && x[0].test(t)) out.push([x[1], '']); });
    if (obra) out.unshift(['En obra o reconversión', 'obra']);
    if (off) out.unshift(['Parada', 'off']);
    return out;
  };
  S.etqs = function (arr) { return arr.length ? '<div class="etqs">' + arr.map(function (x) { return S.etq(esc(x[0]), x[1]); }).join('') + '</div>' : ''; };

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

    function est(t, i) { return S.estadoDe(t, i); }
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
      var lg = S.lugarNota(s.nota), resto = s.nota;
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

  S.plantasIndice = function () { return idx(); };
  S.plantasCuenta = function () { return idx().L.length; };
  /* Plantas de la ficha de una empresa, en el mismo orden que S.plantas[id] */
  S.plantasDeEmpresa = function (id) { return idx().L.filter(function (x) { return x.tipo === 'p' && x.emp && x.emp.id === id; }); };

  /* ---------- Piezas ---------- */
  function mt(v) { return String(Math.round(v * 10) / 10) + ' Mt'; }
  function capDe(x) { var c = 0; x.sitios.forEach(function (s) { c += s.cap || 0; }); return c; }
  function sub(x) { return [x.quien, x.lugar || x.pais].filter(Boolean).join(' · '); }
  function tipoDe(x) { return x.mina ? 'm' : x.sitios.length ? 'a' : 'p'; }
  function dato(x) { var c = capDe(x); return x.off ? [x.estTag, 'off'] : [c ? '≈ ' + mt(c) : x.mina ? 'Mina' : '', '']; }
  function filaDe(x) { var d = dato(x); return S.fila({ h: '#/industria/plantas/' + x.key, t: esc(x.n), s: esc(sub(x)), m: d[0], mc: d[1], b: S.marca(tipoDe(x), x.off) }); }
  S.filaPlanta = filaDe;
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
  function consulta(x) {
    var s = x.sitios[0];
    if (x.tipo !== 'p' && s) return x.n + (s.lab && x.n.indexOf(s.lab) < 0 ? ' ' + s.lab : '') + (x.tipo === 'm' ? ' mina' : '') + (x.lugar ? ', ' + x.lugar : '') + ', ' + s.pais;
    return x.n + (x.emp && x.n.indexOf(x.emp.n) < 0 ? ' ' + x.emp.n : '') + ', ' + lugarLargo(x);
  }
  S.plantaGmaps = function (x) { return S.gmaps(consulta(x)); };

  /* ---------- Año de inauguración ---------- */
  function anio(v) { v = String(v); return { y: v.replace(/^[fp]/, ''), k: /^[fp]/.test(v) ? v.charAt(0) : '' }; }
  function rotulo(k, mina) { return k === 'f' ? 'Fundada' : k === 'p' ? 'Arranque previsto' : mina ? 'En operación desde' : 'Inaugurada'; }
  function inicioDe(x) {   // [rótulo, texto]
    var v = (S.inicios || {})[x.key], a;
    if (v == null) return [x.mina ? 'En operación desde' : 'Inaugurada', 'Sin dato confirmado'];
    if (!Array.isArray(v)) { a = anio(v); return [rotulo(a.k, x.mina), a.y]; }
    return [v.length > 1 ? 'Años de inauguración' : 'Inaugurada', v.map(function (p) { a = anio(p[1]); return p[0] + ', ' + a.y + (a.k === 'f' ? ' (fundada)' : ''); }).join('; ')];
  }
  /* Para un sitio del mapa: su año, aunque la ficha reúna varias plantas */
  S.inicioSitio = function (t, i) {
    var s = idx().sitios.filter(function (q) { return q.t === t && q.i === i; })[0], r = '';
    if (s) s.usos.some(function (x) {
      var v = (S.inicios || {})[x.key], a; if (v == null) return false;
      if (Array.isArray(v)) { v = v.filter(function (p) { var n = limpio(s.n), m = limpio(p[0]); return n.indexOf(m) >= 0 || m.indexOf(n) >= 0; })[0]; if (!v) return false; v = v[1]; }
      a = anio(v); r = rotulo(a.k, t === 'm') + (a.k === 'p' ? ': ' : a.k || t !== 'm' ? ' en ' : ' ') + a.y; return true;
    });
    return r;
  };

  /* ---------- Ficha de una planta ---------- */
  function ficha(x) {
    var s0 = x.sitios, ac = s0.filter(function (s) { return s.t === 'a'; }), mi = s0.filter(function (s) { return s.t === 'm'; });
    var compartido = ac.some(function (s) { return s.usos.length > 1; }), cap = 0, prod = 0;
    ac.forEach(function (s) { cap += s.cap || 0; }); mi.forEach(function (s) { prod += s.cap || 0; });
    if (ac.some(function (s) { return !s.cap; })) cap = 0;                                                 // sin cifra de algún sitio, no se suma
    if (mi.some(function (s) { return !s.cap; })) prod = 0;
    var rutas = ac.map(rutaDe).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
    var estS = s0.filter(function (s) { return s.est; });

    /* Etiquetas: estado primero; en plantas de ficha, los procesos de la descripción; en sitios del mapa, tipo y ruta */
    var tg = x.tipo === 'p' ? S.plantaTags(x.n + '. ' + x.desc) : [[x.tipo === 'm' ? 'Mina de hierro' : rutas[0] || 'Acería', '']];
    if (x.tipo !== 'p' && estS.length) tg.unshift([estS[0].est.tag, estS[0].est.off ? 'off' : 'obra']);
    if (x.tipo === 'p' && x.off && !tg.some(function (t) { return t[1]; })) tg.unshift([estS[0].est.tag, 'off']);

    var t = [];
    if (x.emp) t.push(['Empresa', '<a href="#/industria/' + x.emp.id + '" class="enl">' + esc(x.emp.n) + '</a>']);
    else if (x.quien) t.push(['Empresa', esc(x.quien)]);
    if (x.ops.length) t.push([x.ops.length > 1 ? 'Operan' : 'Opera', esc(x.ops.join(', '))]);
    if (rutas.length && x.tipo === 'p') t.push(['Ruta', rutas.join(', ')]);
    if (cap) t.push([compartido ? 'Capacidad del complejo' : 'Capacidad', '≈ ' + mt(cap) + ' al año']);
    if (prod) t.push(['Mineral', '≈ ' + mt(prod) + ' al año']);
    if (x.pais) t.push([x.pais.indexOf(',') > 0 ? 'Países' : 'País', esc(x.pais)]);
    if (x.segmento) t.push(['Negocio', esc(x.segmento)]);
    var ini = inicioDe(x); t.push([ini[0], esc(ini[1])]);

    var acc = (s0.length ? '<a class="btn pri" href="#/mapa/planta/' + x.key + '">' + S.ico('mapa') + 'Ver en el mapa</a>' : '') +
      '<a class="btn" href="' + S.plantaGmaps(x) + '" target="_blank" rel="noopener">' + S.ico('pin') + 'Google Maps</a>';
    var izq = S.cab({ ctx: esc(x.mina ? (x.quien ? x.quien + ' · mina de hierro' : 'Mina de hierro') : x.quien || 'Acería'), t: esc(x.n), s: esc(lugarLargo(x) || '') }) +
      S.etqs(tg) + '<div class="btns">' + acc + '</div>';
    if (estS.length) izq += '<div class="aviso' + (estS.some(function (s) { return s.est.off; }) ? ' off' : '') + '">' + estS.map(function (s) {
      var nombre = s0.length > 1 || limpio(s.n) !== limpio(x.n);
      return '<p>' + (nombre ? '<b>' + esc(s.n) + ':</b> ' + esc(s.est.t.charAt(0).toLowerCase() + s.est.t.slice(1)) : esc(s.est.t)) + '.</p>';
    }).join('') + '</div>';
    if (t.length) izq += '<div class="datos" style="margin-top:14px">' + t.map(function (r) { return '<div class="dato"><small>' + r[0] + '</small><b>' + r[1] + '</b></div>'; }).join('') + '</div>';
    var fr = frases(x.desc);
    if (fr.length) izq += S.sec(x.tipo === 'p' ? 'Qué hace' : 'Datos') + (fr.length > 1 ? S.ul(fr) : '<p>' + fr[0] + '</p>');

    var der = S.sec('Dónde está');
    if (s0.length) der += S.lista(s0.map(function (s) {
      var d = [rutaDe(s), s.cap ? '≈ ' + mt(s.cap) + (s.t === 'm' ? ' de mineral' : '') + ' al año' : ''].filter(Boolean).join(', ');
      var nt = x.tipo === 'p' && s.nota ? s.nota : '';
      return S.fila({ h: '#/mapa/planta/' + x.key, t: esc(s.n), s: esc(d + (nt ? '. ' + nt : '')), m: 'Mapa', b: S.marca(s.t, s.est && s.est.off) });
    }), 'ico');
    else der += '<p class="peq">Esta planta no está en el mapa de la app. Google Maps la busca por nombre y ciudad.</p>';

    /* Más plantas: de la misma empresa (mismo grupo primero) o, sin empresa, del mismo país */
    var L = idx().L, mas;
    if (x.emp) {
      var misma = L.filter(function (y) { return y !== x && y.emp === x.emp; });
      var grp = x.grupo ? misma.filter(function (y) { return y.grupo === x.grupo; }) : [];
      mas = (grp.length ? grp : misma).slice(0, 8);
      der += S.sec('Más de ' + esc(x.emp.n) + (grp.length ? (x.segmento ? ': ' + esc(x.segmento.toLowerCase()) : ' en ' + esc(x.grupo)) : '')) +
        S.lista(mas.map(filaDe).concat([S.fila({ h: '#/industria/' + x.emp.id, t: 'Ficha de ' + esc(x.emp.n), s: 'Todas sus plantas, historia, gente y clientes', b: S.badge(esc(S.iniciales(x.emp.n))) })]), 'ico');
    } else if (x.pais) {
      mas = L.filter(function (y) { return y !== x && y.pais === x.pais && y.mina === x.mina; })
        .sort(function (a, b) { return capDe(b) - capDe(a) || a.n.localeCompare(b.n, 'es'); }).slice(0, 8);
      if (mas.length) der += S.sec('Más ' + (x.mina ? 'minas' : 'plantas') + ' en ' + esc(x.pais)) + S.lista(mas.map(filaDe), 'ico');
    }
    var pie = (s0.length && x.tipo === 'p' && S.aceriasCorte === S.ind.corte ? ['Descripción, ubicación aproximada y capacidad nominal a ' + S.ind.corte + '.']
      : [s0.length ? 'Ubicación aproximada y capacidad nominal a ' + S.aceriasCorte + '.' : '', x.tipo === 'p' ? 'Descripción a ' + S.ind.corte + '.' : ''])
      .concat([s0.length && S.estadoCorte ? 'Estado de operación a ' + S.estadoCorte + '.' : '']).filter(Boolean).join(' ');
    pie += ' Años: Global Energy Monitor e historia de las empresas.';
    der += '<p class="peq" style="margin-top:18px">' + pie + '</p>';
    return { titulo: x.n, cls: 'ancho', html: '<div class="col2"><div>' + izq + '</div><div>' + der + '</div></div>',
      item: { t: x.n, s: sub(x), tipo: x.mina ? 'Mina' : 'Planta' } };
  }

  /* ---------- Directorio con buscador ---------- */
  var FILTROS = [['', 'Todas'], ['a', 'Acerías y plantas'], ['m', 'Minas'], ['off', 'Que no operan']];
  function pasa(x, f) { return !f || (f === 'm' ? x.mina : f === 'a' ? !x.mina : x.off); }
  function directorio(q) {
    var L = idx().L, nEmp = 0, porEmp = {};
    L.forEach(function (x) { var k = x.emp ? x.emp.id : x.mina ? '~m' : '~a'; if (!porEmp[k]) { porEmp[k] = []; if (x.emp) nEmp++; } porEmp[k].push(x); });
    var st = S.lee('plantasFiltro', ''), texto = q.q != null ? q.q : (S._pdq || '');
    var h = S.cab({ t: 'Plantas y minas', s: L.length + ' plantas, acerías y minas: las de ' + nEmp + ' empresas con ficha y el resto del mapa.' }) +
      S.fijo('<label class="campo">' + S.ico('buscar') + '<input id="pq" type="search" placeholder="Planta, empresa, ciudad o país" autocomplete="off" enterkeyhint="search" aria-label="Buscar planta"></label>' +
      '<div class="chips" id="pf" role="group" aria-label="Filtrar">' + FILTROS.map(function (f) {
        var n = L.filter(function (x) { return pasa(x, f[0]); }).length;
        return '<button type="button" class="chip" data-f="' + f[0] + '">' + f[1] + ' <small>' + n + '</small></button>';
      }).join('') + '</div>') + '<div id="pl"></div>' +
      '<p class="peq" style="margin-top:18px">Sitios principales; la lista no es exhaustiva. Las plantas de cada ficha se unen con su acería o mina del mapa cuando son el mismo lugar.</p>';
    return { titulo: 'Plantas y minas', html: h, despues: function (root) {
      var inp = root.querySelector('#pq'), out = root.querySelector('#pl');
      function pinta() {
        var t = S.norm(inp.value.trim()); S._pdq = inp.value;
        root.querySelectorAll('#pf .chip').forEach(function (b) { b.classList.toggle('on', b.dataset.f === st); b.setAttribute('aria-pressed', b.dataset.f === st ? 'true' : 'false'); });
        if (t.length >= 2) {
          var r = buscar(t, 400).filter(function (x) { return pasa(x[0], st); });
          out.innerHTML = r.length ? '<p class="res-g"><span>' + r.length + (r.length === 1 ? ' resultado' : ' resultados') + '</span></p>' + S.lista(r.map(function (x) { return filaDe(x[0]); }), 'ico')
            : '<div class="vacio"><b>Ninguna planta coincide con «' + esc(inp.value) + '»</b>Prueba con la ciudad, la empresa o el país.</div>';
          return;
        }
        var html = '', ab = S._plAb = S._plAb || {};
        function grupo(id, t, b, xs) { return '<details class="plg" data-g="' + id + '"' + (ab[id] ? ' open' : '') + '><summary>' + b + '<b>' + esc(t) + '</b><em>' + xs.length + '</em><i class="ch"></i></summary>' + S.lista(xs.map(filaDe), 'ico') + '</details>'; }
        S.empresas.forEach(function (e) {
          var xs = (porEmp[e.id] || []).filter(function (x) { return pasa(x, st); });
          if (xs.length) html += grupo(e.id, e.n, S.badge(esc(S.iniciales(e.n))), xs);
        });
        [['~a', 'Otras acerías del mapa'], ['~m', 'Otras minas de hierro']].forEach(function (g) {
          var xs = (porEmp[g[0]] || []).filter(function (x) { return pasa(x, st); }).sort(function (p, q2) { return p.pais.localeCompare(q2.pais, 'es') || p.n.localeCompare(q2.n, 'es'); });
          if (xs.length) html += grupo(g[0], g[1], S.badgeIco(g[0] === '~m' ? 'pin' : 'planta'), xs);
        });
        out.innerHTML = html || '<div class="vacio">Nada con ese filtro.</div>';
      }
      inp.value = texto;
      out.addEventListener('toggle', function (e) { var d = e.target; if (d.dataset && d.dataset.g) S._plAb[d.dataset.g] = d.open; }, true);
      inp.addEventListener('input', function () { pinta(); S.alFijo(root); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.blur(); });
      root.querySelector('#pf').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; st = b.dataset.f; S.guarda('plantasFiltro', st); pinta(); S.alFijo(root); });
      pinta();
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
  S.plantasBuscar = function (t, max) {
    return buscar(t, max || 30).map(function (r) {
      var x = r[0], d = dato(x);
      return { r: '#/industria/plantas/' + x.key, tipo: x.mina ? 'Mina' : 'Planta', t: x.n, s: sub(x), p: r[1], m: d[0], mc: d[1], x: x };
    });
  };

  /* Router: #/industria/plantas[/<clave>] */
  S.vistaPlantas = function (p, q) {
    if (!p[0]) return directorio(q || {});
    var x = idx().por[p[0]];
    if (!x) return { titulo: 'Plantas y minas', html: S.cab({ t: 'No encontré esa planta', s: 'Puede haber cambiado de nombre en una actualización.' }) + S.lista([S.fila({ h: '#/industria/plantas', t: 'Ver todas las plantas', s: 'Directorio con buscador', b: S.badgeIco('planta') })], 'ico') };
    return ficha(x);
  };
})();
