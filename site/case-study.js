// Click-to-enlarge for image holders marked data-zoom. Esc, click or the × button closes it.
(function () {
  var last = null;
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  // Build the text block from the figure's caption (title + caption, or caption only)
  function buildText(holder) {
    var fig = holder.closest('figure');
    var cap = fig && fig.querySelector('figcaption');
    if (!cap) return null;
    var title = cap.querySelector('.fig__title');
    var body = cap.querySelector('.fig__caption');
    var text = el('div', 'lightbox__text');
    if (title || body) {
      if (title) text.appendChild(el('p', 'lightbox__title', title.textContent.trim()));
      if (body) text.appendChild(el('p', 'lightbox__caption', body.textContent.trim()));
    } else {
      text.appendChild(el('p', 'lightbox__caption', cap.textContent.trim()));
    }
    return text;
  }
  function open(holder) {
    var img = holder.querySelector('img');
    var zoomSrc = holder.getAttribute('data-zoom-src');
    if (!img && !zoomSrc) return;
    img = img || {};
    last = holder;
    var box = el('div', 'lightbox');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', img.alt || holder.getAttribute('data-zoom-alt') || 'Enlarged image');

    var container = el('div', 'lightbox__container');
    var close = el('button', 'lightbox__close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    close.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';

    var area = el('div', 'lightbox__area');
    var content = el('div', 'lightbox__content');
    var wrapper = el('div', 'lightbox__image-wrapper');
    var big = document.createElement('img');
    big.src = zoomSrc || img.currentSrc || img.src;
    big.alt = img.alt || holder.getAttribute('data-zoom-alt') || '';
    var zw = holder.getAttribute('data-zoom-width');
    if (zw) big.style.maxWidth = zw + 'px';
    wrapper.appendChild(big);
    content.appendChild(wrapper);
    var text = buildText(holder);
    if (text) content.appendChild(text);
    area.appendChild(content);
    container.appendChild(close);
    container.appendChild(area);
    box.appendChild(container);

    function shut() {
      document.removeEventListener('keydown', onKey);
      box.remove();
      document.body.classList.remove('lightbox-open');
      if (last) last.focus();
    }
    function onKey(e) { if (e.key === 'Escape') shut(); }
    box.addEventListener('click', function (e) { if (!area.contains(e.target)) shut(); });
    close.addEventListener('click', shut);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(box);
    document.body.classList.add('lightbox-open');
    close.focus();
  }
  document.querySelectorAll('[data-zoom]').forEach(function (el) {
    el.addEventListener('click', function () { open(el); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(el); }
    });
  });
})();

// Big numbers roll like a reel: <p data-count="5" data-count-duration="1600" data-count-delay="0">.
// The digits N down to 0 are stacked in a column, starting on 0 at the bottom; the column slides downward until the number lands.
// Without JS, or with "reduce motion", the final number just shows.
(function () {
  var els = document.querySelectorAll('[data-count]');
  if (!els.length) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  els.forEach(function (el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(end) || end < 1) return;
    var dur = parseFloat(el.getAttribute('data-count-duration')) || 1600;
    var delay = parseFloat(el.getAttribute('data-count-delay')) || 0;
    el.setAttribute('aria-label', String(end));
    var win = document.createElement('span');
    win.className = 'count-window';
    win.setAttribute('aria-hidden', 'true');
    var reel = document.createElement('span');
    reel.className = 'count-reel';
    reel.style.transitionDuration = dur + 'ms';
    reel.style.transitionDelay = delay + 'ms';
    reel.dataset.steps = end;
    reel.style.transform = 'translateY(-' + (end / (end + 1) * 100) + '%)';
    for (var i = end; i >= 0; i--) {
      var item = document.createElement('span');
      item.className = 'count-item';
      item.textContent = i;
      reel.appendChild(item);
    }
    win.appendChild(reel);
    el.textContent = '';
    el.appendChild(win);
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      var reel = en.target.querySelector('.count-reel');
      if (!reel) return;
      reel.style.transform = 'translateY(0)';
    });
  }, { threshold: 0.6 });
  els.forEach(function (el) { io.observe(el); });
})();
