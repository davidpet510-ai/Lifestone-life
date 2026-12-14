/*
 * /api/admin — server-side helpers for the dashboard at /admin.
 *
 *   GET  ?action=config                       public Supabase URL + anon key for the dashboard (safe to expose)
 *   POST { action: 'invite', email, fullName, role }   admins only: emails an invite to a new team member
 *   POST { action: 'notify-assign', leadId }           admins only: alerts the agent a lead was just assigned to
 *   POST { action: 'team-status' }                     admins only: who has finished setting up their account
 *   POST { action: 'resend-invite', userId }           admins only: emails a fresh set-your-password link
 *   POST { action: 'brief', leadId }                   anyone who can see the lead: an AI pre-call brief
 *
 * POST calls must send the dashboard user's login token: Authorization: Bearer <token>.
 * The caller must be an active admin who finished two-step verification (for 'brief': any active
 * team member with two-step verification who is the lead's agent, or an admin).
 */
const C = require('../_lib/common.js');
const db = require('../_lib/db.js');
const alerts = require('../_lib/alerts.js');
const briefs = require('../_lib/brief.js');

exports.handler = async (event) => {
  try {
    if (event.httpMethod === 'GET') {
      if ((event.queryStringParameters || {}).action !== 'config') return C.json(400, { ok: false, error: 'Unknown action' });
      return C.json(200, { ok: true, url: C.env('SUPABASE_URL'), anonKey: C.env('SUPABASE_ANON_KEY') });
    }

    const { body, error } = C.parseBody(event);
    if (error) return error;

    const auth = (event.headers && (event.headers.authorization || event.headers.Authorization)) || '';
    const session = await db.userFromToken(auth.replace(/^Bearer\s+/i, ''));
    if (!session) return C.json(401, { ok: false, error: 'Please sign in again' });
    const me = await db.getProfile(session.user.id);
    if (body.action === 'brief') return await brief(body, me, session);
    if (!me || !me.active || me.role !== 'admin' || session.aal !== 'aal2') return C.json(403, { ok: false, error: 'Admins only' });

    if (body.action === 'invite') return await invite(body, me);
    if (body.action === 'notify-assign') return await notifyAssign(body);
    if (body.action === 'team-status') return await teamStatus();
    if (body.action === 'resend-invite') return await resendInvite(body, me);
    return C.json(400, { ok: false, error: 'Unknown action' });
  } catch (e) {
    console.error('admin function error:', e.code || '', e.message);
    const msg = e.code === 'DB' && e.status === 429 ? 'Too many emails just now. Wait a minute and try again.'
      : e.code === 'DB' && e.status === 422 ? 'That email may already have an account' : 'Something went wrong';
    return C.json(e.code === 'CONFIG' ? 500 : 502, { ok: false, error: msg });
  }
};

async function invite(body, me) {
  const email = C.clean(body.email, 200).toLowerCase();
  const fullName = C.clean(body.fullName, 120);
  const role = body.role === 'admin' ? 'admin' : 'agent';
  if (!C.isEmail(email)) return C.json(400, { ok: false, error: 'Enter a valid email' });

  const user = await db.inviteUser(email, fullName, C.siteUrl() ? C.siteUrl() + '/admin/' : '');
  // The database creates the profile as an agent; promote if asked.
  if (user && user.id && role === 'admin') await db.updateProfile(user.id, { role: 'admin' });
  console.log('team invite sent', { by: me.id, role });
  return C.json(200, { ok: true });
}

async function notifyAssign(body) {
  if (!C.UUID.test(String(body.leadId || ''))) return C.json(400, { ok: false, error: 'Bad lead' });
  const lead = await db.getLead(body.leadId);
  if (!lead || !lead.assigned_to) return C.json(200, { ok: true });
  const agent = await db.getProfile(lead.assigned_to);
  await alerts.assigned(agent, lead);
  return C.json(200, { ok: true });
}

async function teamStatus() {
  const users = await db.authUsers();
  const status = {};
  for (const u of users) {
    status[u.id] = { signedIn: !!u.last_sign_in_at, lastSignIn: u.last_sign_in_at || null, invitedAt: u.invited_at || null };
  }
  return C.json(200, { ok: true, status });
}

async function resendInvite(body, me) {
  if (!C.UUID.test(String(body.userId || ''))) return C.json(400, { ok: false, error: 'Bad user' });
  const person = await db.getProfile(body.userId);
  if (!person || !person.active) return C.json(400, { ok: false, error: 'That account is turned off' });
  await db.sendSetupLink(person.email, C.siteUrl() ? C.siteUrl() + '/admin/' : '');
  console.log('setup link resent', { by: me.id, to: person.id });
  return C.json(200, { ok: true });
}

// Pre-call brief. Only the lead's own agent or an admin can ask for it.
async function brief(body, me, session) {
  if (!me || !me.active || session.aal !== 'aal2') return C.json(403, { ok: false, error: 'Please sign in again' });
  if (!C.UUID.test(String(body.leadId || ''))) return C.json(400, { ok: false, error: 'Bad lead' });
  const lead = await db.getLead(body.leadId);
  if (!lead || (me.role !== 'admin' && lead.assigned_to !== me.id)) return C.json(404, { ok: false, error: 'Lead not found' });
  const events = await db.leadActivity(lead.id);
  try {
    const out = await briefs.write(lead, events);
    return C.json(200, { ok: true, brief: out });
  } catch (e) {
    console.error('brief failed:', e.code || '', e.status || '', e.message);
    return C.json(200, { ok: false, error: e.code === 'NOKEY' ? 'The AI key isn’t set up yet.' : 'Couldn’t write the brief just now. Try again in a minute.' });
  }
}
