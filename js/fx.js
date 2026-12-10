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
    ['.sec .hd'], ['.demo2 .ph2', '.demo2 .yrs'], ['.tbl'], ['.fc'], ['.big .bc'], ['.nums > div'],
    ['.fq-intro'], ['.fq details'], ['.cta h2', '.cta > p', '.cta-start'], ['.ft-top > *']
  ];
  groups.forEach(function (g) {
    var els = $$(g.join(','));
    els.forEach(function (el, i) { el.classList.add('fx-up'); el.style.setProperty('--d', (i % 6) * 90 + 'ms'); });
  });
  $$('.tbl tbody tr').forEach(function (tr, i) { tr.classList.add('fx-row'); tr.style.setProperty('--d', 200 + i * 110 + 'ms'); });

  // 2. "How it works" icons draw themselves, then each does its own little trick.
  $$('.fc .ic').forEach(function (ic, i) {
    ic.classList.add('fx-ic', 'fx-ic' + (i + 1));
    $$('path', ic).forEach(function (p) { p.setAttribute('pathLength', '1'); });
    if (i === 0) ic.insertAdjacentHTML('beforeend', '<span class="fx-dots" aria-hidden="true"><i></i><i></i><i></i></span>');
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

  // 4. Floating icons that drift in the background and move with the scroll.
  var ICONS = {
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
    spark: '<path d="M12 3l2 5.5L19.5 10 14 12l-2 5.5L10 12 4.5 10 10 8.5z"/>',
    umbrella: '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6a2 2 0 0 0 4 0"/>',
    leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    family: '<circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="7" r="2.5"/><path d="M3 20c0-4 2.2-6 5-6s5 2 5 6M11 20c0-4 2.2-6 5-6s5 2 5 6"/>'
  };
  var NAMES = Object.keys(ICONS);
  var ANIMS = ['fx-bob', 'fx-sway', 'fx-spin', 'fx-pulse'];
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
