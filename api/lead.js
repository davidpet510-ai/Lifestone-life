// POST /api/lead: saves website leads to the CRM. The logic lives in api/_handlers/lead.js.
const { toVercel } = require('./_lib/vercel.js');
module.exports = toVercel(require('./_handlers/lead.js').handler);
