/* ============================================================
   THE CAIRO COPY — shared behavior
   hot-off-the-press entrance · press-room sound (opt-in) · reveals
   Progressive enhancement: the HTML is always the finished paper;
   this script only delivers it.
   ============================================================ */
(function(){
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* a skipped page-turn is not news; keep the console clean */
  window.addEventListener('unhandledrejection', function(e){
    var r = e && e.reason;
    if(r && r.name === 'AbortError' && /[Tt]ransition was skipped/.test(r.message || '')) e.preventDefault();
  });

  /* ---------------- press-room sound (WebAudio, no files) ---------------- */
  var AC = null, pressOn = false, machine = null;
  try{ pressOn = localStorage.getItem('oe-press') === 'on'; }catch(e){}

  function ctx(){
    if(!AC){
      var C = window.AudioContext || window.webkitAudioContext;
      if(!C) return null;
      AC = new C();
    }
    if(AC.state === 'suspended') AC.resume();
    return AC;
  }
  function noiseBuffer(c, seconds){
    var b = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
    var d = b.getChannelData(0);
    for(var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  /* the press: low looping rumble with a cylinder thump, and the odd clack */
  function startMachine(){
    var c = ctx(); if(!c || machine) return;
    var src = c.createBufferSource();
    src.buffer = noiseBuffer(c, 2.8); src.loop = true;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 130; lp.Q.value = .6;
    var g = c.createGain(); g.gain.value = 0.0001;
    var lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 1.9;
    var lfoG = c.createGain(); lfoG.gain.value = 0.028;
    lfo.connect(lfoG); lfoG.connect(g.gain);
    src.connect(lp); lp.connect(g); g.connect(c.destination);
    src.start(); lfo.start();
    g.gain.setTargetAtTime(0.05, c.currentTime, 0.4);
    var clack = setInterval(function(){
      if(!pressOn) return;
      var t = c.currentTime;
      var s2 = c.createBufferSource(); s2.buffer = noiseBuffer(c, 0.06);
      var bp = c.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.value = 900 + Math.random() * 700; bp.Q.value = 2;
      var g2 = c.createGain();
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(0.035, t + 0.008);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      s2.connect(bp); bp.connect(g2); g2.connect(c.destination);
      s2.start(t); s2.stop(t + 0.07);
    }, 2600 + Math.random() * 1200);
    machine = { src: src, lfo: lfo, gain: g, clack: clack, ctx: c };
  }
  function stopMachine(){
    if(!machine) return;
    var m = machine; machine = null;
    clearInterval(m.clack);
    m.gain.gain.setTargetAtTime(0.0001, m.ctx.currentTime, 0.15);
    setTimeout(function(){ try{ m.src.stop(); m.lfo.stop(); }catch(e){} }, 600);
  }

  function paintToggles(){
    doc.querySelectorAll('[data-press-toggle]').forEach(function(b){
      b.setAttribute('aria-pressed', pressOn ? 'true' : 'false');
      b.textContent = pressOn ? '[ press: on ]' : '[ press: off ]';
    });
  }
  doc.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-press-toggle]');
    if(!b) return;
    pressOn = !pressOn;
    try{ localStorage.setItem('oe-press', pressOn ? 'on' : 'off'); }catch(err){}
    paintToggles();
    if(pressOn && !reduced) startMachine(); else stopMachine();
  });

  /* ---------------- hot off the press ---------------- */
  function penFinish(){
    if(!root.classList.contains('pen-arm')) return;
    [].slice.call(doc.querySelectorAll('.banner .cut')).forEach(function(c){ c.classList.add('struck'); });
    root.classList.add('pen-cut', 'pen-done');
  }
  function runPress(){
    var els = [].slice.call(doc.querySelectorAll('.press, .press-settle'))
      .map(function(el){ return { el: el, at: +(el.getAttribute('data-press') || 0) }; })
      .sort(function(a, b){ return a.at - b.at; });
    if(!els.length){ root.classList.remove('pressing'); penFinish(); return; }

    var done = false;
    function finish(){
      if(done) return; done = true;
      els.forEach(function(o){ o.el.classList.add('rolled'); });
      penFinish();
      try{ sessionStorage.setItem('oe-pressed', '1'); }catch(e){}
      setTimeout(function(){ root.classList.remove('pressing'); }, 800);
      ['pointerdown','keydown','wheel','touchmove'].forEach(function(ev){
        window.removeEventListener(ev, finish);
      });
    }
    ['pointerdown','keydown','wheel','touchmove'].forEach(function(ev){
      window.addEventListener(ev, finish, { passive: true });
    });

    var timers = els.map(function(o){
      return setTimeout(function(){ o.el.classList.add('rolled'); }, o.at);
    });

    /* the red pen goes to work once the banner is on the page */
    var cuts = [].slice.call(doc.querySelectorAll('.banner .cut'));
    if(root.classList.contains('pen-arm') && cuts.length){
      var t0 = 1900;
      cuts.forEach(function(c, i){
        timers.push(setTimeout(function(){ c.classList.add('struck'); }, t0 + i * 340));
      });
      timers.push(setTimeout(function(){ root.classList.add('pen-cut'); }, t0 + cuts.length * 340 + 520));
      timers.push(setTimeout(function(){ root.classList.add('pen-done'); }, t0 + cuts.length * 340 + 1050));
    }

    var last = els[els.length - 1].at + 900;
    if(root.classList.contains('pen-arm') && cuts.length){ last = Math.max(last, 1900 + cuts.length * 340 + 1400); }
    setTimeout(function(){ timers.forEach(clearTimeout); finish(); }, last);
  }

  /* ---------------- boot ---------------- */
  function init(){
    paintToggles();
    if(pressOn && !reduced){ /* resume only after a user gesture, per autoplay rules */
      var arm = function(){ startMachine(); doc.removeEventListener('pointerdown', arm); };
      doc.addEventListener('pointerdown', arm);
    }

    if(root.classList.contains('pressing') && !reduced){
      var kicked = false;
      var kick = function(){ if(kicked) return; kicked = true; runPress(); };
      if(doc.fonts && doc.fonts.ready){ doc.fonts.ready.then(kick); setTimeout(kick, 900); }
      else setTimeout(kick, 150);
    }else{
      root.classList.remove('pressing');
    }

    /* letterpress: department rules learn to draw themselves */
    doc.querySelectorAll('.dept').forEach(function(d){ d.classList.add('rvd'); });

    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(es){
        es.forEach(function(e){
          if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
      doc.querySelectorAll('.rv, .rvd').forEach(function(el){ io.observe(el); });
    }else{
      doc.querySelectorAll('.rv, .rvd').forEach(function(el){ el.classList.add('in'); });
    }

    var slug = doc.querySelector('.slug');
    if(slug){
      var mark = doc.querySelector('[data-slug-after]') || doc.body;
      var y = function(){ return mark.getBoundingClientRect().bottom + window.scrollY; };
      var at = y();
      var onScroll = function(){ slug.classList.toggle('scrolled', window.scrollY > at); };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', function(){ at = y(); }, { passive: true });
    }

    /* today's edition, always */
    var d = doc.getElementById('edate');
    if(d){
      try{
        d.textContent = new Date().toLocaleDateString('en-GB',
          { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();
      }catch(e){}
    }
    var yr = doc.getElementById('year');
    if(yr) yr.textContent = new Date().getFullYear();

    /* the edition number climbs with the calendar */
    var edno = doc.getElementById('edno');
    if(edno){
      var days = Math.floor((Date.now() - new Date(2026, 7, 5).getTime()) / 864e5);
      if(days > 0) edno.textContent = 'No. ' + (days + 1);
    }

    /* second-edition variation: the furniture rotates per visit */
    var visits = 0;
    try{
      visits = parseInt(localStorage.getItem('oe-visits') || '0', 10) || 0;
      localStorage.setItem('oe-visits', String(visits + 1));
    }catch(e){}
    if(visits > 0){
      var WEATHER = [
        'Adjectives expected<br>to fall overnight.',
        'Outlook: clear,<br>then clearer.',
        'A brief front of<br>briefs. Then calm.',
        '100% chance of<br>subtraction.'
      ];
      var CORR = [
        'An earlier edition used the word &ldquo;synergy.&rdquo; The writer has been spoken to.',
        'Yesterday we ran a forty-word sentence. It has since been cut to nine.',
        'In yesterday’s edition we said too much. It won’t happen again.'
      ];
      var w = doc.querySelector('[data-weather]');
      if(w) w.innerHTML = WEATHER[(visits - 1) % WEATHER.length];
      var co = doc.querySelector('[data-corrections]');
      if(co) co.innerHTML = CORR[(visits - 1) % CORR.length];
    }

    /* the wire: bulletins type themselves out all day */
    var wireEl = doc.querySelector('.wire .wtext');
    if(wireEl){
      var WIRE = [
        'Client approves first draft. Nation stunned.',
        'Adjective shortage declared over. Officials relieved.',
        'Meeting ends early after point made once.',
        'Brief received. It was not brief.',
        'Word count down sixty percent. Meaning up.',
        'Deck reduced to one slide. Standing ovation reported.'
      ];
      if(reduced){
        wireEl.textContent = 'Wire: ' + WIRE[0];
      }else{
        var wi = 0, wpos = 0, wmode = 'type', wpaused = false;
        var wireBox = doc.querySelector('.wire');
        wireBox.addEventListener('mouseenter', function(){ wpaused = true; });
        wireBox.addEventListener('mouseleave', function(){ wpaused = false; });
        var tick = function(){
          var delay = 34;
          if(!wpaused){
            var msg = 'Wire: ' + WIRE[wi % WIRE.length];
            if(wmode === 'type'){
              wpos++;
              wireEl.textContent = msg.slice(0, wpos);
              if(wpos >= msg.length){ wmode = 'hold'; delay = 5600; }
            }else if(wmode === 'hold'){
              wmode = 'wipe';
            }else{
              wpos -= 3;
              wireEl.textContent = msg.slice(0, Math.max(0, wpos));
              delay = 12;
              if(wpos <= 0){ wpos = 0; wi++; wmode = 'type'; delay = 700; }
            }
          }else{ delay = 300; }
          setTimeout(tick, delay);
        };
        setTimeout(tick, 1400);
      }
    }

    /* the crossword solves itself, on request */
    var xw = doc.getElementById('xword');
    if(xw){
      var xbtn = xw.querySelector('.xw-solve');
      var xcells = [].slice.call(xw.querySelectorAll('.xw-cell[data-t]'))
        .sort(function(a, b){ return +a.getAttribute('data-t') - +b.getAttribute('data-t'); });
      if(xbtn) xbtn.addEventListener('click', function(){
        if(xw.classList.contains('solving')) return;
        xw.classList.add('solving');
        xbtn.disabled = true;
        xbtn.textContent = '[ solving ]';
        var step = reduced ? 0 : 95;
        xcells.forEach(function(cel, i){
          setTimeout(function(){ cel.classList.add('on'); }, i * step);
        });
        setTimeout(function(){
          xw.classList.add('solved');
          /* the payoff writes a call to action, so it has to be clickable.
             A disabled button that says "next puzzle: your brand" is a joke
             that refuses to be taken up on. */
          var a = doc.createElement('a');
          a.className = 'xw-solve';
          a.href = '#letters';
          a.textContent = '[ solved. next puzzle: your brand ]';
          if(xbtn.replaceWith) xbtn.replaceWith(a);
          else { xbtn.parentNode.insertBefore(a, xbtn); xbtn.parentNode.removeChild(xbtn); }
        }, xcells.length * step + 220);
      });
    }
  }

  if(doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
