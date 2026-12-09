// Runs the site's request handlers on Vercel.
// The handlers in api/_handlers take an event ({ httpMethod, headers, queryStringParameters, body })
// and return { statusCode, headers, body }. This turns a Vercel request into that event and
// sends the handler's answer back, so the handlers themselves never need to know where they run.

function rawBody(req) {
  if (req.method !== 'POST') return '';
  try {
    const b = req.body; // Vercel parses JSON bodies; turn it back into text so the handler checks size and parses it itself
    if (b == null) return '';
    if (typeof b === 'string') return b;
    if (Buffer.isBuffer(b)) return b.toString('utf8');
    return JSON.stringify(b);
  } catch (e) {
    return '{'; // the body wasn't valid JSON: the handler answers "Bad JSON"
  }
}

function toVercel(handler) {
  return async function (req, res) {
    const url = new URL(req.url, 'http://localhost');
    const event = {
      httpMethod: req.method,
      headers: req.headers || {},
      queryStringParameters: Object.fromEntries(url.searchParams),
      body: rawBody(req),
      isBase64Encoded: false
    };
    let out;
    try {
      out = await handler(event, {});
    } catch (e) {
      console.error('handler crashed:', e.message);
      out = { statusCode: 500, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: false, error: 'Something went wrong' }) };
    }
    res.statusCode = out.statusCode || 200;
    for (const [k, v] of Object.entries(out.headers || {})) res.setHeader(k, v);
    res.end(out.body || '');
  };
}

module.exports = { toVercel };
