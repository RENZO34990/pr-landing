/* Triveni · Grabados de los capítulos.
   Mismo lenguaje que engravings.js (líneas blancas sobre negro = altura del relieve), con cuatro conjuntos:
     tres    un tríptico de tres arcos: estratos, llamas y ondas (el paso de "Tres maneras de leer Asia")
     tierra  Nalanda · curvas de nivel, pirámide de terrazas, tablilla de glifos (ancestral, historia y política)
     fuego   Forja · llamas, grietas de lava, torbellino (caos)
     agua    Alma · ondas que se cruzan, luna reflejada, corrientes (introspección)
   Todo es procedural; los detalles menores cambian en cada visita. */
(function(){
  'use strict';
  var EN = window.TriveniEngravings; if(!EN) return;
  var prep = EN.prep, orb = EN.orb, TAU = 6.2832;

  /* ruido de valor suave y determinista */
  function noiseFn(rnd){
    var sd = rnd() * 1000;
    function h(x, y){ var n = Math.sin(x * 127.1 + y * 311.7 + sd) * 43758.5453; return n - Math.floor(n); }
    function n2(x, y){
      var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      var a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1);
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
    }
    return function(x, y){ return n2(x, y) * .55 + n2(x * 2.07 + 5.2, y * 2.07 + 1.3) * .3 + n2(x * 4.1 + 9.1, y * 4.1 + 3.7) * .15; };
  }

  /* curvas de nivel de una función (marching squares) */
  function contours(g, W, H, cell, f, levels){
    var nx = Math.ceil(W / cell) + 1, ny = Math.ceil(H / cell) + 1, v = new Float32Array(nx * ny), i, j;
    for(j = 0; j < ny; j++) for(i = 0; i < nx; i++) v[j * nx + i] = f(i * cell, j * cell);
    levels.forEach(function(L){
      g.beginPath();
      function seg(p, q){ g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }
      for(j = 0; j < ny - 1; j++) for(i = 0; i < nx - 1; i++){
        var a = v[j * nx + i], b = v[j * nx + i + 1], c = v[(j + 1) * nx + i + 1], d = v[(j + 1) * nx + i];
        var k = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
        if(k === 0 || k === 15) continue;
        var x = i * cell, y = j * cell;
        var T = [x + cell * (L - a) / (b - a), y], R = [x + cell, y + cell * (L - b) / (c - b)], B = [x + cell * (L - d) / (c - d), y + cell], Lf = [x, y + cell * (L - a) / (d - a)];
        switch(k){
          case 1: case 14: seg(Lf, B); break;
          case 2: case 13: seg(B, R); break;
          case 3: case 12: seg(Lf, R); break;
          case 4: case 11: seg(T, R); break;
          case 5: seg(T, Lf); seg(B, R); break;
          case 6: case 9: seg(T, B); break;
          case 7: case 8: seg(T, Lf); break;
          case 10: seg(T, R); seg(Lf, B); break;
        }
      }
      g.stroke();
    });
  }

  /* líneas de corriente por un campo de ángulos */
  function streams(g, W, H, s, rnd, ang, count, steps, step, lw){
    g.lineWidth = lw;
    for(var n = 0; n < count; n++){
      var x = rnd() * W, y = rnd() * H;
      g.beginPath(); g.moveTo(x, y);
      for(var i = 0; i < steps; i++){
        var a = ang(x, y); x += Math.cos(a) * step; y += Math.sin(a) * step;
        if(x < -20 || x > W + 20 || y < -20 || y > H + 20) break;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  }

  /* marco cartográfico: doble filete y marcas en los bordes */
  function frame(g, W, H, s, ticks){
    var m = 34 * s;
    g.lineWidth = 1.6 * s; g.strokeRect(m, m, W - 2 * m, H - 2 * m);
    g.lineWidth = 1 * s; g.strokeRect(m + 9 * s, m + 9 * s, W - 2 * m - 18 * s, H - 2 * m - 18 * s);
    if(!ticks) return;
    g.lineWidth = 1 * s; g.beginPath();
    for(var x = m + 9 * s; x < W - m - 9 * s; x += 46 * s){ g.moveTo(x, m + 9 * s); g.lineTo(x, m + 21 * s); g.moveTo(x, H - m - 9 * s); g.lineTo(x, H - m - 21 * s); }
    for(var y = m + 9 * s; y < H - m - 9 * s; y += 46 * s){ g.moveTo(m + 9 * s, y); g.lineTo(m + 21 * s, y); g.moveTo(W - m - 9 * s, y); g.lineTo(W - m - 21 * s, y); }
    g.stroke();
  }

  /* ───────── contenidos que se reutilizan (estratos, llama, ondas) ───────── */
  function strata(g, x, y, w, h, s, rnd, ph){
    g.lineWidth = 1.3 * s;
    var gap = 11 * s, ph2 = rnd() * 6;
    for(var yy = y; yy < y + h; yy += gap){
      g.beginPath();
      for(var xx = x; xx <= x + w; xx += 12 * s){
        var wy = yy + Math.sin(xx / (95 * s) + yy / (60 * s) + ph + ph2) * 7 * s + Math.sin(xx / (31 * s) + yy / 20) * 1.8 * s;
        if(xx === x) g.moveTo(xx, wy); else g.lineTo(xx, wy);
      }
      g.stroke();
      gap = Math.max(7 * s, gap * .985);
    }
  }
  function flamePath(g, cx, by, h, w, lean){
    g.beginPath();
    g.moveTo(cx - w / 2, by);
    g.bezierCurveTo(cx - w * .78, by - h * .28, cx - w * .22 + lean * w * .3, by - h * .55, cx + lean * w, by - h);
    g.bezierCurveTo(cx + w * .3 + lean * w * .2, by - h * .6, cx + w * .86, by - h * .32, cx + w / 2, by);
    g.bezierCurveTo(cx + w * .3, by + h * .05, cx - w * .3, by + h * .05, cx - w / 2, by);
    g.closePath();
  }
  function flameNest(g, cx, by, h, w, lean, s, rnd){
    flamePath(g, cx, by, h, w, lean); g.fillStyle = '#000'; g.fill();
    var n = Math.max(3, Math.round(w / (9 * s)));
    for(var k = 0; k < n; k++){
      var u = 1 - k / n * .92;
      flamePath(g, cx, by, h * u, w * (1 - k / n * .86), lean * (1 + k * .06) + (rnd() - .5) * .04);
      g.lineWidth = (k === 0 ? 1.8 : 1.15) * s; g.stroke();
    }
  }
  function ripples(g, x, y, w, h, s, rnd){
    g.lineWidth = 1.2 * s;
    var cx = x + w / 2, cy = y + h * .62, n = 18;
    for(var k = 1; k <= n; k++){ g.beginPath(); g.ellipse(cx, cy, k * w / n * .62, k * w / n * .2, 0, 0, TAU); g.stroke(); }
    var ph = rnd() * 6;
    for(var yy = y + 8 * s; yy < y + h * .34; yy += 12 * s){
      g.beginPath();
      for(var xx = x; xx <= x + w; xx += 10 * s){ var wy = yy + Math.sin(xx / (28 * s) + yy / 18 + ph) * 3.2 * s; if(xx === x) g.moveTo(xx, wy); else g.lineTo(xx, wy); }
      g.stroke();
    }
  }

  /* ───────────── TRES · tríptych de tres arcos ───────────── */
  function tres(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s;
    var aw = Math.min(W * .26, 470 * s), top = H * .1, bot = H * .9;
    [.2, .5, .8].forEach(function(fx, i){
      var cx = W * fx, x = cx - aw / 2, r = aw / 2;
      function arch(inset){
        g.beginPath(); g.moveTo(x + inset, bot - inset); g.lineTo(x + inset, top + r); g.arc(cx, top + r, r - inset, Math.PI, 0); g.lineTo(x + aw - inset, bot - inset); g.closePath();
      }
      g.save(); arch(10 * s); g.clip();
      if(i === 0) strata(g, x, top, aw, bot - top, s, rnd, 0);
      if(i === 1){ [[.0, 1, .5, -.1], [-.28, .62, .34, .14], [.3, .56, .3, -.16], [-.12, .4, .22, .1], [.16, .34, .18, .06]].forEach(function(f){ flameNest(g, cx + f[0] * aw, bot - 12 * s, (bot - top) * f[1] * .94, aw * f[2] * 1.6, f[3], s, rnd); }); }
      if(i === 2) ripples(g, x, top + r * .2, aw, bot - top, s, rnd);
      g.restore();
      g.lineWidth = 2 * s; arch(0); g.stroke(); g.lineWidth = 1.1 * s; arch(10 * s); g.stroke();
      g.beginPath(); g.moveTo(x - 16 * s, bot + 12 * s); g.lineTo(x + aw + 16 * s, bot + 12 * s); g.moveTo(x - 30 * s, bot + 24 * s); g.lineTo(x + aw + 30 * s, bot + 24 * s); g.stroke();
    });
    orb(g, W * .5, H * .052, 22 * s, s, 4.5);
    return k.c;
  }

  /* ───────────── TIERRA ───────────── */
  /* 0 · curvas de nivel */
  function terreno(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, nz = noiseFn(rnd), i;
    var C = []; for(i = 0; i < 7; i++) C.push([rnd() * W, rnd() * H, (170 + rnd() * 230) * s, .5 + rnd() * .6]);
    function f(x, y){
      var v = 0; for(var j = 0; j < C.length; j++){ var dx = x - C[j][0], dy = y - C[j][1]; v += C[j][3] * Math.exp(-(dx * dx + dy * dy) / (C[j][2] * C[j][2])); }
      return v * .6 + nz(x / (260 * s), y / (260 * s)) * .55;
    }
    g.lineWidth = 1.25 * s;
    var lv = []; for(i = 0; i < 30; i++) lv.push(.12 + i * .036);
    contours(g, W, H, 7 * s, f, lv);
    /* curvas maestras, más gruesas */
    g.lineWidth = 2.1 * s; contours(g, W, H, 7 * s, f, [.2, .416, .632, .848]);
    g.fillStyle = '#000'; g.fillRect(0, 0, W, 60 * s); g.fillRect(0, H - 60 * s, W, 60 * s); g.fillRect(0, 0, 60 * s, H); g.fillRect(W - 60 * s, 0, 60 * s, H);
    frame(g, W, H, s, true);
    return k.c;
  }
  /* 1 · pirámide de terrazas bajo un sol de anillos */
  function terrazas(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, nz = noiseFn(rnd), i;
    var cx = W * .38, base = H * .8, tiers = 9, th = 56 * s, w0 = Math.min(W * .56, 980 * s);
    /* sol */
    orb(g, W * .72, H * .24, 150 * s, s, 6.5);
    /* cielo: líneas finas */
    g.lineWidth = 1 * s;
    for(var y = 48 * s; y < H * .5; y += 13 * s){ g.beginPath(); g.moveTo(54 * s, y); g.lineTo(W - 54 * s, y + Math.sin(y) * 1.5 * s); g.stroke(); }
    g.fillStyle = '#000'; g.beginPath(); g.arc(W * .72, H * .24, 160 * s, 0, TAU); g.fill(); orb(g, W * .72, H * .24, 150 * s, s, 6.5);
    /* cordillera lejana */
    g.beginPath(); g.moveTo(0, base);
    for(var x = 0; x <= W; x += 12 * s) g.lineTo(x, base - 90 * s - nz(x / (300 * s), 3) * 200 * s);
    g.lineTo(W, base); g.closePath(); g.fillStyle = '#000'; g.fill(); g.lineWidth = 1.5 * s; g.stroke();
    for(i = 1; i < 6; i++){ g.beginPath(); for(x = 0; x <= W; x += 12 * s){ var yy = base - 90 * s - nz(x / (300 * s), 3) * 200 * s + i * 16 * s; if(yy > base) yy = base; if(x === 0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); }
    /* pirámide */
    for(i = 0; i < tiers; i++){
      var w = w0 * (1 - i / (tiers + 1.2)), yb = base - i * th, wt = w0 * (1 - (i + 1) / (tiers + 1.2));
      g.beginPath(); g.moveTo(cx - w / 2, yb); g.lineTo(cx - wt / 2, yb - th); g.lineTo(cx + wt / 2, yb - th); g.lineTo(cx + w / 2, yb); g.closePath();
      g.fillStyle = '#000'; g.fill(); g.lineWidth = 2 * s; g.stroke();
      g.save(); g.clip(); g.lineWidth = 1 * s; g.beginPath();
      for(var d = -w; d < w; d += 9 * s){ g.moveTo(cx + d, yb); g.lineTo(cx + d + 14 * s * (i % 2 ? -1 : 1), yb - th); }
      g.stroke(); g.restore();
    }
    /* escalinata central */
    var sw = 70 * s; g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(cx - sw / 2, base); g.lineTo(cx - sw * .24, base - tiers * th); g.moveTo(cx + sw / 2, base); g.lineTo(cx + sw * .24, base - tiers * th); g.stroke();
    g.lineWidth = 1.2 * s; g.beginPath(); for(i = 0; i < tiers * 6; i++){ var u = i / (tiers * 6), yy2 = base - u * tiers * th, ww = sw * (1 - u * .52); g.moveTo(cx - ww / 2, yy2); g.lineTo(cx + ww / 2, yy2); } g.stroke();
    /* templete en la cima */
    var ty = base - tiers * th, tw = w0 * .12;
    g.fillStyle = '#000'; g.fillRect(cx - tw / 2, ty - 62 * s, tw, 62 * s); g.lineWidth = 2 * s; g.strokeRect(cx - tw / 2, ty - 62 * s, tw, 62 * s);
    g.beginPath(); g.moveTo(cx - tw * .66, ty - 62 * s); g.lineTo(cx, ty - 98 * s); g.lineTo(cx + tw * .66, ty - 62 * s); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(cx - tw * .16, ty); g.lineTo(cx - tw * .16, ty - 36 * s); g.lineTo(cx + tw * .16, ty - 36 * s); g.lineTo(cx + tw * .16, ty); g.stroke();
    /* suelo: estratos */
    g.fillStyle = '#000'; g.fillRect(0, base + 2, W, H - base); g.lineWidth = 2 * s; g.beginPath(); g.moveTo(54 * s, base); g.lineTo(W - 54 * s, base); g.stroke();
    strata(g, 54 * s, base + 14 * s, W - 108 * s, H - base - 62 * s, s, rnd, 1);
    frame(g, W, H, s, false);
    return k.c;
  }
  /* 2 · tablilla de glifos y grecas */
  function glifos(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, i, j;
    function greca(y, h){
      var u = 44 * s; g.lineWidth = 1.7 * s; g.beginPath();
      for(var x = 60 * s; x < W - 60 * s - u; x += u){
        g.moveTo(x, y + h); g.lineTo(x, y); g.lineTo(x + u * .72, y); g.lineTo(x + u * .72, y + h * .64); g.lineTo(x + u * .36, y + h * .64); g.lineTo(x + u * .36, y + h * .32); g.lineTo(x + u, y + h * .32); g.lineTo(x + u, y + h);
      }
      g.stroke(); g.lineWidth = 1 * s; g.beginPath(); g.moveTo(60 * s, y - 8 * s); g.lineTo(W - 60 * s, y - 8 * s); g.moveTo(60 * s, y + h + 8 * s); g.lineTo(W - 60 * s, y + h + 8 * s); g.stroke();
    }
    greca(70 * s, 34 * s); greca(H - 104 * s, 34 * s);
    var cols = 11, rows = 5, gx = 90 * s, gy = 168 * s, cw = (W - 180 * s) / cols, ch = (H - 336 * s) / rows;
    g.lineWidth = 1.3 * s;
    for(j = 0; j < rows; j++) for(i = 0; i < cols; i++){
      var x = gx + i * cw, y = gy + j * ch, cx = x + cw / 2, cy = y + ch / 2, r = Math.min(cw, ch) * .3;
      g.strokeRect(x + 7 * s, y + 7 * s, cw - 14 * s, ch - 14 * s);
      var t = Math.floor(rnd() * 8); g.lineWidth = 1.5 * s; g.beginPath();
      if(t === 0){ for(var a = 0; a < 17; a += .15){ var rr = a / 17 * r; var px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr; if(a === 0) g.moveTo(px, py); else g.lineTo(px, py); } }
      else if(t === 1){ for(var q = 1; q <= 4; q++){ g.moveTo(cx + r * q / 4, cy); g.arc(cx, cy, r * q / 4, 0, TAU); } }
      else if(t === 2){ for(var z = 0; z <= 6; z++){ var zx = cx - r + z * r / 3, zy = cy + (z % 2 ? -r * .5 : r * .5); if(z === 0) g.moveTo(zx, zy); else g.lineTo(zx, zy); } }
      else if(t === 3){ g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(d){ g.moveTo(cx + d[0] * r * .55 + 3 * s, cy + d[1] * r * .55); g.arc(cx + d[0] * r * .55, cy + d[1] * r * .55, 3 * s, 0, TAU); }); }
      else if(t === 4){ for(var m = 0; m < 4; m++){ var o = r * (1 - m * .24); g.rect(cx - o, cy - o, o * 2, o * 2); } }
      else if(t === 5){ g.moveTo(cx - r, cy); g.quadraticCurveTo(cx, cy - r * 1.1, cx + r, cy); g.quadraticCurveTo(cx, cy + r * 1.1, cx - r, cy); g.moveTo(cx + r * .3, cy); g.arc(cx, cy, r * .3, 0, TAU); }
      else if(t === 6){ g.moveTo(cx + r * .45, cy); g.arc(cx, cy, r * .45, 0, TAU); for(var ra = 0; ra < 12; ra++){ var an = ra / 12 * TAU; g.moveTo(cx + Math.cos(an) * r * .62, cy + Math.sin(an) * r * .62); g.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); } }
      else { for(var w = -1; w <= 1; w++){ for(var xx = -r; xx <= r; xx += 4 * s){ var wy = cy + w * r * .5 + Math.sin(xx / (7 * s)) * 4 * s; if(xx === -r) g.moveTo(cx + xx, wy); else g.lineTo(cx + xx, wy); } } }
      g.stroke(); g.lineWidth = 1.3 * s;
    }
    frame(g, W, H, s, false);
    return k.c;
  }

  /* ───────────── FUEGO ───────────── */
  /* 0 · llamas con chispas */
  function llamas(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, i;
    var F = []; for(i = 0; i < 17; i++) F.push({ x: W * (.02 + .96 * (i + rnd() * .6) / 17), h: (260 + rnd() * 560) * s * (1 - Math.abs(i / 17 - .5) * .5), w: (120 + rnd() * 170) * s, l: (rnd() - .5) * .5, z: rnd() });
    F.sort(function(a, b){ return a.z - b.z; });
    F.forEach(function(f){ flameNest(g, f.x, H + 20 * s, f.h, f.w, f.l, s, rnd); });
    g.lineWidth = 2 * s; g.fillStyle = '#fff';
    for(i = 0; i < 150; i++){
      var x = rnd() * W, y = rnd() * H * .8, r = (1 + rnd() * 2.8) * s;
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      if(rnd() < .4){ g.lineWidth = 1 * s; g.beginPath(); g.moveTo(x, y + r + 2 * s); g.lineTo(x - 2 * s, y + (14 + rnd() * 30) * s); g.stroke(); }
    }
    return k.c;
  }
  /* 1 · grietas de lava */
  function grietas(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, nz = noiseFn(rnd), i;
    /* cráter: anillos irregulares */
    var cx = W * (.4 + rnd() * .2), cy = H * (.4 + rnd() * .2);
    g.lineWidth = 1.2 * s;
    for(i = 1; i <= 14; i++){
      g.beginPath();
      for(var a = 0; a <= TAU + .05; a += .05){ var r = (22 + i * 15) * s * (1 + (nz(Math.cos(a) * 1.4 + i * .1, Math.sin(a) * 1.4) - .5) * .5); var px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * .8; if(a === 0) g.moveTo(px, py); else g.lineTo(px, py); }
      g.stroke();
    }
    function crack(x, y, an, len, d, lw){
      if(d <= 0 || len < 8 * s) return;
      var px = x, py = y, steps = Math.round(len / (9 * s));
      g.lineWidth = lw; g.beginPath(); g.moveTo(x, y);
      for(var i = 0; i < steps; i++){
        an += (rnd() - .5) * .9; px += Math.cos(an) * 9 * s; py += Math.sin(an) * 9 * s; g.lineTo(px, py);
        if(rnd() < .07) crack(px, py, an + (rnd() < .5 ? 1 : -1) * (.5 + rnd() * .7), len * (.4 + rnd() * .3), d - 1, lw * .7);
      }
      g.stroke();
    }
    for(i = 0; i < 7; i++){ var an0 = i / 7 * TAU + rnd() * .5; crack(cx + Math.cos(an0) * 30 * s, cy + Math.sin(an0) * 24 * s, an0, (420 + rnd() * 520) * s, 4, 2.6 * s); }
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(cx, cy, 34 * s, 26 * s, 0, 0, TAU); g.fill(); g.lineWidth = 2 * s; g.stroke();
    return k.c;
  }
  /* 2 · torbellino (caos) */
  function torbellino(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, nz = noiseFn(rnd);
    var V = [[W * (.3 + rnd() * .4), H * (.3 + rnd() * .4), 1], [W * (.15 + rnd() * .7), H * (.2 + rnd() * .6), -1]];
    streams(g, W, H, s, rnd, function(x, y){
      var a = nz(x / (230 * s), y / (230 * s)) * 12.5;
      for(var i = 0; i < 2; i++){ var dx = x - V[i][0], dy = y - V[i][1], d = Math.sqrt(dx * dx + dy * dy) + 1; a += V[i][2] * Math.atan2(dy, dx) * Math.exp(-d / (420 * s)) + V[i][2] * 1.57 * Math.exp(-d / (300 * s)); }
      return a;
    }, 1100, 110, 5 * s, 1.1 * s);
    return k.c;
  }

  /* ───────────── AGUA ───────────── */
  /* 0 · ondas que se cruzan */
  function ondas(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, i;
    var C = []; for(i = 0; i < 3; i++) C.push([rnd() * W, rnd() * H, (20 + rnd() * 8) * s]);
    function f(x, y){ var v = 0; for(var j = 0; j < C.length; j++){ var dx = x - C[j][0], dy = (y - C[j][1]) * 1.25; v += Math.cos(Math.sqrt(dx * dx + dy * dy) / C[j][2]); } return v / C.length; }
    g.lineWidth = 1.2 * s; contours(g, W, H, 5 * s, f, [-.62, -.3, 0, .3, .62]);
    C.forEach(function(c){ g.fillStyle = '#000'; g.beginPath(); g.ellipse(c[0], c[1], 30 * s, 24 * s, 0, 0, TAU); g.fill(); g.lineWidth = 2 * s; g.stroke(); });
    return k.c;
  }
  /* 1 · luna reflejada en agua quieta */
  function luna(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, i, cx = W * (.4 + rnd() * .2), hz = H * .56;
    orb(g, cx, H * .27, 128 * s, s, 6);
    g.fillStyle = '#fff'; for(i = 0; i < 90; i++){ var sx = rnd() * W, sy = rnd() * hz * .9; if(Math.hypot(sx - cx, sy - H * .27) < 170 * s) continue; g.beginPath(); g.arc(sx, sy, (.8 + rnd() * 1.6) * s, 0, TAU); g.fill(); }
    g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(0, hz); g.lineTo(W, hz); g.stroke();
    var y = hz + 8 * s, gap = 6 * s, ph = rnd() * 6;
    while(y < H){
      g.lineWidth = 1.1 * s; g.beginPath();
      for(var x = 0; x <= W; x += 10 * s){ var wy = y + Math.sin(x / (80 * s) + y / (30 * s) + ph) * (1 + (y - hz) / H * 7) * s; if(x === 0) g.moveTo(x, wy); else g.lineTo(x, wy); }
      g.stroke(); y += gap; gap *= 1.07;
    }
    var ry = hz + 190 * s; g.fillStyle = '#000'; g.beginPath(); g.ellipse(cx, ry, 190 * s, 150 * s, 0, 0, TAU); g.fill();
    for(i = 1; i <= 16; i++){ g.lineWidth = 1.2 * s; g.beginPath(); g.ellipse(cx, ry, i * 11.5 * s, i * 8.4 * s, 0, 0, TAU); g.stroke(); }
    return k.c;
  }
  /* 2 · corrientes quietas con dos remolinos */
  function corrientes(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, nz = noiseFn(rnd);
    var V = [[W * (.2 + rnd() * .25), H * (.3 + rnd() * .4)], [W * (.6 + rnd() * .25), H * (.3 + rnd() * .4)]];
    streams(g, W, H, s, rnd, function(x, y){
      var a = (nz(x / (500 * s), y / (400 * s)) - .5) * 1.2;
      for(var i = 0; i < 2; i++){ var dx = x - V[i][0], dy = y - V[i][1], d = Math.sqrt(dx * dx + dy * dy) + 1, e = Math.exp(-d / (230 * s)); a = a * (1 - e) + (Math.atan2(dy, dx) + 1.45) * e; }
      return a;
    }, 900, 170, 5 * s, 1.1 * s);
    V.forEach(function(v){ orb(g, v[0], v[1], 18 * s, s, 4); });
    return k.c;
  }


  /* ───────────── CLUB · puente y ríos ───────────── */
  function puente(W, H, rnd){
    var k = prep(W, H), g = k.g, s = k.s, nz = noiseFn(rnd), i;
    var deck = H * .5, wl = H * .8;
    orb(g, W * .76, H * .2, 120 * s, s, 6);
    /* colinas lejanas */
    g.lineWidth = 1.2 * s;
    for(i = 0; i < 9; i++){
      g.beginPath();
      for(var x = 0; x <= W; x += 12 * s){ var y = deck - 70 * s - nz(x / (320 * s) + i * .02, 5) * 210 * s + i * 11 * s; if(x === 0) g.moveTo(x, y); else g.lineTo(x, y); }
      g.stroke();
    }
    /* cuerpo del puente */
    g.fillStyle = '#000'; g.fillRect(0, deck - 20 * s, W, wl - deck + 20 * s);
    g.lineWidth = 2.2 * s; g.beginPath(); g.moveTo(0, deck - 20 * s); g.lineTo(W, deck - 20 * s); g.moveTo(0, deck); g.lineTo(W, deck); g.stroke();
    g.lineWidth = 1.2 * s; g.beginPath(); for(var b = 0; b < W; b += 22 * s){ g.moveTo(b, deck - 20 * s); g.lineTo(b, deck); } g.stroke();
    var n = 5, span = (W + 160 * s) / n, rx = span * .36, ry = (wl - deck) * .78;
    for(i = 0; i < n; i++){
      var cx = -80 * s + span * (i + .5);
      g.save(); g.beginPath(); g.ellipse(cx, wl, rx, ry, 0, Math.PI, TAU); g.lineTo(cx + rx, wl); g.lineTo(cx - rx, wl); g.closePath(); g.clip();
      /* el arco deja ver el cielo: líneas finas y el sol de fondo */
      g.fillStyle = '#000'; g.fillRect(cx - rx, wl - ry, rx * 2, ry);
      g.lineWidth = 1 * s; g.beginPath(); for(var yy = wl - ry; yy < wl; yy += 12 * s){ g.moveTo(cx - rx, yy); g.lineTo(cx + rx, yy); } g.stroke();
      g.restore();
      g.lineWidth = 2.4 * s; g.beginPath(); g.ellipse(cx, wl, rx, ry, 0, Math.PI, TAU); g.stroke();
      /* dovelas */
      g.lineWidth = 1.2 * s; g.beginPath();
      for(var a = 0; a <= 22; a++){ var an = Math.PI + a / 22 * Math.PI; g.moveTo(cx + Math.cos(an) * rx, wl + Math.sin(an) * ry); g.lineTo(cx + Math.cos(an) * (rx + 20 * s), wl + Math.sin(an) * (ry + 20 * s)); }
      g.stroke();
      g.beginPath(); g.ellipse(cx, wl, rx + 20 * s, ry + 20 * s, 0, Math.PI, TAU); g.stroke();
      /* reflejo en el agua */
      g.lineWidth = 1.3 * s; g.beginPath(); g.ellipse(cx, wl, rx, ry * .34, 0, 0, Math.PI); g.stroke();
    }
    /* agua */
    g.fillStyle = '#000'; g.fillRect(0, wl + 1, W, H - wl);
    var yw = wl + 10 * s, gap = 7 * s, ph = rnd() * 6;
    while(yw < H){ g.lineWidth = 1.1 * s; g.beginPath(); for(var xw = 0; xw <= W; xw += 10 * s){ var wy = yw + Math.sin(xw / (70 * s) + yw / 28 + ph) * (1.5 + (yw - wl) / H * 8) * s; if(xw === 0) g.moveTo(xw, wy); else g.lineTo(xw, wy); } g.stroke(); yw += gap; gap *= 1.09; }
    return k.c;
  }
  EN.add('club', [puente, function(W, H, rnd){ return EN.draw(4, W, H, (rnd() * 1e9) | 0); }]);
  EN.add('tres', [tres]);
  EN.add('tierra', [terreno, terrazas, glifos]);
  EN.add('fuego', [llamas, grietas, torbellino]);
  EN.add('agua', [ondas, luna, corrientes]);
})();
