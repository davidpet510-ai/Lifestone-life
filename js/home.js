/*
 * Rook Life homepage.
 * - "Ask Rook": sends what the visitor typed to /api/ask and shows a suggested type and amount of coverage
 * - The quote form (js/quote-flow.js) opens below, pre-filled with that suggestion, and saves the lead
 *   exactly like before (to /api/lead), then goes to the "an agent will call you" page
 * - If Ask Rook can't answer, the quote form opens instead, so a visitor is never stuck
 * Needs config/age.js and js/quote-flow.js loaded first.
 */
(function () {
  var ASK_URL = '/api/ask';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var behavior = reduce ? 'auto' : 'smooth';

  // ---------- header ----------
  var top = document.querySelector('.top');
  function onScroll() { top.classList.toggle('scrolled', window.scrollY > 8); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  // ---------- quote form ----------
  var quote = document.getElementById('quote');
  var form = document.getElementById('quote-form');
  var count = document.getElementById('qz-count'), bar = document.getElementById('qz-bar');
  var summary = document.getElementById('qz-sum');
  var started = false;
  var quiz = LifestoneQuote.initQuiz(form, { onStep: function (i, n) {
    count.textContent = 'Step ' + (i + 1) + ' of ' + n;
    bar.style.width = ((i + 1) / n * 100) + '%';
    if (started && !quote.hidden) form.scrollIntoView({ behavior: behavior, block: 'start' });
    started = true;
  } });

  function openQuote(scroll) {
    var wasHidden = quote.hidden;
    quote.hidden = false;
    document.getElementById('or-line').hidden = true;
    if (scroll !== false) quote.scrollIntoView({ behavior: wasHidden ? 'auto' : behavior, block: 'start' });
    var h = form.querySelector('.qz-step:not([hidden]) [data-lq-focus]');
    if (h) h.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-open-quote]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); openQuote(); });
  });
  if (location.hash === '#quote') openQuote();

  // Coverage type: a short plain-English explanation appears when someone picks an option.
  var INFO = {
    term: { t: 'Term life', p: 'Protection for a set number of years, like 10, 20 or 30.',
      li: ['Usually the lowest price for the most coverage', 'Pays your family if you pass away during the term', 'Good for income, a mortgage or raising kids'] },
    universal: { t: 'Universal life', p: 'Permanent coverage designed to last your whole life, as long as premiums are paid.',
      li: ['Flexible payments and a cash value that can grow over time', 'Costs more than term for the same amount', 'Good for leaving a legacy or lifelong protection'] },
    not_sure: { t: 'Not sure? That’s okay.', p: 'Most families start with term because it’s the most affordable.',
      li: ['Your agent will show your options side by side', 'They’ll help you choose, free'] }
  };
  var explain = form.querySelector('[data-type-explain]');
  form.querySelectorAll('[data-lq-choice="type"] [data-value]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var x = INFO[btn.getAttribute('data-value')];
      if (!x) { explain.hidden = true; return; }
      explain.textContent = '';
      el(explain, 'b', x.t); el(explain, 'p', x.p);
      var ul = el(explain, 'ul'); x.li.forEach(function (t) { el(ul, 'li', t); });
      explain.hidden = false;
    });
  });

  // ---------- small helpers ----------
  function el(parent, tag, text, cls) {
    var e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }
  function short(n) {
    if (n >= 1000000) return '$' + (Math.round(n / 100000) / 10).toString().replace(/\.0$/, '') + 'M';
    if (n >= 1000) return '$' + Math.round(n / 1000) + 'k';
    return '$' + n;
  }
  function range(a) {
    if (!a.coverage_high) return '';
    return a.coverage_low && a.coverage_low !== a.coverage_high ? short(a.coverage_low) + '–' + short(a.coverage_high) : short(a.coverage_high);
  }
  function avatar(parent) {
    var d = el(parent, 'div', null, 'av'), img = el(d, 'img');
    img.src = 'images/brand/rook-life-icon-primary.svg'; img.alt = '';
    return d;
  }

  // ---------- Ask Rook ----------
  var ask = document.getElementById('ask'), text = document.getElementById('ask-text');
  var out = document.getElementById('ask-out'), msg = document.getElementById('ask-msg');
  var asking = false;

  function showMsg(t) { msg.textContent = t; msg.hidden = !t; }

  function thinking() {
    out.textContent = '';
    var box = el(out, 'div', null, 'thinking');
    avatar(box);
    var s = el(box, 'span', 'Rook is looking at your situation');
    var dots = el(s, 'span', null, 'dots'); el(dots, 'i'); el(dots, 'i'); el(dots, 'i');
  }

  function softMessage(t) {
    out.textContent = '';
    var box = el(out, 'div', null, 'soft-msg');
    avatar(box); el(box, 'p', t);
  }

  function showAnswer(a) {
    out.textContent = '';
    var card = el(out, 'div', null, 'ans');
    var head = el(card, 'div', null, 'head');
    avatar(head);
    var body = el(head, 'div'); body.style.flex = '1';
    el(body, 'p', a.reply, 'reply');
    var rec = el(body, 'div', null, 'rec');
    el(rec, 'div', 'Suggested coverage', 'lab');
    var big = el(rec, 'div', null, 'big2');
    var amount = range(a);
    if (amount) { var d1 = el(big, 'div'); el(d1, 'b', amount); el(d1, 'small', 'Coverage amount'); }
    if (a.product_label) { var d2 = el(big, 'div'); el(d2, 'b', a.product_label); el(d2, 'small', 'Coverage type'); }
    if (a.reasons && a.reasons.length) { var ul = el(rec, 'ul'); a.reasons.forEach(function (r) { el(ul, 'li', r); }); }
    var acts = el(body, 'div', null, 'acts');
    var go = el(acts, 'button', 'Get my real quotes', 'a1'); go.type = 'button';
    var talk = el(acts, 'a', 'Have an agent call me', 'a2'); talk.href = 'agent-callback.html';
    el(body, 'p', 'This is an educational estimate, not a quote or offer of coverage. Your licensed agent will confirm the right amount, and the insurance company sets final rates.', 'fine');
    go.addEventListener('click', function () { useSuggestion(a); });
  }

  // Pre-fills the quote form with the suggestion and opens it at the first question still unanswered.
  function useSuggestion(a) {
    form.setAttribute('data-source', 'homepage-ask');
    if (a.goal) quiz.set('goal', a.goal);
    if (a.product) quiz.set('type', a.product);
    var target = a.coverage_low && a.coverage_high ? (a.coverage_low + a.coverage_high) / 2 : a.coverage_high;
    if (target) {
      var sel = form.querySelector('[name="coverage"]'), best = '', bestD = Infinity;
      [].forEach.call(sel.options, function (o) { var v = Number(o.value); if (v && Math.abs(v - target) < bestD) { bestD = Math.abs(v - target); best = o.value; } });
      sel.value = best;
    }
    form.querySelector('[name="interest"]').value = a.product_label || '';
    summary.textContent = '';
    el(summary, 'span', 'Suggested by Ask Rook:');
    el(summary, 'b', [range(a), a.product_label].filter(Boolean).join(' · '));
    summary.hidden = false;
    out.textContent = '';
    quiz.goToFirstIncomplete();
    openQuote();
  }

  function send(value) {
    if (asking) return;
    value = (value || '').trim();
    if (value.length < 3) { showMsg('Tell us a little about your situation first.'); text.focus(); return; }
    showMsg('');
    asking = true;
    var btn = ask.querySelector('[type="submit"]'); btn.disabled = true;
    thinking();
    out.scrollIntoView({ behavior: behavior, block: 'nearest' });
    fetch(ASK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: value, hp: ask.querySelector('[name="hp"]').value }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); })
      .catch(function () { return {}; })
      .then(function (j) {
        asking = false; btn.disabled = false;
        if (j.ok && j.answer) return showAnswer(j.answer);
        if (j.ok && j.offTopic) return softMessage(j.reply || 'Tell me a little about who depends on you and what you’d like to protect.');
        if (j.status === 400 && j.error) { out.textContent = ''; return showMsg(j.error); }
        softMessage((j.status === 429 && j.error) || 'Let’s do this the quick way. Answer a few questions and a licensed agent will take it from here.');
        openQuote(false);
      });
  }

  ask.addEventListener('submit', function (e) { e.preventDefault(); send(text.value); });
  text.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(text.value); }
  });
  text.addEventListener('input', function () { showMsg(''); });

  // The ask box at the bottom of the page hands its question to the one at the top.
  var ask2 = document.getElementById('ask2'), text2 = document.getElementById('ask2-text');
  function fromBottom(value) {
    text.value = value;
    ask.scrollIntoView({ behavior: behavior, block: 'center' });
    send(value);
  }
  ask2.addEventListener('submit', function (e) { e.preventDefault(); if (text2.value.trim().length < 3) { text2.focus(); return; } fromBottom(text2.value); });
  text2.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (text2.value.trim().length >= 3) fromBottom(text2.value); }
  });

  // Example chips fill the box and ask right away.
  document.querySelectorAll('[data-example]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-example');
      if (b.closest('#ask2')) { text2.value = v; fromBottom(v); } else { text.value = v; send(v); }
    });
  });
})();
