// /api/task-reminders: run every 15 minutes by Vercel Cron (see vercel.json).
// Vercel sends "Authorization: Bearer <CRON_SECRET>" with each scheduled run; anyone else is turned away,
// so the reminders can't be set off from outside. The logic lives in api/_handlers/task-reminders.js.
const { toVercel } = require('./_lib/vercel.js');
const run = toVercel(require('./_handlers/task-reminders.js').handler);

module.exports = async function (req, res) {
  const secret = process.env.CRON_SECRET;
  if (!secret || (req.headers || {}).authorization !== 'Bearer ' + secret) {
    res.statusCode = 401;
    return res.end('unauthorized');
  }
  return run(req, res);
};
