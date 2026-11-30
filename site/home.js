// Reveal effects: [data-reveal] elements fade in and rise into place; [data-fade] elements only fade in. Both play when the element enters the screen.
// Plays once per page per browser session; reloading the page plays it again.
(function () {
  var els = document.querySelectorAll('[data-reveal], [data-fade]');
  if (!els.length) return;
  var key = 'reveal-seen:' + location.pathname;
  var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  var seen = false;
  try {
    if (nav.type === 'reload') {
      Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('reveal-seen:') === 0) sessionStorage.removeItem(k); });
    }
    seen = sessionStorage.getItem(key) === '1';
    sessionStorage.setItem(key, '1');
  } catch (e) { /* storage unavailable: just play it */ }
  if (seen) return;
  document.documentElement.classList.add('reveal-on');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  els.forEach(function (e) { io.observe(e); });
})();


// Header: scrolls with the page; reappears (fixed at the top) after scrolling up 300px or more; hides again when scrolling down.
(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  var THRESHOLD = 300;
  var lastY = Math.max(window.pageYOffset, 0), upDist = 0, ticking = false, leaveTimer = null;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function height() { return header.offsetHeight; }
  function pin() {
    clearTimeout(leaveTimer);
    document.body.style.paddingTop = height() + 'px';
    header.classList.remove('is-leaving');
    header.classList.add('is-pinned');
  }
  function unpin() {
    clearTimeout(leaveTimer);
    header.classList.remove('is-pinned', 'is-leaving');
    document.body.style.paddingTop = '';
  }
  function leave() {
    if (reduce) { unpin(); return; }
    header.classList.remove('is-pinned');
    header.classList.add('is-leaving');
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(unpin, 400);
  }
  function update() {
    ticking = false;
    var y = Math.max(window.pageYOffset, 0);
    var dy = y - lastY;
    lastY = y;
    var shown = header.classList.contains('is-pinned');
    if (dy < 0) upDist += -dy; else if (dy > 0) upDist = 0;
    if (shown) {
      if (y <= 0) unpin();
      else if (dy > 0 && y > height()) leave();
    } else if (header.classList.contains('is-leaving')) {
      if (dy < 0 && upDist >= THRESHOLD) pin();
    } else if (dy < 0 && upDist >= THRESHOLD && y > height()) {
      pin();
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
})();

// Reload: always start at the top of the page (instead of restoring the previous scroll position).
(function () {
  var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
  if (nav.type !== 'reload') return;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var toTop = function () { window.scrollTo(0, 0); };
  toTop();
  window.addEventListener('load', toTop);
  window.addEventListener('pageshow', toTop);
})();
