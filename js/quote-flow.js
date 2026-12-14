/*
 * Rook Life quote flow (browser side).
 * - Runs any quiz form marked with data-lq-steps (homepage hero card and the quote section)
 * - Validates each step, then sends everyone to the "an agent will call you" page
 * - Saves every lead through the "lead" server function (/api/lead) before moving on
 * - Remembers UTM parameters, how the visitor first found the site (referring site and
 *   landing page), and retries leads that failed to send
 * Needs config/age.js loaded first.
 */
(function () {
  var LEAD_URL = '/api/lead';
  var CONSENT_VERSION = '2026-12-09';
  var CONSENT_TEXT = 'By checking this box, I agree to be contacted by Rook Life and its licensed agents at the number provided, including by calls and texts that may use automated technology. Consent is not a condition of purchase. Msg & data rates may apply. Reply STOP to opt out.';
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];

  // ---------- small storage helpers (storage can be blocked, so never throw) ----------
  function read(store, key) { try { return JSON.parse(window[store].getItem(key)); } catch (e) { return null; } }
  function write(store, key, val) { try { window[store].setItem(key, JSON.stringify(val)); } catch (e) {} }
  function drop(store, key) { try { window[store].removeItem(key); } catch (e) {} }

  // ---------- privacy choice (the banner at the bottom of every page) ----------
  // "Accept" or "Decline" is remembered in this browser. Declining stops the optional activity history
  // (pages viewed, first visit) and clears what was kept. What a form needs to work is not affected.
  var CHOICE_KEY = 'rl_privacy';
  function choice() { var c = read('localStorage', CHOICE_KEY); return c && c.v ? c.v : ''; }
  function declined() { return choice() === 'declined'; }
  function setChoice(v) {
    write('localStorage', CHOICE_KEY, { v: v, at: Date.now() });
    if (v === 'declined') { drop('localStorage', 'lq_journey'); drop('localStorage', 'lq_visit'); }
  }
  function privacyBanner(force) {
    if (!force && choice()) return;
    if (document.getElementById('rl-privacy')) return;
    if (!document.getElementById('rl-privacy-css')) {
      var st = document.createElement('style');
      st.id = 'rl-privacy-css';
      st.textContent =
        '.rl-privacy{position:fixed;left:20px;bottom:20px;z-index:60;max-width:420px;background:#fff;color:#55606F;border:1px solid #E6E9EF;border-radius:16px;box-shadow:0 18px 50px rgba(15,26,43,.18);padding:18px 20px;font:14px/1.55 "Plus Jakarta Sans",system-ui,sans-serif;animation:rlpIn .35s ease both}' +
        '.rl-privacy b{display:block;color:#0F1A2B;font-size:15px;margin-bottom:4px}' +
        '.rl-privacy a{color:#0F1A2B;font-weight:600;border-bottom:1px solid #F2A541;text-decoration:none}' +
        '.rl-privacy .rlp-b{display:flex;gap:10px;margin-top:14px}' +
        '.rl-privacy button{flex:1;font:600 14px "Plus Jakarta Sans",system-ui,sans-serif;border-radius:999px;padding:10px 16px;cursor:pointer}' +
        '.rl-privacy .rlp-ok{background:#14263F;color:#fff;border:1px solid #14263F}.rl-privacy .rlp-ok:hover{background:#0F1A2B}' +
        '.rl-privacy .rlp-no{background:#fff;color:#0F1A2B;border:1px solid #D5DAE2}.rl-privacy .rlp-no:hover{border-color:#0F1A2B}' +
        '@keyframes rlpIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}' +
        '@media(max-width:820px){.rl-privacy{left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));max-width:none;padding:16px}}' +
        '@media(prefers-reduced-motion:reduce){.rl-privacy{animation:none}}';
      document.head.appendChild(st);
    }
    var box = document.createElement('div');
    box.id = 'rl-privacy';
    box.className = 'rl-privacy';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Privacy notice');
    box.innerHTML = '<b>Your privacy</b>We use cookies and similar technology to run this site, remember your progress, and understand which pages help people. Read our <a href="/privacy.html">Privacy Policy</a>.' +
      '<div class="rlp-b"><button type="button" class="rlp-no">Decline</button><button type="button" class="rlp-ok">Accept</button></div>';
    box.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b) return;
      setChoice(b.className.indexOf('rlp-ok') > -1 ? 'accepted' : 'declined');
      box.remove();
    });
    document.body.appendChild(box);
  }
  function startPrivacy() {
    privacyBanner(false);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-privacy-choices]');
      if (!a) return;
      e.preventDefault();
      privacyBanner(true);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startPrivacy); else startPrivacy();

  // ---------- UTM capture (latest campaign wins, kept for the visit) ----------
  function captureUtm() {
    var q = new URLSearchParams(location.search), found = {};
    UTM_KEYS.forEach(function (k) { if (q.get(k)) found[k] = q.get(k).slice(0, 200); });
    if (Object.keys(found).length) write('sessionStorage', 'lq_utm', found);
  }
  function getUtm() { return read('sessionStorage', 'lq_utm') || {}; }

  // ---------- first visit: which site sent them and where they landed (kept 90 days in this browser) ----------
  var VISIT_DAYS = 90;
  function captureVisit() {
    if (declined()) return;
    var v = read('localStorage', 'lq_visit');
    if (v && v.at && Date.now() - v.at < VISIT_DAYS * 86400000) return;
    var ref = '';
    try { var r = new URL(document.referrer); if (r.hostname && r.hostname !== location.hostname) ref = r.origin + r.pathname; } catch (e) { /* no referrer */ }
    write('localStorage', 'lq_visit', { ref: ref.slice(0, 300), landing: (location.pathname + location.search).slice(0, 300), at: Date.now() });
  }
  function getVisit() { return read('localStorage', 'lq_visit') || {}; }

  // ---------- what the visitor did on the site ----------
  // A short activity list (pages, Rook answers, FAQ opened, phone tapped...) kept 30 days in this
  // browser and sent along with their request, so the agent can see it in the CRM. No typed text,
  // health details or form contents go in here.
  var J_KEY = 'lq_journey', J_MAX = 60, J_DAYS = 30;
  function getJourney() {
    var cutoff = Date.now() - J_DAYS * 86400000;
    return (read('localStorage', J_KEY) || []).filter(function (x) { return x && x.t > cutoff; });
  }
  function track(e, d) {
    if (declined()) return;
    var j = getJourney(), last = j[j.length - 1];
    d = String(d || '').slice(0, 140);
    if (last && last.e === e && last.d === d && Date.now() - last.t < 3000) return; // ignore double clicks
    j.push({ t: Date.now(), e: String(e).slice(0, 20), d: d });
    write('localStorage', J_KEY, j.slice(-J_MAX));
  }
  // What Rook asked, what they answered, and what Rook suggested (for this visit).
  function getRook() { return read('sessionStorage', 'lq_rook'); }
  function setRook(v) { write('sessionStorage', 'lq_rook', v); }

  // ---------- sending ----------
  function post(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.ok === false) throw new Error(j.error || 'HTTP ' + r.status); return j; }); });
  }
  // A few broad facts from their request (age, family, mortgage, replacing) kept for this visit only, so the
  // thank-you page can suggest the free tools that fit their life. No contact or health details.
  function rememberFit(body) {
    try {
      var l = body.lead || {}, r = body.rook || {}, a = {};
      (r.answers || []).forEach(function (x) { if (x && x.q) a[x.q] = x.a; });
      var age = l.dob && window.RookAge && RookAge.ageFromDob ? RookAge.ageFromDob(l.dob) : null;
      write('sessionStorage', 'lq_fit', { age: age, ageBand: a['Age'] || '', family: a['Who counts on them'] || '',
        home: a['Has a mortgage'] || '', replacing: l.replacing || '', source: body.source || '' });
    } catch (e) {}
  }
  // Tries twice; if it still fails, keeps the lead in this browser and retries on the next page load.
  function sendLead(body, url) {
    url = url || LEAD_URL;
    body.utm = body.utm || getUtm();
    body.page = body.page || location.pathname;
    body.visit = body.visit || getVisit();
    if (body.action === 'create') {
      body.journey = body.journey || getJourney();
      body.rook = body.rook || getRook() || undefined;
    }
    return post(url, body).catch(function () { return post(url, body); }).then(function (res) {
      // Sent: start a fresh activity list, so a later request from this browser only shows what's new.
      if (body.action === 'create') { rememberFit(body); drop('localStorage', J_KEY); drop('sessionStorage', 'lq_rook'); }
      return res;
    }).catch(function () {
      var q = read('localStorage', 'lq_queue') || [];
      q.push({ url: url, body: body, at: Date.now() });
      write('localStorage', 'lq_queue', q.slice(-20));
      return null;
    });
  }
  function flushQueue() {
    var q = read('localStorage', 'lq_queue') || [];
    if (!q.length) return;
    drop('localStorage', 'lq_queue');
    q.forEach(function (item) {
      post(item.url, item.body).catch(function () {
        var again = read('localStorage', 'lq_queue') || [];
        again.push(item); write('localStorage', 'lq_queue', again.slice(-20));
      });
    });
  }
  // For page exits: keeps going after the page closes.
  function beacon(body, url) {
    url = url || LEAD_URL;
    body.utm = body.utm || getUtm();
    body.page = body.page || location.pathname;
    body.visit = body.visit || getVisit();
    var data = JSON.stringify(body);
    if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([data], { type: 'application/json' }))) return;
    try { fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: data, keepalive: true }); } catch (e) {}
  }

  function consentRecord() { return { agreed: true, at: new Date().toISOString(), version: CONSENT_VERSION, text: CONSENT_TEXT }; }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function validPhone(s) { var d = digits(s); return d.length === 10 || (d.length === 11 && d[0] === '1'); }
  function validEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim()); }

  // ---------- quiz ----------
  function initQuiz(form, opts) {
    opts = opts || {};
    var Age = window.RookAge;
    var steps = [].slice.call(form.querySelectorAll('[data-lq-step]'));
    var current = 0, sending = false;

    // Choice buttons write into a hidden input with the same name.
    form.querySelectorAll('[data-lq-choice]').forEach(function (group) {
      var name = group.getAttribute('data-lq-choice');
      var input = form.querySelector('input[type="hidden"][name="' + name + '"]');
      if (!input) { input = document.createElement('input'); input.type = 'hidden'; input.name = name; group.appendChild(input); }
      group.querySelectorAll('[data-value]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', function (e) {
          group.querySelectorAll('[data-value]').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
          btn.setAttribute('aria-pressed', 'true');
          input.value = btn.getAttribute('data-value');
          input.setAttribute('data-label', btn.textContent.trim());
          var step = btn.closest('[data-lq-step]'), i = steps.indexOf(step);
          clearError(step);
          if (e.isTrusted && step.hasAttribute('data-lq-auto') && i < steps.length - 1 && !problem(step)) {
            setTimeout(function () { if (current === i) show(i + 1); }, 320);
          }
        });
      });
    });

    function errorBox(step) { return step.querySelector('[data-lq-error]'); }
    function clearError(step) { var b = errorBox(step); if (b) b.style.display = 'none'; step.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); }); }
    function fail(step, field, msg) {
      var b = errorBox(step); if (b) { b.textContent = msg; b.style.display = 'block'; }
      if (field) { field.setAttribute('aria-invalid', 'true'); if (field.focus && field.type !== 'hidden') field.focus(); }
      return msg;
    }
    // Returns an error message for the step, or '' when it is complete.
    function problem(step, report) {
      var groups = step.querySelectorAll('[data-lq-choice][data-required]');
      for (var g = 0; g < groups.length; g++) {
        var hidden = form.querySelector('input[type="hidden"][name="' + groups[g].getAttribute('data-lq-choice') + '"]');
        if (!hidden || !hidden.value) return report ? fail(step, null, groups[g].getAttribute('data-msg') || 'Please choose one to continue.') : 'x';
      }
      var fields = step.querySelectorAll('input:not([type="hidden"]):not([data-hp]), select');
      for (var f = 0; f < fields.length; f++) {
        var el = fields[f], v = (el.value || '').trim(), msg = '';
        if (el.type === 'checkbox') { if (el.required && !el.checked) msg = el.getAttribute('data-msg') || 'Please check the box to continue.'; }
        else if (el.required && !v) msg = el.getAttribute('data-msg') || 'Please fill in this field.';
        else if (v && el.type === 'email' && !validEmail(v)) msg = 'Please enter a valid email address.';
        else if (v && el.name === 'phone' && !validPhone(v)) msg = 'Please enter a 10-digit phone number.';
        else if (v && el.name === 'dob') {
          var age = Age.ageFromDob(v);
          if (age == null || age < 0 || age > 110) msg = 'Please enter a valid date of birth.';
          else if (age < 18) msg = 'You must be at least 18 to get a quote.';
        }
        else if (v && el.pattern && !new RegExp('^(?:' + el.pattern + ')$').test(v)) msg = el.getAttribute('data-msg-format') || 'Please check this field.';
        else if (v && el.type === 'number' && ((el.min !== '' && Number(v) < Number(el.min)) || (el.max !== '' && Number(v) > Number(el.max)))) msg = el.getAttribute('data-msg-format') || 'Please check this number.';
        else if (v && el.type === 'date' && el.name !== 'dob' && ((el.min && v < el.min) || (el.max && v > el.max))) msg = el.getAttribute('data-msg-format') || 'Please choose a date in the allowed range.';
        if (msg) return report ? fail(step, el, msg) : msg;
      }
      return '';
    }

    function show(i, initial) {
      current = i;
      steps.forEach(function (s, k) { s.hidden = k !== i; });
      if (opts.onStep) opts.onStep(i, steps.length);
      var h = steps[i].querySelector('[data-lq-focus]');
      if (h && !initial) h.focus({ preventScroll: true });
      if (opts.scrollTo) opts.scrollTo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function answers() {
      var out = {}, fd = new FormData(form);
      fd.forEach(function (v, k) { if (typeof v === 'string') out[k] = v.trim(); });
      form.querySelectorAll('input[type="hidden"][data-label]').forEach(function (h) { out[h.name + '_label'] = h.getAttribute('data-label'); });
      form.querySelectorAll('select[name]').forEach(function (s) { if (s.selectedIndex > 0) out[s.name + '_label'] = s.options[s.selectedIndex].text; });
      return out;
    }

    // Saves what we have so far, for the "talk to someone" page.
    function savePartial() {
      var a = answers(); delete a.consent; delete a.website;
      a.source = form.getAttribute('data-source') || 'unknown';
      write('sessionStorage', 'lq_partial', a);
    }

    form.querySelectorAll('[data-lq-next]').forEach(function (b) {
      b.addEventListener('click', function () { var s = steps[current]; clearError(s); if (!problem(s, true)) show(current + 1); });
    });
    form.querySelectorAll('[data-lq-back]').forEach(function (b) {
      b.addEventListener('click', function () { if (current > 0) show(current - 1); });
    });
    form.querySelectorAll('[data-lq-talk]').forEach(function (a) { a.addEventListener('click', savePartial); });
    form.addEventListener('input', function (e) { var s = e.target.closest('[data-lq-step]'); if (s) clearError(s); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      for (var i = 0; i < steps.length; i++) { clearError(steps[i]); if (problem(steps[i])) { show(i); problem(steps[i], true); return; } }
      var a = answers();
      var btn0 = form.querySelector('[type="submit"]'), label0 = btn0 ? btn0.innerHTML : '';
      // Pages like agent-callback.html handle their own submit; return false from onSubmit to re-enable the form.
      if (opts.onSubmit) {
        sending = true; if (btn0) { btn0.disabled = true; btn0.textContent = 'Sending…'; }
        Promise.resolve(opts.onSubmit(a)).catch(function () { return false; }).then(function (ok) {
          if (ok === false) { sending = false; if (btn0) { btn0.disabled = false; btn0.innerHTML = label0; } }
        });
        return;
      }
      var lead = {
        firstName: a.first_name, lastName: a.last_name, email: a.email, phone: a.phone,
        state: a.state, dob: a.dob, coverage: Number(a.coverage) || null, coverageLabel: a.coverage_label,
        type: a.type, typeLabel: a.type_label, goal: a.goal, goalLabel: a.goal_label,
        replacing: a.replacing, interest: a.interest || '',
        timeline: a.timeline || '', budget: a.budget || ''
      };
      var consent = consentRecord();
      var btn = form.querySelector('[type="submit"]'), label = btn ? btn.innerHTML : '';
      sending = true; if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

      sendLead({ action: 'create', source: form.getAttribute('data-source') || 'homepage', lead: lead, consent: consent, hp: (form.querySelector('[data-hp]') || {}).value || '' })
        .then(function (res) {
          write('sessionStorage', 'lq_lead', {
            itemId: res && res.itemId, token: res && res.token, source: form.getAttribute('data-source'),
            firstName: lead.firstName, lastName: lead.lastName, email: lead.email, phone: lead.phone, state: lead.state,
            dob: lead.dob, coverage: lead.coverage, coverageLabel: lead.coverageLabel, type: lead.type, typeLabel: lead.typeLabel, consent: consent
          });
          drop('sessionStorage', 'lq_partial');
          location.href = 'agent-callback.html';
        })
        .catch(function () { sending = false; if (btn) { btn.disabled = false; btn.innerHTML = label; } });
    });

    var api = {
      show: show,
      set: function (name, value) {
        var group = form.querySelector('[data-lq-choice="' + name + '"]');
        if (group) { var b = group.querySelector('[data-value="' + value + '"]'); if (b) b.click(); return; }
        var field = form.querySelector('[name="' + name + '"]'); if (field) field.value = value;
      },
      // Opens the first step that still needs an answer.
      goToFirstIncomplete: function () { for (var i = 0; i < steps.length; i++) { if (problem(steps[i])) { show(i); return; } } show(steps.length - 1); }
    };
    form.lq = api;
    show(0, true);
    return api;
  }

  captureUtm();
  captureVisit();
  // Every page view, plus a few clicks worth knowing about.
  track('page', /^\/(index\.html)?$/.test(location.pathname) ? 'Homepage' : (document.title || location.pathname).replace(/\s+[–-]\s+Rook Life$/, ''));
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"], [data-track]');
    if (!a) return;
    if (a.hasAttribute('data-track')) track('click', a.getAttribute('data-track'));
    else track('call', 'Tapped the phone number');
  });
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d.tagName === 'DETAILS' && d.open) { var sm = d.querySelector('summary'); if (sm) track('faq', 'Opened FAQ: ' + sm.textContent.trim()); }
  }, true);
  flushQueue();

  window.RookQuote = {
    initQuiz: initQuiz, sendLead: sendLead, beacon: beacon, flushQueue: flushQueue,
    getLead: function () { return read('sessionStorage', 'lq_lead'); },
    setLead: function (v) { write('sessionStorage', 'lq_lead', v); },
    getPartial: function () { return read('sessionStorage', 'lq_partial'); },
    track: track, getRook: getRook, setRook: setRook, getFit: function () { return read('sessionStorage', 'lq_fit'); },
    consentRecord: consentRecord, CONSENT_TEXT: CONSENT_TEXT,
    validPhone: validPhone, validEmail: validEmail
  };
})();
