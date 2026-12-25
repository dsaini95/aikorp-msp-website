const { randomUUID } = require('node:crypto');
const { TableClient } = require('@azure/data-tables');
const nodemailer = require('nodemailer');

async function save(enquiry) {
  const conn = process.env.LEADS_STORAGE;
  if (!conn) throw new Error('LEADS_STORAGE is not set');
  const table = TableClient.fromConnectionString(conn, 'enquiries');
  // Newest first within each month.
  const rowKey = `${String(8640000000000000 - Date.now()).padStart(16, '0')}-${randomUUID().slice(0, 8)}`;
  await table.createEntity({ partitionKey: enquiry.receivedAt.slice(0, 7), rowKey, ...enquiry, status: 'new' });
}

const subject = e => `Website enquiry: ${e.company || e.name}`;
const text = e => [`Name: ${e.name}`, `Email: ${e.email}`, `Phone: ${e.phone || '-'}`, `Company: ${e.company || '-'}`, `People: ${e.size || '-'}`, `About: ${e.topic || '-'}`, `Received: ${e.receivedAt}`, '', e.message].join('\n');

// Sends each enquiry by email. Returns false when no mailbox is set up yet.
const notify = e => (process.env.SMTP_PASSWORD ? viaSmtp(e) : viaGraph(e));

// Any mailbox with SMTP over TLS, such as GoDaddy Professional Email.
async function viaSmtp(e, make = nodemailer.createTransport) {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass, MAIL_TO: to } = process.env;
  if (!host || !user) throw new Error('SMTP_HOST or SMTP_USER is not set');
  const mail = make({ host, port: 465, secure: true, auth: { user, pass }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 });
  await mail.sendMail({ from: { name: 'AIKorp website', address: user }, to: to || user, replyTo: { name: e.name, address: e.email }, subject: subject(e), text: text(e) });
  return true;
}

// Your own Microsoft 365 mailbox, through Microsoft Graph.
async function viaGraph(e) {
  const { MAIL_TENANT_ID: tenant, MAIL_CLIENT_ID: id, MAIL_CLIENT_SECRET: secret, MAIL_FROM: from, MAIL_TO: to } = process.env;
  if (!tenant || !id || !secret || !from) return false;
  const signal = AbortSignal.timeout(15000);
  const auth = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`, {
    method: 'POST', signal,
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: id, client_secret: secret, scope: 'https://graph.microsoft.com/.default' }),
  });
  if (!auth.ok) throw new Error(`Sign-in to Graph failed (${auth.status})`);
  const { access_token } = await auth.json();
  const res = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`, {
    method: 'POST', signal, headers: { authorization: `Bearer ${access_token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ saveToSentItems: false, message: {
      subject: subject(e),
      body: { contentType: 'Text', content: text(e) },
      toRecipients: [{ emailAddress: { address: to || from } }],
      replyTo: [{ emailAddress: { address: e.email, name: e.name } }],
    } }),
  });
  if (!res.ok) throw new Error(`Graph sendMail failed (${res.status})`);
  return true;
}
module.exports = { save, notify, viaSmtp };
