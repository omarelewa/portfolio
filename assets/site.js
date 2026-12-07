(function(){
  // Top bar gets its rule once the page moves.
  var top = document.querySelector('.top');
  if(top){
    var onScroll = function(){ top.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll(); window.addEventListener('scroll', onScroll, { passive:true });
  }

  // The exhibit plays once, when it is actually seen.
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!still && 'IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold:.35 });
    Array.prototype.forEach.call(document.querySelectorAll('.exhibit'), function(ex){
      ex.classList.add('armed'); io.observe(ex);
    });
  }

  // The brief form writes a WhatsApp message. Nothing is stored or sent anywhere else.
  var form = document.getElementById('brief-form');
  if(!form) return;
  var NUMBER = '201007964446';
  var val = function(n){ var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; };
  var checked = function(n){
    return Array.prototype.slice.call(form.querySelectorAll('input[name="' + n + '"]:checked')).map(function(i){ return i.value; });
  };
  var setErr = function(name, msg){
    var el = form.elements[name], box = document.getElementById('err-' + name);
    if(el){ el.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
    if(box){ box.textContent = msg || ''; }
  };

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var name = val('name'), what = val('what');
    setErr('name', name ? '' : 'Your name, so I know who to reply to.');
    setErr('what', what ? '' : 'One or two lines on what you are building.');
    if(!name){ form.elements.name.focus(); return; }
    if(!what){ form.elements.what.focus(); return; }

    var company = val('company'), stage = val('stage'), timeline = val('timeline');
    var needs = checked('need');
    var lines = ['Hello Omar. I’m ' + name + (company ? ', from ' + company : '') + '.', '', 'What we’re building: ' + what];
    if(needs.length) lines.push('What we need: ' + needs.join(', '));
    if(stage) lines.push('Stage: ' + stage);
    if(timeline) lines.push('Timeline: ' + timeline);
    var url = 'https://wa.me/' + NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
    window.open(url, '_blank', 'noopener');
  });
})();
