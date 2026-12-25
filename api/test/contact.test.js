const { test, beforeEach } = require('node:test');
const assert = require('node:assert');
const { handle, _reset } = require('../src/contact');
const good = { name: 'Asha', email: 'asha@example.com', company: 'Example', size: '11 to 50', topic: 'Copilot', message: 'Hello\nthere', consent: true, elapsed: 9000, extra_note: '' };
const ctx = { error() {} };
const req = (body, h = {}) => new Request('http://x/api/contact', { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const ok = () => { const saved = []; return { saved, save: async e => { saved.push(e); }, notify: async () => true }; };
const fail = async () => { throw new Error('down'); };
beforeEach(_reset);

test('stores a valid enquiry', async () => { const d = ok(); const r = await handle(req(good), ctx, d); assert.equal(r.status, 200); assert.equal(d.saved[0].message, 'Hello\nthere'); assert.ok(!('consent' in d.saved[0])); });
test('keeps the lead when mail fails', async () => { const r = await handle(req(good), ctx, { ...ok(), notify: fail }); assert.equal(r.status, 200); });
test('accepts when storage fails but mail arrives', async () => { const r = await handle(req(good), ctx, { save: fail, notify: async () => true }); assert.equal(r.status, 200); });
test('reports an error when both fail', async () => { for (const notify of [fail, async () => false]) assert.equal((await handle(req(good), ctx, { save: fail, notify })).status, 502); });
test('rejects bad input', async () => {
  for (const bad of [{ name: ' ' }, { email: 'nope' }, { email: 'a@b.com, c@d.com' }, { message: '' }, { consent: false }, { message: 'x'.repeat(4001) }, { extra_note: 'spam' }, { elapsed: 100 }, { elapsed: undefined }]) {
    _reset(); const d = ok(); const r = await handle(req({ ...good, ...bad }), ctx, d); assert.equal(r.status, 400, JSON.stringify(bad).slice(0, 60)); assert.equal(d.saved.length, 0); }
});
test('strips line breaks from single-line fields', async () => { const d = ok(); await handle(req({ ...good, company: 'A\r\nBcc: x' }), ctx, d); assert.equal(d.saved[0].company, 'A Bcc: x'); });
test('rejects non-JSON and oversized bodies', async () => { assert.equal((await handle(req(good, { 'content-type': 'text/plain' }), ctx, ok())).status, 415); assert.equal((await handle(req('{oops'), ctx, ok())).status, 400); assert.equal((await handle(req('null'), ctx, ok())).status, 400); assert.equal((await handle(req('"' + 'x'.repeat(21000) + '"'), ctx, ok())).status, 413); });
test('limits repeats from one address', async () => { let r; for (let i = 0; i < 6; i++) r = await handle(req(good, { 'x-forwarded-for': '203.0.113.5:4411' }), ctx, ok()); assert.equal(r.status, 429); });
