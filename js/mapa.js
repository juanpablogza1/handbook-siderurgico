/* Siderúrgica 2.0 — mapa mundial de acerías y minas de hierro, a pantalla completa.
   Dibuja en canvas países, carreteras, vías de ferrocarril y plantas. Encima, una hoja deslizable (panel lateral en la
   computadora) con la lista de lo que se ve, la ficha de la planta tocada, el buscador y los filtros.
   Rutas: #/mapa, #/mapa/empresa/<id>, #/mapa/planta/<clave de planta>. */
(function () {
  var esc = S.esc;
  var R = 36000 / (2 * Math.PI), Y0 = R * Math.log(Math.tan(Math.PI / 4 + 85 * Math.PI / 360));
  function px(lon) { return (lon + 180) * 100; }
  function py(lat) { return Y0 - R * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)); }
  var OSCURO = { mar: '#0A1015', tierra: '#1A242D', borde: '#34434F', camino: '#7A8A98', via: '#2FC4B2', planta: '#FF5A4A', tenue: '#6B3A36', mina: '#FFC24D', minaTenue: '#6B5E36',
    off: '#93A4B3', offTenue: '#3A4753', borA: '#0F151A', borM: '#0F151A', txt: '#E7EDF3', txtM: '#FFE08A', txtOff: '#93A4B3', halo: 'rgba(10,16,21,.92)', sel: '#FFFFFF' };
  var CLARO = { mar: '#DCE3EA', tierra: '#FAFBFC', borde: '#B3BEC8', camino: '#A1ABB4', via: '#0E9A8C', planta: '#E03B2E', tenue: '#F0B0AA', mina: '#F2B500', minaTenue: '#EBDCA0',
    off: '#7F8B96', offTenue: '#B9C1C8', borA: '#FFFFFF', borM: '#FFFFFF', txt: '#0F1B27', txtM: '#7A5A00', txtOff: '#566472', halo: 'rgba(255,255,255,.92)', sel: '#0F1B27' };
  var REG = [['Mundo', -125, 155, -42, 68], ['México', -118, -86, 14, 33], ['Norteamérica', -128, -62, 14, 55], ['Sudamérica', -82, -34, -40, 12],
    ['Europa', -11, 45, 35, 68], ['Oriente Medio y África', -18, 62, -36, 40], ['India', 67, 90, 7, 31], ['China', 97, 126, 19, 45],
    ['Japón y Corea', 124, 146, 30, 45], ['Asia-Pacífico', 95, 178, -42, 25]];
  /* Ciudades para el buscador del mapa: llevan la vista a la zona */
  var CIUDADES = [['Monterrey', 25.67, -100.31], ['Saltillo', 25.42, -101.0], ['Monclova', 26.9, -101.42], ['Lázaro Cárdenas', 17.96, -102.2], ['Puebla', 19.04, -98.2],
    ['Ciudad de México', 19.43, -99.13], ['Guadalajara', 20.67, -103.35], ['Veracruz', 19.17, -96.13], ['Tampico', 22.25, -97.86], ['Querétaro', 20.59, -100.39],
    ['San Luis Potosí', 22.15, -100.98], ['Chihuahua', 28.63, -106.07], ['Hermosillo', 29.07, -110.95], ['Colima', 19.24, -103.72], ['Pittsburgh', 40.44, -80.0], ['Chicago', 41.88, -87.63],
    ['Cleveland', 41.5, -81.69], ['Detroit', 42.33, -83.05], ['Houston', 29.76, -95.37], ['Birmingham', 33.52, -86.8], ['Hamilton', 43.26, -79.87], ['São Paulo', -23.55, -46.63],
    ['Río de Janeiro', -22.9, -43.2], ['Belo Horizonte', -19.92, -43.94], ['Buenos Aires', -34.6, -58.38], ['Santiago de Chile', -33.45, -70.67], ['Lima', -12.05, -77.04],
    ['Bogotá', 4.71, -74.07], ['Duisburgo', 51.43, 6.76], ['Dunkerque', 51.03, 2.37], ['Taranto', 40.47, 17.24], ['Linz', 48.31, 14.29], ['Gijón', 43.54, -5.66],
    ['Bilbao', 43.26, -2.93], ['Ámsterdam', 52.37, 4.9], ['Londres', 51.5, -0.12], ['Moscú', 55.75, 37.62], ['Estambul', 41.0, 28.97], ['Dubái', 25.2, 55.27],
    ['Shanghái', 31.23, 121.47], ['Pekín', 39.9, 116.4], ['Tangshan', 39.63, 118.18], ['Wuhan', 30.59, 114.3], ['Tokio', 35.68, 139.69], ['Osaka', 34.69, 135.5],
    ['Seúl', 37.57, 126.98], ['Pohang', 36.02, 129.34], ['Bombay', 19.08, 72.88], ['Calcuta', 22.57, 88.36], ['Yakarta', -6.2, 106.85], ['Melbourne', -37.81, 144.96], ['Johannesburgo', -26.2, 28.05]];
  function km(la1, lo1, la2, lo2) { var r = Math.PI / 180, x = (lo2 - lo1) * r * Math.cos((la1 + la2) * r / 2), y = (la2 - la1) * r; return 6371 * Math.sqrt(x * x + y * y); }
  var FILES = [['mapa-paises.js', 'mapaPaises'], ['mapa-vias.js', 'mapaVias'], ['mapa-caminos.js', 'mapaCaminos'], ['mapa-caminos2.js', 'mapaCaminos2']];
  var paths = null;

  function ver() { var s = document.querySelector('script[src*="js/mapa.js"]'), m = s && /\?v=([\w.]+)/.exec(s.getAttribute('src')); return m ? '?v=' + m[1] : ''; }
  function cargar(cb, fail) {
    var left = 0;
    FILES.forEach(function (f) {
      if (S[f[1]]) return;
      left++;
      var el = document.createElement('script'); el.src = 'js/' + f[0] + ver();
      el.onload = function () { if (--left === 0) cb(); };
      el.onerror = function () { fail(); };
      document.head.appendChild(el);
    });
    if (!left) cb();
  }
  function empresa(id) { var r = null; if (id) S.empresas.forEach(function (e) { if (e.id === id) r = e; }); return r; }
  function capTxt(p) { var c = p.k === 'm' ? p.a[5] : p.a[6]; return c ? '≈ ' + c + ' Mt' : ''; }

  S.V.mapa = function (p) {
    var emp = p[0] === 'empresa' ? empresa(p[1]) : null, foco = null;
    if (p[0] === 'planta' && S.plantasIndice) {
      var x = S.plantasIndice().por[p[1]];
      if (x && x.sitios.length) foco = { n: x.n, key: x.key, s: x.sitios.map(function (s) { return [s.t, s.i]; }) };
    }
    var h = '<div class="mp" id="mp"><canvas id="mcv" aria-label="Mapa mundial de acerías y minas de hierro"></canvas>' +
      '<div class="mp-top"><button type="button" class="mp-q" id="mq">' + S.ico('buscar') + '<span>Buscar planta, empresa o país</span></button>' +
      '<button type="button" class="mp-b" id="mfil" aria-label="Filtros y leyenda">' + S.ico('filtro') + '</button></div>' +
      '<div class="mp-z"><button type="button" data-z="1" aria-label="Acercar">+</button><button type="button" data-z="-1" aria-label="Alejar">−</button></div>' +
      '<div class="mp-st" id="mst">Cargando mapa…</div><div class="mp-tip" id="mtip" hidden></div>' +
      '<section class="hoja" id="hoja" aria-label="Lista y detalle"><div class="asa" id="hasa"><i></i></div><div class="hc" id="hc"></div><div class="hb" id="hb"></div></section></div>';
    return { titulo: foco ? foco.n : emp ? 'Mapa: ' + emp.n : 'Mapa', html: h, mapa: true, sinFoco: true,
      despues: function (root) { montar(root, emp, foco); } };
  };

  function montar(root, emp, foco) {
    var mp = root.querySelector('#mp'), cv = root.querySelector('#mcv'), ctx = cv.getContext('2d'), st = root.querySelector('#mst');
    var hoja = root.querySelector('#hoja'), hc = root.querySelector('#hc'), hb = root.querySelector('#hb');
    var W = 0, H = 0, dpr = 1, cx = 18000, cy = py(20), k = 0.01, kMin = 0.005, kMax = 1.6;
    var ruta = '', sel = -1, raf = 0, moving = false, listT = 0, modo = 'lista', estado = 'peek', vistos = { a: [], m: [] };
    var eid = emp ? emp.id : '';
    var P = S.acerias.map(function (a, i) { var x = S.estadoDe('a', i); return { i: i, k: 'a', j: i, a: a, x: px(a[4]), y: py(a[3]), mine: !eid || a[7] === eid, est: x, off: !!(x && x.off) }; });
    var Q = (S.minas || []).map(function (a, i) { var x = S.estadoDe('m', i); return { i: P.length + i, k: 'm', j: i, a: a, x: px(a[4]), y: py(a[3]), mine: !eid || a[6] === eid, est: x, off: !!(x && x.off) }; });
    var ALL = P.concat(Q), verMinas = S.lee('mapaMinas', true), activas = S.lee('mapaActivas', true);
    /* Si todas las acerías de la empresa están paradas, esta vista las muestra (no cambia la preferencia) */
    if (eid && activas && P.some(function (q) { return q.mine; }) && P.every(function (q) { return !q.mine || q.off; })) activas = false;
    function capDe(q) { return (q.k === 'm' ? q.a[5] : q.a[6]) || 0; }
    function C() { return document.documentElement.classList.contains('oscuro') ? OSCURO : CLARO; }

    function size() {
      var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false;
      var d = Math.min(2, window.devicePixelRatio || 1);
      if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); kMin = libre()[2] / 36000; }
      return true;
    }
    /* El mundo siempre se puede llevar a la zona libre (la que no tapa la hoja o el panel) */
    function clamp() {
      var z = libre(), top = py(84), bot = py(-58);
      kMin = z[2] / 36000;
      k = Math.max(kMin, Math.min(kMax, k));
      var lo = (W / 2 - z[0]) / k, hi = 36000 - (z[0] + z[2] - W / 2) / k;
      cx = lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, cx));
      var lo2 = top + (H / 2 - z[1]) / k, hi2 = bot - (z[1] + z[3] - H / 2) / k;
      cy = lo2 > hi2 ? (lo2 + hi2) / 2 : Math.max(lo2, Math.min(hi2, cy));
    }
    /* Zona del mapa que no tapa la hoja (o el panel lateral): ahí se centran las cosas */
    function libre() {
      if (S.dk) return [0, 0, Math.max(200, W - 410), H];
      var hh = H * 0.88, tapa = estado === 'llena' ? hh : estado === 'media' ? hh * 0.48 : 96;
      return [0, 60, W, Math.max(140, H - tapa - 60)];
    }
    function fit(lo1, lo2, la1, la2) {
      if (!size()) return;
      var z = libre(), x1 = px(lo1), x2 = px(lo2), y1 = py(la2), y2 = py(la1);
      k = Math.min(z[2] / (x2 - x1), z[3] / (y2 - y1));
      cx = (x1 + x2) / 2 - (z[0] + z[2] / 2 - W / 2) / k; cy = (y1 + y2) / 2 - (z[1] + z[3] / 2 - H / 2) / k; clamp(); paint();
    }
    function vis(q) { return (!activas || !q.off) && (q.k === 'm' ? verMinas : (!ruta || q.a[5] === ruta)); }
    function sx(q) { return (q.x - cx) * k + W / 2; }
    function sy(q) { return (q.y - cy) * k + H / 2; }
    function rad(q) { var c = q.a[6], z = k / kMin; return (q.k === 'm' ? 4.6 : c >= 8 ? 6.5 : c >= 3 ? 5 : 4) * (z < 1.6 ? 0.6 : z < 4 ? 0.8 : 1); }

    function draw() {
      raf = 0; if (!size()) return;
      var col = C();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = col.mar; ctx.fillRect(0, 0, cv.width, cv.height);
      if (paths) {
        ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - cx * k), dpr * (H / 2 - cy * k));
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.fillStyle = col.tierra; ctx.fill(paths.paises);
        ctx.strokeStyle = col.borde; ctx.lineWidth = 1 / k; ctx.stroke(paths.paises);
        var z = k / kMin;
        ctx.strokeStyle = col.camino; ctx.globalAlpha = z < 3 ? 0.45 : 0.75; ctx.lineWidth = (z < 3 ? 0.6 : 0.9) / k; ctx.stroke(paths.caminos);
        if (z >= 6 && !moving) { ctx.globalAlpha = 0.6; ctx.lineWidth = 0.7 / k; ctx.stroke(paths.caminos2); }
        ctx.globalAlpha = z < 3 ? 0.8 : 1; ctx.strokeStyle = col.via; ctx.lineWidth = (z < 3 ? 0.7 : z < 10 ? 1.2 : 1.6) / k; ctx.stroke(paths.vias);
        ctx.globalAlpha = 1;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var enVista = [], minasVista = [], zl = libre();
      function dentro(x, y) { return x >= -10 && y >= -10 && x <= W + 10 && y <= H + 10; }
      function libreXY(q) { var x = sx(q), y = sy(q); return x >= zl[0] && x <= zl[0] + zl[2] && y >= (S.dk ? 0 : 0) && y <= zl[1] + zl[3]; }
      /* Minas (rombos); las que no operan, huecas y en gris, debajo */
      [true, false].forEach(function (off) {
        Q.forEach(function (q) {
          if (!vis(q) || q.off !== off) return;
          var x = sx(q), y = sy(q); if (!dentro(x, y)) return;
          var r = rad(q) * (q.mine ? 1.15 : 0.8);
          ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath();
          if (off) { ctx.fillStyle = col.mar; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = q.mine ? col.off : col.offTenue; ctx.stroke(); }
          else { ctx.fillStyle = q.mine ? col.mina : col.minaTenue; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = col.borM; ctx.stroke(); }
          if (q.mine) minasVista.push(q);
        });
      });
      /* Acerías (círculos): las de otras empresas atenuadas atrás; las que no operan, huecas */
      [[false, true], [false, false], [true, true], [true, false]].forEach(function (o) {
        var front = o[0], off = o[1];
        P.forEach(function (q) {
          if (!vis(q) || q.mine !== front || q.off !== off) return;
          var x = sx(q), y = sy(q); if (!dentro(x, y)) return;
          var r = rad(q) * (front ? 1 : 0.7);
          ctx.beginPath(); ctx.arc(x, y, off ? Math.max(2.2, r - 0.6) : r, 0, 6.2832);
          if (off) { ctx.fillStyle = col.mar; ctx.fill(); ctx.lineWidth = front ? 1.8 : 1.3; ctx.strokeStyle = front ? col.off : col.offTenue; ctx.stroke(); }
          else { ctx.fillStyle = front ? col.planta : col.tenue; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = front ? col.borA : col.mar; ctx.stroke(); }
          if (front) enVista.push(q);
        });
      });
      if (sel >= 0 && vis(ALL[sel])) {
        var s = ALL[sel], qx = sx(s), qy = sy(s);
        ctx.beginPath(); ctx.arc(qx, qy, rad(s) + 5, 0, 6.2832); ctx.lineWidth = 2.5; ctx.strokeStyle = col.sel; ctx.stroke();
      }
      /* Rótulos: la empresa dueña de cada planta, cuando caben */
      var etq = enVista.concat(minasVista);
      if (etq.length && etq.length <= 18) {
        ctx.font = '600 11px ' + getComputedStyle(document.body).fontFamily; ctx.textBaseline = 'middle';
        var cajas = [];
        etq.sort(function (a, b) { return (b.i === sel) - (a.i === sel) || (a.k === 'm') - (b.k === 'm') || capDe(b) - capDe(a); }).forEach(function (q) {
          var t = q.a[1] || q.a[0], w = ctx.measureText(t).width, x = sx(q) + rad(q) + 4, y = sy(q);
          if (x + w > W - 4) x = sx(q) - rad(q) - 4 - w;
          var b = [x - 2, y - 8, x + w + 2, y + 8];
          if (cajas.some(function (o) { return b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]; })) return;
          cajas.push(b);
          ctx.lineWidth = 3; ctx.strokeStyle = col.halo; ctx.strokeText(t, x, y); ctx.fillStyle = q.off ? col.txtOff : q.k === 'm' ? col.txtM : col.txt; ctx.fillText(t, x, y);
        });
      }
      vistos = { a: enVista.filter(libreXY), m: minasVista.filter(libreXY) };
      clearTimeout(listT); listT = setTimeout(function () { if (modo === 'lista') pintaLista(); }, 160);
    }
    function paint() { if (!raf) raf = requestAnimationFrame(draw); }
    function centrar(q) {
      var z = libre(); k = Math.max(k, kMin * 14); clamp();
      cx = q.x - (z[0] + z[2] / 2 - W / 2) / k; cy = q.y - (z[1] + z[3] / 2 - H / 2) / k; clamp();
    }

    /* ---------- Hoja: lista, planta, búsqueda y filtros ---------- */
    function ponEstado(e) { estado = e; hoja.classList.toggle('media', e === 'media'); hoja.classList.toggle('llena', e === 'llena'); }
    function filaSitio(q) {
      var m = q.off ? q.est.tag : capTxt(q) || (q.k === 'm' ? 'Mina' : S.rutas[q.a[5]][0]);
      return S.fila({ boton: 'data-p="' + q.i + '"', t: esc(q.a[0]), s: esc(q.a[1] + ' · ' + q.a[2]), m: esc(m), mc: q.off ? 'off' : '', b: S.marca(q.k, q.off) });
    }
    function orden(a, b) { return (a.off - b.off) || capDe(b) - capDe(a) || a.a[0].localeCompare(b.a[0], 'es'); }
    function cuenta(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
    function pintaLista() {
      var a = vistos.a.slice().sort(orden), m = vistos.m.slice().sort(orden);
      var tit = emp ? 'Acerías de ' + esc(emp.n) : 'En esta vista';
      hc.innerHTML = '<div style="display:flex;align-items:flex-start;gap:8px"><div style="flex:1;min-width:0"><b>' + tit + '</b><small>' + cuenta(a.length, 'acería', 'acerías') + (verMinas ? ' · ' + cuenta(m.length, 'mina', 'minas') : '') +
        (activas ? ' · solo las que operan' : '') + '</small></div>' + (emp ? '<a class="btn" href="#/mapa" style="min-height:34px;padding:0 12px;font-size:.84rem">Ver todas</a>' : '') + '</div>';
      var h = '<div class="chips" id="mreg" style="margin:0 -16px 12px;padding:2px 16px 4px">' + REG.map(function (r, i) { return '<button type="button" class="chip" data-i="' + i + '">' + r[0] + '</button>'; }).join('') + '</div>';
      if (a.length) h += S.lista(a.slice(0, 40).map(filaSitio), 'ico') + (a.length > 40 ? '<p class="peq" style="margin:8px 2px">Acerca el mapa para ver las otras ' + (a.length - 40) + '.</p>' : '');
      else h += '<div class="vacio">Ninguna acería con estos filtros en esta zona.</div>';
      if (verMinas && m.length) h += '<h3 class="grupo-t">' + cuenta(m.length, 'mina de hierro', 'minas de hierro') + '</h3>' + S.lista(m.slice(0, 25).map(filaSitio), 'ico') + (m.length > 25 ? '<p class="peq" style="margin:8px 2px">Acerca el mapa para ver el resto.</p>' : '');
      if (!S.dk) h += '<p class="peq" style="margin-top:12px">' + (S.dk ? 'Arrastra para mover; acerca con la rueda o con + y −.' : 'Arrastra para mover y pellizca para acercar. ' + S.toca() + ' una planta para ver su detalle.') + '</p>';
      var y = hb.scrollTop; hb.innerHTML = h; hb.scrollTop = y;
    }
    function pintaPlanta() {
      var q = ALL[sel], a = q.a, es = q.est, mina = q.k === 'm', e2 = empresa(mina ? a[6] : a[7]);
      var clave = S.plantaDeSitio && S.plantaDeSitio(q.k, q.j), nota = mina ? a[7] : a[8];
      hc.innerHTML = '<div style="display:flex;align-items:flex-start;gap:8px"><div style="flex:1;min-width:0"><b>' + esc(a[0]) + '</b><small>' + esc(a[1] + ' · ' + a[2]) + '</small></div>' +
        '<button type="button" class="ib" id="hcx" aria-label="Cerrar" style="width:36px;height:36px;margin:-4px -6px 0 0">' + S.ico('cerrar') + '</button></div>';
      var tg = [];
      if (es) tg.push([es.tag, es.off ? 'off' : 'obra']);
      tg.push([mina ? 'Mina de hierro' : S.rutas[a[5]][0], '']);
      var cap = mina ? a[5] : a[6]; if (cap) tg.push(['≈ ' + cap + ' Mt/año' + (mina ? ' de mineral' : ''), '']);
      var ini = S.inicioSitio && S.inicioSitio(q.k, q.j); if (ini) tg.push([ini, '']);
      var q2 = a[0] + (!mina && a[1] && a[0].indexOf(a[1]) < 0 ? ' ' + a[1] : '') + (mina ? ' mina' : '') + (S.lugarNota(nota) ? ', ' + S.lugarNota(nota) : '') + ', ' + a[2];
      hb.innerHTML = '<div class="mcard">' + S.etqs(tg) + (es ? '<div class="aviso' + (es.off ? ' off' : '') + '"><p>' + esc(es.t) + '.</p></div>' : '') + (nota ? '<p>' + esc(nota) + '.</p>' : '') +
        '<div class="btns">' + (clave && !(foco && foco.key === clave) ? '<a class="btn pri" href="#/industria/plantas/' + clave + '?de=mapa">' + S.ico('planta') + 'Ficha de la planta</a>' : '') +
        '<a class="btn" href="' + S.gmaps(q2) + '" target="_blank" rel="noopener">' + S.ico('pin') + 'Google Maps</a>' +
        (e2 ? '<a class="btn" href="#/industria/' + e2.id + '?de=mapa">' + esc(e2.n) + '</a>' : '') + '</div>' +
        (foco && foco.s.length > 1 ? '<h3 class="grupo-t">Sitios de ' + esc(foco.n) + '</h3>' + S.lista(foco.s.map(function (f) { return filaSitio(ALL[f[0] === 'm' ? P.length + f[1] : f[1]]); }), 'ico') : '') +
        '<p class="peq" style="margin-top:12px">Ubicación aproximada y capacidad nominal a ' + S.aceriasCorte + '; estado de operación a ' + S.estadoCorte + '.</p></div>';
      hb.scrollTop = 0;
    }
    function pintaFiltros() {
      hc.innerHTML = '<div style="display:flex;align-items:flex-start;gap:8px"><div style="flex:1"><b>Filtros y leyenda</b><small>Se guardan para la próxima vez</small></div><button type="button" class="ib" id="hcx" aria-label="Cerrar" style="width:36px;height:36px;margin:-4px -6px 0 0">' + S.ico('cerrar') + '</button></div>';
      var off = ALL.filter(function (q) { return q.off && q.mine && (q.k === 'a' || verMinas); }).length;
      hb.innerHTML = '<div class="filtros"><label class="sw"><span>Solo las que operan hoy<br><span class="peq">' + (off ? (off === 1 ? 'Oculta 1 planta parada o en reconversión' : 'Oculta ' + off + ' plantas paradas o en reconversión') : 'Todas operan') + '</span></span><input type="checkbox" id="fact"' + (activas ? ' checked' : '') + '><i></i></label>' +
        '<label class="sw" style="margin-top:8px"><span>Minas de mineral de hierro</span><input type="checkbox" id="fmin"' + (verMinas ? ' checked' : '') + '><i></i></label>' +
        '<h3 class="grupo-t">Ruta de las acerías</h3><div class="chips" id="frut" style="flex-wrap:wrap;margin:0;padding:0"><button type="button" class="chip" data-r="">Todas</button>' + Object.keys(S.rutas).map(function (r) { return '<button type="button" class="chip" data-r="' + r + '">' + S.rutas[r][0] + '</button>'; }).join('') + '</div>' +
        '<h3 class="grupo-t">Leyenda</h3><ul class="lista ico">' + [['a', 'Acería; más grande, más capacidad'], ['m', 'Mina de hierro'], ['a-off', 'Hueca y gris: hoy no opera']].map(function (l) {
          return '<li><div class="fila">' + S.marca(l[0][0], l[0].indexOf('off') > 0) + '<span class="tx"><span class="t">' + l[1] + '</span></span></div></li>'; }).join('') +
        '<li><div class="fila"><span class="badge mk"><i style="width:18px;height:3px;border-radius:0;background:' + C().via + '"></i></span><span class="tx"><span class="t">Ferrocarril</span></span></div></li>' +
        '<li><div class="fila"><span class="badge mk"><i style="width:18px;height:2px;border-radius:0;background:' + C().camino + '"></i></span><span class="tx"><span class="t">Carretera principal</span></span></div></li></ul>' +
        '<p class="peq" style="margin-top:12px">Selección de acerías y minas principales, no un inventario completo: en el mundo operan más de mil acerías. Ubicación aproximada y capacidades nominales a ' + S.aceriasCorte + '; estado de operación a ' + S.estadoCorte + '. Países, carreteras y vías: Natural Earth.</p></div>';
      hb.querySelectorAll('#frut .chip').forEach(function (b) { b.classList.toggle('on', b.dataset.r === ruta); });
      hb.scrollTop = 0;
    }
    function pintaBuscar() {
      hc.innerHTML = '<div style="display:flex;align-items:center;gap:8px"><label class="campo" style="flex:1;margin:0">' + S.ico('buscar') + '<input id="mqi" type="search" placeholder="Planta, empresa, ciudad o país" autocomplete="off" enterkeyhint="search" aria-label="Buscar en el mapa"></label>' +
        '<button type="button" class="ib" id="hcx" aria-label="Cerrar">' + S.ico('cerrar') + '</button></div>';
      var inp = hc.querySelector('#mqi');
      function res() {
        var t = S.norm(inp.value.trim());
        if (t.length < 2) { hb.innerHTML = '<p class="peq" style="margin:6px 2px">Escribe al menos dos letras: Monterrey, Ternium, Brasil…</p>'; return; }
        /* Ciudades: llevan el mapa a la zona y cuentan las plantas cercanas */
        var cs = CIUDADES.filter(function (c) { return S.norm(c[0]).indexOf(t) === 0 || (t.length >= 4 && S.norm(c[0]).indexOf(t) >= 0); }).slice(0, 3);
        var hc2 = cs.map(function (c, i) {
          var n = ALL.filter(function (q) { return vis(q) && km(q.a[3], q.a[4], c[1], c[2]) <= 90; }).length;
          return S.fila({ boton: 'data-ciudad="' + CIUDADES.indexOf(c) + '"', t: 'Ir a ' + esc(c[0]), s: n ? n + (n === 1 ? ' planta' : ' plantas') + ' a menos de 90 km' : 'Sin plantas del mapa cerca', b: S.badgeIco('pin') });
        });
        var r = {}, lista = [];
        function suma(q, sc) { if (!r[q.i] || r[q.i][1] < sc) { if (!r[q.i]) lista.push(q.i); r[q.i] = [q, sc]; } }
        ALL.forEach(function (q) {
          var nota = q.k === 'm' ? q.a[7] : q.a[8], sc = 0, nm = S.norm(q.a[0]);
          if ((' ' + nm).indexOf(' ' + t) >= 0) sc = 3; else if (nm.indexOf(t) >= 0) sc = 2.5; else if (S.norm(q.a[1]).indexOf(t) >= 0) sc = 2; else if (S.norm(q.a[2]).indexOf(t) >= 0) sc = 1.5; else if (S.norm(nota).indexOf(t) >= 0) sc = 1;
          if (sc) suma(q, sc);
        });
        /* También las plantas de las fichas de empresa que están en el mapa (su descripción y su ciudad) */
        if (S.plantasBuscar) S.plantasBuscar(t, 80).forEach(function (x) { (x.x.sitios || []).forEach(function (st2) { suma(ALL[st2.t === 'm' ? P.length + st2.i : st2.i], Math.min(2.4, x.p)); }); });
        var rr = lista.map(function (i) { return r[i]; }).sort(function (a, b) { return b[1] - a[1] || orden(a[0], b[0]); });
        hb.innerHTML = (hc2.length ? S.lista(hc2, 'ico') : '') +
          (rr.length ? '<p class="res-g" style="margin-top:' + (hc2.length ? 14 : 4) + 'px"><span>' + rr.length + (rr.length === 1 ? ' planta' : ' plantas') + '</span></p>' + S.lista(rr.slice(0, 60).map(function (x) { return filaSitio(x[0]); }), 'ico')
            : hc2.length ? '' : '<div class="vacio"><b>Sin resultados para «' + esc(inp.value) + '»</b>El mapa tiene una selección de acerías y minas principales.</div>');
      }
      inp.value = S._mq || '';
      inp.addEventListener('input', function () { S._mq = inp.value; res(); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f = hb.querySelector('[data-p]'); if (f) f.click(); } if (e.key === 'Escape') ir('lista'); });
      res();
      setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
    }
    function ir(m, e) {
      modo = m;
      if (m === 'lista') { if (!S.dk && estado === 'llena') ponEstado('media'); pintaLista(); if (foco && sel < 0) document.getElementById('titulo').textContent = emp ? 'Mapa: ' + emp.n : 'Mapa'; }
      if (m === 'planta') { pintaPlanta(); if (!S.dk && estado === 'peek') ponEstado('media'); }
      if (m === 'filtros') { pintaFiltros(); if (!S.dk && estado === 'peek') ponEstado('media'); }
      if (m === 'buscar') { pintaBuscar(); if (!S.dk) ponEstado('llena'); }
      root.querySelector('#mfil').classList.toggle('on', m === 'filtros');
      if (e) e.stopPropagation();
    }
    function pick(i, centrarlo) {
      sel = i;
      if (i < 0) { ir('lista'); paint(); return; }
      if (!vis(ALL[i])) { if (ALL[i].off) activas = false; if (ALL[i].k === 'm') verMinas = true; if (ALL[i].k === 'a') ruta = ''; }
      ir('planta');
      if (centrarlo) centrar(ALL[i]);
      paint();
    }

    hb.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]'); if (b) { e.preventDefault(); pick(+b.dataset.p, true); return; }
      var cd = e.target.closest('[data-ciudad]'); if (cd) { var c = CIUDADES[+cd.dataset.ciudad]; sel = -1; if (!S.dk) ponEstado('media'); ir('lista'); fit(c[2] - 1.3, c[2] + 1.3, c[1] - 1.1, c[1] + 1.1); return; }
      var r = e.target.closest('#mreg .chip'); if (r) { var g = REG[+r.dataset.i]; sel = -1; fit(g[1], g[2], g[3], g[4]); return; }
      var rt = e.target.closest('#frut .chip'); if (rt) { ruta = rt.dataset.r; if (sel >= 0 && !vis(ALL[sel])) sel = -1; pintaFiltros(); paint(); }
    });
    hb.addEventListener('change', function (e) {
      if (e.target.id === 'fact') { activas = e.target.checked; S.guarda('mapaActivas', activas); }
      if (e.target.id === 'fmin') { verMinas = e.target.checked; S.guarda('mapaMinas', verMinas); }
      if (sel >= 0 && !vis(ALL[sel])) sel = -1;
      pintaFiltros(); paint();
    });
    hc.addEventListener('click', function (e) {
      if (e.target.closest('#hcx')) { e.stopPropagation(); if (modo === 'planta') { sel = -1; paint(); } ir('lista'); }
    });
    root.querySelector('#mq').addEventListener('click', function () { ir('buscar'); });
    root.querySelector('#mfil').addEventListener('click', function () { ir(modo === 'filtros' ? 'lista' : 'filtros'); });

    /* Arrastrar la hoja entre asomada, media y completa (teléfono). Tocar el encabezado la abre o la baja. */
    (function () {
      var y0 = null, base = 0, ult = 0, t0 = 0, mov = 0;
      function yDe(e) { return S.localFrac(mp, e.clientX, e.clientY)[1] * mp.clientHeight; }
      function pos(e2) { var hh = hoja.clientHeight; return e2 === 'llena' ? 0 : e2 === 'media' ? hh * 0.52 : hh - 96; }
      function ini(e) {
        if (S.dk || e.target.closest('button, a, input, label')) return;
        y0 = yDe(e); ult = y0; base = pos(estado); t0 = Date.now(); mov = 0; hoja.classList.add('arrastre');
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {}
      }
      function mueve(e) {
        if (y0 == null) return;
        var y = yDe(e); mov = Math.max(mov, Math.abs(y - y0)); ult = y;
        hoja.style.transform = 'translateY(' + Math.max(0, Math.min(pos('peek'), base + y - y0)) + 'px)';
      }
      function fin() {
        if (y0 == null) return;
        var dy = ult - y0, v = dy / Math.max(1, Date.now() - t0), y = base + dy;
        hoja.classList.remove('arrastre'); hoja.style.transform = ''; y0 = null;
        if (mov < 6) { ponEstado(estado === 'peek' ? 'media' : estado === 'media' ? 'llena' : 'media'); return; }
        var opciones = ['llena', 'media', 'peek'].map(function (e2) { return [e2, Math.abs(pos(e2) - y)]; }).sort(function (a, b) { return a[1] - b[1]; });
        var dest = opciones[0][0];
        if (v > 0.6) dest = estado === 'llena' ? 'media' : 'peek'; else if (v < -0.6) dest = estado === 'peek' ? 'media' : 'llena';
        ponEstado(dest);
      }
      [root.querySelector('#hasa'), hc].forEach(function (el) {
        el.addEventListener('pointerdown', ini); el.addEventListener('pointermove', mueve);
        el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
      });
    })();

    /* ---------- Gestos sobre el mapa ---------- */
    var pts = {}, tap = null, tip = root.querySelector('#mtip'), sobre = -1;
    function loc(e) { var f = S.localFrac(cv, e.clientX, e.clientY); return [f[0] * W, f[1] * H]; }
    function zoomAt(f, x, y) {
      var mx = cx + (x - W / 2) / k, my = cy + (y - H / 2) / k;
      k = Math.max(kMin, Math.min(kMax, k * f)); cx = mx - (x - W / 2) / k; cy = my - (y - H / 2) / k; clamp(); paint();
    }
    function cerca(x, y, max) {
      var best = -1, bd = max;
      ALL.forEach(function (q) { if (!vis(q)) return; var d = Math.hypot(sx(q) - x, sy(q) - y) - (q.mine ? 0 : 6); if (d < bd) { bd = d; best = q.i; } });
      return best;
    }
    function hover(e) {
      var l = loc(e), i = cerca(l[0], l[1], 12);
      if (i === sobre) { if (i >= 0) mueveTip(l); return; }
      sobre = i; cv.classList.toggle('sobre', i >= 0);
      if (i < 0) { tip.hidden = true; return; }
      var a = ALL[i].a, est = ALL[i].est;
      tip.innerHTML = esc(a[1] || a[0]) + '<small>' + esc(a[0]) + ' · ' + esc(a[2]) + (est ? ' · ' + esc(est.tag) : '') + '</small>';
      tip.hidden = false; mueveTip(l);
    }
    function mueveTip(l) { tip.style.left = Math.min(l[0], W - 40) + 'px'; tip.style.top = l[1] + 'px'; tip.classList.toggle('izq', l[0] > libre()[2] - 220); }
    function sinTip() { sobre = -1; tip.hidden = true; cv.classList.remove('sobre'); }
    cv.addEventListener('pointerleave', sinTip);
    cv.addEventListener('pointerdown', function (e) {
      try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      var l = loc(e); pts[e.pointerId] = l; moving = true; sinTip(); cv.classList.add('mueve');
      tap = Object.keys(pts).length === 1 ? { x: l[0], y: l[1], t: Date.now(), d: 0 } : null;
      if (!S.dk && estado === 'llena') ponEstado('media');
    });
    cv.addEventListener('pointermove', function (e) {
      var o = pts[e.pointerId]; if (!o) { if (e.pointerType === 'mouse') hover(e); return; }
      var l = loc(e), ids = Object.keys(pts);
      if (ids.length === 1) {
        cx -= (l[0] - o[0]) / k; cy -= (l[1] - o[1]) / k; if (tap) tap.d += Math.abs(l[0] - o[0]) + Math.abs(l[1] - o[1]);
        pts[e.pointerId] = l; clamp(); paint();
      } else if (ids.length === 2) {
        var otro = pts[ids[0] === String(e.pointerId) ? ids[1] : ids[0]];
        var d0 = Math.hypot(o[0] - otro[0], o[1] - otro[1]), d1 = Math.hypot(l[0] - otro[0], l[1] - otro[1]);
        var m0 = [(o[0] + otro[0]) / 2, (o[1] + otro[1]) / 2], m1 = [(l[0] + otro[0]) / 2, (l[1] + otro[1]) / 2];
        cx -= (m1[0] - m0[0]) / k; cy -= (m1[1] - m0[1]) / k;
        pts[e.pointerId] = l; if (d0 > 4) zoomAt(d1 / d0, m1[0], m1[1]); else { clamp(); paint(); }
      }
    });
    var ultTap = 0;
    function up(e) {
      if (!pts[e.pointerId]) return;
      delete pts[e.pointerId];
      if (!Object.keys(pts).length) { moving = false; cv.classList.remove('mueve'); paint(); }
      if (tap && e.type === 'pointerup' && tap.d < 10 && Date.now() - tap.t < 500) {
        var i = cerca(tap.x, tap.y, e.pointerType === 'mouse' ? 14 : 26);
        if (i >= 0) pick(i, false);
        else if (Date.now() - ultTap < 320) zoomAt(2, tap.x, tap.y);                  // doble toque en el mar o la tierra: acercar
        else if (sel >= 0) pick(-1);
        ultTap = Date.now();
      }
      tap = null;
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { e.preventDefault(); var l = loc(e); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, l[0], l[1]); }, { passive: false });
    root.querySelector('.mp-z').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { var z = libre(); zoomAt(b.dataset.z > 0 ? 1.8 : 1 / 1.8, z[0] + z[2] / 2, z[1] + z[3] / 2); } });
    function tecla(e) {
      if (/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '')) return;
      if (e.key === 'Escape' && modo !== 'lista') { if (modo === 'planta') sel = -1; ir('lista'); paint(); }
      if (e.key === '+' || e.key === '=') zoomAt(1.5, W / 2, H / 2);
      if (e.key === '-') zoomAt(1 / 1.5, W / 2, H / 2);
    }
    document.addEventListener('keydown', tecla);
    function alCambiar() { paint(); }
    window.addEventListener('resize', alCambiar);
    S._salir = function () {
      window.removeEventListener('resize', alCambiar); document.removeEventListener('keydown', tecla);
      if (!emp && !foco) S._mapaVista = { cx: cx, cy: cy, k: k };                    // el mapa general vuelve a donde lo dejaste
    };

    /* ---------- Arranque ---------- */
    ponEstado(foco ? 'media' : 'peek');
    size();
    var mios = P.filter(function (q) { return q.mine; });
    if (emp && mios.length && mios.length < P.length) {
      var lo1 = 999, lo2 = -999, la1 = 999, la2 = -999;
      mios.forEach(function (q) { lo1 = Math.min(lo1, q.a[4]); lo2 = Math.max(lo2, q.a[4]); la1 = Math.min(la1, q.a[3]); la2 = Math.max(la2, q.a[3]); });
      var pad = Math.max(4, (lo2 - lo1) * 0.15, (la2 - la1) * 0.15);
      fit(lo1 - pad, lo2 + pad, Math.max(-56, la1 - pad), Math.min(80, la2 + pad));
    } else if (!foco && S._mapaVista && W) { cx = S._mapaVista.cx; cy = S._mapaVista.cy; k = S._mapaVista.k; clamp(); }
    else fit(REG[0][1], REG[0][2], REG[0][3], REG[0][4]);
    if (foco && foco.s.length) {
      var ids = foco.s.map(function (f) { return f[0] === 'm' ? P.length + f[1] : f[1]; });
      if (ids.length === 1) pick(ids[0], true);
      else {
        var a1 = 999, a2 = -999, b1 = 999, b2 = -999;
        ids.forEach(function (i) { var a = ALL[i].a; a1 = Math.min(a1, a[4]); a2 = Math.max(a2, a[4]); b1 = Math.min(b1, a[3]); b2 = Math.max(b2, a[3]); });
        var pd = Math.max(1.5, (a2 - a1) * 0.25, (b2 - b1) * 0.25);
        pick(ids[0], false); fit(a1 - pd, a2 + pd, b1 - pd, b2 + pd);
      }
    } else ir('lista');
    cargar(function () {
      if (!paths) paths = { paises: new Path2D(S.mapaPaises), vias: new Path2D(S.mapaVias), caminos: new Path2D(S.mapaCaminos), caminos2: new Path2D(S.mapaCaminos2) };
      st.style.display = 'none'; paint();
    }, function () { st.textContent = 'No se pudo cargar el mapa base. Revisa la conexión y vuelve a abrir esta pantalla.'; });
    paint();
    S._mapa = { fit: fit, pick: pick, ir: ir, estado: function () { return { cx: cx, cy: cy, k: k, kMin: kMin, sel: sel, W: W, H: H, minas: verMinas, activas: activas, modo: modo, hoja: estado, nP: P.length }; } };
  }
})();
