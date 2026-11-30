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
