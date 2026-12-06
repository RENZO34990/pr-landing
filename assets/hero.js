/* Triveni · Hero: una superficie de piedra clara con grabados ocultos.
   Bajo la capa clara hay un grabado en relieve (engravings.js dibuja cinco: Asia, China, Japón,
   Corea y los tres ríos; empieza siempre por Asia y se funde al siguiente cada pocos segundos).
   Solo se descubre donde pasa el cursor, como una mancha de agua que se seca, y de vez en cuando
   aparecen trazos que lo descubren un poco. Nunca se revela por completo (tope .8, solo líneas).
   WebGL con un solo fragment shader; los colores salen de palette.js (--hp papel, --hg surco).
   Sin WebGL queda el papel liso; con movimiento reducido, un cuadro fijo con tres trazos. */
(function(){
  'use strict';
  var N = 28;
  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uR,uTexSz,uTexel;uniform float uT;',
    'uniform sampler2D uE,uE2;uniform float uMix,uDark,uFl;uniform vec3 uPaper,uGroove,uGlow,uWarp;',
    'uniform vec4 uP[' + N + '];uniform vec4 uQ[' + N + '];uniform vec4 uC;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    '  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
    'vec2 texuv(vec2 uv){float asp=uR.x/uR.y,at=uTexSz.x/uTexSz.y;',
    '  if(asp>at)return vec2(uv.x,.5+(uv.y-.5)*at/asp);return vec2(.5+(uv.x-.5)*asp/at,uv.y);}',
    'float eng1(vec2 t){vec2 e=uTexel*1.5;',
    '  return texture2D(uE,t).r*.4+(texture2D(uE,t+vec2(e.x,0.)).r+texture2D(uE,t-vec2(e.x,0.)).r+texture2D(uE,t+vec2(0.,e.y)).r+texture2D(uE,t-vec2(0.,e.y)).r)*.15;}',
    'float eng2(vec2 t){vec2 e=uTexel*1.5;',
    '  return texture2D(uE2,t).r*.4+(texture2D(uE2,t+vec2(e.x,0.)).r+texture2D(uE2,t-vec2(e.x,0.)).r+texture2D(uE2,t+vec2(0.,e.y)).r+texture2D(uE2,t-vec2(0.,e.y)).r)*.15;}',
    'float eng(vec2 t){if(uMix<.002)return eng1(t);if(uMix>.998)return eng2(t);return mix(eng1(t),eng2(t),uMix);}',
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
    '  if(uWarp.x>0.){if(uWarp.z<.5){t+=vec2(sin(p.y*uWarp.y+uT*1.1),cos(p.x*uWarp.y*.8-uT*.9))*uWarp.x;}',
    '    else{t+=vec2(fbm(vec2(p.x*uWarp.y,p.y*uWarp.y*.6-uT*.8))-.5,fbm(p*uWarp.y+9.-vec2(0.,uT*.6))-.5)*uWarp.x*2.;}}',
    '  vec2 L=vec2(-.7,.7)*uTexel*2.4;',
    '  float hh=eng(t),hl=eng(t+L),hd=eng(t-L);',
    '  float relief=hd-hl;',
    '  float mott=fbm(p*2.2+3.)*.55+fbm(p*9.)*.25;',
    '  vec3 col=uPaper*(.955+.09*mott);',
    '  col+=(h(gl_FragCoord.xy+fract(uT)*53.)-.5)*.022;',
    '  col+=r*relief*.62*mix(vec3(1.),uGlow*1.5,uDark);',
    '  float lit=r*smoothstep(.15,.85,hh);',
    '  float fl=1.-uFl+uFl*(.35+.9*n(vec2(uT*4.+p.x*7.,p.y*7.-uT*2.5)));',
    '  col+=uGlow*lit*fl*.7*uDark;',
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

  function Hero(cv, still, o){
    o = o || {};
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
    var U = {}; ['uR','uTexSz','uTexel','uT','uE','uE2','uMix','uPaper','uGroove','uGlow','uWarp','uDark','uFl','uP','uQ','uC'].forEach(function(k){ U[k] = gl.getUniformLocation(pr, k); });

    var portrait = innerHeight > innerWidth, small = Math.min(screen.width, innerWidth) < 760;
    var TW = portrait ? 1080 : 2048, TH = portrait ? 1920 : 1152;
    if(small && !portrait){ TW = 1600; TH = 900; }
    var EN = window.TriveniEngravings;
    if(!EN) return null;
    var themes = o.themes || null, thName = o.theme || 'asia', setName = (themes && themes[thName] && themes[thName].set) || o.set || 'asia', seed = (Math.random() * 1e9) | 0, T = [gl.createTexture(), gl.createTexture()], cA = 0, cB = 1, idx = 0;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    function setup(unit, tx){
      gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    function load(unit, tx, i){
      gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, EN.drawSet ? EN.drawSet(setName, i, TW, TH, seed + i * 977) : EN.draw(i, TW, TH, seed + i * 977));
    }
    setup(gl.TEXTURE0, T[0]); setup(gl.TEXTURE1, T[1]);
    load(gl.TEXTURE0, T[0], 0);                                  /* el primero es siempre Asia */
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T[1]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0,0,0,255]));
    gl.uniform1i(U.uE, 0); gl.uniform1i(U.uE2, 1); gl.uniform1f(U.uMix, 0);
    gl.uniform2f(U.uTexSz, TW, TH); gl.uniform2f(U.uTexel, 1 / TW, 1 / TH);

    /* ciclo de grabados: se mantiene, se prepara el siguiente a mitad y se funde despacio */
    var HOLDX = 0, HOLD = 9, FADE = 2.8, tPrep = 3.4, tFade = HOLD, prepared = false, fading = false, mixv = 0, lastNow = 0, pending = null;
    function setSize(){ return EN.size ? EN.size(setName) : EN.count; }
    function cycle(now){
      if(still) return;
      lastNow = now;
      if(pending && !fading){
        /* cambio de conjunto: se carga ya su primer grabado y se funde enseguida */
        setName = pending; pending = null; idx = 0; load(gl.TEXTURE1, T[cB], 0); prepared = true; tFade = now; HOLDX = HOLD;
      }
      if(!prepared && !fading && now > tPrep && setSize() > 1){
        idx = (idx + 1) % setSize(); load(gl.TEXTURE1, T[cB], idx); prepared = true;
      }
      if(prepared && !fading && now > tFade){ fading = true; }
      if(fading){
        var u = (now - tFade) / FADE; if(u > 1) u = 1;
        mixv = u * u * (3 - 2 * u); gl.uniform1f(U.uMix, mixv);
        if(u >= 1){
          var t = cA; cA = cB; cB = t;
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[cA]);
          gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T[cB]);
          mixv = 0; gl.uniform1f(U.uMix, 0);
          fading = false; prepared = false; tPrep = now + HOLD * .38; tFade = now + HOLD;
        }
      }
    }

    var scale = small ? .55 : .7, W = 0, H = 0, asp = 1;
    var P = new Float32Array(N * 4), Q = new Float32Array(N * 4), slot = 0;
    var cur = { x: 0, y: 0, r: .13, w: 0, tx: 0, ty: 0, tw: 0, init: false };
    var t0 = performance.now(), run = false, raf = 0, visible = true, lastTrail = null, nextStroke = 1.4;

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
    /* tema: papel claro (variables CSS) o fondo oscuro con brillo propio; al cambiar de tema los valores se funden */
    function themeVals(name){
      var d = (themes && themes[name]) || {};
      if(d.paper) return { paper: d.paper, groove: [.7,.7,.7], glow: d.glow || [1,1,1], dark: 1, warp: d.warp || 0, wf: d.warpFreq || 10, wm: d.warpMode || 0, fl: d.flick || 0 };
      var gr = rgb('--hg', [.45,.2,.3]);
      return { paper: rgb('--hp', [.78,.77,.77]), groove: [.6 + gr[0] * .3, .6 + gr[1] * .3, .6 + gr[2] * .3], glow: [0,0,0], dark: 0, warp: 0, wf: 10, wm: 0, fl: 0 };
    }
    function copyTh(v){ return { paper: v.paper.slice(), groove: v.groove.slice(), glow: v.glow.slice(), dark: v.dark, warp: v.warp, wf: v.wf, wm: v.wm, fl: v.fl }; }
    var tv = themeVals(thName), cc = copyTh(tv);
    function stepTheme(dt){
      var k = dt >= 9 ? 1 : 1 - Math.exp(-dt * 2.4), i;
      function L(a, b){ return a + (b - a) * k; }
      for(i = 0; i < 3; i++){ cc.paper[i] = L(cc.paper[i], tv.paper[i]); cc.groove[i] = L(cc.groove[i], tv.groove[i]); cc.glow[i] = L(cc.glow[i], tv.glow[i]); }
      cc.dark = L(cc.dark, tv.dark); cc.fl = L(cc.fl, tv.fl); cc.wf = L(cc.wf, tv.wf);
      /* el movimiento cambia de tipo solo cuando casi se ha apagado */
      if(cc.wm !== tv.wm){ cc.warp = L(cc.warp, 0); if(cc.warp < .0006){ cc.wm = tv.wm; } } else cc.warp = L(cc.warp, tv.warp);
      gl.uniform3fv(U.uPaper, cc.paper); gl.uniform3fv(U.uGroove, cc.groove); gl.uniform3fv(U.uGlow, cc.glow);
      gl.uniform1f(U.uDark, cc.dark); gl.uniform1f(U.uFl, cc.fl); gl.uniform3f(U.uWarp, cc.warp, cc.wf, cc.wm);
    }
    function colors(){ stepTheme(99); }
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
        cycle(now);
        if(now > nextStroke){
          stamp(2, (Math.random() - .5) * asp * .8, (Math.random() - .5) * .7, .05 + Math.random() * .025, 3.1, .85, Math.random() * 6.283, now);
          nextStroke = now + 1.9 + Math.random() * 2.2;
        }
      }
      stepTheme(Math.min(.1, now - (frameAt.prev || now))); frameAt.prev = now;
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
      stamp(2, -.34 * asp, .12, .07, 99, .85, .35, 6.9); stamp(2, .22 * asp, -.2, .065, 99, .8, 2.6, 6.6); stamp(2, -.05 * asp, .3, .06, 99, .85, .5, 6.2);
      Q[2] = Q[6] = Q[10] = 99;
    }
    window.addEventListener('resize', function(){ size(); if(still || !run) frameAt(still ? 7 : (performance.now() - t0) / 1000); });
    window.addEventListener('pointermove', function(e){
      var f = toField(e.clientX, e.clientY);
      if(f.inside){ cur.tx = f.x; cur.ty = f.y; cur.tw = .82; if(!cur.init){ cur.x = f.x; cur.y = f.y; cur.init = true; } }
      else { cur.tw = 0; lastTrail = null; }
    }, { passive: true });
    document.addEventListener('mouseleave', function(){ cur.tw = 0; lastTrail = null; });
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){
      visible = es[0].isIntersecting; if(visible && run && !raf && !still) raf = requestAnimationFrame(draw); else if(!visible && raf){ cancelAnimationFrame(raf); raf = 0; }
    }).observe(cv.parentElement || cv);
    document.addEventListener('visibilitychange', function(){ if(document.hidden){ if(raf){ cancelAnimationFrame(raf); raf = 0; } } else if(run && visible && !still) raf = requestAnimationFrame(draw); });
    cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); stop(); cv.classList.remove('on'); });

    return {
      play: function(){ start(); },
      freeze: function(){ stop(); frameAt(7); },
      setSet: function(name){ if(!name) return; if(name === setName){ pending = null; } else pending = name; },
      setTheme: function(name){
        if(!themes || !themes[name] || name === thName) return;
        thName = name; tv = themeVals(name); var s = themes[name].set;
        if(still){ cc = copyTh(tv); setName = s || setName; idx = 0; load(gl.TEXTURE0, T[cA], 0); colors(); frameAt(7); return; }
        if(s) this.setSet(s);
      }
    };
  }

  window.TriveniHero = {
    init: function(id, o){
      var cv = document.getElementById(id); if(!cv) return null;
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      var h; try { h = Hero(cv, reduce, o); } catch(e){ h = null; if(window.console) console.warn(e); }
      if(!h) return null;
      if(reduce) h.freeze(); else h.play();
      requestAnimationFrame(function(){ cv.classList.add('on'); });
      return h;
    }
  };
})();
