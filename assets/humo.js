/* Triveni · Humo: palabras que entran y salen como humo (desenfoque, deriva, opacidad, orden aleatorio).
   Lo usan la escena 2 y los tres capítulos. words(el) envuelve cada palabra en <span.w><span.wi>:
   la entrada anima .w y la salida anima .wi, así que nunca se pisan. */
(function(){
  'use strict';
  function rnd(a, b){ return function(){ return a + Math.random() * (b - a); }; }
  function words(el){
    var out = [];
    (function walk(n){
      Array.prototype.slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType === 3){
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function(tok){
            if(!tok) return;
            if(/^\s+$/.test(tok)){ f.appendChild(document.createTextNode(' ')); return; }
            var o = document.createElement('span'), i = document.createElement('span');
            o.className = 'w'; i.className = 'wi'; i.textContent = tok; o.appendChild(i); f.appendChild(o); out.push(o);
          });
          n.replaceChild(f, c);
        } else if(c.nodeType === 1 && c.nodeName !== 'BR'){ walk(c); }
      });
    })(el);
    return out;
  }
  function smokeIn(from){ return Object.assign({ opacity: 0, filter: 'blur(20px)', y: rnd(14, 34), x: rnd(-18, 18), scale: 1.12, rotate: rnd(-3, 3) }, from || {}); }
  var TO = { opacity: 1, filter: 'blur(0px)', y: 0, x: 0, scale: 1, rotate: 0, ease: 'power2.out' };
  function smokeOut(){ return { opacity: 0, filter: 'blur(24px)', y: rnd(-60, -24), x: rnd(18, 70), scale: 1.16, rotate: rnd(-4, 4), ease: 'power2.in' }; }
  function wIn(arr, st){ return Object.assign({ stagger: { each: st, from: 'random' }, immediateRender: false }, TO); }
  window.TriveniSmoke = { rnd: rnd, words: words, smokeIn: smokeIn, TO: TO, smokeOut: smokeOut, wIn: wIn };
})();
