// Everything you are likely to change lives here. Edit, then run: node build.mjs
export default {
  name: 'AIKorp',
  host: 'www.aikorp.in',
  email: 'support@aikorp.in',
  phone: '+91 88261 58409',
  whatsapp: '918826158409',
  linkedin: 'https://www.linkedin.com/company/aikorp/',
  city: 'New Delhi, India',
  hours: 'Monday to Saturday, 9 am to 7 pm IST',
  years: 8,
  legalName: 'AIKorp',
  updated: '28 December 2026',
  // Deletion check: the Application (client) ID that infra/4-deletion-check.ps1 prints. It is not a secret.
  // While it is empty, the page shows the sample and reads CSV files, and the sign-in button stays hidden.
  deletionAppId: 'c3a280d0-cf76-4f11-9aa5-e309c53247ad',
  // Per user, per month. Rupee prices are before 18% GST.
  plans: [
    { n: 'Essentials', inr: 799, usd: 9, for: 'For small teams that need reliable support and the basics done right.', items: ['Helpdesk in business hours', 'Microsoft 365 admin and licence management', 'Onboarding and offboarding', 'MFA and security baseline', 'Monthly health report'] },
    { n: 'Business', inr: 1499, usd: 18, hot: true, for: 'Full management of users, devices and security.', items: ['Everything in Essentials', 'Intune device management and patching', 'Defender for Business set-up and monitoring', 'Email security and anti-phishing', 'Microsoft 365 cloud backup', '24/7 support for critical issues'] },
    { n: 'Secure+', inr: 2499, usd: 29, for: 'For regulated or security-conscious companies.', items: ['Everything in Business', 'Advanced Conditional Access', 'Purview data loss prevention', 'Quarterly security and Secure Score review', 'Copilot readiness review', 'Quarterly planning meeting with the owner'] },
  ],
};
