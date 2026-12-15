/* Siderúrgica 2.0 — núcleo: utilidades, preferencias, guardados y recientes, navegación, buscador, PWA.
   La ruta vive en S.cur y se refleja en location.hash cuando el navegador lo permite: así la app funciona igual
   en GitHub Pages, instalada en el teléfono o dentro de la vista previa. */
window.S = {
  procesos: [], etapas: [], normas: [], orgs: [], empresas: [], grados: [], elementos: [],
  anim: {}, V: {}, cur: '#/', version: '2.0'
};

/* ---------- Utilidades ---------- */
S.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
S.norm = function (s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
S.slug = function (s) { return S.norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
S.sinTags = function (s) { return String(s || '').replace(/<[^>]+>/g, ''); };
S.ul = function (arr) { return '<ul class="b">' + arr.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; };
S.kv = function (rows) { return '<table class="kv">' + rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; };
S.logo = function () { return ''; };
S.miles = function (n, d) { var s = Math.abs(n).toFixed(d || 0), p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return (n < 0 ? '−' : '') + p.join('.'); };
S.buscarEn = function (arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; };
/* Color de incandescencia aproximado para una temperatura en °C */
S.tempColor = function (t) {
  var st = [[0, [125, 139, 151]], [450, [125, 139, 151]], [700, [179, 38, 30]], [900, [217, 72, 43]], [1050, [242, 106, 27]], [1250, [255, 197, 61]], [1550, [255, 243, 214]]];
  if (t == null) return 'rgb(125,139,151)';
  for (var i = 1; i < st.length; i++) if (t <= st[i][0]) {
    var a = st[i - 1], b = st[i], k = (t - a[0]) / (b[0] - a[0] || 1);
    return 'rgb(' + a[1].map(function (v, j) { return Math.round(v + (b[1][j] - v) * k); }).join(',') + ')';
  }
  return 'rgb(255,243,214)';
};
/* Posición de un toque dentro de un elemento, como fracción 0–1, aun con la app contragirada */
S.localFrac = function (el, cx, cy) {
  var r = el.getBoundingClientRect(), k = S.rot ? S.rot() : 0;
  if (k === -1) return [(r.bottom - cy) / r.height, (cx - r.left) / r.width];
  if (k === 1) return [(cy - r.top) / r.height, (r.right - cx) / r.width];
  return [(cx - r.left) / r.width, (cy - r.top) / r.height];
};

/* ---------- Íconos (trazo de 24 px) ---------- */
S.I = {
  inicio: 'M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6.5H9V21H4.5a1 1 0 0 1-1-1z',
  procesos: 'M4.5 7.5h15l-1.7 11.1a2 2 0 0 1-2 1.7H8.2a2 2 0 0 1-2-1.7zM2.5 7.5h19M9 3.5c0 1.2 1.5 1.3 1.5 2.5M13.5 3c0 1.3 1.6 1.5 1.6 2.8M8 12h8',
  aceros: 'M4 4h16M4 20h16M12 4v16M7 4v2.2M17 4v2.2M7 20v-2.2M17 20v-2.2',
  industria: 'M3 20.5V11l5.5 3.4V11l5.5 3.4V7.5l2.2-3h2.6l1.7 3v13zM3 20.5h18M7 17.5h2M12 17.5h2M17 17.5h1',
  mapa: 'M9 4 3.5 6.3v13.5L9 17.5l6 2.5 5.5-2.3V4.2L15 6.5zM9 4v13.5M15 6.5V20',
  buscar: 'M10.8 4a6.8 6.8 0 1 1 0 13.6 6.8 6.8 0 0 1 0-13.6zM20 20l-4.4-4.4',
  atras: 'M15 4.5 7.5 12l7.5 7.5',
  estrella: 'M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z',
  ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8v4.4M9 14.8v4.4',
  cerrar: 'M6 6l12 12M18 6 6 18',
  filtro: 'M4 6h16M7 12h10M10 18h4',
  ubicar: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z',
  ext: 'M14 4h6v6M20 4l-8.5 8.5M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  reloj: 'M12 7.5V12l3 2M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z',
  libro: 'M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19',
  pin: 'M12 21s-6.5-6.2-6.5-11.3a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21zM12 7.4a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8z',
  precio: 'M4 4v16h16M7.5 15l3.5-4 3 2.5 5-6',
  ruta: 'M6 5.5a2 2 0 1 1 0 .1M18 18.5a2 2 0 1 1 0 .1M8 5.5h7.5a3.5 3.5 0 0 1 0 7h-7a3.5 3.5 0 0 0 0 7H16',
  temp: 'M10 13.8V5a2 2 0 1 1 4 0v8.8a4 4 0 1 1-4 0zM12 9v7',
  llave: 'M14.6 3.6a5 5 0 0 0-4.8 6.6L3.5 16.5v4h4l6.3-6.3a5 5 0 0 0 6.6-4.8l-3 3-3.3-.4-.4-3.3z',
  matraz: 'M9 3.5h6M10 3.5v5.8L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-8.7V3.5M7.6 14h8.8',
  doc: 'M6 3h8.5L19 7.5V21H6zM14 3v5h5M9 12.5h7M9 16.5h5',
  barras: 'M5 20v-8M10 20V5M15 20v-6M20 20V9',
  globo: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM3.5 12h17M12 3.5c2.6 2.6 2.6 14.4 0 17M12 3.5c-2.6 2.6-2.6 14.4 0 17',
  planta: 'M4 20.5V9.5l4 2.5V9.5l4 2.5V9.5l4 2.5V4h3.5v16.5zM2.5 20.5h19',
  capas: 'M12 3.5 21 8l-9 4.5L3 8zM3 12.5l9 4.5 9-4.5M3 16.5 12 21l9-4.5',
  tema: 'M12 3.5a8.5 8.5 0 1 0 8.5 8.5A6.5 6.5 0 0 1 12 3.5z',
  letra: 'M4 19 9 5l5 14M5.7 14.5h6.6M15 19l3-8 3 8M15.9 16.6h4.2',
  historia: 'M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4M12 8v4.5l3 1.8',
  descarga: 'M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14',
  borrar: 'M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13',
  info: 'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 11v5.5M12 7.6v.2'
};
S.ico = function (k, cls) { return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (S.I[k] || '') + '"/></svg>'; };
var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>', PAUSA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg>';

/* ---------- Piezas de interfaz ---------- */
/* Fila de lista: o = { h: enlace, t, s, m (dato a la derecha), mc (clase del dato), b (insignia HTML), boton } */
S.fila = function (o) {
  var tag = o.h ? 'a' : o.boton ? 'button' : 'div';
  return '<li><' + tag + ' class="fila"' + (o.h ? ' href="' + o.h + '"' : '') + (o.boton ? ' type="button" ' + o.boton : '') + '>' + (o.b || '') +
    '<span class="tx"><span class="t">' + o.t + '</span>' + (o.s ? '<span class="s">' + o.s + '</span>' : '') + '</span>' +
    (o.m != null && o.m !== '' ? '<span class="m' + (o.mc ? ' ' + o.mc : '') + '">' + o.m + '</span>' : '') + (o.h || o.boton ? '<i class="ch"></i>' : '') + '</' + tag + '></li>';
};
S.lista = function (filas, cls) { return filas.length ? '<ul class="lista' + (cls ? ' ' + cls : '') + '">' + filas.join('') + '</ul>' : ''; };
S.badge = function (txt, cls, estilo) { return '<span class="badge' + (cls ? ' ' + cls : '') + '"' + (estilo ? ' style="' + estilo + '"' : '') + '>' + txt + '</span>'; };
S.badgeIco = function (k) { return '<span class="badge">' + S.ico(k) + '</span>'; };
S.iniciales = function (n) {
  var w = String(n).replace(/\(.*?\)/g, '').split(/[\s-]+/).filter(function (x) { return x && /[A-Za-zÁÉÍÓÚÑ0-9]/.test(x[0]) && !/^(de|del|la|las|los|y|e|S\.A\.)$/i.test(x); });
  if (!w.length) return '?';
  if (w.length === 1) return w[0].slice(0, w[0].length <= 4 && w[0] === w[0].toUpperCase() ? 4 : 2).toUpperCase();
  return (w[0][0] + w[1][0]).toUpperCase();
};
S.cab = function (o) {
  return '<header class="cab">' + (o.ctx ? '<p class="ctx">' + (o.c ? '<i style="--c:' + o.c + '"></i>' : '') + o.ctx + '</p>' : '') +
    '<h2 class="h1">' + o.t + '</h2>' + (o.s ? '<p class="sub">' + o.s + '</p>' : '') + (o.acc ? '<div class="cab-acc">' + o.acc + '</div>' : '') + '</header>';
};
S.sec = function (t, extra) { return '<h2 class="sec-t"><span>' + t + '</span>' + (extra || '') + '</h2>'; };
S.etq = function (t, cls) { return '<span class="etq' + (cls ? ' ' + cls : '') + '">' + t + '</span>'; };
S.toca = function (cel, compu) { return S.dk ? (compu || 'Haz clic en') : (cel || 'Toca'); };
S.aviso = function (msg) {
  var t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('si'); clearTimeout(S._toast); S._toast = setTimeout(function () { t.classList.remove('si'); }, 1800);
};

/* ---------- Preferencias y memoria local (prefijo ac2.) ---------- */
S.lee = function (k, def) { try { var v = localStorage.getItem('ac2.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } };
S.guarda = function (k, v) { try { localStorage.setItem('ac2.' + k, JSON.stringify(v)); } catch (e) {} };
S.guardados = function () { return S.lee('guardados', []); };
S.esGuardado = function (r) { return S.guardados().some(function (g) { return g.r === r; }); };
S.alternarGuardado = function (item) {
  var g = S.guardados(), i = -1;
  g.forEach(function (x, k) { if (x.r === item.r) i = k; });
  if (i >= 0) g.splice(i, 1); else g.unshift({ r: item.r, t: item.t, s: item.s || '', tipo: item.tipo || '' });
  S.guarda('guardados', g.slice(0, 200));
  return i < 0;
};
S.recientes = function () { return S.lee('recientes', []); };
S.anotarReciente = function (item) {
  var r = S.recientes().filter(function (x) { return x.r !== item.r; });
  r.unshift({ r: item.r, t: item.t, s: item.s || '', tipo: item.tipo || '', f: Date.now() });
  S.guarda('recientes', r.slice(0, 20));
};
S.tipoIco = { Proceso: 'procesos', Grado: 'aceros', Norma: 'doc', Elemento: 'matraz', Empresa: 'industria', Planta: 'planta', Mina: 'planta', Fabricante: 'llave', Designación: 'doc', Glosario: 'libro', Página: 'info' };
S.filaItem = function (x, m) { return S.fila({ h: x.r, t: S.esc(x.t), s: S.esc([x.tipo, x.s].filter(Boolean).join(' · ')), b: S.badgeIco(S.tipoIco[x.tipo] || 'info'), m: m }); };

/* Tema y tamaño de letra */
S.aplicarTema = function () {
  var t = S.lee('tema', 'oscuro'), oscuroSis = !window.matchMedia || matchMedia('(prefers-color-scheme: dark)').matches;
  var claro = t === 'claro' || (t === 'auto' && !oscuroSis), root = document.documentElement;
  root.classList.toggle('claro', claro);
  root.classList.toggle('grande', S.lee('letra', 'normal') === 'grande');
  var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', claro ? '#eef1f4' : '#101519');
};

/* ---------- Navegación ----------
   Una sola pila de pantallas: «atrás» regresa a la pantalla anterior, sea de la pestaña que sea.
   Cada pestaña recuerda su última pantalla; tocar la pestaña activa vuelve a su inicio. */
S.TABS = [['inicio', 'Inicio', '#/'], ['procesos', 'Procesos', '#/procesos'], ['aceros', 'Aceros', '#/aceros'], ['industria', 'Industria', '#/industria'], ['mapa', 'Mapa', '#/mapa']];
var DE_TAB = { '': 'inicio', inicio: 'inicio', buscar: '', guardados: 'inicio', recientes: 'inicio', ajustes: 'inicio', glosario: 'inicio', procesos: 'procesos', aceros: 'aceros', industria: 'industria', mapa: 'mapa' };
S.pila = [];
S.scrolls = {};
S.ultima = {};
S.tab = 'inicio';
/* Rutas de la versión 1 que pueden venir en enlaces guardados o dentro del contenido */
S.redirigir = function (h) {
  var r = h.replace(/^#\/?/, ''), q = '';
  var iq = r.indexOf('?'); if (iq >= 0) { q = r.slice(iq); r = r.slice(0, iq); }
  var p = r.split('/').filter(Boolean), m;
  if (p[0] === 'inicio') { if (p[1] === 'glosario') return '#/glosario'; if (p[1] === 'acerca') return '#/ajustes'; if (!p[1]) return '#/'; }
  if (p[0] === 'quimica') {
    var mq = { diagrama: 'fe-c', simulador: 'grados' }[p[1]] || p[1];
    return '#/aceros' + (mq ? '/' + mq : '') + (p[2] ? '/' + p[2] : '');
  }
  if (p[0] === 'normas') {
    if (!p[1]) return '#/aceros/normas';
    if (p[1] === 'organismos') return '#/aceros/organismos';
    if (p[1] === 'sistemas') return '#/aceros/designaciones' + (p[2] != null ? '/' + p[2] : '');
    return '#/aceros/normas/' + p.slice(1).join('/');
  }
  if (p[0] === 'industria') {
    if (p[1] === 'mapa') return '#/mapa';
    if (p[1] === 'plantas' && p[3] === 'mapa') return '#/mapa/planta/' + p[2];
    if (p[2] === 'mapa' && p[1]) return '#/mapa/empresa/' + p[1];
  }
  if ((m = /^#\/procesos\/fabricantes$/.exec(h))) return h;
  return '#/' + p.join('/') + q;
};
S.partes = function (h) {
  var r = (h || '#/').replace(/^#\/?/, ''), q = {}, iq = r.indexOf('?');
  if (iq >= 0) { r.slice(iq + 1).split('&').forEach(function (kv) { var a = kv.split('='); if (a[0]) try { q[a[0]] = decodeURIComponent((a[1] || '').replace(/\+/g, ' ')); } catch (e) { q[a[0]] = a[1]; } }); r = r.slice(0, iq); }
  var p = r.split('/').filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
  return { p: p, q: q };
};
function padre(h) {
  var x = S.partes(h), p = x.p;
  if (p[0] === 'buscar' || p[0] === 'ajustes' || p[0] === 'guardados' || p[0] === 'recientes' || p[0] === 'glosario') return '#/';
  if (p[0] === 'mapa') return p.length > 1 ? '#/mapa' : null;
  if (p.length <= 1) return null;
  p.pop();
  return '#/' + p.join('/');
}
S.esRaiz = function (h) { return S.TABS.some(function (t) { return t[2] === h; }); };
S.scroller = function () { return document.documentElement.classList.contains('rot') ? document.getElementById('vista') : (document.scrollingElement || document.documentElement); };
S.arriba = function () { var sc = S.scroller(); try { sc.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { sc.scrollTop = 0; } };

/* Ir a una ruta. o.atras: regresar (saca de la pila). o.reemplazar: no agrega a la pila */
S.ir = function (h, o) {
  o = o || {};
  h = S.redirigir(h || '#/');
  S.scrolls[S.cur] = S.scroller().scrollTop;
  if (o.atras) { if (S.pila.length && S.pila[S.pila.length - 1] === S.cur) S.pila.pop(); if (S.pila[S.pila.length - 1] !== h) S.pila.push(h); }
  else if (o.reemplazar) { S.pila[S.pila.length ? S.pila.length - 1 : 0] = h; }
  else if (S.pila[S.pila.length - 1] !== h) S.pila.push(h);
  if (S.pila.length > 60) S.pila = S.pila.slice(-60);
  try { sessionStorage.setItem('ac2.pila', JSON.stringify(S.pila)); } catch (e) {}
  S.cur = h;
  try { if (location.hash !== h && !(h === '#/' && !location.hash)) { if (o.reemplazar && history.replaceState) history.replaceState(null, '', h); else location.hash = h; } } catch (e) {}
  S.pintar(!!o.atras || !!o.restaurar);
};
S.atras = function () {
  var prev = S.pila.length >= 2 ? S.pila[S.pila.length - 2] : padre(S.cur);
  if (prev) S.ir(prev, { atras: true });
};
S.puedeAtras = function () { return S.pila.length >= 2 || !!padre(S.cur); };

/* Pinta la ruta actual. Cada vista devuelve { titulo, html, despues(raiz), cls, item, mapa } */
S.pintar = function (restaurar) {
  var x = S.partes(S.cur), p = x.p, sec = p[0] || 'inicio';
  var tab = DE_TAB.hasOwnProperty(sec) ? DE_TAB[sec] : 'inicio';
  if (x.q.de && DE_TAB[x.q.de]) tab = DE_TAB[x.q.de];   // ficha abierta desde otra pestaña (p. ej. el mapa): se queda en esa pestaña
  if (tab) S.tab = tab;
  var fn = S.V[sec] || S.V.inicio, out = null;
  try { out = fn(p.slice(1), x.q); } catch (e) { console.error(e); out = null; }
  if (!out) out = { titulo: 'No encontrado', html: S.cab({ t: 'No encontré esa pantalla', s: 'Puede que haya cambiado de lugar en esta versión.' }) + S.lista([S.fila({ h: '#/', t: 'Ir al inicio', b: S.badgeIco('inicio') }), S.fila({ h: '#/buscar', t: 'Buscar en la app', b: S.badgeIco('buscar') })], 'ico') };
  var vista = document.getElementById('vista'), root = document.documentElement;
  if (S._salir) { try { S._salir(); } catch (e) {} S._salir = null; }
  root.classList.toggle('mapa-on', !!out.mapa);
  vista.className = out.cls || '';
  vista.innerHTML = out.html;
  document.getElementById('titulo').textContent = out.titulo || 'Siderúrgica';
  document.title = (out.titulo && out.titulo !== 'Siderúrgica' ? out.titulo + ' · ' : '') + 'Siderúrgica';
  document.getElementById('atras').hidden = !S.puedeAtras() || S.esRaiz(S.cur);
  var bg = document.getElementById('b-guardar');
  S._item = out.item ? { r: S.cur.split('?')[0], t: out.item.t || out.titulo, s: out.item.s || '', tipo: out.item.tipo || '' } : null;
  bg.hidden = !S._item; if (S._item) marcarGuardado();
  document.getElementById('b-buscar').hidden = sec === 'buscar';
  var tabs = document.querySelectorAll('#tabs a');
  for (var i = 0; i < tabs.length; i++) { var on = tabs[i].dataset.tab === S.tab && sec !== 'buscar'; tabs[i].classList.toggle('on', on); if (on) tabs[i].setAttribute('aria-current', 'page'); else tabs[i].removeAttribute('aria-current'); }
  var mas = document.querySelectorAll('#lado nav.mas a');
  for (var j = 0; j < mas.length; j++) { var hh = mas[j].getAttribute('href'); mas[j].classList.toggle('on', S.cur === hh || S.cur.indexOf(hh + '/') === 0); }
  if (S.tab && sec !== 'buscar' && !x.q.de) S.ultima[S.tab] = S.cur;
  S.guarda('ultima', { r: S.cur, f: Date.now() });
  if (S._item) S.anotarReciente(S._item);
  var sc = S.scroller(); sc.scrollTop = 0;
  if (out.despues) { try { out.despues(vista); } catch (e) { console.error(e); } }
  if (restaurar && S.scrolls[S.cur]) sc.scrollTop = S.scrolls[S.cur];
  /* Título grande en la página: el de la barra aparece solo cuando el grande ya pasó */
  var grande = vista.querySelector('.cab .h1, .hola .h1, .emp-cab .h1');
  document.getElementById('barra').classList.toggle('grande', !!grande);
  S._altoCab = grande ? Math.max(0, grande.getBoundingClientRect().bottom - (document.getElementById('barra').getBoundingClientRect().bottom) + sc.scrollTop - 6) : 0;
  bordeBarra();
  if (!restaurar && !out.sinFoco) { try { vista.focus({ preventScroll: true }); } catch (e) {} }
};
function marcarGuardado() {
  var b = document.getElementById('b-guardar'), on = S._item && S.esGuardado(S._item.r);
  b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
  b.setAttribute('aria-label', on ? 'Quitar de guardados' : 'Guardar');
}
function bordeBarra() {
  var b = document.getElementById('barra'); if (!b) return;
  var y = S.scroller().scrollTop; b.classList.toggle('borde', y > 4); b.classList.toggle('pasado', y > (S._altoCab || 0));
}

/* ---------- Buscador ----------
   Puntaje: 3 si una palabra del título empieza con lo buscado, 2 si el título lo contiene, 1 si solo está en el texto. */
S.TIPOS = [['todo', 'Todo'], ['Proceso', 'Procesos'], ['Grado', 'Grados'], ['Norma', 'Normas'], ['Empresa', 'Empresas'], ['Planta', 'Plantas y minas'], ['otro', 'Otros']];
S.PAGINAS = [
  ['#/procesos/ruta', 'Ruta del acero', 'Del mineral o la chatarra al producto, paso a paso', 'ruta mineral chatarra producto camino'],
  ['#/procesos/temperaturas', 'Temperatura de cada proceso', 'Rangos de trabajo en °C', 'temperatura calor grados celsius'],
  ['#/procesos/fabricantes', 'Fabricantes de equipo', 'Quién construye el equipo de una siderúrgica', 'proveedores equipo maquinaria'],
  ['#/aceros/fe-c', 'Diagrama hierro-carbono', 'Fases según carbono y temperatura', 'fe-c fe c diagrama fases austenita ferrita perlita cementita'],
  ['#/aceros/grados', 'Grados comunes', 'Composición, propiedades e índices', 'grados aceros sae aisi'],
  ['#/aceros/normas', 'Normas', 'ASTM, API, EN, JIS, NMX y más', 'normas astm api en jis nmx'],
  ['#/aceros/elementos', 'Elementos de aleación', 'Qué aporta cada elemento', 'elementos aleantes quimica'],
  ['#/aceros/tratamientos', 'Tratamientos térmicos', 'Temple, revenido, recocido…', 'temple revenido recocido normalizado'],
  ['#/aceros/microestructuras', 'Microestructuras', 'Ferrita, perlita, bainita, martensita…', 'microestructura fases'],
  ['#/aceros/propiedades', 'Propiedades mecánicas', 'Qué mide cada propiedad', 'propiedades resistencia dureza tenacidad'],
  ['#/aceros/familias', 'Familias de aceros', 'Cómo se agrupan los grados', 'familias tipos de acero'],
  ['#/aceros/designaciones', 'Designaciones', 'Cómo se nombran los aceros', 'designacion nomenclatura sae aisi en'],
  ['#/aceros/organismos', 'Organismos de normalización', 'Quién emite las normas', 'astm iso api organismos'],
  ['#/industria/precios', 'Precios', 'Rollo caliente, chatarra, mineral, metales y tipo de cambio', 'precio precios hrc chatarra mineral dolar tipo de cambio'],
  ['#/industria/ranking', 'Ranking mundial 2025', 'Los mayores productores de acero', 'ranking productores worldsteel'],
  ['#/industria/panorama', 'Panorama y mercado', 'Cifras del mundo y de México', 'panorama mercado mexico mundo'],
  ['#/industria/plantas', 'Plantas y minas', 'Directorio de todas las plantas', 'plantas minas directorio'],
  ['#/mapa', 'Mapa de acerías', 'Acerías y minas del mundo', 'mapa acerias minas'],
  ['#/glosario', 'Glosario', 'Los términos de la planta y del mercado', 'glosario terminos'],
  ['#/ajustes', 'Ajustes', 'Tema, tamaño de letra, versiones', 'ajustes configuracion tema version']
];
S.buscar = function (q) {
  var t = S.norm(String(q || '').trim()); if (t.length < 2) return [];
  var out = [], tq = t.replace(/[^a-z0-9]+/g, ' ').trim();
  function hit(s) { return S.norm(s).indexOf(t) >= 0; }
  function nota(tt) { var n = ' ' + S.norm(S.sinTags(tt)).replace(/[^a-z0-9]+/g, ' ') + ' '; return tq && n.indexOf(' ' + tq) >= 0 ? 3 : n.indexOf(tq) >= 0 ? 2 : 1; }
  function add(r, tipo, t1, s, extra) { out.push({ r: r, tipo: tipo, t: t1, s: s, p: Math.max(extra || 0, nota(t1)), o: out.length }); }
  S.procesos.forEach(function (p) { if (hit(p.t + ' ' + p.r + ' ' + p.sal + ' ' + p.ent)) add('#/procesos/' + p.id, 'Proceso', p.t, p.r); });
  S.grados.forEach(function (g) { if (hit(g.n + ' ' + g.std + ' ' + g.fam + ' ' + g.u)) add('#/aceros/grados/' + g.id, 'Grado', g.n, g.fam); });
  S.normas.forEach(function (n) { if (hit(n.org + ' ' + n.cod + ' ' + n.t + ' ' + n.usos + ' ' + (n.eq || '') + ' ' + n.gr.map(function (g) { return g[0]; }).join(' '))) add('#/aceros/normas/' + n.id, 'Norma', S.normaNombre(n), n.t); });
  S.elementos.forEach(function (e) { if (hit(e.n + ' ' + e.res) || S.norm(e.s) === t) add('#/aceros/elementos/' + e.s, 'Elemento', e.n + ' (' + e.s + ')', e.res, S.norm(e.s) === t ? 3 : 0); });
  S.empresas.forEach(function (e) {
    var pl = (S.plantas && S.plantas[e.id] || []).map(function (x) { return typeof x === 'string' ? x : x.join(' '); }).join(' ');
    if (hit(e.n + ' ' + e.res + ' ' + e.pais + ' ' + e.esp.join(' ') + ' ' + pl)) add('#/industria/' + e.id, 'Empresa', e.n, e.res);
  });
  if (S.plantasBuscar) S.plantasBuscar(t, 40).forEach(function (r) { out.push({ r: r.r, tipo: r.tipo, t: r.t, s: r.s, p: r.p, o: out.length, m: r.m, mc: r.mc }); });
  Object.keys(S.fab || {}).forEach(function (id) { var f = S.fab[id]; if (hit(f.join(' '))) add('#/procesos/fabricantes/' + id, 'Fabricante', f[0], f[1]); });
  (S.sistemas || []).forEach(function (s, i) { if (hit(s.t)) add('#/aceros/designaciones/' + i, 'Designación', s.t, 'Cómo se nombran los aceros'); });
  S.PAGINAS.forEach(function (x) { if (hit(x[1] + ' ' + x[3])) add(x[0], 'Página', x[1], x[2]); });
  (S.glosario || []).forEach(function (g) { if (hit(g[0] + ' ' + g[1])) add('#/glosario?t=' + encodeURIComponent(g[0]), 'Glosario', g[0], g[1]); });
  out.sort(function (a, b) { return b.p - a.p || a.o - b.o; });
  return out;
};
S.grupoTipo = function (tipo) { return tipo === 'Mina' ? 'Planta' : ['Proceso', 'Grado', 'Norma', 'Empresa', 'Planta'].indexOf(tipo) >= 0 ? tipo : 'otro'; };
S.resaltar = function (txt, q) {
  var t = S.norm(q).trim(); if (t.length < 2) return S.esc(txt);
  var plano = S.sinTags(txt), n = S.norm(plano), i = n.indexOf(t);
  if (i < 0) return S.esc(plano);
  return S.esc(plano.slice(0, i)) + '<mark>' + S.esc(plano.slice(i, i + t.length)) + '</mark>' + S.esc(plano.slice(i + t.length));
};

/* ---------- Computadora o celular ----------
   1 024 px o más de ancho, y sin la app contragirada: barra lateral y vistas en columnas. */
var DK = '(min-width: 1024px)';
S.dk = false;
S.modo = function () {
  var root = document.documentElement, dk = !root.classList.contains('rot') && !!(window.matchMedia && matchMedia(DK).matches);
  if (dk === S.dk && S._modo) return false;
  S._modo = true; S.dk = dk; root.classList.toggle('dk', dk);
  var tabs = document.getElementById('tabs'), nav = document.getElementById('lado-nav'), app = document.getElementById('app');
  if (tabs && nav && app) { if (dk) { if (tabs.parentNode !== nav) nav.appendChild(tabs); } else if (tabs.parentNode !== app) app.appendChild(tabs); }
  return true;
};

/* ---------- iPhone instalado: altura real de la pantalla ---------- */
S.isStandalone = function () { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; };
S.fitIOS = function () {
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!ios || !S.isStandalone()) return;
  var root = document.documentElement;
  function set() {
    var portrait = !window.matchMedia || matchMedia('(orientation: portrait)').matches;
    var h = portrait ? Math.max(screen.height, screen.width) : Math.min(screen.height, screen.width);
    root.style.setProperty('--app-h', Math.max(h, window.innerHeight || 0) + 'px'); root.classList.add('ios-sa');
  }
  set(); window.addEventListener('resize', set); window.addEventListener('orientationchange', function () { setTimeout(set, 300); });
};

/* ---------- Solo vertical en el teléfono ----------
   iOS no deja bloquear la orientación de una app web: al acostar el teléfono se contragira la app. */
S.lockPortrait = function () {
  var root = document.documentElement;
  try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(function () {}); } catch (e) {}
  function angle() { var a = typeof window.orientation === 'number' ? window.orientation : (screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : 0); return ((a % 360) + 360) % 360; }
  function set() {
    var phone = Math.min(screen.width, screen.height) <= 500 && (!window.matchMedia || matchMedia('(pointer: coarse)').matches);
    var a = angle(), land = window.innerWidth > window.innerHeight;
    root.classList.remove('rot', 'rot-l', 'rot-r');
    if (!phone || !land || (a !== 90 && a !== 270)) return;
    var lw = window.innerWidth, lh = window.innerHeight;
    if (root.classList.contains('ios-sa')) { lw = Math.max(screen.width, screen.height, lw); lh = Math.max(Math.min(screen.width, screen.height), lh); }
    root.style.setProperty('--pw', lh + 'px'); root.style.setProperty('--ph', lw + 'px');
    root.classList.add('rot', a === 90 ? 'rot-l' : 'rot-r'); window.scrollTo(0, 0);
  }
  S.rot = function () { return root.classList.contains('rot-l') ? -1 : root.classList.contains('rot-r') ? 1 : 0; };
  set();
  window.addEventListener('resize', set);
  window.addEventListener('orientationchange', function () { set(); setTimeout(set, 300); });
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', function () { setTimeout(set, 50); });
};

/* ---------- Sin zoom en el teléfono (en computadora el zoom del navegador sí se permite) ---------- */
S.noZoom = function () {
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (!S.dk) e.preventDefault(); }, { passive: false }); });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });
  window.addEventListener('wheel', function (e) { if ((e.ctrlKey || e.metaKey) && !S.dk) e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && !S.dk && ['+', '-', '=', '0', '_'].indexOf(e.key) >= 0) e.preventDefault(); });
};

/* ---------- Deslizar desde la orilla izquierda para regresar (app instalada en el teléfono) ---------- */
S.gestoAtras = function () {
  var x0 = 0, y0 = 0, on = false;
  document.addEventListener('touchstart', function (e) {
    if (S.dk || !S.isStandalone() || document.documentElement.classList.contains('rot') || e.touches.length !== 1) { on = false; return; }   // en Safari, el navegador ya tiene su gesto
    var t = e.touches[0]; on = t.clientX < 22 && !e.target.closest('.mp, .chips, .pz-ser, .scroll, .anclas, .fec, .pz-graf');
    x0 = t.clientX; y0 = t.clientY;
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!on) return; on = false;
    var t = e.changedTouches[0];
    if (t.clientX - x0 > 70 && Math.abs(t.clientY - y0) < 60 && S.puedeAtras()) S.atras();
  }, { passive: true });
};

/* ---------- PWA ---------- */
S.pwa = function () {
  try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {}
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); S.installEvt = e; var b = document.getElementById('instbox'); if (b) b.outerHTML = S.installBox(); });
  window.addEventListener('appinstalled', function () { S.installEvt = null; var b = document.getElementById('instbox'); if (b) b.remove(); });
};
S.installBox = function () {
  if (S.isStandalone()) return '';
  if (S.installEvt) return '<div class="inst" id="instbox"><span>Instala la app para usarla sin conexión.</span><button type="button" class="btn pri" onclick="S.instalar()">Instalar</button></div>';
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return '<div class="inst" id="instbox">' + S.ico('descarga') + '<span>' + (ios ? 'Para instalarla en el iPhone: ábrela en Safari, toca Compartir y elige «Agregar a inicio».' : 'Para instalarla: en el menú del navegador elige «Instalar app» o «Agregar a pantalla principal».') + '</span></div>';
};
S.instalar = function () { if (S.installEvt) { S.installEvt.prompt(); S.installEvt = null; } };

/* ---------- Arranque ---------- */
S.start = function () {
  S.aplicarTema();
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', S.aplicarTema); } catch (e) {}
  try { S.pila = JSON.parse(sessionStorage.getItem('ac2.pila') || '[]') || []; } catch (e) { S.pila = []; }
  var h = location.hash.indexOf('#/') === 0 ? location.hash : '';
  /* Al reabrir la app (sin ruta), vuelve a donde estabas si fue hace menos de 3 horas */
  if (!h) { var u = S.lee('ultima', null); if (u && u.r && Date.now() - u.f < 3 * 3600e3 && !S.pila.length) h = u.r; }
  h = S.redirigir(h || '#/');
  if (!S.pila.length || S.pila[S.pila.length - 1] !== h) S.pila.push(h);
  S.cur = h;
  try { if (location.hash !== h && h !== '#/' && history.replaceState) history.replaceState(null, '', h); } catch (e) {}

  window.addEventListener('hashchange', function () {
    var h2 = location.hash || '#/';
    if (h2 === S.cur || h2.indexOf('#/') !== 0) return;
    if (S.pila.length >= 2 && S.pila[S.pila.length - 2] === h2) S.ir(h2, { atras: true }); else S.ir(h2);
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    var href = a.getAttribute('href');
    if (a.dataset.tab) {                                  // pestañas
      var t = a.dataset.tab;
      if (t === S.tab && S.partes(S.cur).p[0] !== 'buscar') { if (S.esRaiz(S.cur)) S.arriba(); else S.ir(href); }
      else S.ir(S.ultima[t] || href, { restaurar: true });
      return;
    }
    S.ir(href);
  });
  document.getElementById('atras').addEventListener('click', S.atras);
  document.getElementById('b-buscar').addEventListener('click', function () { S.ir('#/buscar'); });
  document.getElementById('b-guardar').addEventListener('click', function () {
    if (!S._item) return;
    var si = S.alternarGuardado(S._item); marcarGuardado(); S.aviso(si ? 'Guardado' : 'Quitado de guardados');
  });
  document.getElementById('titulo').addEventListener('click', S.arriba);
  window.addEventListener('scroll', bordeBarra, { passive: true });
  document.getElementById('vista').addEventListener('scroll', bordeBarra, { passive: true });
  /* Buscador de la barra lateral (computadora) y tecla / */
  var lq = document.getElementById('lado-q-in');
  if (lq) {
    lq.addEventListener('input', function () { var v = lq.value; if (S.partes(S.cur).p[0] === 'buscar' && S._buscaEn) S._buscaEn(v); else S.ir('#/buscar?q=' + encodeURIComponent(v)); });
    lq.addEventListener('keydown', function (e) { if (e.key === 'Enter' && S._primerRes) { e.preventDefault(); S.ir(S._primerRes); lq.blur(); } if (e.key === 'Escape') { lq.value = ''; lq.blur(); } });
  }
  document.addEventListener('keydown', function (e) {
    var tg = (document.activeElement && document.activeElement.tagName) || '';
    if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(tg) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (S.dk && lq) { lq.focus(); lq.select(); } else S.ir('#/buscar'); }
    if (e.key === 'Escape' && S.partes(S.cur).p[0] === 'buscar' && !/^(INPUT)$/.test(tg)) S.atras();
  });
  S.fitIOS(); S.lockPortrait(); S.noZoom(); S.gestoAtras(); S.pwa(); S.modo();
  function cambio() { if (S.modo()) S.pintar(true); }
  try { matchMedia(DK).addEventListener('change', cambio); } catch (e) { window.addEventListener('resize', cambio); }
  window.addEventListener('orientationchange', function () { setTimeout(cambio, 400); });
  if (S.preciosRefrescar) setTimeout(S.preciosRefrescar, 400);
  S.pintar(true);
};
