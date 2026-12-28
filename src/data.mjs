export const services=[
 {k:'entra',n:'Identity and access',p:'Microsoft Entra ID',short:'Every person proves who they are before they get in, and leavers stop getting in.',
  wrong:'Admin accounts without MFA, shared passwords, and people who left last year but can still sign in.',
  items:['MFA for everyone, with stronger methods for admins','Conditional Access policies, tested in report-only mode first','Admin roles cut down and time-limited with PIM','Guest accounts reviewed and expired','Single sign-on for your other apps','Break-glass accounts, documented and monitored']},
 {k:'exchange',n:'Email',p:'Exchange Online',short:'Real mail gets through, and fake invoices do not reach your accounts team.',
  wrong:'Spoofed invoices, hidden forwarding rules, and your own mail landing in customers’ spam.',
  items:['SPF, DKIM and DMARC taken to enforcement in steps','Anti-phishing, Safe Links and Safe Attachments','Forwarding and inbox rule audits','Shared mailboxes, groups and mail flow rules','Retention, archive and litigation hold','Apps moved off Exchange Web Services before it ends']},
 {k:'defender',n:'Threat protection',p:'Microsoft Defender',short:'Somebody looks at the alerts, and knows what to do about them.',
  wrong:'Defender is paid for and switched on, but nobody reads what it says.',
  items:['Defender for Business, Endpoint and Office 365 setup','Alert triage with a written response plan','Attack surface reduction rules, rolled out in rings','Phishing simulations and short training','Secure Score work tracked month to month','Account takeover clean-up and root cause report']},
 {k:'intune',n:'Devices',p:'Microsoft Intune',short:'Laptops and phones arrive ready, stay patched and can be wiped if lost.',
  wrong:'Unencrypted laptops, personal phones holding company mail, and set-up done by hand each time.',
  items:['Autopilot, so new laptops set themselves up','Compliance policies linked to Conditional Access','BitLocker and FileVault with keys stored safely','App protection for personal phones','Windows, macOS, iOS and Android in one place','Update rings and app deployment']},
 {k:'sharepoint',n:'Files and intranet',p:'SharePoint and OneDrive',short:'Files live in one place, with the right people able to open them.',
  wrong:'Sensitive files open to “anyone with the link”, and five copies of the same price list.',
  items:['Site structure that matches how you work','File server and shared drive moves','External sharing rules and link clean-up','Permission reports for site owners','Intranet pages and document libraries','Version history and restore, tested']},
 {k:'teams',n:'Meetings and chat',p:'Microsoft Teams',short:'Calls, chat and channels that people actually use.',
  wrong:'Hundreds of teams, half without an owner, and work still running over personal WhatsApp.',
  items:['Naming, ownership and expiry rules','Guest and external access set per need','Meeting and recording policies','Teams Rooms set-up','Teams Phone planning, where your country and operator allow it','Hands-on training by department']},
 {k:'purview',n:'Data protection',p:'Microsoft Purview',short:'PAN, Aadhaar and customer data get labelled, tracked and kept from leaving.',
  wrong:'Personal data sits in mailboxes and spreadsheets that nobody has listed.',
  items:['Sensitivity labels people can understand','DLP rules for PAN, Aadhaar, cards and bank details','Retention and deletion schedules','Audit log and eDiscovery readiness','Technical safeguards for the DPDP Act','Evidence packs for ISO 27001 and customer audits']},
 {k:'copilot',n:'Copilot readiness',p:'Microsoft 365 Copilot',short:'Copilot can read what each user can read, so we fix access before it starts.',
  wrong:'Copilot answers a question with a salary file that was always open, but never found.',
  items:['Oversharing scan before any licence is bought','Site and file permissions put right','Labels and DLP that Copilot respects','A pilot with a small group and clear tasks','Copilot Studio agents for repeat questions','Usage review, so idle licences go back']},
 {k:'automation',n:'Automation',p:'PowerShell, Graph and Power Automate',short:'Joiners, leavers, reports and clean-ups run themselves and leave a log.',
  wrong:'The same clicks repeated every week, with a step forgotten when it is busy.',
  items:['Joiner, mover and leaver workflows','Licence reclaim and monthly reports','Approvals and forms in Power Automate','Azure Automation runbooks with managed identities','Power Platform environments and DLP policies','Scripts in version control, handed to you']},
 {k:'azure',n:'Cloud infrastructure',p:'Microsoft Azure',short:'Servers, networks and backups that are sized properly and watched for cost.',
  wrong:'Idle machines running all weekend, no budget alerts, and nobody sure who owns what.',
  items:['Virtual machines, networking and VPN','Cost review, budgets, tags and shutdown schedules','Azure Backup with restore tests','Policy and role design for subscriptions','Monitoring and alerts that reach a person','Infrastructure as code with Bicep']},
];
export const questions=[
 ['entra','Does every account, admins included, need a second step (MFA) to sign in?','Turn on MFA for every account, starting with admins, then block older sign-in methods that skip it.'],
 ['exchange','Are SPF, DKIM and DMARC set for your domain, with DMARC at quarantine or reject?','Publish all three records, watch the DMARC reports, then move the policy to quarantine and on to reject.'],
 ['defender','Does somebody look at security alerts every working day?','Name one person for alerts, route high-severity ones to a phone, and write down the first five steps.'],
 ['intune','Could you wipe company data from a lost phone or laptop today?','Enrol laptops in Intune and put app protection on phones, then test a wipe on a spare device.'],
 ['sharepoint','Do you know which files can be opened by anyone who has the link?','Run a sharing report, remove old “anyone” links and set new ones to expire.'],
 ['teams','Does each team have two owners, and are unused teams archived?','List teams without an owner, assign two each, and turn on expiry for inactive ones.'],
 ['purview','Would someone be stopped if they emailed a list of PAN or Aadhaar numbers outside?','Start a DLP policy for Indian ID numbers in test mode, review the matches, then switch on blocking.'],
 ['copilot','Has anyone checked what staff can already open, before turning on Copilot?','Review sites shared with everyone, and fix those first. Copilot shows people what they can already reach.'],
 ['automation','When someone leaves, is their access removed the same day by a set process?','Write the leaver steps once and automate them, beginning with blocking sign-in and ending sessions.'],
 ['azure','Does your Azure spend have a budget alert, and does each resource have an owner?','Set a monthly budget with alerts, tag each resource with an owner, and schedule shutdowns.','Yes, or no Azure'],
];
export const flows={
 leaver:{t:'Someone leaves',s:[
  ['HR enters the last day','A form or your HR system starts the run. Nobody has to raise a ticket.','automation'],
  ['Sign-in is blocked','The account is disabled and open sessions are ended on every device.','entra'],
  ['Devices are cleaned','Company data is removed from phones, and the laptop is locked or reset.','intune'],
  ['Mail is handed over','The mailbox becomes a shared mailbox, with an auto-reply and access for the manager.','exchange'],
  ['Files are handed over','The manager gets access to the person’s OneDrive before it is deleted.','sharepoint'],
  ['Ownership moves','Teams, groups and flows they owned go to a new owner.','teams'],
  ['The licence is freed','It goes back to the pool, so you stop paying for an empty seat.','entra'],
  ['A record is kept','The manager gets a summary and the log is saved for audit.','purview']]},
 joiner:{t:'Someone joins',s:[
  ['HR enters the start date','Name, role, manager and location. That is all we need.','automation'],
  ['The account is created','Name format, department and manager are filled in the same way each time.','entra'],
  ['A licence is assigned','The role decides which one, through group-based licensing.','entra'],
  ['Access follows the role','Groups, Teams and SharePoint sites are added by department.','sharepoint'],
  ['First sign-in is safe','A Temporary Access Pass lets them register MFA without a shared password.','entra'],
  ['The laptop sets itself up','Autopilot installs apps and settings when they first sign in.','intune'],
  ['They get a welcome','A Teams message with links, contacts and first-day steps.','teams'],
  ['A record is kept','HR sees that each step finished, or which one needs a person.','automation']]}
};
// The runs shown on the home page map. Each step names the service it happens in.
export const runs=[{k:'leaver',...flows.leaver},{k:'joiner',...flows.joiner},{k:'attack',t:'An account is attacked',s:[
  ['An alert comes in','Defender flags a sign-in that does not look like the person.','defender'],
  ['Sign-in is blocked','The account is locked and every open session is ended.','entra'],
  ['Mail rules are checked','Hidden forwarding and inbox rules are found and removed.','exchange'],
  ['Devices are checked','Any laptop or phone linked to the account is reviewed.','intune'],
  ['The log is read','The audit log shows which mail and files were opened.','purview'],
  ['Access is given back','The person gets a new password and sets up MFA again.','entra'],
  ['The gap is closed','The policy that let it through is changed and tested.','defender'],
  ['You get a report','What happened, what we did and what to change, in plain words.','teams']]}];
export const scripts=[
 {t:'Licences paid for but not used',d:'Lists licensed users with no successful sign-in for 60 days. Needs Entra ID P1 or P2 for sign-in data.',c:`Connect-MgGraph -Scopes 'User.Read.All','AuditLog.Read.All'

$cutoff = (Get-Date).AddDays(-60)
$fields = 'displayName','userPrincipalName','assignedLicenses','signInActivity'

Get-MgUser -All -Property $fields |
  Where-Object {
    $_.AssignedLicenses.Count -gt 0 -and
    $_.SignInActivity.LastSuccessfulSignInDateTime -lt $cutoff
  } |
  Select-Object DisplayName, UserPrincipalName,
    @{ n = 'LastSignIn'; e = { $_.SignInActivity.LastSuccessfulSignInDateTime } } |
  Sort-Object LastSignIn`},
 {t:'People who have not set up MFA',d:'Shows who still signs in with a password alone, with admins at the top.',c:`Connect-MgGraph -Scopes 'AuditLog.Read.All'

Get-MgReportAuthenticationMethodUserRegistrationDetail -All |
  Where-Object { -not $_.IsMfaRegistered } |
  Sort-Object IsAdmin -Descending |
  Select-Object UserPrincipalName, IsAdmin, UserType`},
 {t:'Mailboxes that forward outside',d:'Forwarding to a private address is a common sign of a taken-over mailbox.',c:`Connect-ExchangeOnline

Get-EXOMailbox -ResultSize Unlimited -Properties ForwardingSmtpAddress, DeliverToMailboxAndForward |
  Where-Object { $_.ForwardingSmtpAddress } |
  Select-Object DisplayName, PrimarySmtpAddress,
    ForwardingSmtpAddress, DeliverToMailboxAndForward`},
];
export const faq=[
 ['Are we tied to a contract?','No. Plans run month to month. An annual agreement costs 10% less.'],
 ['Are you a Microsoft Partner?','No. AIKorp is independent and does not resell licences. You buy them from Microsoft or your reseller, and you own the tenant.'],
 ['Do we need to buy new licences first?','No. We start with what you already own. Many companies pay for security features they have never switched on.'],
 ['Will you need our Global Admin password?','No. You create named accounts for us with only the roles the job needs, protected by MFA. You can remove them at any time.'],
 ['What happens if we stop working with you?','You keep everything: the documentation, the scripts and full control of the tenant. We hand over in writing and you delete our accounts.'],
 ['Do you work with companies outside India?','Yes. We work remotely in any time zone, and bill in US dollars outside India. On-site visits near Delhi can be arranged at an hourly rate.'],
 ['Can you help just once, without a monthly plan?','Yes. Security hardening and migrations have published prices. We quote other projects after a call.'],
];
