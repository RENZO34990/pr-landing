/* Triveni · efectos de navegación
   - cursor propio (solo con puntero fino y sin movimiento reducido)
   - barra de progreso de lectura
   - textos .scrub: las palabras se encienden con el scroll
   - [data-draw]: escribe --p (0..1) según el avance de la sección, para trazar líneas
   - reloj de Lima en el pie
   Un único listener de scroll con rAF; nada se calcula fuera de pantalla. */
(function(){
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  var root = document.documentElement;
  function clamp(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }

  /* ---- palabras ---- */
  function split(el){
    var words = [];
    (function walk(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(c){
        if(c.nodeType === 3){
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function(tok){
            if(!tok) return;
            if(/^\s+$/.test(tok)){ frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = tok; frag.appendChild(s); words.push(s);
          });
          node.replaceChild(frag, c);
        } else if(c.nodeType === 1 && c.nodeName !== 'BR'){ walk(c); }
      });
    })(el);
    return words;
  }
  var scrubs = [].slice.call(document.querySelectorAll('.scrub')).map(function(el){ return { el: el, w: split(el) }; });
  var draws = [].slice.call(document.querySelectorAll('[data-draw]'));
  var bar = document.getElementById('prog');
  var raf = 0;

  function frame(){
    raf = 0;
    var V = innerHeight, sc = window.pageYOffset, max = Math.max(1, root.scrollHeight - V);
    if(bar) bar.style.transform = 'scaleX(' + clamp(sc / max).toFixed(4) + ')';
    if(reduce) return;
    scrubs.forEach(function(s){
      var r = s.el.getBoundingClientRect();
      if(r.bottom < -80 || r.top > V + 80) return;
      var p = clamp((V * .88 - r.top) / (r.height + V * .36)), n = s.w.length;
      for(var i = 0; i < n; i++){
        var o = .16 + .84 * clamp(p * (n + 2.5) - i);
        s.w[i].style.opacity = o.toFixed(3);
      }
    });
    draws.forEach(function(el){
      var r = el.getBoundingClientRect();
      if(r.bottom < -80 || r.top > V + 80) return;
      el.style.setProperty('--p', clamp((V * .95 - r.top) / (r.height * .8 + V * .5)).toFixed(3));
    });
  }
  function req(){ if(!raf) raf = requestAnimationFrame(frame); }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  if(reduce) draws.forEach(function(el){ el.style.setProperty('--p', 1); });
  req();

  /* ---- cursor ---- */
  if(fine && !reduce){
    var dot = document.createElement('div'), ring = document.createElement('div'), lab = document.createElement('span');
    dot.className = 'cur'; ring.className = 'cur-ring'; ring.appendChild(lab);
    dot.setAttribute('aria-hidden', 'true'); ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring); document.body.appendChild(dot);
    var x = -100, y = -100, rx = -100, ry = -100, shown = false;
    addEventListener('pointermove', function(e){
      x = e.clientX; y = e.clientY;
      if(!shown){ shown = true; rx = x; ry = y; root.classList.add('has-cursor'); dot.classList.add('on'); ring.classList.add('on'); }
    }, { passive: true });
    document.addEventListener('mouseleave', function(){ dot.classList.remove('on'); ring.classList.remove('on'); shown = false; });
    (function loop(){
      rx += (x - rx) * .17; ry += (y - ry) * .17;
      dot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
      requestAnimationFrame(loop);
    })();
    var cur = null;
    document.addEventListener('pointerover', function(e){
      var t = e.target.closest ? e.target.closest('[data-cursor],a,button') : null;
      if(t === cur) return; cur = t;
      ring.classList.toggle('link', !!t);
      var l = t && t.getAttribute ? t.getAttribute('data-cursor') : null;
      ring.classList.toggle('label', !!l);
      lab.textContent = l || '';
      if(t){ var c = getComputedStyle(t).getPropertyValue('--tone').trim(); ring.style.setProperty('--cc', c || '#E7B6B0'); }
    });
    document.addEventListener('pointerdown', function(){ ring.classList.add('down'); });
    document.addEventListener('pointerup', function(){ ring.classList.remove('down'); });
  }

  /* ---- reloj de Lima ---- */
  var clk = document.querySelector('[data-lima]');
  if(clk){
    var f; try { f = new Intl.DateTimeFormat('es-PE', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Lima' }); } catch(e){}
    if(f){ var up = function(){ clk.textContent = f.format(new Date()); }; up(); setInterval(up, 20000); }
  }
})();
