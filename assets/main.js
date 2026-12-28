(function () {
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem('theme');
    if (saved) root.setAttribute('data-theme', saved);
  } catch (e) {}

  document.getElementById('theme').addEventListener('click', function () {
    var dark = root.getAttribute('data-theme')
      ? root.getAttribute('data-theme') === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    var next = dark ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // highlight the nav link for the section in view
  var links = document.querySelectorAll('.nav nav a');
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting && map[e.target.id]) {
        links.forEach(function (a) { a.classList.remove('active'); });
        map[e.target.id].classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('section[id]').forEach(function (s) { obs.observe(s); });
})();

(function () {
  var root = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  // rotating role text (typewriter)
  var rot = document.getElementById('rot');
  if (rot && !still) {
    var words = rot.getAttribute('data-words').split('|'), wi = 0, ci = words[0].length, del = true;
    (function tick() {
      var w = words[wi];
      ci += del ? -1 : 1;
      rot.textContent = w.slice(0, ci);
      var wait = del ? 35 : 70;
      if (!del && ci === w.length) { del = true; wait = 1800; }
      else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; wait = 250; }
      setTimeout(tick, wait);
    })();
  }

  // count-up for hero stats
  function countUp(el) {
    var m = el.textContent.match(/^([^\d]*)([\d.]+)(.*)$/);
    if (!m || still) return;
    var end = parseFloat(m[2]), dec = (m[2].split('.')[1] || '').length, t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1200, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = m[1] + (end * e).toFixed(dec) + m[3];
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // reveal on scroll
  var targets = document.querySelectorAll('.card, .pcard, .logos, .timeline li, .skills > div, .block-head, .project-head, .slideshow, .stats > div');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.parentNode.classList.contains('stats')) countUp(e.target.querySelector('b'));
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  targets.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = (i % 4) * 60 + 'ms';
    io.observe(el);
  });

  // slideshows (one per project)
  document.querySelectorAll('.slideshow').forEach(function (ss) {
    var track = ss.querySelector('.slides'), slides = ss.querySelectorAll('.slide');
    var dots = ss.querySelector('.ss-dots'), bar = ss.querySelector('.ss-progress i');
    var cur = ss.querySelector('.ss-count .cur');
    var idx = 0, timer = null, DUR = 8000, hovering = false, visible = false;
    ss.style.setProperty('--dur', DUR / 1000 + 's');

    slides.forEach(function (_, i) {
      var b = document.createElement('button');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Slide ' + (i + 1));
      b.addEventListener('click', function () { go(i); });
      dots.appendChild(b);
    });
    if (slides.length < 2) ss.classList.add('single');

    function go(i) {
      idx = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-100 * idx) + '%)';
      slides.forEach(function (s, j) {
        s.classList.toggle('active', j === idx);
        s.setAttribute('aria-hidden', j === idx ? 'false' : 'true');
      });
      dots.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-selected', j === idx); });
      if (cur) cur.textContent = idx + 1;
      restart();
    }
    function restart() {
      clearTimeout(timer);
      bar.classList.remove('run'); void bar.offsetWidth;
      if (still || hovering || !visible || slides.length < 2) { ss.classList.add('paused'); return; }
      ss.classList.remove('paused');
      bar.classList.add('run');
      timer = setTimeout(function () { go(idx + 1); }, DUR);
    }

    ss.querySelector('.prev').addEventListener('click', function () { go(idx - 1); });
    ss.querySelector('.next').addEventListener('click', function () { go(idx + 1); });
    ss.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(idx - 1);
      if (e.key === 'ArrowRight') go(idx + 1);
    });
    ss.addEventListener('mouseenter', function () { hovering = true; restart(); });
    ss.addEventListener('mouseleave', function () { hovering = false; restart(); });

    var x0 = null;
    track.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
    track.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
    });

    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; restart(); }, { threshold: 0.35 }).observe(ss);
    go(0);
  });
})();
