// /api/admin: server-side helpers for the CRM dashboard. The logic lives in api/_handlers/admin.js.
const { toVercel } = require('./_lib/vercel.js');
module.exports = toVercel(require('./_handlers/admin.js').handler);
