/* Siderúrgica 2.0 — Procesos: lista por etapa, ruta del acero interactiva, temperaturas, ficha de cada proceso
   con su animación, y fabricantes de equipo. */
(function () {
  var esc = S.esc, find = S.buscarEn;
  function colorP(p) { return p.temp == null ? '#8E9BA8' : S.tempColor(p.temp); }
  function corto(t) { return t.replace(/^Laminación/, 'Lam.').replace(/^Metalurgia secundaria/, 'Metalurgia sec.'); }
  function badgeP(p, n) { return '<span class="badge temp" style="--c:' + colorP(p) + '">' + n + '</span>'; }

  /* Control de reproducción de la animación, con ícono */
  var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>', PAUSA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg>';
  S.montarAnim = function (root, p) {
    var st = root.querySelector('.stage'); if (!st) return;
    var svg = st.querySelector('svg'), b = st.querySelector('.ctl'); if (!svg || !b) return;
    if (p) guia(st, svg, p);
    var pausa = false;
    function ui() { b.innerHTML = pausa ? PLAY : PAUSA; b.setAttribute('aria-label', pausa ? 'Reproducir la animación' : 'Pausar la animación'); b.title = pausa ? 'Reproducir' : 'Pausar'; }
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { try { svg.pauseAnimations(); pausa = true; } catch (e) {} }
    b.addEventListener('click', function () { try { if (pausa) svg.unpauseAnimations(); else svg.pauseAnimations(); pausa = !pausa; ui(); } catch (e) {} });
    ui();
  };

  /* Guía de la animación: el paso elegido se enciende en el dibujo y su texto se lee al lado.
     En las animaciones por fases (BOF y horno eléctrico) el dibujo se queda repitiendo la fase del paso. */
  function guia(st, svg, p) {
    var g = st.querySelector('.guia'), bs = g.querySelectorAll('[data-i]'), ts = g.querySelectorAll('.gt > div'), ms = svg.querySelectorAll('.an'), fase = null, act = 0;
    function faseDe(i) {
      var r = null;
      ms.forEach(function (a) {
        if (r || a.textContent !== String(i + 1)) return;
        var an = a.parentNode.querySelector(':scope > animate[attributeName="opacity"]'); if (!an) return;
        var k = an.getAttribute('keyTimes').split(';').map(Number), v = an.getAttribute('values').split(';'), d = parseFloat(an.getAttribute('dur')), x = v.indexOf('1');
        if (x >= 0) r = { d: d, a: k[x] * d + .02, b: k[x + 1] * d - .05 };
      });
      return r;
    }
    function pinta(i) {
      act = i;
      bs.forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
      ts.forEach(function (t, k) { t.classList.toggle('on', k === i); });
      ms.forEach(function (a) { var si = a.textContent === String(i + 1); a.classList.toggle('act', si); a.classList.toggle('no', !si); });
      fase = faseDe(i); if (fase) try { svg.setCurrentTime(fase.a); } catch (e) {}
    }
    g.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) pinta(+b.dataset.i); });
    g.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d || !e.target.closest('[data-i]')) return;
      e.preventDefault(); var n = (act + d + bs.length) % bs.length; pinta(n); bs[n].focus();
    });
    var reloj = setInterval(function () { if (!fase) return; try { var t = svg.getCurrentTime() % fase.d; if (t < fase.a - .1 || t > fase.b) svg.setCurrentTime(fase.a); } catch (e) {} }, 120);
    S._salir = function () { clearInterval(reloj); };
    pinta(0);
  }

  /* ================= Portada ================= */
  function rutasMini() {
    function tc(id) { var p = find(S.procesos, id); return p ? colorP(p) : '#8E9BA8'; }
    var H = 30, N = [
      ['i', 95, 20, 168, 'Alto horno y convertidor', '70 % del acero mundial', tc('bof')],
      ['e', 265, 20, 150, 'Horno eléctrico', '30 %, sobre todo chatarra', tc('eaf')],
      ['c', 180, 74, 150, 'Colada continua', '', tc('colada-continua')],
      ['p', 59, 124, 104, 'Planos', '', tc('laminacion-caliente')], ['l', 180, 124, 104, 'Largos', '', tc('largos')], ['t', 301, 124, 104, 'Tubos', '', tc('tubos-sin-costura')]];
    var nd = {}, g = '';
    N.forEach(function (n) { nd[n[0]] = n; });
    [['i', 'c'], ['e', 'c'], ['c', 'p'], ['c', 'l'], ['c', 't']].forEach(function (e) {
      var a = nd[e[0]], b = nd[e[1]], y1 = a[2] + H / 2 + (a[5] ? 4 : 0), y2 = b[2] - H / 2 - 2, m = (y1 + y2) / 2;
      g += '<path d="M' + a[1] + ' ' + y1 + (a[1] === b[1] ? 'V' + y2 : 'C' + a[1] + ' ' + (m + 6) + ' ' + b[1] + ' ' + (m - 6) + ' ' + b[1] + ' ' + y2) + '" fill="none" class="ln" stroke-width="1.5"/>';
    });
    N.forEach(function (n) {
      g += '<rect x="' + (n[1] - n[3] / 2) + '" y="' + (n[2] - (n[5] ? H / 2 + 4 : H / 2)) + '" width="' + n[3] + '" height="' + (n[5] ? H + 8 : H) + '" rx="7" fill="' + n[6] + '" fill-opacity=".16" stroke="' + n[6] + '" stroke-width="1.6"/>' +
        '<text x="' + n[1] + '" y="' + (n[2] + (n[5] ? -2 : 4)) + '" text-anchor="middle" class="nm">' + n[4] + '</text>' +
        (n[5] ? '<text x="' + n[1] + '" y="' + (n[2] + 12) + '" text-anchor="middle" class="sb">' + n[5] + '</text>' : '');
    });
    return '<svg viewBox="0 0 360 146" aria-hidden="true">' + g + '</svg>';
  }
  function portada() {
    if (!S.dk) {   // teléfono: accesos y la lista de una vez, un renglón por proceso
      var k = 0, L = S.cab({ t: 'Procesos', s: S.procesos.length + ' procesos. El color es la temperatura del material.' }) +
        S.accesos([['#/procesos/ruta', 'ruta', 'Ruta'], ['#/procesos/temperaturas', 'temp', 'Temperaturas'], ['#/procesos/energia', 'energia', 'Energía y CO₂']], 'tres');
      S.etapas.forEach(function (e) {
        var ps = S.procesos.filter(function (x) { return x.et === e.id; }); if (!ps.length) return;
        L += '<h3 class="grupo-t">' + esc(e.t) + '</h3>' + S.lista(ps.map(function (p) { k++; return S.fila({ h: '#/procesos/' + p.id, t: esc(p.t), m: esc(p.tt), b: badgeP(p, k) }); }), 'ico corta');
      });
      return { titulo: 'Procesos', html: L + S.lista([S.fila({ h: '#/procesos/fabricantes', t: 'Fabricantes de equipo', s: 'Quién suministra cada máquina', m: Object.keys(S.fab).length, b: S.badgeIco('llave') })], 'ico" style="margin-top:22px') };
    }
    var h = S.cab({ t: 'Del mineral al acero', s: S.procesos.length + ' procesos animados, de la mina al producto terminado. El color de cada uno es la temperatura del material.' }) +
      '<a class="tarjeta pf" href="#/procesos/ruta" style="padding:10px 8px 12px">' + rutasMini() + '<span class="pf-pie"><span><b>Ruta del acero</b><span class="peq">Elige un producto y ve cada paso, del mineral o la chatarra al rollo, la varilla o el tubo.</span></span><i class="ch"></i></span></a>' +
      '<div class="mosaico">' +
      '<a class="mos" href="#/procesos/temperaturas">' + S.ico('temp', 'ico') + '<span><b>Temperaturas</b><br><span>De ambiente a 1 650 °C, proceso por proceso</span></span></a>' +
      '<a class="mos" href="#/procesos/fabricantes">' + S.ico('llave', 'ico') + '<span><b>Fabricantes de equipo</b><br><span>' + Object.keys(S.fab).length + ' empresas y qué suministra cada una</span></span></a>' +
      '<a class="mos ancho en-m" href="#/procesos/energia">' + S.ico('energia', 'ico') + '<span><b>Energía y CO₂</b><br><span>Cuánto gasta y emite cada ruta</span></span>' + S.energiaMini() + '</a></div>';
    var n = 0, lista = '';
    S.etapas.forEach(function (e) {
      var ps = S.procesos.filter(function (x) { return x.et === e.id; }); if (!ps.length) return;
      lista += '<h3 class="grupo-t">' + esc(e.t) + '</h3>' + S.lista(ps.map(function (p) { n++; return S.fila({ h: '#/procesos/' + p.id, t: esc(p.t), s: esc(p.r), m: esc(p.tt), b: badgeP(p, n) }); }), 'ico');
    });
    return { titulo: 'Procesos', cls: 'ancho', html: '<div class="col2"><div class="fijo">' + h + '</div><div>' + lista + '</div></div>' };
  }

  /* ================= Ficha de un proceso ================= */
  function fabDonde(f) { return f[2] === '=' ? 'En su sede' : f[2]; }
  function proceso(p) {
    var i = S.procesos.indexOf(p), prev = S.procesos[i - 1], next = S.procesos[i + 1], et = find(S.etapas, p.et), c = colorP(p);
    var izq = '<div class="stage">' + (S.anim[p.id] ? S.anim[p.id]() : '') + '<div class="guia"><div class="gp" role="group" aria-label="Pasos del proceso">' + p.ley.map(function (x, k) { return '<button type="button" data-i="' + k + '" aria-label="Paso ' + (k + 1) + '">' + (k + 1) + '</button>'; }).join('') + '<button type="button" class="ctl"></button></div><div class="gt" aria-live="polite">' + p.ley.map(function (x) { return '<div>' + x + '</div>'; }).join('') + '</div></div></div>' +
      S.cab({ ctx: esc(et.t) + ' · paso ' + (i + 1) + ' de ' + S.procesos.length, c: c, t: esc(p.t), s: esc(p.r) }) +
      '<div class="datos"><div class="dato ancho"><small>Temperatura de trabajo</small><b style="display:flex;align-items:center;gap:8px"><i style="width:12px;height:12px;border-radius:50%;background:' + c + ';flex:none"></i>' + esc(p.tt) + '</b></div></div>' +
      '<div class="io"><div><b>Entra</b><span>' + esc(p.ent) + '</span></div><div><b>Sale</b><span>' + esc(p.sal) + '</span></div></div>';
    var der = (p.par ? S.sec('Parámetros típicos') + S.kv(p.par) : '') +
      (p.rx ? S.sec('Reacciones') + p.rx.map(function (x) { return '<div class="rx">' + x + '</div>'; }).join('') : '') +
      (p.cl && p.cl.length ? S.sec('Puntos clave') + S.ul(p.cl) : '');
    var es = S.equipos && S.equipos[p.id];
    if (es) der += S.sec('Equipo y quién lo fabrica', '<a href="#/procesos/fabricantes">Todos</a>') + es.map(function (e) {
      var fs = e[1].filter(function (id) { return S.fab[id]; });
      return '<div class="eq"><b>' + esc(e[0]) + '</b>' + (e[2] ? '<p>' + esc(e[2]) + '</p>' : '') + '<div class="fabs">' + fs.map(function (id) { return '<a href="#/procesos/fabricantes/' + id + '">' + esc(S.fab[id][0].split(' (')[0]) + '</a>'; }).join('') + '</div></div>';
    }).join('');
    /* Anterior y siguiente: al final de la ficha en computadora; fijos sobre las pestañas en teléfono */
    var pn = S.dk ? '' : '<nav class="pn" aria-label="Proceso anterior y siguiente">' + (prev ? '<a class="a" href="#/procesos/' + prev.id + '" aria-label="Anterior: ' + esc(prev.t) + '"><i class="ch"></i><span>' + esc(prev.t) + '</span></a>' : '<span class="nada"></span>') + '<em>' + (i + 1) + ' de ' + S.procesos.length + '</em>' +
      (next ? '<a class="s" href="#/procesos/' + next.id + '" aria-label="Siguiente: ' + esc(next.t) + '"><i class="ch"></i><span>' + esc(next.t) + '</span></a>' : '<span class="nada"></span>') + '</nav>';
    der += (S.dk ? '<div class="ant-sig">' + (prev ? '<a href="#/procesos/' + prev.id + '"><small>Anterior</small><b>' + esc(prev.t) + '</b></a>' : '<span></span>') +
      (next ? '<a href="#/procesos/' + next.id + '"><small>Siguiente</small><b>' + esc(next.t) + '</b></a>' : '') + '</div>' : '') +
      S.lista([S.fila({ h: '#/procesos/ruta', t: 'Ver en la ruta del acero', s: 'Dónde va este paso, del mineral al producto', b: S.badgeIco('ruta') })], 'ico" style="margin-top:12px');
    return { titulo: p.t, cls: 'ancho', html: '<div class="col2"><div class="fijo">' + izq + '</div><div>' + der + '</div></div>' + pn,
      item: { t: p.t, s: et.t, tipo: 'Proceso' }, despues: function (r) { S.montarAnim(r, p); } };
  }

  /* ================= Ruta del acero =================
     Nodo: [id, columna, fila, nombre, qué sale, ancho] */
  var FL = [
    ['mineria', 1, 0, 'Minería', 'concentrado'],
    ['coque', 0, 1, 'Coque', 'del carbón'], ['peletizado', 1, 1, 'Pélets y sínter', 'mineral aglomerado'],
    ['alto-horno', 0, 2, 'Alto horno', 'arrabio líquido'], ['reduccion-directa', 1, 2, 'Reducción directa', 'hierro esponja'],
    ['bof', 0, 3, 'Convertidor BOF', 'acero líquido'], ['*chatarra', 1, 3, 'Chatarra', 'reciclada'], ['eaf', 2, 3, 'Horno eléctrico', 'acero líquido'],
    ['metalurgia-secundaria', 1, 4, 'Metalurgia secundaria', 'química exacta', 150],
    ['colada-continua', 1, 5, 'Colada continua', 'planchón o palanquilla', 150],
    ['largos', 0, 6, 'Lam. de largos', 'varilla, perfiles'], ['laminacion-caliente', 1, 6, 'Lam. en caliente', 'rollo caliente'], ['tubos-sin-costura', 2, 6, 'Tubo sin costura', 'de barra redonda'],
    ['trefilado', 0, 7, 'Trefilado', 'alambre'], ['decapado', 1, 7, 'Decapado', 'rollo sin óxido'], ['tubos-erw', 2, 7, 'Tubo con costura', 'de rollo caliente'],
    ['laminacion-frio', 1, 8, 'Lam. en frío', 'rollo delgado'],
    ['recocido', 0, 9, 'Recocido', 'lámina suave'], ['galvanizado', 1, 9, 'Galvanizado', 'capa de zinc'],
    ['hojalata', 0, 10, 'Hojalata', 'capa de estaño'], ['pintado', 1, 10, 'Pintado', 'pintura horneada'], ['rolado', 2, 10, 'Rolado', 'techos, losacero']];
  var ED = [['mineria', 'peletizado'], ['peletizado', 'alto-horno'], ['peletizado', 'reduccion-directa'], ['coque', 'alto-horno'], ['alto-horno', 'bof'],
    ['reduccion-directa', 'eaf'], ['*chatarra', 'bof', 1], ['*chatarra', 'eaf'], ['bof', 'metalurgia-secundaria'], ['eaf', 'metalurgia-secundaria'],
    ['metalurgia-secundaria', 'colada-continua'], ['colada-continua', 'largos'], ['colada-continua', 'laminacion-caliente'], ['colada-continua', 'tubos-sin-costura'],
    ['largos', 'trefilado'], ['laminacion-caliente', 'decapado'], ['laminacion-caliente', 'tubos-erw'], ['decapado', 'laminacion-frio'],
    ['laminacion-frio', 'recocido'], ['laminacion-frio', 'galvanizado'], ['recocido', 'hojalata'], ['galvanizado', 'pintado'], ['galvanizado', 'rolado'], ['pintado', 'rolado']];
  var RUTA = {
    I: ['Alto horno', 'Mineral y coque; 15–25 % de chatarra en el convertidor', ['mineria', 'peletizado', 'coque', 'alto-horno', '*chatarra', 'bof', 'metalurgia-secundaria', 'colada-continua']],
    D: ['Reducción directa', 'Mineral reducido con gas, fundido con chatarra en horno eléctrico', ['mineria', 'peletizado', 'reduccion-directa', '*chatarra', 'eaf', 'metalurgia-secundaria', 'colada-continua']],
    E: ['Chatarra', 'Solo chatarra fundida en horno eléctrico', ['*chatarra', 'eaf', 'metalurgia-secundaria', 'colada-continua']]};
  var PROD = [
    ['lc', 'Rollo en caliente', 'planchón', ['laminacion-caliente'], 'Para estructuras, tubería, autopartes gruesas o para seguir a frío.'],
    ['tc', 'Tubo con costura', 'planchón', ['laminacion-caliente', 'tubos-erw'], 'Se forma con fleje del rollo caliente, decapado o no. También se hace con lámina en frío o galvanizada.'],
    ['lf', 'Lámina en frío', 'planchón', ['laminacion-caliente', 'decapado', 'laminacion-frio', 'recocido'], 'Más delgada, lisa y precisa: carrocería, línea blanca, muebles.'],
    ['ga', 'Galvanizada', 'planchón', ['laminacion-caliente', 'decapado', 'laminacion-frio', 'galvanizado'], 'El zinc protege de la corrosión: autos, construcción y electrodomésticos. También se galvaniza rollo decapado sin pasar por frío.'],
    ['pi', 'Prepintada', 'planchón', ['laminacion-caliente', 'decapado', 'laminacion-frio', 'galvanizado', 'pintado'], 'Zinc más pintura horneada: fachadas, techos y línea blanca.'],
    ['te', 'Techo y losacero', 'planchón', ['laminacion-caliente', 'decapado', 'laminacion-frio', 'galvanizado', 'rolado'], 'La lámina galvanizada, o pintada, se perfila en rodillos sin calentarla.'],
    ['ho', 'Hojalata', 'planchón', ['laminacion-caliente', 'decapado', 'laminacion-frio', 'recocido', 'hojalata'], 'Lámina muy delgada con estaño: latas de alimentos y aerosoles.'],
    ['ts', 'Tubo sin costura', 'barra redonda', ['tubos-sin-costura'], 'Se perfora una barra redonda al rojo: pozos petroleros, calderas.'],
    ['va', 'Varilla y perfiles', 'palanquilla o tocho', ['largos'], 'Construcción: varilla corrugada, vigas, ángulos y canales.'],
    ['al', 'Alambre', 'palanquilla', ['largos', 'trefilado'], 'El alambrón se estira en frío por dados: malla, clavo, torón.']];
  var SALE = { mineria: 'concentrado y finos de mineral', peletizado: 'pélets y sínter', coque: 'coque', 'alto-horno': 'arrabio líquido, 4–4.7 % C', 'reduccion-directa': 'hierro esponja sólido (HRD)',
    bof: 'acero líquido', eaf: 'acero líquido', 'metalurgia-secundaria': 'acero con la química exacta', 'laminacion-caliente': 'rollo laminado en caliente', largos: 'varilla, alambrón o perfiles',
    'tubos-sin-costura': 'tubo sin costura', trefilado: 'alambre', decapado: 'rollo limpio y aceitado', 'tubos-erw': 'tubo con costura', 'laminacion-frio': 'rollo delgado y duro',
    recocido: 'lámina rolada en frío, suave', galvanizado: 'lámina galvanizada', hojalata: 'hojalata', pintado: 'lámina prepintada', rolado: 'lámina acanalada, losacero, polines' };
  function leeSel() { var v = S.lee('ruta', null); return v && RUTA[v.r] && v.p ? v : { r: 'I', p: 'ga' }; }
  function prodDe(k) { for (var i = 0; i < PROD.length; i++) if (PROD[i][0] === k) return PROD[i]; return PROD[3]; }
  function camino(sel) { var pr = prodDe(sel.p); return { pr: pr, ids: RUTA[sel.r][2].concat(pr[3]) }; }

  function flujo() {
    var CX = [59, 180, 301], W = 108, H = 34, PY = 52, Y0 = 21, nd = {}, g = '';
    FL.forEach(function (f) { nd[f[0]] = { x: CX[f[1]], y: Y0 + f[2] * PY, w: f[5] || W, f: f }; });
    g += '<defs><marker id="pfa" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" class="pf-m"/></marker></defs>';
    ED.forEach(function (e) {
      var a = nd[e[0]], b = nd[e[1]], d;
      if (a.f[2] === b.f[2]) d = a.x < b.x ? 'M' + (a.x + a.w / 2) + ' ' + a.y + 'H' + (b.x - b.w / 2 - 1) : 'M' + (a.x - a.w / 2) + ' ' + a.y + 'H' + (b.x + b.w / 2 + 1);
      else {
        var y1 = a.y + H / 2, y2 = b.y - H / 2 - 1, m = (y1 + y2) / 2;
        d = a.x === b.x ? 'M' + a.x + ' ' + y1 + 'V' + y2 : 'M' + a.x + ' ' + y1 + 'C' + a.x + ' ' + (m + 6) + ' ' + b.x + ' ' + (m - 6) + ' ' + b.x + ' ' + y2;
      }
      g += '<g class="pf-e" data-a="' + e[0] + '" data-b="' + e[1] + '"><path class="ln" d="' + d + '" marker-end="url(#pfa)"' + (e[2] ? ' stroke-dasharray="3 3"' : '') + '/><path class="fl" d="' + d + '"/></g>';
    });
    FL.forEach(function (f) {
      var n = nd[f[0]], x = n.x - n.w / 2, y = n.y - H / 2, ch = f[0][0] === '*', p = ch ? null : find(S.procesos, f[0]), c = ch ? '#8E9BA8' : colorP(p);
      g += '<g class="pf-n" data-id="' + f[0] + '" role="button" tabindex="0" aria-label="' + esc(ch ? 'Chatarra' : p.t) + '">' +
        '<rect x="' + x + '" y="' + y + '" width="' + n.w + '" height="' + H + '" rx="' + (ch ? 17 : 7) + '" fill="' + c + '" fill-opacity=".18" stroke="' + c + '" stroke-width="1.4"/>' +
        '<text x="' + n.x + '" y="' + (n.y - 2) + '" text-anchor="middle" class="nm">' + f[3] + '</text><text x="' + n.x + '" y="' + (n.y + 10.5) + '" text-anchor="middle" class="sb">' + f[4] + '</text></g>';
    });
    return '<div class="pf"><svg id="pfsvg" viewBox="0 0 360 ' + (Y0 + 10 * PY + H / 2 + 4) + '" role="img" aria-label="Diagrama de la ruta del mineral al producto">' + g + '</svg></div>';
  }
  function pasos(sel) {
    var c = camino(sel), pr = c.pr, n = 0, h = '<ol class="ruta-l">';
    c.ids.forEach(function (id) {
      if (id === '*chatarra') {
        if (sel.r !== 'E') return; n++;
        h += '<li style="--c:#8E9BA8"><i></i><div class="p"><span class="t"><span>' + n + '. Chatarra</span><em>Ambiente</em></span><span class="s"><b>Sale:</b> chatarra clasificada por tipo y limpieza. Se compra, se separa y se carga en cestas al horno eléctrico.</span></div></li>';
        return;
      }
      var p = find(S.procesos, id); if (!p) return; n++;
      var sale = id === 'colada-continua' ? pr[2] : SALE[id], extra = '';
      if (id === 'bof') extra = ' La chatarra es 15–25 % de la carga.';
      if (id === 'eaf' && sel.r === 'D') extra = ' Se carga hierro esponja con chatarra.';
      h += '<li style="--c:' + colorP(p) + '"><i></i><a href="#/procesos/' + p.id + '"><span class="t"><span>' + n + '. ' + esc(p.t) + '</span><em>' + esc(p.tt) + '</em></span>' +
        '<span class="s"><b>Sale:</b> ' + esc(sale) + '. ' + esc(p.r) + extra + '</span></a></li>';
    });
    return h + '</ol>';
  }
  function infoNodo(id) {
    if (id === '*chatarra') return '<b>Chatarra</b><span>Acero viejo de demolición, autos y recortes de planta. Es la carga principal del horno eléctrico y 15–25 % del convertidor.</span>';
    var p = find(S.procesos, id); if (!p) return '';
    return '<b>' + esc(p.t) + ' <span class="peq">' + esc(p.tt) + '</span></b><span><b>Entra:</b> ' + esc(p.ent) + '</span><span><b>Sale:</b> ' + esc(p.sal) + '</span><a href="#/procesos/' + p.id + '">Ver el proceso y su animación</a>';
  }
  function ruta() {
    var izq = S.cab({ t: 'Ruta del acero', s: 'Elige qué fabricar y por qué ruta: el diagrama ilumina el camino y abajo se explica cada paso.' }) +
      '<h3 class="grupo-t" style="margin-top:0">Qué quieres fabricar</h3><div class="chips" id="pfp">' + PROD.map(function (x) { return '<button type="button" class="chip" data-p="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<h3 class="grupo-t">Por qué ruta</h3><div class="seg" id="pfr">' + Object.keys(RUTA).map(function (k) { return '<button type="button" data-r="' + k + '">' + RUTA[k][0] + '</button>'; }).join('') + '</div>' +
      '<div class="pf-info" id="pfi" aria-live="polite"></div>' + flujo();
    var der = '<h2 class="sec-t" id="pfsh" style="margin-top:' + (S.dk ? '0' : '28px') + '">Paso a paso</h2><div id="pfst"></div>';
    return { titulo: 'Ruta del acero', cls: 'ancho', html: '<div class="col2"><div>' + izq + '</div><div class="fijo">' + der + '</div></div>', despues: function (root) {
      var svg = root.querySelector('#pfsvg'), info = root.querySelector('#pfi'), sel = leeSel(), foco = null;
      function pintar() {
        var c = camino(sel), on = {};
        c.ids.forEach(function (id) { on[id] = 1; });
        svg.querySelectorAll('.pf-n').forEach(function (n) { n.classList.toggle('on', !!on[n.dataset.id]); n.classList.toggle('foco', n.dataset.id === foco); });
        svg.querySelectorAll('.pf-e').forEach(function (e) { e.classList.toggle('on', !!(on[e.dataset.a] && on[e.dataset.b])); });
        root.querySelectorAll('#pfp .chip').forEach(function (b) { b.classList.toggle('on', b.dataset.p === sel.p); });
        root.querySelectorAll('#pfr button').forEach(function (b) { b.classList.toggle('on', b.dataset.r === sel.r); });
        var aviso = sel.r === 'E' && sel.p === 'ho' ? ' Con solo chatarra es difícil: el cobre y el estaño que trae no se pueden quitar del acero, y la hojalata pide acero muy limpio.' : '';
        if (!foco) info.innerHTML = '<b>' + c.pr[1] + ' por ' + RUTA[sel.r][0].toLowerCase() + '</b><span>' + RUTA[sel.r][1] + '. ' + c.pr[4] + aviso + '</span><span class="peq" style="margin-top:6px">' + S.toca() + ' una caja del diagrama para ver qué entra y qué sale.</span>';
        else info.innerHTML = infoNodo(foco);
        root.querySelector('#pfst').innerHTML = pasos(sel);
        root.querySelector('#pfsh').textContent = 'Paso a paso: ' + c.pr[1].toLowerCase() + ' por ' + RUTA[sel.r][0].toLowerCase();
      }
      root.querySelector('#pfp').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; sel.p = b.dataset.p; foco = null; S.guarda('ruta', sel); pintar(); });
      root.querySelector('#pfr').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; sel.r = b.dataset.r; foco = null; S.guarda('ruta', sel); pintar(); });
      function tocar(e) { var n = e.target.closest('.pf-n'); if (!n) return; foco = foco === n.dataset.id ? null : n.dataset.id; pintar(); if (foco && !S.dk) try { info.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) {} }
      svg.addEventListener('click', tocar);
      svg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(e); } });
      pintar();
      var bp = root.querySelector('#pfp .on'), cont = root.querySelector('#pfp'); if (bp && cont && !S.dk) cont.scrollLeft = Math.max(0, bp.offsetLeft - 40);
    } };
  }

  /* ================= Temperaturas ================= */
  function rango(p) { var m = String(p.tt || '').replace(/(\d)[\s  ](\d{3})/g, '$1$2').match(/\d+/g); return m ? m.map(Number) : []; }
  function temperaturas() {
    var TM = 1700, LIQ = 1538, A1 = 727, n = 0;
    function x(t) { return (100 * t / TM).toFixed(2); }
    var h = '<div class="tarjeta"><div class="tmp" style="--liq:' + x(LIQ) + '">';
    h += '<span class="zona izq" style="--x:' + (LIQ / TM) + '"><small>Funde el hierro, 1 538</small></span><span class="zona" style="--x:' + (A1 / TM) + '"><small>A₁ 727</small></span>';
    S.etapas.forEach(function (e) {
      var ps = S.procesos.filter(function (p) { return p.et === e.id; }); if (!ps.length) return;
      h += '<p class="et">' + esc(e.t) + '</p>';
      ps.forEach(function (p) {
        n++;
        var r = rango(p), lo = Math.min.apply(null, r), hi = Math.max.apply(null, r), barra, val;
        if (!r.length) { barra = '<i style="left:calc(' + x(25) + '% - 4px);width:8px;background:#8E9BA8"></i>'; val = '<b style="left:calc(' + x(25) + '% + 10px)">Ambiente</b>'; }
        else {
          var txt = r.length === 1 ? S.miles(r[0]) : S.miles(r[0]) + (/→/.test(p.tt) ? ' → ' : '–') + S.miles(r[1]);
          barra = '<i style="left:' + x(lo) + '%;width:max(8px, ' + x(hi - lo) + '%);background:linear-gradient(90deg,' + S.tempColor(lo) + ',' + S.tempColor(hi) + ')"></i>';
          val = hi > 1150 ? '<b style="right:calc(' + (100 - +x(lo)) + '% + 8px)">' + txt + '</b>' : '<b style="left:calc(' + x(hi) + '% + 8px)">' + txt + '</b>';
        }
        h += '<a class="r" href="#/procesos/' + p.id + '"><span class="nm">' + esc(corto(p.t)) + '</span><span class="tk2">' + barra + val + '</span></a>';
      });
    });
    h += '<div class="eje"><span></span><span class="tk2">' + [0, 500, 1000, 1500].map(function (t) { return '<em style="left:' + x(t) + '%">' + S.miles(t) + '</em>'; }).join('') + '</span></div></div></div>';
    return { titulo: 'Temperaturas', html: S.cab({ t: 'Temperatura de cada proceso', s: 'Rango típico de trabajo, en °C. Arriba de 1 538 °C el hierro está líquido; abajo de 727 °C la austenita ya se transformó.' }) + h +
      '<p class="peq">En laminación, la barra va de la temperatura de entrada a la de salida. ' + S.toca() + ' un renglón para abrir el proceso.</p>' };
  }

  /* ================= Fabricantes ================= */
  function fabricantes() {
    var ids = Object.keys(S.fab).sort(function (a, b) { return (S.fabUso[b] || []).length - (S.fabUso[a] || []).length || S.fab[a][0].localeCompare(S.fab[b][0], 'es'); });
    var INT = ['sms', 'primetals', 'danieli', 'tenova', 'fives', 'andritz', 'jc', 'nse', 'plantech', 'mcc'], big = ids.filter(function (id) { return INT.indexOf(id) >= 0; }), rest = ids.filter(function (id) { return big.indexOf(id) < 0; });
    function lst(a) { return S.lista(a.map(function (id) { var n = (S.fabUso[id] || []).length; return S.fila({ h: '#/procesos/fabricantes/' + id, t: esc(S.fab[id][0]), s: esc(S.fab[id][1]), m: n + (n === 1 ? ' equipo' : ' equipos'), b: S.badge(esc(S.iniciales(S.fab[id][0]))) }); }), 'ico'); }
    return { titulo: 'Fabricantes de equipo', cls: 'ancho', html: S.cab({ t: 'Fabricantes de equipo', s: 'Quién construye el equipo de una siderúrgica y dónde lo fabrica, ordenados por el número de equipos de esta app en los que aparecen.' }) +
      '<div class="col2"><div><h3 class="grupo-t" style="margin-top:0">Proveedores de planta completa</h3>' + lst(big) + '</div><div><h3 class="grupo-t" style="margin-top:' + (S.dk ? 0 : 22) + 'px">Especialistas</h3>' + lst(rest) + '</div></div>' +
      '<p class="peq" style="margin-top:16px">Lista no exhaustiva. Datos a ' + esc(S.fabCorte) + '; los talleres y los dueños cambian.</p>' };
  }
  function fabricante(id) {
    var f = S.fab[id], uso = S.fabUso[id] || [], d = fabDonde(f), by = {}, ord = [];
    uso.forEach(function (u) { if (!by[u[0]]) { by[u[0]] = []; ord.push(u[0]); } by[u[0]].push(u[1]); });
    var h = S.cab({ ctx: 'Fabricante de equipo', t: esc(f[0]), s: esc(f[3]) }) +
      '<div class="datos"><div class="dato"><small>Sede</small><b>' + esc(f[1]) + '</b></div>' + (d ? '<div class="dato"><small>Fabrica en</small><b>' + esc(d) + '</b></div>' : '') + '</div>' +
      (ord.length ? S.sec('Qué suministra') + S.lista(ord.map(function (pid) { var pr = find(S.procesos, pid), k = S.procesos.indexOf(pr) + 1; return S.fila({ h: '#/procesos/' + pid, t: esc(pr.t), s: esc(by[pid].join(' · ')), b: badgeP(pr, k) }); }), 'ico') : '') +
      '<p class="peq" style="margin-top:16px">Datos a ' + esc(S.fabCorte) + '.</p>';
    return { titulo: f[0], html: h, item: { t: f[0], s: f[1], tipo: 'Fabricante' } };
  }

  S.V.procesos = function (p) {
    if (p[0] === 'ruta') return ruta();
    if (p[0] === 'temperaturas') return temperaturas();
    if (p[0] === 'energia') return S.vEnergia();
    if (p[0] === 'fabricantes') return p[1] ? (S.fab[p[1]] ? fabricante(p[1]) : null) : fabricantes();
    if (p[0]) { var pr = find(S.procesos, p[0]); return pr ? proceso(pr) : null; }
    return portada();
  };
})();
