/* Rook Life scroll effects: reveals, drawn icons, floating icons, count-ups.
   Purely decorative. Does nothing for visitors who prefer reduced motion. */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  root.classList.add('fx');

  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  // 1. Things that rise into place as they scroll into view, staggered within a group.
  var groups = [
    ['.sec .hd'], ['.demo2 .ph2', '.demo2 .yrs'], ['.hero2-in > *'], ['.tools-home .tcard'], ['.prods .prod'], ['.tbl'], ['.fc'], ['.big .bc'], ['.nums > div'],
    ['.fq-intro'], ['.fq details'], ['.cta h2', '.cta > p', '.cta-start'], ['.ft-top > *']
  ];
  groups.forEach(function (g) {
    var els = $$(g.join(','));
    els.forEach(function (el, i) { el.classList.add('fx-up'); el.style.setProperty('--d', (i % 6) * 90 + 'ms'); });
  });
  $$('.tbl tbody tr').forEach(function (tr, i) { tr.classList.add('fx-row'); tr.style.setProperty('--d', 200 + i * 110 + 'ms'); });

  // 2. "How it works" pieces draw themselves, then each makes its move (pawn steps, knight jumps, rook pulses).
  $$('.fc .ic').forEach(function (ic, i) {
    ic.classList.add('fx-ic', 'fx-ic' + (i + 1));
    $$('path', ic).forEach(function (p) { p.setAttribute('pathLength', '1'); });
    if (i === 2) ic.insertAdjacentHTML('beforeend', '<span class="fx-ring" aria-hidden="true"></span>');
  });

  // 3. Numbers count up: "50+" and "24/7".
  function countUp(b) {
    var m = /^(\D*)(\d+)(.*)$/.exec(b.textContent.trim());
    if (!m || +m[2] === 0) return;
    var to = +m[2], t0 = null;
    b.textContent = m[1] + '0' + m[3];
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - k, 3);
      b.textContent = m[1] + Math.round(to * e) + m[3];
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add('in');
      if (el.matches('.nums > div, .demo2 .yrs')) countUp(el.querySelector('b'));
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  $$('.fx-up, .fx-row, .fx-ic').forEach(function (el) { io.observe(el); });

  // 4. Floating chess pieces that drift in the background and move with the scroll.
  // Chess pieces, drawn as simple outlines.
  var ICONS = {
    pawn: '<path d="M14.6 6.3a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 1 1 5.2 0zM10.2 9.6h3.6M10.6 9.6 9.6 16.5h4.8l-1-6.9M8.2 16.5h7.6l1 3.8H7.2z"/>',
    knight: '<path d="M7.2 20.3h10.6M8.4 16.8h8.2M9.4 16.8c-.4-2.6.8-4.6 2.8-6.2l-3.4.6-1.6-1.9 3.6-4.6.4-1.9 1.6 1.4c3.6.7 5.4 3.7 5.4 8.3v4.3"/>',
    rook: '<path d="M7.2 20.3h9.6M8 16.8h8M9 16.8l.7-6.3h4.6l.7 6.3M8 10.5h8V4.7h-2.1v1.9h-1.2V4.7h-1.4v1.9H10V4.7H8z"/>',
    king: '<path d="M12 2.6v3.6M10.2 4.4h3.6M7.2 20.3h9.6M8 16.8h8M9.3 16.8 8 9.6h8l-1.3 7.2M8.6 9.6c0-1.9 1.5-3.2 3.4-3.2s3.4 1.3 3.4 3.2"/>',
    queen: '<path d="M7.2 20.3h9.6M8 16.8h8M8.8 16.8 7 7.5l3 3 2-5 2 5 3-3-1.8 9.3"/><circle cx="7" cy="6.6" r="1"/><circle cx="12" cy="4.6" r="1"/><circle cx="17" cy="6.6" r="1"/>'
  };

  var NAMES = Object.keys(ICONS);
  var ANIMS = ['fx-bob', 'fx-sway', 'fx-pulse'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var floaters = [];

  [['#why', 4, false], ['#how', 4, false], ['#faq', 3, false], ['.cta', 4, true]].forEach(function (h) {
    var host = document.querySelector(h[0]);
    if (!host) return;
    host.classList.add('fx-host');
    var layer = document.createElement('div');
    layer.className = 'fx-float' + (h[2] ? ' on-dark' : '');
    layer.setAttribute('aria-hidden', 'true');
    var bag = NAMES.slice().sort(function () { return Math.random() - 0.5; });
    for (var i = 0; i < h[1]; i++) {
      var left = i % 2 === 0;
      var el = document.createElement('span');
      el.className = 'fx-i ' + pick(ANIMS) + (Math.random() < 0.35 ? ' amber' : '');
      var size = Math.round(rnd(34, 58));
      el.dataset.side = left ? 'l' : 'r';
      el.dataset.r = Math.random().toFixed(3);
      el.style.top = rnd(8 + i * 18, 18 + i * 18) + '%';
      el.style.setProperty('--s', size + 'px');
      el.style.setProperty('--dur', rnd(5, 9).toFixed(1) + 's');
      el.style.setProperty('--dl', (-rnd(0, 6)).toFixed(1) + 's');
      el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICONS[bag[i % bag.length]] + '</svg>';
      layer.appendChild(el);
      floaters.push({ el: el, host: host, speed: rnd(0.08, 0.22) * (Math.random() < 0.5 ? -1 : 1) });
    }
    host.insertBefore(layer, host.firstChild);
    var seen = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { layer.classList.add('in'); seen.disconnect(); }
    }, { threshold: 0.15 });
    seen.observe(host);
  });

  // Keep floating icons in the empty side margins so they never sit on top of text.
  function placeFloaters() {
    floaters.forEach(function (f) {
      var w = f.host.querySelector('.w'), hw = f.host.clientWidth;
      var inner = w ? w.getBoundingClientRect().width : Math.min(hw, 1000);
      var gutter = (hw - inner) / 2, size = parseFloat(f.el.style.getPropertyValue('--s'));
      var room = gutter - size - 24;
      f.el.style.display = room < 8 ? 'none' : '';
      var x = 12 + room * +f.el.dataset.r * 0.8;
      if (f.el.dataset.side === 'l') { f.el.style.left = x + 'px'; f.el.style.right = ''; }
      else { f.el.style.right = x + 'px'; f.el.style.left = ''; }
    });
  }
  placeFloaters();

  // 5. Thin scroll-progress line and the parallax drift, sharing one animation frame.
  var bar = document.createElement('div');
  bar.className = 'fx-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var ticking = false;
  function frame() {
    ticking = false;
    var h = root.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
    floaters.forEach(function (f) {
      var r = f.host.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var mid = r.top + r.height / 2 - innerHeight / 2;
      f.el.style.translate = '0 ' + (mid * f.speed).toFixed(1) + 'px';
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', function () { placeFloaters(); onScroll(); });
  frame();
})();
