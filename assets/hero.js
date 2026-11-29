/* Triveni · Hero: una superficie de piedra clara con grabados ocultos.
   Debajo de la capa clara hay un grabado en relieve (paisaje de montañas, sol, pagoda y agua,
   dibujado en un canvas al cargar; cambia en cada visita). Solo se descubre donde pasa el cursor,
   como una mancha de agua que se seca, y de vez en cuando caen gotas y trazos que lo descubren un
   poco. Nunca se revela por completo (el tope de revelado es 0,86 y el grabado es solo líneas).
   WebGL con un solo fragment shader; los colores salen de palette.js (--hp papel, --hg surco).
   Sin WebGL queda el papel liso; con movimiento reducido, un cuadro fijo con tres manchas. */
(function(){
  'use strict';
  var N = 28;
  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uR,uTexSz,uTexel;uniform float uT;',
    'uniform sampler2D uE;uniform vec3 uPaper,uGroove;',
    'uniform vec4 uP[' + N + '];uniform vec4 uQ[' + N + '];uniform vec4 uC;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    '  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
    'vec2 texuv(vec2 uv){float asp=uR.x/uR.y,at=uTexSz.x/uTexSz.y;',
    '  if(asp>at)return vec2(uv.x,.5+(uv.y-.5)*at/asp);return vec2(.5+(uv.x-.5)*asp/at,uv.y);}',
    'float eng(vec2 t){vec2 e=uTexel*1.5;',
    '  return texture2D(uE,t).r*.4+(texture2D(uE,t+vec2(e.x,0.)).r+texture2D(uE,t-vec2(e.x,0.)).r+texture2D(uE,t+vec2(0.,e.y)).r+texture2D(uE,t-vec2(0.,e.y)).r)*.15;}',
    'float field(vec2 p,out vec2 disp){',
    '  float m=0.;disp=vec2(0.);',
    '  vec2 d0=p-uC.xy;m+=uC.w*exp(-dot(d0,d0)/(uC.z*uC.z));',
    '  for(int i=0;i<' + N + ';i++){',
    '    vec4 s=uP[i],q=uQ[i];float age=uT-s.w;',
    '    if(s.z<=0.||age<0.||age>q.z)continue;',
    '    float f=1.-age/q.z;f=f*f*(3.-2.*f);f*=q.w;',
    '    vec2 dv=p-s.xy;float r=s.z;',
    '    if(q.x<.5){m+=f*exp(-dot(dv,dv)/(r*r));}',
    '    else if(q.x<1.5){',
    '      float dist=length(dv);float rr=r*(.35+age*.42);float k=(dist-rr)/(r*.28);float ring=exp(-k*k);',
    '      m+=f*(.7*exp(-dot(dv,dv)/(r*r*.45))+.8*ring);',
    '      disp+=normalize(dv+1e-4)*ring*f*sin((dist-rr)*70.)*.004;',
    '    }else{',
    '      vec2 dir=vec2(cos(q.y),sin(q.y));float L=r*4.2;float pr=smoothstep(0.,1.,min(1.,age/1.1));',
    '      float t=clamp(dot(dv,dir),0.,L*pr);vec2 cp=dv-dir*t;float u=t/L;',
    '      float w=r*(.3+.28*sin(u*3.14159));m+=f*exp(-dot(cp,cp)/(w*w))*(.35+.65*sin(u*3.14159));',
    '    }',
    '  }',
    '  return m;',
    '}',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/uR;float asp=uR.x/uR.y;',
    '  vec2 p=(uv-.5)*vec2(asp,1.);',
    '  vec2 disp;float m=field(p,disp);',
    '  float e=fbm(p*5.5+vec2(uT*.03,0.));m*=.55+.95*e;',
    '  float r=smoothstep(.12,.95,m)*.8;',
    '  vec2 t=texuv(uv)+disp;',
    '  vec2 L=vec2(-.7,.7)*uTexel*2.4;',
    '  float hh=eng(t),hl=eng(t+L),hd=eng(t-L);',
    '  float relief=hd-hl;',
    '  float mott=fbm(p*2.2+3.)*.55+fbm(p*9.)*.25;',
    '  vec3 col=uPaper*(.955+.09*mott);',
    '  col+=(h(gl_FragCoord.xy+fract(uT)*53.)-.5)*.022;',
    '  col+=r*relief*.62;',
    '  col=mix(col,col*uGroove,r*smoothstep(.12,.85,hh)*.5);',
    '  col*=1.-r*(1.-r)*.07;',
    '  col*=1.-.07*dot(uv-.5,uv-.5)*2.;',
    '  gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function rgb(name, def){
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/[\s,]+/).map(Number);
    return v.length === 3 && !v.some(isNaN) ? [v[0]/255, v[1]/255, v[2]/255] : def;
  }
  function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---- el grabado: líneas blancas sobre negro (la altura del relieve) ---- */
  function engraving(W, H, rnd){
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), s = H / 1000, hor = H * .66, portrait = W < H;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#fff'; g.fillStyle = '#000'; g.lineCap = 'round'; g.lineJoin = 'round';
    var sx = W * (portrait ? .62 : .5 + rnd() * .3), sy = H * (.19 + rnd() * .09), R = H * (portrait ? .085 : .125);
    var ph = rnd() * 6.28;

    /* cielo: líneas finas que rodean el sol */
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
    /* sol: anillos concéntricos */
    g.lineWidth = 1.3 * s;
    for(var r = 3 * s; r <= R; r += 5.4 * s){ g.beginPath(); g.arc(sx, sy, r, 0, 6.2832); g.stroke(); }
    /* aves */
    g.lineWidth = 1.7 * s;
    for(var b = 0; b < 5; b++){
      var bx = sx - R * (1.7 + rnd() * 1.4) - b * 26 * s, by = sy + (rnd() - .3) * R * 1.4 + b * 9 * s, k = (.7 + rnd() * .6) * s;
      g.beginPath(); g.moveTo(bx - 10 * k, by); g.quadraticCurveTo(bx - 4 * k, by - 8 * k, bx, by); g.quadraticCurveTo(bx + 4 * k, by - 8 * k, bx + 10 * k, by); g.stroke();
    }

    /* montañas: tres capas, cada una borra a la anterior y se rellena con trama oblicua */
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
      g.save(); g.clip(); g.lineWidth = (1.0 + li * .25) * s;
      for(var d = -H; d < W + H; d += L.sp){ g.beginPath(); g.moveTo(d, 0); g.lineTo(d + H * L.tilt, H); g.stroke(); }
      g.restore();
      g.lineWidth = 2 * s; g.beginPath();
      for(var x2 = -12; x2 <= W + 12; x2 += 10 * s){ var y2 = L.f(x2); if(x2 < 0) g.moveTo(x2, y2); else g.lineTo(x2, y2); }
      g.stroke();
      if(li === 1){ /* pagoda sobre la segunda cresta */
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

    /* agua: líneas que se abren hacia abajo; el reflejo del sol queda cortado */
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
    return c;
  }

  function Hero(cv, still){
    var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }) || cv.getContext('experimental-webgl');
    if(!gl) return null;
    function sh(t, s){ var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : (window.console && console.warn(gl.getShaderInfoLog(o)), null); }
    var vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if(!vs || !fs) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uR','uTexSz','uTexel','uT','uE','uPaper','uGroove','uP','uQ','uC'].forEach(function(k){ U[k] = gl.getUniformLocation(pr, k); });

    var portrait = innerHeight > innerWidth, small = Math.min(screen.width, innerWidth) < 760;
    var TW = portrait ? 1080 : 2048, TH = portrait ? 1920 : 1152;
    if(small && !portrait){ TW = 1600; TH = 900; }
    var rnd = mulberry((Math.random() * 1e9) | 0);
    var tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, engraving(TW, TH, rnd));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(U.uE, 0); gl.uniform2f(U.uTexSz, TW, TH); gl.uniform2f(U.uTexel, 1 / TW, 1 / TH);

    var scale = small ? .55 : .7, W = 0, H = 0, asp = 1;
    var P = new Float32Array(N * 4), Q = new Float32Array(N * 4), slot = 0;
    var cur = { x: 0, y: 0, r: .13, w: 0, tx: 0, ty: 0, tw: 0, init: false };
    var t0 = performance.now(), run = false, raf = 0, visible = true, lastTrail = null, nextDrop = 1.1, nextStroke = 2.4;

    function stamp(kind, x, y, r, life, str, ang, now){
      var i = slot++ % N;
      P[i*4] = x; P[i*4+1] = y; P[i*4+2] = r; P[i*4+3] = now;
      Q[i*4] = kind; Q[i*4+1] = ang || 0; Q[i*4+2] = life; Q[i*4+3] = str;
    }
    function toField(cx, cy){
      var r = cv.getBoundingClientRect();
      return { x: ((cx - r.left) / r.width - .5) * asp, y: (.5 - (cy - r.top) / r.height), inside: cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom };
    }
    function size(){
      var r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2) * scale;
      var w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
      if(w !== W || h !== H){ W = cv.width = w; H = cv.height = h; gl.viewport(0, 0, W, H); gl.uniform2f(U.uR, W, H); }
      asp = W / H;
    }
    function colors(){
      gl.uniform3fv(U.uPaper, rgb('--hp', [.78,.77,.77]));
      var gr = rgb('--hg', [.45,.2,.3]);
      gl.uniform3fv(U.uGroove, [.6 + gr[0] * .3, .6 + gr[1] * .3, .6 + gr[2] * .3]);
    }
    function frameAt(tNow){
      /* tNow en segundos */
      var now = tNow;
      if(!still){
        cur.x += (cur.tx - cur.x) * .22; cur.y += (cur.ty - cur.y) * .22; cur.w += (cur.tw - cur.w) * .09;
        if(cur.w > .05){
          if(!lastTrail) lastTrail = { x: cur.x, y: cur.y };
          var dx = cur.x - lastTrail.x, dy = cur.y - lastTrail.y;
          if(dx * dx + dy * dy > .045 * .045){ stamp(0, cur.x, cur.y, .1, 2.4, .62, 0, now); lastTrail = { x: cur.x, y: cur.y }; }
        }
        if(now > nextDrop){
          stamp(1, (Math.random() - .5) * asp * .86, (Math.random() - .5) * .8, .075 + Math.random() * .04, 3.6, .82, 0, now);
          nextDrop = now + 1.7 + Math.random() * 2.1;
        }
        if(now > nextStroke){
          stamp(2, (Math.random() - .5) * asp * .8, (Math.random() - .5) * .7, .05 + Math.random() * .025, 3.1, .85, Math.random() * 6.283, now);
          nextStroke = now + 3.2 + Math.random() * 3;
        }
      }
      gl.uniform1f(U.uT, now);
      gl.uniform4f(U.uC, cur.x, cur.y, cur.r, cur.w);
      gl.uniform4fv(U.uP, P); gl.uniform4fv(U.uQ, Q);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function draw(ts){ raf = 0; frameAt((ts - t0) / 1000); if(run && visible && !still) raf = requestAnimationFrame(draw); }
    function start(){ run = true; if(!raf && visible && !still) raf = requestAnimationFrame(draw); }
    function stop(){ run = false; if(raf){ cancelAnimationFrame(raf); raf = 0; } }

    colors(); size();
    if(still){
      /* cuadro fijo: tres manchas a medio revelar */
      stamp(1, -.34 * asp, .12, .11, 99, .8, 0, 6.9); stamp(1, .28 * asp, -.18, .09, 99, .7, 0, 6.6); stamp(2, -.05 * asp, .3, .06, 99, .85, .5, 6.2);
      Q[2] = Q[6] = Q[10] = 99;
    }
    window.addEventListener('resize', function(){ size(); if(still || !run) frameAt(still ? 7 : (performance.now() - t0) / 1000); });
    window.addEventListener('pointermove', function(e){
      var f = toField(e.clientX, e.clientY);
      if(f.inside){ cur.tx = f.x; cur.ty = f.y; cur.tw = .82; if(!cur.init){ cur.x = f.x; cur.y = f.y; cur.init = true; } }
      else { cur.tw = 0; lastTrail = null; }
    }, { passive: true });
    window.addEventListener('pointerdown', function(e){
      var f = toField(e.clientX, e.clientY);
      if(f.inside && !still) stamp(1, f.x, f.y, .095, 3.4, .9, 0, (performance.now() - t0) / 1000);
    }, { passive: true });
    document.addEventListener('mouseleave', function(){ cur.tw = 0; lastTrail = null; });
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){
      visible = es[0].isIntersecting; if(visible && run && !raf && !still) raf = requestAnimationFrame(draw); else if(!visible && raf){ cancelAnimationFrame(raf); raf = 0; }
    }).observe(cv);
    document.addEventListener('visibilitychange', function(){ if(document.hidden){ if(raf){ cancelAnimationFrame(raf); raf = 0; } } else if(run && visible && !still) raf = requestAnimationFrame(draw); });
    cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); stop(); cv.classList.remove('on'); });

    return {
      play: function(){ start(); },
      freeze: function(){ stop(); frameAt(7); }
    };
  }

  window.TriveniHero = {
    init: function(id){
      var cv = document.getElementById(id); if(!cv) return null;
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      var h; try { h = Hero(cv, reduce); } catch(e){ h = null; if(window.console) console.warn(e); }
      if(!h) return null;
      if(reduce) h.freeze(); else h.play();
      requestAnimationFrame(function(){ cv.classList.add('on'); });
      return h;
    }
  };
})();
