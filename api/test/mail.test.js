const { test } = require('node:test');
const assert = require('node:assert');
const { notify, viaSmtp } = require('../src/services');
const e = { name: 'Asha', email: 'asha@example.com', company: 'Example', message: 'Hello', receivedAt: '2026-01-01T00:00:00Z' };

test('says so when no mailbox is set up', async () => assert.equal(await notify(e), false));
test('sends from our mailbox, over TLS, with replies going to the visitor', async () => {
  Object.assign(process.env, { SMTP_HOST: 'smtp.example', SMTP_USER: 'us@example.in', SMTP_PASSWORD: 'x' });
  let opts, sent;
  await viaSmtp(e, o => { opts = o; return { sendMail: async m => { sent = m; } }; });
  assert.equal(opts.secure, true); assert.equal(sent.from.address, 'us@example.in'); assert.equal(sent.to, 'us@example.in');
  assert.equal(sent.replyTo.address, 'asha@example.com'); assert.match(sent.text, /Hello/);
});
