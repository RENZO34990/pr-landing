/* Triveni · Hero: tres ríos de luz que confluyen (WebGL, un solo fragment shader).
   Los colores salen de las variables CSS que palette.js sortea en cada carga (--rl, --rc, --rr,
   --w1, --w2), así que cada visita tiene su propia combinación. El puntero empuja el flujo.
   Sin WebGL, o con movimiento reducido, queda un solo cuadro estático (o el degradado CSS). */
(function(){
  'use strict';
  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uR,uM;uniform float uT,uQ;',
    'uniform vec3 uBg,uW1,uW2,uA,uB,uC;',
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    '  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){if(float(i)>=uQ)break;s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
    'vec3 river(vec2 p,float x0,vec3 c,float seed,float asp,float tx){',
    '  float y=p.y;',
    '  float k=smoothstep(.62,-.52,y);',
    '  float cx=mix(x0,tx,k*k*(3.-2.*k));',
    '  cx+=(fbm(vec2(y*1.5+seed*4.1,uT*.07+seed))-.5)*.34*(1.-.55*k);',
    '  float w=mix(.062,.02,k);',
    '  float dx=abs(p.x-cx);',
    '  float core=exp(-dx*dx/(w*w));',
    '  float halo=exp(-dx/(w*4.5));',
    '  float st=.5+.5*fbm(vec2((p.x-cx)*11.+seed*7.,y*2.3+uT*.22));',
    '  float fade=smoothstep(.75,.35,y)*.55+.45;',
    '  return c*(core*st*1.35+halo*.11)*fade;',
    '}',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/uR;float asp=uR.x/uR.y;',
    '  vec2 p=(uv-.5)*vec2(asp,1.);',
    '  vec2 m=(uM-.5)*vec2(asp,1.);',
    '  vec2 d=p-m;float md=dot(d,d);',
    '  p+=normalize(d+1e-4)*.075*exp(-md*7.);',
    '  vec3 col=uBg;',
    '  vec2 g1=p-vec2(.52*asp,.5);col+=uW1*.72*exp(-dot(g1,g1)*1.6);',
    '  vec2 g2=p-vec2(-.58*asp,.46);col+=uW2*.26*exp(-dot(g2,g2)*2.1);',
    '  float tx=.16*asp;',
    '  vec3 acc=river(p,-.4*asp,uA,0.,asp,tx)+river(p,-.02*asp,uB,1.,asp,tx)+river(p,.4*asp,uC,2.,asp,tx);',
    '  vec2 cp=p-vec2(tx,-.55);',
    '  acc+=mix(uB,vec3(1.,.93,.84),.4)*exp(-dot(cp,cp)*6.)*.42;',
    '  float rd=length(cp),rip=0.;',
    '  for(int i=0;i<3;i++){float r=.17+float(i)*.15+.012*sin(uT*.5+float(i)*2.1);float q=(rd-r)/.0032;rip+=exp(-q*q)*(.62-.15*float(i));}',
    '  acc+=vec3(1.,.93,.84)*rip*.3;',
    '  col+=acc;',
    '  col=1.-exp(-col*1.35);',
    '  float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,1.32);',
    '  col*=1.-.38*dot(uv-.5,uv-.5)*2.;',
    '  col+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.03;',
    '  gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function rgb(name){
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/[\s,]+/).map(Number);
    return v.length === 3 && !v.some(isNaN) ? [v[0]/255, v[1]/255, v[2]/255] : [.5,.3,.3];
  }

  function Hero(cv){
    var gl = cv.getContext('webgl', { antialias:false, alpha:false, powerPreference:'low-power' }) || cv.getContext('experimental-webgl');
    if(!gl) return null;
    function sh(t, s){ var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; }
    var vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if(!vs || !fs) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['uR','uM','uT','uQ','uBg','uW1','uW2','uA','uB','uC'].forEach(function(k){ U[k] = gl.getUniformLocation(pr, k); });

    var small = Math.min(screen.width, innerWidth) < 760;
    var scale = small ? .5 : .62, W = 0, H = 0;
    var mx = .62, my = .5, tx = .62, ty = .5, t0 = performance.now(), run = false, raf = 0, visible = true, still = false;

    function colors(){
      gl.uniform3fv(U.uBg, [16/255, 9/255, 13/255]);
      gl.uniform3fv(U.uW1, rgb('--w1')); gl.uniform3fv(U.uW2, rgb('--w2'));
      gl.uniform3fv(U.uA, rgb('--rl')); gl.uniform3fv(U.uB, rgb('--rc')); gl.uniform3fv(U.uC, rgb('--rr'));
      gl.uniform1f(U.uQ, small ? 3 : 5);
    }
    function size(){
      var r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2) * scale;
      var w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
      if(w !== W || h !== H){ W = cv.width = w; H = cv.height = h; gl.viewport(0, 0, W, H); gl.uniform2f(U.uR, W, H); }
    }
    function draw(now){
      raf = 0;
      mx += (tx - mx) * .06; my += (ty - my) * .06;
      gl.uniform1f(U.uT, still ? 6.5 : (now - t0) / 1000);
      gl.uniform2f(U.uM, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if(run && visible && !still) raf = requestAnimationFrame(draw);
    }
    function start(){ if(!run){ run = true; } if(!raf && visible && !still) raf = requestAnimationFrame(draw); }
    function stop(){ run = false; if(raf){ cancelAnimationFrame(raf); raf = 0; } }

    colors(); size();
    window.addEventListener('resize', function(){ size(); if(still || !run) draw(performance.now()); });
    window.addEventListener('pointermove', function(e){
      var r = cv.getBoundingClientRect();
      tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); ty = Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height));
    }, { passive:true });
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){
      visible = es[0].isIntersecting; if(visible && run && !raf && !still) raf = requestAnimationFrame(draw); else if(!visible && raf){ cancelAnimationFrame(raf); raf = 0; }
    }).observe(cv);
    document.addEventListener('visibilitychange', function(){ if(document.hidden){ if(raf){ cancelAnimationFrame(raf); raf = 0; } } else if(run && visible && !still) raf = requestAnimationFrame(draw); });
    cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); stop(); cv.classList.remove('on'); });

    return {
      play: function(){ still = false; start(); },
      freeze: function(){ still = true; stop(); draw(performance.now()); }
    };
  }

  window.TriveniHero = {
    init: function(id){
      var cv = document.getElementById(id); if(!cv) return null;
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      var h; try { h = Hero(cv); } catch(e){ h = null; }
      if(!h) return null;
      if(reduce) h.freeze(); else h.play();
      requestAnimationFrame(function(){ cv.classList.add('on'); });
      return h;
    }
  };
})();
