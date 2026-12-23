/* Siderúrgica 2.0 — núcleo: utilidades, preferencias, guardados y recientes, navegación, buscador, PWA.
   La ruta vive en S.cur y se refleja en location.hash cuando el navegador lo permite: así la app funciona igual
   en GitHub Pages, instalada en el teléfono o dentro de la vista previa. */
window.S = {
  procesos: [], etapas: [], normas: [], orgs: [], empresas: [], grados: [], elementos: [],
  anim: {}, V: {}, cur: '#/', version: '3.4.1'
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
  var st = [[0, [142, 155, 168]], [450, [142, 155, 168]], [700, [158, 36, 16]], [900, [224, 74, 18]], [1050, [255, 138, 26]], [1250, [255, 194, 77]], [1550, [255, 240, 184]]];
  if (t == null) return 'rgb(142,155,168)';
  for (var i = 1; i < st.length; i++) if (t <= st[i][0]) {
    var a = st[i - 1], b = st[i], k = (t - a[0]) / (b[0] - a[0] || 1);
    return 'rgb(' + a[1].map(function (v, j) { return Math.round(v + (b[1][j] - v) * k); }).join(',') + ')';
  }
  return 'rgb(255,240,184)';
};
/* Posición de un toque dentro de un elemento, como fracción 0–1, aun con la app contragirada */
S.localFrac = function (el, cx, cy) {
  var r = el.getBoundingClientRect(), k = S.rot ? S.rot() : 0;
  if (k === -1) return [(r.bottom - cy) / r.height, (cx - r.left) / r.width];
  if (k === 1) return [(cy - r.top) / r.height, (r.right - cx) / r.width];
  return [(cx - r.left) / r.width, (cy - r.top) / r.height];
};

/* ---------- Íconos Colada (cuadrícula de 24 px, trazo 1.75, puntas cuadradas) ---------- */
S.I = {
  inicio: 'M3 11 L12 3 L21 11 M5 9 V21 H19 V9 M10 21 V14 H14 V21',
  procesos: 'M3 3 H10 V10 H3 Z M14 14 H21 V21 H14 Z M10 6.5 H17.5 V14',
  aceros: 'M4 4 H20 V8 H4 Z M4 16 H20 V20 H4 Z M10 8 H14 V16 H10 Z',
  industria: 'M3 21 V11 L9 15 V11 L15 15 V4 H20 V21 Z M8 21 V18 M12 21 V18 M16 21 V18',
  mapa: 'M12 21 L5 13 V7 L8 3 H16 L19 7 V13 Z M10 8 H14 V12 H10 Z',
  buscar: 'M4 10 L7 4 H13 L16 10 L13 16 H7 Z M14 14 L20 20',
  atras: 'M15 4 L7 12 L15 20',
  estrella: 'M6 3 H18 V21 L12 16.5 L6 21 Z',
  ajustes: 'M4 7 H13 M17 7 H20 M4 17 H7 M11 17 H20 M13 4 V10 H17 V4 Z M7 14 V20 H11 V14 Z',
  cerrar: 'M5 5 L19 19 M19 5 L5 19',
  filtro: 'M3 5 H21 L14 13 V20 L10 22 V13 Z',
  ubicar: 'M12 2 V6 M12 18 V22 M2 12 H6 M18 12 H22 M9 8 H15 L17 10 V14 L15 16 H9 L7 14 V10 Z',
  ext: 'M14 4 H20 V10 M20 4 L11 13 M18 14 V20 H4 V6 H10',
  reloj: 'M8 3 H16 L21 8 V16 L16 21 H8 L3 16 V8 Z M12 7 V12 L16 14',
  libro: 'M5 3 H19 V18 H7 L5 20 Z M5 20 H19 V18 M9 8 H15',
  pin: 'M12 21 L6 13 V8 L9 3 H15 L18 8 V13 Z',
  precio: 'M3 3 V21 H21 M6 16 L11 11 L14 14 L20 7 M16 7 H20 V11',
  ruta: 'M4 4 H8 V8 H4 Z M16 16 H20 V20 H16 Z M8 6 H15 V11 H8 V18 H16',
  temp: 'M12 2 L18 10 V16 L14 22 H10 L6 16 V12 L9 14 L10 8 Z',
  llave: 'M15 3 L21 9 L18 12 L15 11 L7 19 L4 20 L3 17 L11 9 L10 6 Z',
  matraz: 'M9 3 H15 M10 3 V9 L4 20 H20 L14 9 V3',
  doc: 'M6 3 H15 L19 7 V21 H6 Z M15 3 V7 H19 M9 14 L11 16 L15 12',
  barras: 'M5 20 V12 M10 20 V5 M15 20 V14 M20 20 V9',
  globo: 'M8 3 H16 L21 8 V16 L16 21 H8 L3 16 V8 Z M3 12 H21 M12 3 V21',
  planta: 'M3 21 V12 L8 15 V12 L13 15 V6 L21 3 V21 Z',
  capas: 'M12 3 L21 8 L12 13 L3 8 Z M3 12.5 L12 17.5 L21 12.5 M3 16.5 L12 21.5 L21 16.5',
  tema: 'M9 4 L5 8 V15 L9 19 H16 L20 15 L14 15 L10 11 Z',
  letra: 'M4 20 L10 4 H12 L18 20 M6.5 14 H15.5 M19 8 H22',
  historia: 'M8 3 H16 L21 8 V16 L16 21 H8 L3 16 V8 Z M12 7 V12 L16 14',
  descarga: 'M12 3 V15 M7 10 L12 15 L17 10 M4 20 H20',
  borrar: 'M4 6 H20 M9 6 V3 H15 V6 M6 6 L7 21 H17 L18 6 M10 10 V17 M14 10 V17',
  comparar: 'M4 5 H10 V19 H4 Z M14 5 H20 V19 H14 Z M12 2 V22',
  calcular: 'M5 3 H19 V21 H5 Z M8 6 H16 V10 H8 Z M8 14 H9 M12 14 H13 M15.5 14 H16 M8 17.5 H9 M12 17.5 H13 M15.5 17.5 H16',
  repaso: 'M4 4 H20 V17 H13 L8 21 V17 H4 Z M8.5 10.5 L11 13 L16 8',
  energia: 'M13 2 L5 13 H11 L10 22 L19 10 H13 Z',
  info: 'M8 3 H16 L21 8 V16 L16 21 H8 L3 16 V8 Z M12 11 V17 M12 7 V7.5'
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
/* Accesos directos: [ruta, ícono, texto] */
S.accesos = function (xs, cls) { return '<div class="acs' + (cls ? ' ' + cls : '') + '">' + xs.map(function (x) { return '<a href="' + x[0] + '">' + S.ico(x[1]) + '<span>' + x[2] + '</span></a>'; }).join('') + '</div>'; };
/* Buscador y filtros que se quedan arriba al bajar. S.alFijo regresa la lista a su inicio cuando cambia el filtro */
S.fijo = function (h) { return '<div class="fij-0"></div><div class="fij">' + h + '</div>'; };
S.alFijo = function (root) {
  var m = root.querySelector('.fij-0'), sc = S.scroller(); if (!m) return;
  var y = m.getBoundingClientRect().top + sc.scrollTop - (sc.id === 'vista' ? sc.getBoundingClientRect().top : document.getElementById('barra').offsetHeight);
  if (sc.scrollTop > y) sc.scrollTop = Math.max(0, y);
};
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
  var t = S.lee('tema', 'oscuro'), oscuroSis = !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  var oscuro = t === 'oscuro' || (t === 'auto' && oscuroSis), root = document.documentElement;
  root.classList.toggle('oscuro', oscuro);
  root.classList.toggle('grande', S.lee('letra', 'normal') === 'grande');
  var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', oscuro ? '#0F151A' : '#F1F3F5');
};

/* ---------- Navegación ----------
   Una sola pila de pantallas: «atrás» regresa a la pantalla anterior, sea de la pestaña que sea.
   Cada pestaña recuerda su última pantalla; tocar la pestaña activa vuelve a su inicio. */
S.TABS = [['inicio', 'Inicio', '#/'], ['procesos', 'Procesos', '#/procesos'], ['aceros', 'Aceros', '#/aceros'], ['industria', 'Industria', '#/industria'], ['mapa', 'Mapa', '#/mapa']];
var DE_TAB = { '': 'inicio', inicio: 'inicio', buscar: '', guardados: 'inicio', recientes: 'inicio', ajustes: 'inicio', glosario: 'inicio', repaso: 'inicio', procesos: 'procesos', aceros: 'aceros', industria: 'industria', mapa: 'mapa' };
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
  if (p[0] === 'buscar' || p[0] === 'ajustes' || p[0] === 'guardados' || p[0] === 'recientes' || p[0] === 'glosario' || p[0] === 'repaso') return '#/';
  if (p[0] === 'mapa') return p.length > 1 ? '#/mapa' : null;
  if (p.length <= 1) return null;
  p.pop();
  return '#/' + p.join('/');
}
var PORT = { '#/': 'Inicio', '#/procesos': 'Procesos', '#/aceros': 'Aceros', '#/industria': 'Industria', '#/mapa': 'Mapa', '#/aceros/grados': 'Grados', '#/aceros/normas': 'Normas', '#/industria/plantas': 'Plantas y minas', '#/procesos/fabricantes': 'Fabricantes' };
S.titulos = (function () { try { return JSON.parse(sessionStorage.getItem('ac2.titulos')) || {}; } catch (e) { return {}; } })();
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
  document.getElementById('b-ajustes').hidden = S.dk || !!p[0];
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
  /* Portadas en teléfono: el título grande vive en la barra. En pantallas interiores, la flecha dice a dónde regresa */
  var raiz = !S.dk && S.esRaiz(S.cur.split('?')[0]), barra = document.getElementById('barra');
  root.classList.toggle('raiz', raiz);
  S.titulos[S.cur] = out.corto || out.titulo || ''; try { sessionStorage.setItem('ac2.titulos', JSON.stringify(S.titulos)); } catch (e) {}
  var ba = document.getElementById('atras'), dest = S.pila.length >= 2 ? S.pila[S.pila.length - 2] : padre(S.cur), et = dest && (S.titulos[dest] || PORT[dest]) || '';
  ba.querySelector('span').textContent = et; ba.setAttribute('aria-label', et ? 'Atrás, a ' + et : 'Atrás');
  /* Título grande en la página: el de la barra aparece solo cuando el grande ya pasó */
  var grande = raiz ? null : vista.querySelector('.cab .h1, .hola .h1, .emp-cab .h1');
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
  ['#/procesos/energia', 'Energía y CO₂ por ruta', 'Cuánto gasta y emite cada ruta', 'energia co2 emisiones huella carbono ruta gj consumo'],
  ['#/aceros/comparar', 'Comparar dos grados', 'Resistencia, química y usos, lado a lado', 'comparar comparador grados diferencia'],
  ['#/aceros/calcular', 'Calculadora', 'Peso, longitud y costo de rollo, hoja, barra y tubo', 'calculadora calcular peso longitud costo rollo hoja barra tubo kg metro'],
  ['#/repaso', 'Repaso', 'Cinco preguntas para comprobar lo aprendido', 'repaso preguntas examen quiz practicar'],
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
