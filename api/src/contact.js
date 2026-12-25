// Checks an enquiry, stores it, then sends a notice. A stored enquiry counts as received
// even if the notice fails, so a mail problem never loses a lead.
const LIMITS = { name: 100, email: 200, phone: 30, company: 150, size: 40, topic: 60, message: 4000 };
const WINDOW = 10 * 60 * 1000, MAX_PER_WINDOW = 5, MAX_BYTES = 20000;
const seen = new Map(); // per instance only: slows down simple floods

function tooMany(ip, now = Date.now()) {
  if (seen.size > 5000) seen.clear();
  const recent = (seen.get(ip) || []).filter(t => now - t < WINDOW);
  recent.push(now); seen.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

function clean(input) {
  const out = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    let v = typeof input[key] === 'string' ? input[key].trim() : '';
    v = key === 'message' ? v.replace(/[^\P{C}\n\t]/gu, '') : v.replace(/\p{C}+/gu, ' ');
    if (v.length > max) return { error: `The ${key} is too long.` };
    out[key] = v;
  }
  if (!out.name || !out.message) return { error: 'Please fill in your name and message.' };
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(out.email)) return { error: 'Please check your email address.' };
  if (input.consent !== true) return { error: 'Please tick the box so that we may reply to you.' };
  return { value: out };
}

const reply = (status, jsonBody) => ({ status, jsonBody, headers: { 'cache-control': 'no-store' } });

async function handle(request, context, { save, notify }) {
  if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return reply(415, { error: 'Please use the form on our website.' });
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim().replace(/:\d+$/, '');
  if (tooMany(ip)) return reply(429, { error: 'Too many messages in a short time. Please wait ten minutes.' });

  let input;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BYTES) return reply(413, { error: 'The message is too long.' });
    input = JSON.parse(raw);
  } catch { return reply(400, { error: 'The message could not be read.' }); }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return reply(400, { error: 'The message could not be read.' });

  // Bots fill the hidden field, or send the form in under two seconds.
  if (input.extra_note || !(Number(input.elapsed) >= 2000)) return reply(400, { error: 'The message could not be sent. Please try again.' });

  const { value, error } = clean(input);
  if (error) return reply(400, { error });

  const enquiry = { ...value, receivedAt: new Date().toISOString() };
  const [stored, mailed] = await Promise.allSettled([save(enquiry), notify(enquiry)]);
  if (stored.status === 'rejected') context.error('Enquiry was not stored:', stored.reason?.message);
  if (mailed.status === 'rejected') context.error('Notice was not sent:', mailed.reason?.message);
  if (stored.status === 'rejected' && mailed.value !== true) return reply(502, { error: 'Your message was not saved.' });
  return reply(200, { ok: true });
}

module.exports = { handle, clean, _reset: () => seen.clear() };
