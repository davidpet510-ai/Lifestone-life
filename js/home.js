/*
 * Rook Life homepage.
 * - "Ask Rook" guided chat: Rook asks a few questions, the visitor taps answers, and a suggested type and
 *   amount of coverage appears right away (config/coverage.js). Then /api/ask adds a short personal note
 *   written by Claude; if that isn't available, a plain sentence is used instead.
 * - Visitors can also type their situation; that goes to /api/ask as a free-text question.
 * - The quote form (js/quote-flow.js) opens below, pre-filled with the suggestion, and saves the lead
 *   exactly like before (to /api/lead), then goes to the "an agent will call you" page.
 * Needs config/age.js, config/coverage.js and js/quote-flow.js loaded first.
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
  var quiz = RookQuote.initQuiz(form, { onStep: function (i, n) {
    count.textContent = 'Step ' + (i + 1) + ' of ' + n;
    bar.style.width = ((i + 1) / n * 100) + '%';
    if (started && !quote.hidden) form.scrollIntoView({ behavior: behavior, block: 'start' });
    if (started) { var q = form.querySelectorAll('[data-lq-step]')[i].querySelector('[data-lq-focus]'); RookQuote.track('quote', 'Quote form: ' + (q ? q.textContent.trim() : 'step ' + (i + 1))); }
    started = true;
  } });

  function openQuote(scroll, why) {
    var wasHidden = quote.hidden;
    if (wasHidden && why !== false) RookQuote.track('quote', why || 'Opened the quote form');
    quote.hidden = false;
    document.getElementById('or-line').hidden = true;
    var mq = document.getElementById('mini-q'); if (mq) mq.hidden = true;   // the full form takes over from the starter bar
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
    if (n >= 1000000) return '$' + (Math.round(n / 10000) / 100).toString() + 'M';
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


  // ---------- Ask Rook chat ----------
  var R = window.RookCoverage;
  var log = document.getElementById('chat-log'), opts = document.getElementById('chat-opts');
  var reset = document.getElementById('chat-reset'), msg = document.getElementById('ask-msg');
  var answers = {}, run = 0, busy = false;
  var PAUSE = reduce ? 0 : 450;

  function showMsg(t) { msg.textContent = t; msg.hidden = !t; }
  var booting = true;   // don't scroll the page while the first question loads
  function keepInView() {
    log.scrollTop = log.scrollHeight;
    if (booting) return;
    var box = document.getElementById('chat').getBoundingClientRect();
    if (box.bottom > window.innerHeight - 80) window.scrollBy({ top: box.bottom - window.innerHeight + 96, behavior: behavior });
  }
  function botRow(withAvatar) {
    var row = el(log, 'div', null, 'b-row');
    var av = avatar(row); if (!withAvatar) av.classList.add('ghost');
    return row;
  }
  function say(text) { var row = botRow(true); el(row, 'div', text, 'b-bot'); keepInView(); return row; }
  function mine(text) { var row = el(log, 'div', null, 'b-row me'); el(row, 'div', text, 'b-me'); keepInView(); }
  function typing() { var row = botRow(true); var t = el(row, 'div', null, 'typing'); el(t, 'i'); el(t, 'i'); el(t, 'i'); keepInView(); return row; }
  // Shows the typing dots for a moment, then runs fn (unless the chat was restarted meanwhile).
  function after(ms, fn) {
    var mine = run, dots = ms ? typing() : null;
    setTimeout(function () { if (dots) dots.remove(); if (mine === run) fn(); }, ms);
  }

  function ask(q) {
    say(q.ask);
    opts.textContent = '';
    q.options.forEach(function (o, i) {
      var b = el(opts, 'button', null, 'opt' + (o[0] === 'skip' ? ' opt-skip' : '')); b.type = 'button';
      el(b, 'kbd', String(i + 1)).setAttribute('aria-hidden', 'true');
      b.appendChild(document.createTextNode(o[1]));
      b.style.animationDelay = (reduce ? 0 : i * 40) + 'ms';
      b.addEventListener('click', function () { choose(q, o); });
    });
  }

  function choose(q, o) {
    if (busy) return;
    answers[q.key] = o[0];
    opts.textContent = '';
    mine(o[0] === 'skip' ? 'Skip' : o[1]);
    profile(q.key);
    RookQuote.track('rook', 'Rook: ' + q.short + ' → ' + o[1]);
    reset.hidden = false;
    var nq = R.next(answers);
    if (nq) after(PAUSE, function () { ask(nq); });
    else finish();
  }

  // Animates an amount range from zero up to the final numbers.
  function countUp(node, a) {
    var lo = a.coverage_low || a.coverage_high, hi = a.coverage_high, t0 = Date.now(), dur = reduce ? 0 : 1000;
    (function frame() {
      var k = dur ? Math.min(1, (Date.now() - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3);
      node.textContent = k >= 1 ? range(a) : range({ coverage_low: Math.round(lo * e / 1000) * 1000, coverage_high: Math.round(hi * e / 1000) * 1000 });
      if (k < 1) requestAnimationFrame(frame);
    })();
  }

  // Rook's result, shown right in the chat: icon, the estimate in big type, why, and next steps.
  function card(parent, a) {
    var card = el(parent, 'div', null, 'ans result');
    var head = el(card, 'div', null, 'res-head');
    var ic = el(head, 'div', null, 'res-ic');
    ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/></svg>';
    var ht = el(head, 'div');
    el(ht, 'p', 'Your estimate is ready', 'res-lab');
    el(ht, 'p', 'Based on your answers', 'res-sub');
    var amt = el(card, 'p', null, 'res-amt');
    var num = el(amt, 'b', range(a) || '');
    if (a.product_label) el(amt, 'span', a.product_label, 'res-type');
    if (range(a)) countUp(num, a);
    if (a.reasons && a.reasons.length) { var ul = el(card, 'ul', null, 'res-why'); a.reasons.forEach(function (r) { el(ul, 'li', r); }); }
    var acts = el(card, 'div', null, 'acts');
    var go = el(acts, 'button', 'Get my real quotes', 'a1'); go.type = 'button';
    var talk = el(acts, 'a', 'Have an agent call me', 'a2'); talk.href = 'agent-callback.html';
    talk.setAttribute('data-track', 'Clicked “Have an agent call me” on Rook’s suggestion');
    el(card, 'p', 'An educational estimate, not a quote or offer of coverage. Your licensed agent confirms the right amount, and the insurance company sets final rates.', 'fine');
    go.addEventListener('click', function () { useSuggestion(a); });
    return card;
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
    el(summary, 'span', 'Suggested by Rook:');
    el(summary, 'b', [range(a), a.product_label].filter(Boolean).join(' · '));
    summary.hidden = false;
    var why = 'Clicked “Get my real quotes” (form filled in from Rook’s suggestion)';
    RookQuote.track('quote', why);
    quiz.goToFirstIncomplete();
    openQuote(true, false);
  }

  // All questions answered: the suggestion appears now; Rook's personal note follows.
  function finish() {
    var s = R.suggest(answers), mineRun = run;
    busy = true;
    var convo = R.QUESTIONS.filter(function (q) { return answers[q.key]; }).map(function (q) { return { q: q.short, a: R.label(q.key, answers[q.key]) }; });
    RookQuote.setRook({ answers: convo, suggestion: s, note: '', ai: false, typed: false });
    RookQuote.track('rook', 'Rook suggested ' + [range(s), s.product_label].filter(Boolean).join(' · '));
    estimate(s);
    after(PAUSE, function () {
      var resCard = card(botRow(true), s);
      keepInView();
      var dots = typing();
      var shown = Date.now();
      fetch(ASK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers: answers, hp: '' }) })
        .then(function (r) { return r.json(); })
        .catch(function () { return {}; })
        .then(function (j) {
          var note = (j && j.ok && j.answer && j.answer.reply) || R.summary(answers, s);
          if (mineRun === run) RookQuote.setRook({ answers: convo, suggestion: s, note: note, ai: !!(j && j.ai), typed: false });
          // Keep the dots up briefly so the note doesn't pop in on top of the card.
          setTimeout(function () {
            dots.remove(); busy = false;
            if (mineRun !== run) return;
            say(note);
            log.scrollTop = Math.max(0, resCard.parentNode.offsetTop - 12);   // keep the estimate in view
            if (window.innerWidth <= 640) window.scrollTo({ top: resCard.getBoundingClientRect().top + window.scrollY - 80, behavior: behavior });
          }, Math.max(0, (reduce ? 0 : 700) - (Date.now() - shown)));
        });
    });
  }

  function start() {
    run++; answers = {}; busy = false;
    log.textContent = ''; opts.textContent = ''; reset.hidden = true; showMsg('');
    profile(); estimate(null);
    ask(R.QUESTIONS[0]);
  }

  // ---------- live coverage profile beside the chat ----------
  var pf = document.getElementById('pf'), pfBar = document.getElementById('pf-bar'), pfCount = document.getElementById('pf-count');
  var pfEst = document.getElementById('pf-est'), pfAmt = document.getElementById('pf-amt'), pfType = document.getElementById('pf-type');
  function profile(justSet) {
    var qs = R.QUESTIONS.filter(function (q) { return !q.when || q.when(answers); });
    var done = qs.filter(function (q) { return answers[q.key]; }).length, now = R.next(answers);
    pf.textContent = '';
    qs.forEach(function (q) {
      var row = el(pf, 'div', null, (now && now.key === q.key ? 'now' : '') + (justSet === q.key ? ' set' : ''));
      el(row, 'dt', q.short + (q.optional ? ' (optional)' : ''));
      var v = answers[q.key] ? R.label(q.key, answers[q.key]) : 'waiting';
      el(row, 'dd', v, answers[q.key] ? '' : 'wait');
    });
    pfBar.style.width = (done / qs.length * 100) + '%';
    pfCount.textContent = done + ' of ' + qs.length + ' answered';
  }
  var countTimer;
  function estimate(a) {
    clearInterval(countTimer);
    pfEst.classList.toggle('ready', !!a);
    if (!a) { pfAmt.textContent = '$ —'; pfType.textContent = 'Answer to calculate'; return; }
    pfType.textContent = a.product_label || 'Suggested coverage';
    var lo = a.coverage_low || a.coverage_high, hi = a.coverage_high, t0 = Date.now(), dur = reduce ? 0 : 900;
    function frame() {
      var k = dur ? Math.min(1, (Date.now() - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3);
      pfAmt.textContent = range({ coverage_low: Math.round(lo * e / 1000) * 1000, coverage_high: Math.round(hi * e / 1000) * 1000 }) || '$ —';
      if (k >= 1) { clearInterval(countTimer); pfAmt.textContent = range(a); }
    }
    frame(); if (dur) countTimer = setInterval(frame, 30);
  }

  // Number keys pick an answer while the console is on screen.
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key)) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    var r = document.getElementById('chat').getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    var b = opts.querySelectorAll('.opt')[Number(e.key) - 1];
    if (b) { e.preventDefault(); b.click(); }
  });
  reset.addEventListener('click', function () { RookQuote.track('rook', 'Started over with Rook'); start(); });
  start();
  booting = false;

  // ---------- typed question (optional) ----------
  var toggle = document.getElementById('type-toggle');
  var askForm = document.getElementById('ask'), text = document.getElementById('ask-text');
  toggle.addEventListener('click', function () {
    askForm.hidden = !askForm.hidden;
    toggle.setAttribute('aria-expanded', String(!askForm.hidden));
    if (!askForm.hidden) text.focus();
  });

  function sendText(value) {
    if (busy) return;
    value = (value || '').trim();
    if (value.length < 3) { showMsg('Tell Rook a little about your situation first.'); text.focus(); return; }
    showMsg('');
    run++; busy = true; opts.textContent = ''; reset.hidden = false;
    mine(value);
    RookQuote.track('rook', 'Typed their own question to Rook (their words aren’t saved)');
    text.value = ''; askForm.hidden = true; toggle.setAttribute('aria-expanded', 'false');
    var dots = typing(), mineRun = run;
    fetch(ASK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: value, hp: askForm.querySelector('[name="hp"]').value }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); })
      .catch(function () { return {}; })
      .then(function (j) {
        dots.remove(); busy = false;
        if (mineRun !== run) return;
        if (j.ok && j.answer) {
          say(j.answer.reply); card(botRow(false), j.answer); keepInView();
          RookQuote.setRook({ answers: [], suggestion: j.answer, note: j.answer.reply, ai: true, typed: true });
          RookQuote.track('rook', 'Rook suggested ' + [range(j.answer), j.answer.product_label].filter(Boolean).join(' · '));
          pfCount.textContent = 'From your own words'; pfBar.style.width = '100%';
          estimate(j.answer);
          return;
        }
        if (j.ok && j.offTopic) { say(j.reply || 'Tell me a little about who depends on you and what you’d like to protect.'); return; }
        if (j.status === 400 && j.error) { say(j.error); return; }
        say('Let’s do it the quick way instead. Tap an answer below.');
        ask(R.next(answers = {}) || R.QUESTIONS[0]);
      });
  }
  askForm.addEventListener('submit', function (e) { e.preventDefault(); sendText(text.value); });
  text.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendText(text.value); }
  });

  // ---------- starter form under Rook: two easy picks, then the full quote form ----------
  var mini = document.getElementById('mini-q');
  if (mini) {
    mini.querySelectorAll('select[data-copy-from]').forEach(function (sel) {
      var src = document.getElementById(sel.getAttribute('data-copy-from'));
      [].forEach.call(src.options, function (o) { sel.appendChild(o.cloneNode(true)); });
    });
    mini.addEventListener('submit', function (e) {
      e.preventDefault();
      var cov = mini.elements.coverage.value, st = mini.elements.state.value;
      form.setAttribute('data-source', 'homepage-quote');
      if (cov) form.querySelector('[name="coverage"]').value = cov;
      if (st) form.querySelector('[name="state"]').value = st;
      RookQuote.track('quote', 'Started the quote form from “Prefer a form?”' + (cov || st ? ' (' + [cov && mini.elements.coverage.selectedOptions[0].text, st].filter(Boolean).join(', ') + ')' : ''));
      quiz.show(0);
      openQuote(true, false);
    });
  }

  // ---------- "Ask Rook" buttons: jump to the chat and make it glow ----------
  var chatBox = document.getElementById('chat');
  // On phones Rook starts folded behind one button; opening it unfolds the chat in place.
  var heroEl = document.querySelector('.hero-x');
  function openRook() {
    if (heroEl.classList.contains('rook-open')) return false;
    heroEl.classList.add('rook-open');
    return true;
  }
  var mStart = document.getElementById('m-start');
  if (mStart) mStart.addEventListener('click', function () {
    RookQuote.track('click', 'Tapped “Get my estimate with Rook”');
    openRook();
    chatBox.scrollIntoView({ behavior: behavior, block: 'start' });
    var first = opts.querySelector('.opt'); if (first) first.focus({ preventScroll: true });
  });

  function goToRook() {
    openRook();
    chatBox.scrollIntoView({ behavior: behavior, block: 'start' });
    chatBox.classList.remove('glow'); void chatBox.offsetWidth; chatBox.classList.add('glow');
    var first = opts.querySelector('.opt'); if (first) first.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-ask-rook]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); RookQuote.track('click', 'Clicked “Ask Rook”'); goToRook(); });
  });
  if (location.hash === '#chat') setTimeout(goToRook, 300);
  // Floating "Ask Rook" button once the chat has scrolled out of view (desktop only, via CSS).
  var fab = document.querySelector('.fab');
  if (fab && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { fab.hidden = es[0].isIntersecting || es[0].boundingClientRect.top > 0; }, { threshold: 0 }).observe(chatBox);
  }

  // ---------- bottom of the page: the first question as quick taps ----------
  var ctaOpts = document.getElementById('cta-opts');
  R.QUESTIONS[0].options.forEach(function (o) {
    var b = el(ctaOpts, 'button', o[1], 'opt'); b.type = 'button';
    b.addEventListener('click', function () {
      start();
      document.getElementById('chat').scrollIntoView({ behavior: behavior, block: 'start' });
      choose(R.QUESTIONS[0], o);
    });
  });
})();
