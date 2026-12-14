/*
 * Email and text alerts to the team. Both are optional: if the env vars aren't set, that
 * channel is skipped. Alerts never block saving a lead, and never include health details.
 *
 *   Email (Resend):  RESEND_API_KEY, ALERT_FROM_EMAIL  e.g. "Rook Life Leads <leads@rooklife.com>"
 *   Text (Quo):      QUO_API_KEY, QUO_FROM_NUMBER  e.g. +17542000500 (texts come from that Quo number)
 *   Text (Twilio):   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER  (used only if Quo isn't set up)
 *   Slack:           SLACK_LEAD_WEBHOOK_URL  an incoming-webhook URL for the channel that gets new-lead posts
 *
 * New leads are also saved as contacts in Quo (QUO_API_KEY), so their name shows when they call or you call them.
 */
const { siteUrl, digits } = require('./common.js');

const money = (n) => (n ? '$' + Number(n).toLocaleString('en-US') : '');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prettyPhone = (p) => { const d = digits(p).replace(/^1(?=\d{10}$)/, ''); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : p; };
const leadLink = (lead) => siteUrl() + '/admin/#/lead/' + lead.id;

function toE164(p) {
  const d = digits(p);
  if (d.length === 10) return '+1' + d;
  if (d.length === 11 && d[0] === '1') return '+' + d;
  return String(p || '').startsWith('+') && d.length >= 11 ? '+' + d : null;
}

async function sendEmail(to, subject, text, html) {
  const key = process.env.RESEND_API_KEY, from = process.env.ALERT_FROM_EMAIL;
  if (!key || !from || !to) return;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, text, html })
  });
  if (!res.ok) throw new Error('Resend HTTP ' + res.status);
}

// Quo (formerly OpenPhone) public API. The key goes in the Authorization header as-is.
const QUO_BASES = [process.env.QUO_API_BASE || 'https://api.openphone.com', 'https://api.quo.com'];
async function quo(path, payload) {
  const key = process.env.QUO_API_KEY;
  if (!key) return null;
  let last;
  for (const base of QUO_BASES) {
    try {
      const res = await fetch(base.replace(/\/$/, '') + path, {
        method: 'POST',
        headers: { Authorization: key, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return true;
      // Keep Quo's short reason (no phone numbers or message text) so failures can be fixed.
      let why = '';
      try { const j = await res.json(); why = String(j.message || j.title || j.code || (j.errors && j.errors[0] && (j.errors[0].message || j.errors[0].code)) || '').replace(/\+?\d[\d\s().-]{6,}/g, '[number]').slice(0, 160); } catch (e) { /* not JSON */ }
      last = new Error('Quo HTTP ' + res.status + ' on ' + path + (why ? ': ' + why : ''));
      if (res.status !== 404) break;   // only a missing endpoint is worth trying the other address
    } catch (e) { last = e; }
  }
  throw last;
}

async function sendSms(to, body) {
  const number = toE164(to);
  if (!number) return;
  if (process.env.QUO_API_KEY && process.env.QUO_FROM_NUMBER) {
    await quo('/v1/messages', { content: body.slice(0, 1500), from: toE164(process.env.QUO_FROM_NUMBER), to: [number] });
    return;
  }
  const sid = process.env.TWILIO_ACCOUNT_SID, token = process.env.TWILIO_AUTH_TOKEN, from = process.env.TWILIO_FROM_NUMBER;
  if (!sid || !token || !from) return;
  const res = await fetch('https://api.twilio.com/2010-04-01/Accounts/' + encodeURIComponent(sid) + '/Messages.json', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(sid + ':' + token).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ To: number, From: from, Body: body }).toString()
  });
  if (!res.ok) throw new Error('Twilio HTTP ' + res.status);
}

function summaryLines(lead) {
  return [
    ['Name', lead.first_name + ' ' + lead.last_name],
    ['Phone', prettyPhone(lead.phone)],
    ['Email', lead.email],
    ['State', lead.state],
    ['Age', lead.age],
    ['Coverage', [money(lead.coverage) || lead.coverage_label, lead.coverage_type].filter(Boolean).join(' · ')],
    ['Best time', lead.best_time],
    ['Source', lead.source]
  ].filter(([, v]) => v !== '' && v != null);
}

function emailBody(intro, lead) {
  const rows = summaryLines(lead);
  const text = intro + '\n\n' + rows.map(([k, v]) => k + ': ' + v).join('\n') + '\n\nOpen the lead: ' + leadLink(lead);
  const html = '<div style="font-family:Arial,sans-serif;font-size:15px;color:#0F1A2B">' +
    '<p style="margin:0 0 14px">' + esc(intro) + '</p>' +
    '<table style="border-collapse:collapse">' + rows.map(([k, v]) =>
      '<tr><td style="padding:4px 14px 4px 0;color:#5D6878">' + esc(k) + '</td><td style="padding:4px 0;font-weight:bold">' + esc(v) + '</td></tr>').join('') + '</table>' +
    '<p style="margin:20px 0 0"><a href="' + esc(leadLink(lead)) + '" style="background:#14263F;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Open in Rook Life CRM</a></p></div>';
  return { text, html };
}

// Sends to every recipient on the channels they turned on. Never throws.
async function notify(recipients, subject, intro, smsText, lead) {
  const { text, html } = emailBody(intro, lead);
  const jobs = [];
  for (const r of recipients) {
    if (!r || !r.active) continue;
    if (r.alert_email && r.email) jobs.push(sendEmail(r.email, subject, text, html));
    if (r.alert_sms && r.phone) jobs.push(sendSms(r.phone, smsText + ' ' + leadLink(lead)));
  }
  const results = await Promise.allSettled(jobs);
  results.filter((x) => x.status === 'rejected').forEach((x) => console.error('alert failed:', x.reason && x.reason.message));
}

// One short line about what they want, for texts and Slack. Never health details.
function leadLine(lead) {
  const d = lead.details || {}, plans = d.plans || {};
  const want = [money(lead.coverage) || lead.coverage_label, lead.coverage_type].filter(Boolean).join(' ');
  const temp = { hot: 'HOT', warm: 'Warm', cold: 'Cold' }[lead.temperature] || '';
  return [temp, lead.state, want, plans.timeline ? 'wants coverage ' + plans.timeline.toLowerCase() : ''].filter(Boolean).join(' · ');
}

function newLead(recipients, lead) {
  const who = lead.first_name + ' ' + String(lead.last_name || '').slice(0, 1) + '.';
  const line = leadLine(lead);
  return Promise.allSettled([
    notify(recipients, 'New lead: ' + who, 'New lead from the website. Please call them soon.', 'Rook Life new lead: ' + who + (line ? ' (' + line + ')' : '') + '.', lead),
    postSlack(lead, who, line),
    saveQuoContact(lead)
  ]);
}

// Posts the new lead to Slack as plain text, so the phone notification shows the details.
async function postSlack(lead, who, line) {
  const url = process.env.SLACK_LEAD_WEBHOOK_URL;
  if (!url || !/^https:\/\/hooks\.slack\.com\//.test(url) && !process.env.SLACK_TEST) return;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'New lead: ' + who + (line ? ' · ' + line : '') + '\nOpen in the CRM: ' + leadLink(lead), unfurl_links: false })
    });
    if (!res.ok) throw new Error('Slack HTTP ' + res.status);
  } catch (e) { console.error('slack alert failed:', e.message); }
}

// Adds the lead to Quo's contacts so calls and texts show their name.
async function saveQuoContact(lead) {
  const phone = toE164(lead.phone);
  if (!process.env.QUO_API_KEY || !phone) return;
  const fields = { firstName: lead.first_name, lastName: lead.last_name, company: 'Rook Life lead', phoneNumbers: [{ name: 'Mobile', value: phone }] };
  if (lead.email) fields.emails = [{ name: 'Email', value: lead.email }];
  try {
    await quo('/v1/contacts', { defaultFields: fields, source: 'rooklife-website', externalId: lead.id });
  } catch (e) { console.error('quo contact failed:', e.message); }
}

function assigned(agent, lead) {
  const who = lead.first_name + ' ' + String(lead.last_name || '').slice(0, 1) + '.';
  return notify([agent], 'Lead assigned to you: ' + who, 'This lead was assigned to you.', 'Rook Life: lead assigned to you, ' + who + '.', lead);
}

// Reminder that a task is due. No lead details beyond the first name and last initial.
async function taskReminder(agent, task, lead) {
  if (!agent || !agent.active) return;
  const when = new Date(task.due_at).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: '2-digit' }) + ' ET';
  const who = lead ? ' (' + lead.first_name + ' ' + String(lead.last_name || '').slice(0, 1) + '.)' : '';
  const link = lead ? leadLink(lead) : siteUrl() + '/admin/#/tasks';
  const line = 'Reminder: ' + task.title + who + ', due ' + when + '.';
  const jobs = [];
  if (agent.alert_email && agent.email) {
    jobs.push(sendEmail(agent.email, 'Reminder: ' + task.title + who, line + '\n\nOpen: ' + link,
      '<div style="font-family:Arial,sans-serif;font-size:15px;color:#0F1A2B"><p style="margin:0 0 18px">' + esc(line) + '</p>' +
      '<p style="margin:0"><a href="' + esc(link) + '" style="background:#14263F;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Open in Rook Life CRM</a></p></div>'));
  }
  if (agent.alert_sms && agent.phone) jobs.push(sendSms(agent.phone, 'Rook Life ' + line + ' ' + link));
  const results = await Promise.allSettled(jobs);
  results.filter((x) => x.status === 'rejected').forEach((x) => console.error('reminder failed:', x.reason && x.reason.message));
}

module.exports = { taskReminder, newLead, assigned, toE164 };
