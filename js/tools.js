/*
 * Shared helpers for the free tools (tools/*.html). Each tool page has its own small script that
 * calls RT.bind(form, update). Nothing typed into a tool is saved or sent anywhere; we only note
 * "used the X tool" in the visitor's site-activity list (js/quote-flow.js) for the agent.
 */
(function () {
  'use strict';
  var used = {};
  var RT = window.RT = {
    num: function (el) { var v = typeof el === 'string' ? el : (el && el.value) || ''; return Number(String(v).replace(/[^0-9.\-]/g, '')) || 0; },
    val: function (id) { return RT.num(document.getElementById(id)); },
    money: function (n) { return (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US'); },
    short: function (n) {
      n = Math.round(n);
      if (n >= 1000000) return '$' + (Math.round(n / 10000) / 100).toString().replace(/\.0+$/, '') + 'M';
      if (n >= 1000) return '$' + Math.round(n / 1000) + 'k';
      return '$' + n;
    },
    round: function (n, step) { return Math.round(n / step) * step; },
    set: function (id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; },
    text: function (id, t) { var el = document.getElementById(id); if (el) el.textContent = t; },
    esc: function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); },
    // Note the first time someone actually uses a tool, for the agent's activity view.
    used: function (name) {
      if (used[name]) return;
      used[name] = 1;
      if (window.RookQuote && RookQuote.track) RookQuote.track('tool', 'Used the ' + name);
    },
    // Re-run fn whenever anything in the form changes; mark the tool used on the first real change.
    bind: function (form, fn, name) {
      var run = function (e) { fn(); if (e && name) RT.used(name); };
      form.addEventListener('input', run);
      form.addEventListener('change', run);
      form.addEventListener('submit', function (e) { e.preventDefault(); });
      fn();
    },
    // Keep the "Get my estimate" link's activity note in step with the current result.
    note: function (id, text) { var a = document.getElementById(id); if (a) a.setAttribute('data-track', String(text).slice(0, 140)); }
  };

  // Dollar fields show commas when you leave them.
  document.querySelectorAll('input[data-money]').forEach(function (i) {
    i.addEventListener('blur', function () { var n = RT.num(i); i.value = n ? n.toLocaleString('en-US') : (i.value.trim() ? '0' : ''); });
  });
  // Chip groups behave like radio buttons.
  document.querySelectorAll('.chips').forEach(function (g) {
    g.addEventListener('change', function () {
      g.querySelectorAll('label').forEach(function (l) { var r = l.querySelector('input'); l.classList.toggle('on', !!(r && r.checked)); });
    });
    g.dispatchEvent(new Event('change'));
  });
})();
