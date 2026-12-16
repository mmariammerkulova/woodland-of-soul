// Cradelle review draft: mobile menu, scroll-triggered reveals, gentle video handling.
(function () {
  // Mobile menu
  document.querySelectorAll('.site-header').forEach(function (header) {
    var button = header.querySelector('.nav-toggle');
    if (!button) return;
    button.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      button.textContent = open ? 'Close' : 'Menu';
    });
  });

  // Reveal animations play when each element scrolls into view, instead of all at once on load
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = document.querySelectorAll('.ph, .rise, .dim, .dimt');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.remove('js-anim-wait');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight) { // leave anything already on screen to play immediately
        el.classList.add('js-anim-wait');
        io.observe(el);
      }
    });
  }

  // Videos play only while visible, which saves battery and data on phones
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else { v.pause(); }
      });
    }, { threshold: 0.2 });
    document.querySelectorAll('video').forEach(function (v) { vio.observe(v); });
  }

  // Draft forms do nothing; say so rather than appearing broken
  document.querySelectorAll('form').forEach(function (form) {
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    var btn = form.querySelector('button');
    if (!btn) return;
    btn.addEventListener('click', function () {
      if (form.querySelector('.draft-note')) return;
      var note = document.createElement('p');
      note.className = 'draft-note';
      note.textContent = 'This is a review draft, so the form does not send yet.';
      note.style.cssText = 'margin:0;font:14px/1.5 Inter,system-ui,sans-serif;color:#4b4037;flex-basis:100%';
      form.appendChild(note);
    });
  });
})();
