const { randomUUID } = require('node:crypto');
const { TableClient } = require('@azure/data-tables');

async function save(enquiry) {
  const conn = process.env.LEADS_STORAGE;
  if (!conn) throw new Error('LEADS_STORAGE is not set');
  const table = TableClient.fromConnectionString(conn, 'enquiries');
  // Newest first within each month.
  const rowKey = `${String(8640000000000000 - Date.now()).padStart(16, '0')}-${randomUUID().slice(0, 8)}`;
  await table.createEntity({ partitionKey: enquiry.receivedAt.slice(0, 7), rowKey, ...enquiry, status: 'new' });
}

// Sends through your own Microsoft 365 mailbox with Microsoft Graph. Returns false when it is not set up yet.
async function notify(e) {
  const { MAIL_TENANT_ID: tenant, MAIL_CLIENT_ID: id, MAIL_CLIENT_SECRET: secret, MAIL_FROM: from, MAIL_TO: to } = process.env;
  if (!tenant || !id || !secret || !from) return false;
  const signal = AbortSignal.timeout(15000);
  const auth = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`, {
    method: 'POST', signal,
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: id, client_secret: secret, scope: 'https://graph.microsoft.com/.default' }),
  });
  if (!auth.ok) throw new Error(`Sign-in to Graph failed (${auth.status})`);
  const { access_token } = await auth.json();
  const lines = [`Name: ${e.name}`, `Email: ${e.email}`, `Phone: ${e.phone || '-'}`, `Company: ${e.company || '-'}`, `People: ${e.size || '-'}`, `About: ${e.topic || '-'}`, `Received: ${e.receivedAt}`, '', e.message];
  const res = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`, {
    method: 'POST', signal, headers: { authorization: `Bearer ${access_token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ saveToSentItems: false, message: {
      subject: `Website enquiry: ${e.company || e.name}`,
      body: { contentType: 'Text', content: lines.join('\n') },
      toRecipients: [{ emailAddress: { address: to || from } }],
      replyTo: [{ emailAddress: { address: e.email, name: e.name } }],
    } }),
  });
  if (!res.ok) throw new Error(`Graph sendMail failed (${res.status})`);
  return true;
}
module.exports = { save, notify };
