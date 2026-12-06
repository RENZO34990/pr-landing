/* Triveni · Los cinco grabados del hero.
   Cada uno se dibuja en un canvas como líneas blancas sobre negro: la blancura es la altura del
   relieve que hero.js ilumina donde pasa el cursor. El orden es fijo y empieza por Asia:
     0 Asia (mapa grabado)  1 China (montañas y pagoda)  2 Japón (Fuji y olas)
     3 Corea (cinco picos, sol y luna)  4 Los tres ríos (confluencia)
   Todo es procedural: sin imágenes, y los detalles menores cambian en cada visita. */
(function(){
  'use strict';
  function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function prep(W, H){
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
    return { c: c, g: g, W: W, H: H, s: H / 1000 };
  }

  /* contorno suavizado: curvas cuadráticas por los puntos medios (el polígono queda orgánico) */
  function smooth(g, pts, X, Y){
    var n = pts.length, i, a, b, mx, my;
    function pt(i){ var p = pts[(i + n) % n]; return [X(p[0], p[1]), Y(p[1])]; }
    a = pt(0); b = pt(1); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    for(i = 1; i <= n; i++){ a = pt(i); b = pt(i + 1); mx = (a[0] + b[0]) / 2; my = (a[1] + b[1]) / 2; g.quadraticCurveTo(a[0], a[1], mx, my); }
    g.closePath();
  }

  /* cielo con líneas finas que rodean un sol de anillos concéntricos */
  function sky(g, W, H, s, hor, sx, sy, R, ph){
    g.lineWidth = 1.3 * s;
    for(var y = 14 * s; y < hor - 30 * s; y += 9.5 * s){
      var on = false; g.beginPath();
      for(var x = -12; x <= W + 12; x += 14 * s){
        var yy = y + Math.sin(x / (120 * s) + y / (46 * s) + ph) * 1.7 * s, dx = x - sx, dy = yy - sy;
        if(dx * dx + dy * dy < (R + 20 * s) * (R + 20 * s)){ on = false; continue; }
        if(!on){ g.moveTo(x, yy); on = true; } else g.lineTo(x, yy);
      }
      g.stroke();
    }
    for(var r = 3 * s; r <= R; r += 5.4 * s){ g.beginPath(); g.arc(sx, sy, r, 0, 6.2832); g.stroke(); }
  }

  /* anillos concéntricos de un astro (sol o luna) */
  function orb(g, x, y, R, s, step){
    g.lineWidth = 1.3 * s;
    for(var r = 3 * s; r <= R; r += step * s){ g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.stroke(); }
  }

  /* trama de líneas finas dentro del trazado actual (se llama con el clip ya puesto) */
  function hatch(g, W, H, step, tilt, lw){
    g.lineWidth = lw;
    for(var d = -H; d < W + H; d += step){ g.beginPath(); g.moveTo(d, 0); g.lineTo(d + H * tilt, H); g.stroke(); }
  }

  /* ───────────────────────── 0 · ASIA ───────────────────────── */
  var MAIN = [[60,69],[66,68.6],[67.5,70.6],[70,73],[73,72.4],[73.8,69.4],[76,71.2],[78,72.4],[80.5,73.6],[86,74.6],[88,75.4],[96,76.2],[104,77.7],[112,76.4],[113.6,74],[122,73.2],[129,73.1],[130.5,71],[136,71.6],[140,72.6],[146,72.3],[151,71],[160,69.6],[170,69.8],[176,69.5],[181,68.8],[186,68.4],[189.6,66.6],[190.3,66.1],[187,64.8],[183,64.6],[179.5,62.6],[174.5,61.8],[170,60.2],[165.5,60],[163.6,59.4],[163.4,57.8],[161,55.8],[160,53.3],[158.2,52],[156.7,51],[155.8,53],[155.6,55.8],[156.3,57.8],[158.5,59.5],[160.5,61.5],[155,59.6],[151,59.3],[147,59.4],[143,59.3],[141,58.8],[138,57.2],[137,54.6],[139.5,54.1],[141,53.2],[140.5,50.5],[140,48],[138,46.5],[135,43.8],[133,42.8],[131,42.4],[130.4,42.2],[129.7,40.8],[128.4,38.7],[129.5,36.5],[129.3,35.2],[127.5,34.6],[126.3,34.5],[126.6,36.3],[125.4,37.7],[125,38.2],[124.5,39.7],[122.5,39.5],[121.5,38.9],[121.3,40.5],[119.5,39.8],[117.7,39],[118.8,37.4],[120.7,37.8],[122.5,37],[120.5,36],[119.2,35],[120.8,32.8],[121.9,31.3],[121.4,28.6],[119.6,26],[118,24.3],[116.3,23],[113.7,22.3],[111,21.3],[110.3,20.4],[109.7,21.5],[108.2,21.6],[106.7,20.5],[105.8,19],[106.6,17.6],[108.2,16],[109.3,13.5],[109.2,11.5],[107.2,10.4],[106,9.5],[105,8.7],[104.8,10.3],[103.5,10.5],[102.5,12.3],[101,12.8],[100.5,13.5],[100,13],[99.8,10.5],[100.3,8.5],[101.2,6.9],[102.3,6.2],[103.4,4.5],[103.5,2.8],[104.2,1.4],[103.5,1.3],[101.3,2.9],[100.4,5.3],[98.5,8.1],[98.4,10.5],[98.7,12.5],[98.3,14.5],[97.5,16.8],[96.2,16.6],[94.6,16],[94.3,18.2],[92.3,21],[91.5,22.6],[90.5,22.4],[89,21.9],[87,21.5],[86.5,20],[85,19.3],[83.2,17.5],[82.2,16.5],[80.2,15.6],[80.3,13.2],[79.9,11.2],[79.3,10.2],[78.2,8.9],[77.5,8.1],[76.5,9.5],[75.5,11.8],[74.8,13.2],[73.9,15.5],[73,17.5],[72.8,19.1],[72.8,21.2],[71,20.8],[69.1,22.3],[70.3,22.9],[68.5,23.6],[67.4,24.3],[66.6,25.4],[64,25.2],[61.8,25.1],[58.5,25.6],[57.2,26.9],[56.2,27.2],[54.5,26.6],[52.5,27.4],[51,28.8],[50.2,30.1],[48.9,30.2],[48,29.4],[48.7,28],[49.9,27],[50.5,25.8],[50.9,24.7],[51.5,25.7],[51.6,24.5],[53.5,24.2],[55,25.2],[56,26.2],[56.4,25],[56.6,24.3],[58.5,23.6],[59.8,22.4],[58.8,20.5],[57.7,19],[55.6,17.7],[52.5,16.1],[49,14.4],[45.5,13],[43.5,12.7],[42.7,15],[42.8,16.8],[41.2,19.1],[39.2,21.4],[38.1,24],[36.5,26],[35,28.2],[34.9,29.6],[34.6,31.3],[35.1,32.9],[35.9,34.5],[36,36.6],[34.3,36.8],[32.5,36.1],[30.7,36.8],[28.5,36.7],[27.3,37],[26.4,38.3],[26.8,39.2],[26.2,39.8],[26.5,40.4],[29,41],[31,41.1],[33.5,42],[36,41.7],[38.5,40.9],[41.5,41.5],[41.6,42.2],[44,43.4],[46,44.3],[46.5,46.5],[49,48.3],[52,49.8],[55,51.5],[58,52.3],[59.5,54.5],[60.5,58],[60,62],[60.5,66]];
  var CASPIAN = [[47.3,43.1],[48.5,45.5],[49.2,46.6],[51.3,47],[53.2,46.6],[53,45],[51.2,44.3],[50.4,44.5],[51,43],[52.5,42.2],[53,40.7],[54,40],[53.9,37.4],[52.5,36.7],[50.5,36.9],[49,37.6],[48.9,38.4],[49.4,40.2],[48.6,41.3],[47.7,42.2]];
  var ISLES = [
    [[130.9,34],[132.5,35.4],[135.5,35.7],[136.8,37.3],[138.5,37.5],[139.8,40],[140,41],[141.4,41.2],[141.9,39.5],[140.9,38],[140.9,36],[140.5,35.5],[139.8,35],[138.8,34.6],[137,34.6],[136,33.5],[135,33.5],[135.2,34.6],[133,34.3],[131,33.9]],
    [[140,41.5],[140.3,43.3],[141.7,45.4],[143.5,44],[145.5,43.3],[144,42],[141,42.5]],
    [[129.8,33.4],[130.9,33.9],[131.9,33.3],[131.3,31.4],[130.2,31.2],[129.8,32.6]],
    [[132.5,33.3],[133.5,34.2],[134.6,34],[134.2,33.4],[133,32.7]],
    [[142,54],[143.2,53],[143.5,49],[143,46.5],[142,46],[142,49],[142.2,52]],
    [[121,25.1],[122,25],[121.6,23],[120.9,22],[120.1,23],[120.3,24.5]],
    [[108.7,19.9],[110.7,20],[111,19.5],[109.7,18.2],[108.7,18.5]],
    [[79.8,9.6],[81.5,8],[81.8,7],[80.8,6],[80,6.2],[79.8,8]],
    [[120.4,18.5],[122.2,18.5],[121.8,16],[122.5,14.2],[124,12.8],[122.5,13.6],[121,13.7],[120.6,15.5]],
    [[122,7],[123.5,8.7],[125.5,9.8],[126.5,7.5],[125.5,5.8],[123.5,7.5]],
    [[109,1.5],[109.6,2],[111,1.7],[113,3.2],[115.5,5],[117,7],[119,5.2],[118.2,2],[117.8,0.8],[117.5,-1],[116,-3.8],[114.5,-3.8],[111.6,-3],[110.2,-2.9],[109.2,-0.5]],
    [[95.3,5.6],[97.5,5.2],[100.5,2.5],[103.5,-0.8],[106,-3],[105.8,-5.8],[104.5,-5.8],[102,-4],[100,-1.2],[98.5,1.8],[96,3.5]],
    [[105.2,-6.8],[106.5,-6],[108.5,-6.5],[110.5,-6.8],[112.8,-6.9],[114.5,-7.8],[114.4,-8.7],[110,-8.2],[106.5,-7.4]],
    [[119.8,0.5],[121,1],[123,0.9],[124.8,1.5],[125,1],[123,0.4],[121.8,0.3],[122.5,-1],[121.2,-1.2],[121.6,-2.5],[123.3,-4],[122.8,-4.8],[121.8,-4.4],[120.6,-3.4],[120.4,-5.5],[119.5,-5.5],[119.5,-3.5],[118.9,-2.8],[119.5,-0.5]]
  ];
  /* cordilleras: Himalaya, Tian Shan y Altái, Urales, Hindu Kush y Zagros */
  var RANGES = [
    [[71,35.5],[76,34.5],[80,31.5],[85,28.4],[90,28],[95,29],[98,27.6]],
    [[69,40],[75,42],[80,42.2],[86,43.4],[92,44.6],[98,48.5]],
    [[59.6,52],[60.4,56],[60,60],[60.6,64],[61.5,67.5]],
    [[62,36.5],[66,35.5],[70,36.5],[72,38]],
    [[46,35],[50,32],[53,29.5],[57,27]]
  ];

  function asia(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, portrait = W < H;
    var LON0 = 26, LON1 = 190.5, LATB = -9.5, LATT = 78, LONC = (LON0 + LON1) / 2;
    function K(la){ return .86 * Math.cos((la - 30) * Math.PI / 180 * .55); }
    var spanX = (LON1 - LON0) * .86, spanY = LATT - LATB;
    var sc = Math.min(W * (portrait ? .94 : .88) / spanX, H * .82 / spanY);
    var oy = (H - spanY * sc) / 2 + (portrait ? -H * .02 : H * .012);
    function X(lo, la){ return W / 2 + (lo - LONC) * K(la) * sc; }
    function Y(la){ return oy + (LATT - la) * sc; }

    /* retícula: meridianos y paralelos suaves, sólo visibles lejos de la costa */
    g.save(); g.globalAlpha = .6; g.lineWidth = 1 * s;
    var lo, la, first;
    for(lo = 0; lo <= 225; lo += 15){ g.beginPath(); first = true; for(la = -40; la <= 92; la += 4){ var gx = X(lo, la), gy = Y(la); if(first){ g.moveTo(gx, gy); first = false; } else g.lineTo(gx, gy); } g.stroke(); }
    for(la = -40; la <= 90; la += 10){ g.beginPath(); first = true; for(lo = -10; lo <= 230; lo += 6){ var hx = X(lo, la), hy = Y(la); if(first){ g.moveTo(hx, hy); first = false; } else g.lineTo(hx, hy); } g.stroke(); }
    g.restore();

    function land(){ g.beginPath(); smooth(g, MAIN, X, Y); smooth(g, CASPIAN, X, Y); ISLES.forEach(function(p){ smooth(g, p, X, Y); }); }

    /* ecos de la costa: anillos finos que se alejan de la tierra */
    var radii = [5, 11, 19, 30, 45, 64];
    g.strokeStyle = '#fff';
    for(var i = radii.length - 1; i >= 0; i--){
      var r = radii[i] * s * (portrait ? .8 : 1);
      land(); g.lineWidth = 2 * r; g.strokeStyle = '#fff'; g.stroke();
      land(); g.lineWidth = 2 * r - 2.6 * s; g.strokeStyle = '#000'; g.stroke();
    }
    g.strokeStyle = '#fff';

    /* tierra: negro, trama horizontal ondulada y cordilleras */
    land(); g.fillStyle = '#000'; g.fill('evenodd');
    g.save(); land(); g.clip('evenodd'); g.lineWidth = 1.1 * s;
    var ph = rnd() * 6.28;
    for(var y = oy; y < oy + spanY * sc; y += 6.4 * s){
      g.beginPath();
      for(var x = -10; x <= W + 10; x += 12 * s){
        var yy = y + Math.sin(x / (95 * s) + y / (41 * s) + ph) * 1.7 * s;
        if(x < 0) g.moveTo(x, yy); else g.lineTo(x, yy);
      }
      g.stroke();
    }
    g.restore();

    RANGES.forEach(function(poly, ri){
      var pts = poly.map(function(p){ return [X(p[0], p[1]), Y(p[1])]; });
      for(var a = 0; a < pts.length - 1; a++){
        var p0 = pts[a], p1 = pts[a + 1], len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), n = Math.max(2, Math.round(len / (15 * s)));
        for(var t = 0; t < n; t++){
          var f = (t + .5) / n, mx = p0[0] + (p1[0] - p0[0]) * f + (rnd() - .5) * 6 * s, my = p0[1] + (p1[1] - p0[1]) * f + (rnd() - .5) * 8 * s;
          var h = (9 + rnd() * 8) * s * (ri === 0 ? 1.25 : 1), w = h * .8;
          g.beginPath(); g.moveTo(mx - w, my + h * .5); g.lineTo(mx, my - h * .6); g.lineTo(mx + w, my + h * .5); g.closePath();
          g.fillStyle = '#000'; g.fill(); g.lineWidth = 1.3 * s; g.stroke();
          g.lineWidth = 1 * s;
          for(var q = 1; q <= 3; q++){ g.beginPath(); g.moveTo(mx + w * q * .2, my - h * .6 + h * q * .2); g.lineTo(mx + w * (.2 + q * .22), my + h * .5); g.stroke(); }
        }
      }
    });

    /* costa */
    land(); g.lineWidth = 2.4 * s; g.strokeStyle = '#fff'; g.stroke();

    /* marco de grabado: doble filete */
    g.lineWidth = 2 * s; g.strokeRect(24 * s, 24 * s, W - 48 * s, H - 48 * s);
    g.lineWidth = 1 * s; g.strokeRect(36 * s, 36 * s, W - 72 * s, H - 72 * s);

    /* rosa de los vientos */
    var cx = portrait ? W * .2 : W * .09, cy = portrait ? H * .88 : H * .8, cr = (portrait ? 44 : 56) * s;
    g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, cr * 1.18, 0, 6.2832); g.fill();
    g.lineWidth = 1.4 * s;
    [1.18, 1, .62].forEach(function(m){ g.beginPath(); g.arc(cx, cy, cr * m, 0, 6.2832); g.stroke(); });
    for(var a2 = 0; a2 < 8; a2++){
      var ang = a2 * Math.PI / 4 - Math.PI / 2, len2 = (a2 % 2 ? .62 : 1.18) * cr, wd = .13 * cr;
      g.beginPath(); g.moveTo(cx + Math.cos(ang) * len2, cy + Math.sin(ang) * len2);
      g.lineTo(cx + Math.cos(ang + 1.5708) * wd, cy + Math.sin(ang + 1.5708) * wd); g.lineTo(cx, cy);
      g.lineTo(cx + Math.cos(ang - 1.5708) * wd, cy + Math.sin(ang - 1.5708) * wd); g.closePath(); g.stroke();
    }

    /* sol naciente sobre el Pacífico: anillos y rayos */
    var sx = portrait ? W * .78 : W * .905, sy = portrait ? H * .12 : H * .2, sR = (portrait ? 30 : 42) * s;
    g.lineWidth = 1.3 * s;
    for(var q2 = 4 * s; q2 <= sR; q2 += 5 * s){ g.beginPath(); g.arc(sx, sy, q2, 0, 6.2832); g.stroke(); }
    for(var ra = 0; ra < 28; ra++){ var an = ra * 6.2832 / 28; g.beginPath(); g.moveTo(sx + Math.cos(an) * (sR + 8 * s), sy + Math.sin(an) * (sR + 8 * s)); g.lineTo(sx + Math.cos(an) * (sR + (ra % 2 ? 22 : 34) * s), sy + Math.sin(an) * (sR + (ra % 2 ? 22 : 34) * s)); g.stroke(); }
    return k.c;
  }

  /* ───────────────────────── 1 · CHINA ───────────────────────── */
  function china(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, hor = H * .66, portrait = W < H;
    g.fillStyle = '#000';
    var sx = W * (portrait ? .62 : .5 + rnd() * .3), sy = H * (.19 + rnd() * .09), R = H * (portrait ? .085 : .125);
    var ph = rnd() * 6.28;
    sky(g, W, H, s, hor, sx, sy, R, ph);
    g.lineWidth = 1.7 * s;
    for(var b = 0; b < 5; b++){
      var bx = sx - R * (1.7 + rnd() * 1.4) - b * 26 * s, by = sy + (rnd() - .3) * R * 1.4 + b * 9 * s, kk = (.7 + rnd() * .6) * s;
      g.beginPath(); g.moveTo(bx - 10 * kk, by); g.quadraticCurveTo(bx - 4 * kk, by - 8 * kk, bx, by); g.quadraticCurveTo(bx + 4 * kk, by - 8 * kk, bx + 10 * kk, by); g.stroke();
    }
    function ridge(base, amp){
      var q = []; for(var i = 0; i < 6; i++) q.push(i % 2 ? rnd() * 6.28 : 1 + rnd() * 2.6);
      return function(x){ var u = x / W, v = Math.sin(u * q[0] * 6.28 + q[1]) * .55 + Math.sin(u * q[2] * 6.28 + q[3]) * .3 + Math.sin(u * q[4] * 6.28 + q[5]) * .15; return base - amp * (.55 + .45 * v); };
    }
    var layers = [
      { f: ridge(hor - 24 * s, 200 * s), sp: 8.5 * s, tilt: .62 },
      { f: ridge(hor - 6 * s, 130 * s),  sp: 6.4 * s, tilt: .7 },
      { f: ridge(hor + 2 * s, 66 * s),   sp: 4.6 * s, tilt: .8 }
    ];
    layers.forEach(function(L, li){
      g.beginPath(); g.moveTo(-12, hor + 1);
      for(var x = -12; x <= W + 12; x += 10 * s) g.lineTo(x, L.f(x));
      g.lineTo(W + 12, hor + 1); g.closePath(); g.fill();
      g.save(); g.clip(); hatch(g, W, H, L.sp, L.tilt, (1.0 + li * .25) * s); g.restore();
      g.lineWidth = 2 * s; g.beginPath();
      for(var x2 = -12; x2 <= W + 12; x2 += 10 * s){ var y2 = L.f(x2); if(x2 < 0) g.moveTo(x2, y2); else g.lineTo(x2, y2); }
      g.stroke();
      if(li === 1){
        var px = W * (portrait ? .28 : .2 + rnd() * .22), pyb = L.f(px) + 2 * s;
        g.lineWidth = 1.6 * s;
        for(var t = 0; t < 5; t++){
          var w = (30 - t * 4.2) * s, yt = pyb - t * 17 * s;
          g.beginPath(); g.moveTo(px - w - 9 * s, yt); g.lineTo(px - w, yt - 10 * s); g.lineTo(px + w, yt - 10 * s); g.lineTo(px + w + 9 * s, yt); g.closePath(); g.fill(); g.stroke();
          g.beginPath(); g.rect(px - w * .62, yt - 17 * s, w * 1.24, 7 * s); g.fill(); g.stroke();
        }
        g.beginPath(); g.moveTo(px, pyb - 5 * 17 * s - 8 * s); g.lineTo(px, pyb - 5 * 17 * s - 34 * s); g.stroke();
      }
    });
    g.lineWidth = 1.3 * s;
    for(var wy = hor + 12 * s; wy < H + 10; wy += (6.5 + (wy - hor) / H * 11) * s){
      g.beginPath(); var wo = false, depth = wy - hor;
      for(var wx = -12; wx <= W + 12; wx += 15 * s){
        var wyy = wy + Math.sin(wx / (70 * s + depth * .22) + wy * .03 + ph) * (1.1 * s + depth * .012);
        var inRef = Math.abs(wx - sx) < R * .95 + depth * .16;
        if(inRef && rnd() < .55){ wo = false; continue; }
        if(!wo){ g.moveTo(wx, wyy); wo = true; } else g.lineTo(wx, wyy);
      }
      g.stroke();
    }
    return k.c;
  }

  /* ───────────────────────── 2 · JAPÓN ───────────────────────── */
  function japan(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, portrait = W < H, hor = H * (portrait ? .7 : .68);
    g.fillStyle = '#000';
    var sx = W * (portrait ? .7 : .73), sy = H * (portrait ? .22 : .3), R = H * (portrait ? .07 : .125), ph = rnd() * 6.28;
    sky(g, W, H, s, hor, sx, sy, R, ph);

    /* colinas lejanas a ambos lados */
    var q = [1 + rnd() * 2, rnd() * 6, 2 + rnd() * 2, rnd() * 6];
    function hill(x){ return hor - 56 * s * (.5 + .5 * Math.sin(x / W * q[0] * 6.28 + q[1]) * .6 + .25 * Math.sin(x / W * q[2] * 6.28 + q[3])); }
    g.beginPath(); g.moveTo(-10, hor + 2); for(var x = -10; x <= W + 10; x += 10 * s) g.lineTo(x, hill(x)); g.lineTo(W + 10, hor + 2); g.closePath(); g.fill();
    g.save(); g.clip(); hatch(g, W, H, 5.4 * s, .75, 1 * s); g.restore();
    g.lineWidth = 1.8 * s; g.beginPath(); for(var x1 = -10; x1 <= W + 10; x1 += 10 * s){ if(x1 < 0) g.moveTo(x1, hill(x1)); else g.lineTo(x1, hill(x1)); } g.stroke();

    /* el Fuji: perfil cóncavo, nieve sin trama y ladera rayada */
    var cx = W * (portrait ? .36 : .37), top = H * (portrait ? .34 : .22), bw = (portrait ? W * .62 : H * .5), tw = (portrait ? W * .035 : H * .045);
    function half(t){ return tw + (bw - tw) * Math.pow(t, 1.62); }
    g.beginPath();
    for(var t1 = 0; t1 <= 1.001; t1 += .02) g.lineTo(cx - half(t1), top + (hor - top) * t1);
    for(var t2 = 1; t2 >= -.001; t2 -= .02) g.lineTo(cx + half(t2), top + (hor - top) * t2);
    g.closePath(); g.fill();
    g.save(); g.clip();
    var N = 78;
    g.lineWidth = 1.1 * s;
    for(var i = 0; i <= N; i++){
      var u = i / N * 2 - 1, f0 = .2 + .05 * Math.sin(i * 2.3) + rnd() * .035;
      var x0 = cx + u * tw, y0 = top + (hor - top) * f0, x1b = cx + u * bw * 1.02, y1 = hor;
      g.beginPath(); g.moveTo(x0 + (x1b - x0) * f0 * .9, y0); g.lineTo(x1b, y1); g.stroke();
      if(u > .05 && i % 2){ g.beginPath(); g.moveTo(x0 + (x1b - x0) * (f0 + .12) * .9, top + (hor - top) * (f0 + .12)); g.lineTo(x1b * .995 + cx * .005, y1); g.stroke(); }
    }
    g.restore();
    g.lineWidth = 2 * s;
    g.beginPath(); for(var t3 = 0; t3 <= 1.001; t3 += .02) g.lineTo(cx - half(t3), top + (hor - top) * t3); g.stroke();
    g.beginPath(); for(var t4 = 0; t4 <= 1.001; t4 += .02) g.lineTo(cx + half(t4), top + (hor - top) * t4); g.stroke();
    /* borde de la nieve en zigzag */
    g.lineWidth = 1.6 * s; g.beginPath();
    var snowY = top + (hor - top) * .2;
    for(var z = 0; z <= 22; z++){ var tz = .2 + (z % 2 ? .05 : 0) + (rnd() - .5) * .018, hz = half(tz), zx = cx - hz + (z / 22) * 2 * hz; if(z === 0) g.moveTo(zx, top + (hor - top) * tz); else g.lineTo(zx, top + (hor - top) * tz); }
    g.stroke();
    /* contornos de la nieve (suaves, concéntricos al cráter) */
    g.lineWidth = 1 * s;
    for(var c2 = 1; c2 <= 3; c2++){ g.beginPath(); g.ellipse(cx, top + 3 * s * c2, tw * (1 - c2 * .22), 4 * s, 0, 0, 6.2832); g.stroke(); }

    /* mar: seigaiha, filas de semicírculos concéntricos que se solapan */
    var r0 = (portrait ? 30 : 34) * s, rows = Math.ceil((H - hor) / (r0 * .55)) + 3;
    for(var row = 0; row < rows; row++){
      var yc = hor + 4 * s + row * r0 * .55;
      for(var col = -1; col * 2 * r0 < W + 2 * r0; col++){
        var xc = col * 2 * r0 + (row % 2 ? r0 : 0);
        g.fillStyle = '#000'; g.beginPath(); g.arc(xc, yc, r0, 0, 6.2832); g.fill();
        g.lineWidth = 1.3 * s;
        for(var rr = 1; rr > .1; rr -= .2){ g.beginPath(); g.arc(xc, yc, r0 * rr, Math.PI, 0); g.stroke(); }
      }
    }
    return k.c;
  }

  /* ───────────────────────── 3 · COREA ───────────────────────── */
  function korea(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, portrait = W < H, hor = H * (portrait ? .7 : .7);
    g.fillStyle = '#000';
    var R = H * (portrait ? .06 : .1);
    /* sol y luna */
    var sxx = W * (portrait ? .2 : .2), syy = H * (portrait ? .2 : .22), mxx = W * (portrait ? .8 : .8);
    orb(g, sxx, syy, R, s, 5.2);
    orb(g, mxx, syy, R, s, 5.2);
    g.lineWidth = 1 * s; for(var i0 = 0; i0 < 26; i0++){ var an = i0 * 6.2832 / 26; g.beginPath(); g.moveTo(sxx + Math.cos(an) * (R + 8 * s), syy + Math.sin(an) * (R + 8 * s)); g.lineTo(sxx + Math.cos(an) * (R + (i0 % 2 ? 20 : 32) * s), syy + Math.sin(an) * (R + (i0 % 2 ? 20 : 32) * s)); g.stroke(); }
    g.lineWidth = 1.5 * s; g.beginPath(); g.arc(mxx + R * .42, syy, R * 1.28, 2.2, 4.1); g.stroke();
    /* cielo: pocas líneas a ambos lados */
    g.lineWidth = 1.1 * s;
    for(var y = 22 * s; y < H * .34; y += 13 * s){
      g.beginPath(); var on = false;
      for(var x = -10; x <= W + 10; x += 16 * s){
        var d1 = Math.hypot(x - sxx, y - syy), d2 = Math.hypot(x - mxx, y - syy);
        if(d1 < R + 44 * s || d2 < R + 44 * s){ on = false; continue; }
        var yy = y + Math.sin(x / (110 * s) + y / 40) * 1.5 * s; if(!on){ g.moveTo(x, yy); on = true; } else g.lineTo(x, yy);
      }
      g.stroke();
    }
    /* cinco picos simétricos */
    var xs = [.2, .35, .5, .65, .8], hs = [.3, .4, .5, .4, .3], order = [0, 4, 1, 3, 2];
    order.forEach(function(pi){
      var px = W * (portrait ? [.12, .31, .5, .69, .88][pi] : xs[pi]), ph = H * hs[pi] * (portrait ? .85 : 1), pw = W * (portrait ? .3 : .18);
      var pts = [];
      for(var t = -1; t <= 1.001; t += .08){
        var jag = (rnd() - .5) * 11 * s, hh = Math.pow(1 - Math.abs(t), 1.18);
        pts.push([px + t * pw, hor - ph * hh + jag * (1 - Math.abs(t) * .6)]);
      }
      g.beginPath(); g.moveTo(px - pw, hor + 2); pts.forEach(function(p){ g.lineTo(p[0], p[1]); }); g.lineTo(px + pw, hor + 2); g.closePath();
      g.fillStyle = '#000'; g.fill();
      g.save(); g.clip();
      var step = 4.8 * s; g.lineWidth = 1 * s;
      for(var d = -H; d < W + H; d += step){ g.beginPath(); g.moveTo(d, 0); g.lineTo(d + H * (pi % 2 ? .7 : -.7), H); g.stroke(); }
      /* cara en sombra: segunda trama cruzada */
      g.beginPath(); g.rect(px, hor - ph, pw, ph + 4); g.clip();
      for(var d2 = -H; d2 < W + H; d2 += step * 1.2){ g.beginPath(); g.moveTo(d2, 0); g.lineTo(d2 + H * .24, H); g.stroke(); }
      g.restore();
      g.lineWidth = 2 * s; g.beginPath(); pts.forEach(function(p, i){ if(i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.stroke();
      if(pi === 2){ /* cascadas del pico central */
        g.fillStyle = '#000'; g.lineWidth = 1.5 * s;
        [-.16, .02, .2].forEach(function(o, ci){
          var wx = px + pw * o, wy0 = hor - ph * (.46 - ci * .05);
          g.fillRect(wx - 7 * s, wy0, 14 * s, hor - wy0);
          for(var l = -1; l <= 1; l++){ g.beginPath(); g.moveTo(wx + l * 4 * s, wy0); g.lineTo(wx + l * 4 * s, hor); g.stroke(); }
        });
      }
    });
    /* olas con espirales */
    g.lineWidth = 1.3 * s;
    var ph2 = rnd() * 6.28;
    for(var wy = hor + 10 * s; wy < H + 10; wy += (7 + (wy - hor) / H * 9) * s){
      g.beginPath(); var depth = wy - hor;
      for(var wx = -12; wx <= W + 12; wx += 14 * s){
        var wyy = wy + Math.sin(wx / (85 * s) + wy * .04 + ph2) * (1.6 * s + depth * .02);
        if(wx < 0) g.moveTo(wx, wyy); else g.lineTo(wx, wyy);
      }
      g.stroke();
    }
    for(var sp = 0; sp < (portrait ? 6 : 11); sp++){
      var cx = (sp + .5) / (portrait ? 6 : 11) * W + (rnd() - .5) * 40 * s, cy = hor + (H - hor) * (.16 + rnd() * .7), rr = (15 + rnd() * 16) * s;
      g.fillStyle = '#000'; g.beginPath(); g.arc(cx, cy, rr * 1.35, 0, 6.2832); g.fill();
      g.lineWidth = 1.6 * s; g.beginPath();
      for(var a = 0; a < 17; a += .25){ var rd = rr * (.12 + a / 17 * .92), px2 = cx + Math.cos(a) * rd, py2 = cy + Math.sin(a) * rd * .9; if(a === 0) g.moveTo(px2, py2); else g.lineTo(px2, py2); }
      g.stroke();
    }
    return k.c;
  }

  /* ───────────────────────── 4 · LOS TRES RÍOS ───────────────────────── */
  function bez(p0, p1, p2, p3, t){ var u = 1 - t; return [u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]; }

  function rivers(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, portrait = W < H;
    g.fillStyle = '#000';
    var mx = W * .5, my = H * (portrait ? .6 : .6);
    function P(x, y){ return [W * x, H * y]; }
    var paths = [
      { a: P(.14, -.04), b: P(.04, .26), c: P(.42, .28), d: [mx, my], w0: 13, w1: 26 },
      { a: P(.5, -.04), b: P(.6, .18), c: P(.42, .42), d: [mx, my], w0: 15, w1: 30 },
      { a: P(.86, -.04), b: P(.96, .26), c: P(.58, .3), d: [mx, my], w0: 13, w1: 26 },
      { a: [mx, my], b: P(.56, .74), c: P(.44, .86), d: P(.5, 1.05), w0: 62, w1: 70, trunk: true }
    ];
    /* tierra entre los ríos: trama horizontal ondulada */
    g.lineWidth = 1 * s; var ph = rnd() * 6.28;
    for(var y = 0; y < H + 10; y += 7 * s){
      g.beginPath();
      for(var x = -10; x <= W + 10; x += 14 * s){ var yy = y + Math.sin(x / (80 * s) + y / (37 * s) + ph) * 1.6 * s; if(x < 0) g.moveTo(x, yy); else g.lineTo(x, yy); }
      g.stroke();
    }
    var samples = paths.map(function(p){
      var pts = [], n = 90;
      for(var i = 0; i <= n; i++){
        var t = i / n, c = bez(p.a, p.b, p.c, p.d, t), c2 = bez(p.a, p.b, p.c, p.d, Math.min(1, t + .01)), c1 = bez(p.a, p.b, p.c, p.d, Math.max(0, t - .01));
        var dx = c2[0] - c1[0], dy = c2[1] - c1[1], L = Math.hypot(dx, dy) || 1;
        pts.push({ x: c[0], y: c[1], nx: -dy / L, ny: dx / L, w: (p.w0 + (p.w1 - p.w0) * t) * s });
      }
      return pts;
    });
    /* cauces: se vacía la trama y se trazan líneas paralelas que ondulan con la corriente */
    samples.forEach(function(pts){
      g.strokeStyle = '#000'; g.lineWidth = 1; g.beginPath();
      /* banda negra bajo el río */
      var left = pts.map(function(p){ return [p.x + p.nx * (p.w + 9 * s), p.y + p.ny * (p.w + 9 * s)]; });
      var right = pts.map(function(p){ return [p.x - p.nx * (p.w + 9 * s), p.y - p.ny * (p.w + 9 * s)]; }).reverse();
      g.beginPath(); left.concat(right).forEach(function(q, i){ if(i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = '#000'; g.fill();
    });
    g.strokeStyle = '#fff';
    samples.forEach(function(pts, pi){
      var maxw = pts[pts.length - 1].w, lanes = Math.round(maxw / (5.2 * s));
      for(var l = -lanes; l <= lanes; l++){
        var f = l / lanes; g.lineWidth = (Math.abs(l) === lanes ? 2 : 1.15) * s; g.beginPath();
        pts.forEach(function(p, i){
          var wob = Math.sin(i * .35 + l * .6 + pi * 2) * 1.8 * s * (1 - Math.abs(f) * .3);
          var off = f * p.w + wob, qx = p.x + p.nx * off, qy = p.y + p.ny * off;
          if(i) g.lineTo(qx, qy); else g.moveTo(qx, qy);
        });
        g.stroke();
      }
    });
    /* tres fuentes: círculos concéntricos donde nace cada río */
    [.14, .5, .86].forEach(function(fx){ g.fillStyle = '#000'; g.beginPath(); g.arc(W * fx, H * .075, 34 * s, 0, 6.2832); g.fill(); orb(g, W * fx, H * .075, 30 * s, s, 5); });
    /* ondas en la confluencia */
    g.lineWidth = 1.3 * s;
    for(var e = 1; e <= 9; e++){ g.beginPath(); g.ellipse(mx, my, (22 + e * 17) * s, (8 + e * 5.5) * s, 0, 0, 6.2832); g.stroke(); }
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(mx, my, 20 * s, 8 * s, 0, 0, 6.2832); g.fill(); g.lineWidth = 1.6 * s; g.stroke();
    return k.c;
  }

  var FN = [asia, china, japan, korea, rivers];
  var SETS = { asia: FN.map(function(f){ return f; }) };
  window.TriveniEngravings = {
    count: FN.length,
    names: ['Asia', 'China', 'Japón', 'Corea', 'Los tres ríos'],
    draw: function(i, W, H, seed){ return FN[((i % FN.length) + FN.length) % FN.length](W, H, mulberry(seed | 0)); },
    /* otros conjuntos (engravings2.js los añade): tres, tierra, fuego, agua */
    add: function(name, fns){ SETS[name] = fns; },
    size: function(name){ return (SETS[name] || FN).length; },
    drawSet: function(name, i, W, H, seed){ var L = SETS[name] || FN; return L[((i % L.length) + L.length) % L.length](W, H, mulberry(seed | 0)); },
    prep: prep, orb: orb, rng: mulberry
  };
})();
