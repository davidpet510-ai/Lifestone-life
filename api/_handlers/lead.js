/*
 * POST /api/lead
 * Saves every lead to the Rook Life CRM (Supabase) and alerts the admins.
 *
 *   { action: 'create', source, lead: {...}, consent: {agreed, at, version, text}, utm, page, hp, talkToAgent, status, bestTime, review }
 *     → creates a lead, returns { ok, itemId, token }
 *   { action: 'update', itemId, token, bestTime }
 *     → updates that lead (the token proves the browser created it)
 *
 * `hp` is a hidden honeypot field: real people never fill it, so anything in it is treated as spam.
 * Every lead goes to a licensed agent. No health answers are collected.
 */
const C = require('../_lib/common.js');
const db = require('../_lib/db.js');
const alerts = require('../_lib/alerts.js');

const TYPES = { term: 'Term', universal: 'Universal life', not_sure: 'Not sure' };
const AGENT_SOURCES = ['agent-callback', 'policy-review'];

exports.handler = async (event) => {
  const { body, error } = C.parseBody(event);
  if (error) return error;

  // Spam: answer like a success so bots learn nothing, but save nothing.
  if (body.hp) return C.json(200, { ok: true });

  try {
    if (body.action === 'update') return await update(body);
    if (body.action === 'create') return await create(body);
    return C.json(400, { ok: false, error: 'Unknown action' });
  } catch (e) {
    console.error('lead function error:', e.code || '', e.message);
    return C.json(e.code === 'CONFIG' ? 500 : 502, { ok: false, error: 'Could not save right now' });
  }
};

async function create(body) {
  const l = body.lead || {};
  const source = C.clean(body.source, 60) || 'unknown';
  const firstName = C.clean(l.firstName, 80);
  const lastName = C.clean(l.lastName, 80);
  const email = C.clean(l.email, 200).toLowerCase();
  const phone = C.phone11(l.phone);
  const state = C.US_STATES.includes(String(l.state || '').toUpperCase()) ? String(l.state).toUpperCase() : '';
  const consent = C.consentFields(body.consent);
  const emailRequired = !AGENT_SOURCES.includes(source);

  const problems = [];
  if (!firstName || !lastName) problems.push('name');
  if (!phone) problems.push('phone');
  if ((emailRequired && !email) || (email && !C.isEmail(email))) problems.push('email');
  if (!consent) problems.push('consent');
  if (problems.length) return C.json(400, { ok: false, error: 'Missing or invalid: ' + problems.join(', ') });

  // Only keep a date of birth that gives a believable adult age (a half-typed date can look like age 0).
  const dobIn = C.clean(l.dob, 10);
  const ageFromDob = dobIn ? C.Age.ageFromDob(dobIn) : null;
  const dob = ageFromDob != null && ageFromDob >= 18 && ageFromDob <= 110 ? dobIn : null;
  const age = dob ? ageFromDob : null;
  const coverage = Math.min(Math.max(Number(l.coverage) || 0, 0), 100000000) || null;
  const type = TYPES[l.type] ? l.type : '';

  const utm = {};
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
    const v = C.clean((body.utm || {})[k], 200);
    if (v) utm[k] = v;
  }
  const details = {};
  for (const k of ['gclid', 'fbclid']) { const v = C.clean((body.utm || {})[k], 300); if (v) details[k] = v; }
  if (body.page) details.page = C.clean(body.page, 200);
  // How they first found the site: the referring site and the page they landed on.
  const visit = body.visit && typeof body.visit === 'object' ? body.visit : {};
  const referrer = C.clean(visit.ref, 300);
  if (/^https?:\/\//i.test(referrer)) details.referrer = referrer;
  if (visit.landing) details.landing = C.clean(visit.landing, 300);
  if (Number(visit.at) > 0 && Number(visit.at) <= Date.now()) details.first_visit = new Date(Number(visit.at)).toISOString();
  if (body.startedIn) details.started_in = C.clean(body.startedIn, 60);
  // What they told Rook and what Rook suggested (multiple-choice answers only; typed words are never sent).
  const rook = cleanRook(body.rook);
  if (rook) details.rook = rook;
  // What they did on the site before asking (pages, Rook steps, FAQ opened, phone tapped...).
  const journey = cleanJourney(body.journey);
  if (journey.length) details.journey = journey;
  if (body.review && typeof body.review === 'object') {
    details.review = {};
    for (const [k, v] of Object.entries(body.review).slice(0, 12)) details.review[C.clean(k, 30)] = C.clean(String(v), 120);
  }

  // Their plans from the quote form: how soon they want coverage and a comfortable monthly budget.
  const TIMELINE = { asap: 'As soon as possible', month: 'Within a month', researching: 'Just researching' };
  const BUDGET = { u50: 'Under $50/mo', '50_100': '$50–100/mo', '100_200': '$100–200/mo', '200p': '$200+/mo', not_sure: 'Not sure' };
  const plans = {};
  if (TIMELINE[l.timeline]) plans.timeline = TIMELINE[l.timeline];
  if (BUDGET[l.budget]) plans.budget = BUDGET[l.budget];
  if (Object.keys(plans).length) details.plans = plans;
  const temperature = { asap: 'hot', month: 'warm', researching: 'cold' }[l.timeline] || '';

  const lead = await db.insertLead(Object.assign({
    first_name: firstName,
    last_name: lastName,
    email,
    phone,
    state,
    dob,
    age,
    coverage,
    coverage_label: C.clean(l.coverageLabel, 60),
    coverage_type: TYPES[type] || '',
    goal: C.clean(l.goalLabel, 100),
    interest: C.clean(l.interest, 60),
    replacing: l.replacing === 'yes' ? 'Yes' : l.replacing === 'no' ? 'No' : '',
    path: 'agent',
    status: 'new',
    source,
    best_time: C.clean(body.bestTime, 60),
    temperature,
    utm,
    details
  }, consent));

  await db.addEvent(lead.id, 'created', null, { source });
  console.log('lead created', { id: lead.id, source });
  await alerts.newLead(await db.activeAdmins(), lead);
  return C.json(200, { ok: true, itemId: lead.id, token: C.sign(lead.id) });
}

function cleanRook(r) {
  if (!r || typeof r !== 'object') return null;
  const num = (n) => Math.min(Math.max(Math.round(Number(n) || 0), 0), 100000000);
  const sug = r.suggestion && typeof r.suggestion === 'object' ? r.suggestion : null;
  const out = {
    answers: (Array.isArray(r.answers) ? r.answers : []).slice(0, 10)
      .map((x) => ({ q: C.clean(x && x.q, 80), a: C.clean(x && x.a, 80) })).filter((x) => x.q && x.a),
    suggestion: sug ? {
      coverage_low: num(sug.coverage_low), coverage_high: num(sug.coverage_high),
      product_label: C.clean(sug.product_label, 40),
      reasons: (Array.isArray(sug.reasons) ? sug.reasons : []).slice(0, 3).map((x) => C.clean(x, 80)).filter(Boolean)
    } : null,
    note: C.clean(r.note, 600),
    ai: r.ai === true,
    typed: r.typed === true
  };
  return out.answers.length || out.suggestion ? out : null;
}

function cleanJourney(list) {
  if (!Array.isArray(list)) return [];
  const now = Date.now();
  return list.slice(-60).map((x) => {
    const t = Number(x && x.t);
    if (!(t > now - 31 * 86400000 && t <= now + 60000)) return null;
    const e = C.clean(x.e, 20), d = C.clean(x.d, 140);
    return e && d ? { at: new Date(t).toISOString(), e, d } : null;
  }).filter(Boolean);
}

async function update(body) {
  if (!C.verify(body.itemId, body.token)) return C.json(403, { ok: false, error: 'Not allowed' });
  const before = await db.getLead(body.itemId);
  if (!before) return C.json(404, { ok: false, error: 'Not found' });

  const bestTime = C.clean(body.bestTime, 60);
  if (!bestTime) return C.json(200, { ok: true });

  const lead = await db.updateLead(body.itemId, { best_time: bestTime });
  await db.addEvent(lead.id, 'update', 'Best time to call: ' + bestTime, {});
  console.log('lead updated', { id: lead.id, keys: ['best_time'] });
  return C.json(200, { ok: true });
}
