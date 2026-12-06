/* Triveni · paleta que cambia en cada carga.
   Cada visita elige un tema (vino, carmesí, ciruela, índigo, jade, sepia, petróleo) con un
   pequeño desvío de tono, y reparte los tres ríos entre sus colores. Todo se deriva del tema:
   el vino del hero, los fondos de cada sección (blend.js usa TriveniShift), el texto claro,
   los acentos y el degradado de los ríos. Nunca repite el tema de la visita anterior. */
(function(){
  var st = document.documentElement.style;

  /* ---- color ---- */
  function rgb2hsl(r,g,b){ r/=255; g/=255; b/=255; var mx=Math.max(r,g,b), mn=Math.min(r,g,b), h=0, s=0, l=(mx+mn)/2, d=mx-mn;
    if(d){ s = l>.5 ? d/(2-mx-mn) : d/(mx+mn); h = mx===r ? (g-b)/d+(g<b?6:0) : mx===g ? (b-r)/d+2 : (r-g)/d+4; h/=6; } return [h,s,l]; }
  function hue(p,q,t){ if(t<0)t+=1; if(t>1)t-=1; if(t<1/6)return p+(q-p)*6*t; if(t<1/2)return q; if(t<2/3)return p+(q-p)*(2/3-t)*6; return p; }
  function hsl2rgb(h,s,l){ h = ((h%1)+1)%1; var r,g,b; if(!s){ r=g=b=l; } else { var q = l<.5 ? l*(1+s) : l+s-l*s, p = 2*l-q; r=hue(p,q,h+1/3); g=hue(p,q,h); b=hue(p,q,h-1/3); }
    return [Math.round(r*255),Math.round(g*255),Math.round(b*255)]; }
  function hex(c){ return '#' + c.map(function(v){ return (v<16?'0':'') + v.toString(16); }).join(''); }
  function col(h,s,l){ return hsl2rgb(h/360, s, l); }

  /* h: tono del vino (grados). r: los tres ríos (oro, brasa, jade en el tema base). */
  var THEMES = [
    { n:'vino',     h:338, r:[[228,182,95],[232,128,63],[93,181,164]] },
    { n:'carmesí',  h:356, r:[[255,198,120],[255,122,92],[122,202,190]] },
    { n:'ciruela',  h:292, r:[[255,208,150],[240,142,202],[132,192,255]] },
    { n:'índigo',   h:232, r:[[172,212,255],[124,152,255],[255,200,132]] },
    { n:'jade',     h:166, r:[[242,222,152],[112,222,192],[152,202,255]] },
    { n:'sepia',    h:28,  r:[[255,216,132],[255,152,72],[192,232,202]] },
    { n:'petróleo', h:196, r:[[152,232,232],[112,172,242],[255,192,142]] }
  ];
  var BASE_H = 338;
  var PERM = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];

  var last = {};
  try { last = JSON.parse(localStorage.getItem('tv_pal') || '{}'); } catch(e){}
  function pick(n, avoid){ var i; do { i = Math.floor(Math.random()*n); } while(n > 1 && i === avoid); return i; }
  var ti = pick(THEMES.length, last.th), th = THEMES[ti], pi = pick(PERM.length, last.t);
  var wh = th.h + (Math.random()-.5)*14;       /* tono real de esta visita */
  var dh = (wh - BASE_H) / 360;                /* desvío respecto al diseño base (en vueltas) */

  /* rota el tono de un color; k = cuánto del desvío se aplica (0 a 1) */
  function shift(rgb, k){
    var x = rgb2hsl(rgb[0], rgb[1], rgb[2]);
    return hsl2rgb(x[0] + dh*k, x[1], x[2]);
  }
  window.TriveniShift = shift;
  window.TRIVENI_THEME = { name: th.n, hue: wh, dh: dh };

  /* vino del hero */
  var w1 = col(wh,.62,.34), w2 = col(wh+4,.56,.47), w3 = col(wh,.5,.28), w4 = col(wh,.55,.17);
  st.setProperty('--w1', w1.join(',')); st.setProperty('--w2', w2.join(',')); st.setProperty('--w3', w3.join(',')); st.setProperty('--w4', w4.join(','));
  st.setProperty('--rose', hex(col(wh,.42,.56)));
  st.setProperty('--rose-light', hex(col(wh-6,.5,.8)));
  st.setProperty('--paper', hex(col(wh,.62,.93)));
  st.setProperty('--paper-2', hex(col(wh,.5,.84)));
  st.setProperty('--eyebrow', hex(col(wh-8,.7,.76)));
  st.setProperty('--bg0', shift([16,9,13],1).join(','));
  /* hero claro: piedra, tinta y color del surco del grabado */
  /* capa de piedra con un tinte rosado (tono propio, apenas movido por el tema) */
  st.setProperty('--hp', col(348 + (wh - 338) * .12, .12, .8).join(','));
  st.setProperty('--hk', col(wh,.35,.075).join(','));
  st.setProperty('--hg', col(wh,.55,.36).join(','));

  /* ríos: cada color a un lado distinto; los acentos de capítulo siguen a los ríos */
  var rv = th.r, pm = PERM[pi];
  st.setProperty('--rl', rv[pm[0]].join(',')); st.setProperty('--rc', rv[pm[1]].join(',')); st.setProperty('--rr', rv[pm[2]].join(','));
  st.setProperty('--sun0', rv[0].join(',')); st.setProperty('--sun1', rv[1].join(',')); st.setProperty('--sun2', rv[2].join(','));

  /* primer cuadro con la paleta del hero ya aplicada, sin parpadeo antes de blend.js */
  st.setProperty('--bg', shift([16,9,13],1).join(','));
  st.setProperty('--fg', shift([244,217,212],1).join(','));
  st.setProperty('--bd', shift([205,183,186],1).join(','));
  st.setProperty('--mu', shift([185,157,162],1).join(','));

  st.setProperty('--gy1', (76 + Math.random()*18).toFixed(0) + '%'); st.setProperty('--gy3', (76 + Math.random()*18).toFixed(0) + '%');
  st.setProperty('--gx1', (8 + Math.random()*14).toFixed(0) + '%'); st.setProperty('--gx3', (78 + Math.random()*14).toFixed(0) + '%');

  try { localStorage.setItem('tv_pal', JSON.stringify({ th: ti, t: pi })); } catch(e){}
})();
