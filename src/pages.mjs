import C from './config.mjs';
import {building,room} from './building.mjs';
import offers from './offers.mjs';
import {services,questions,flows,scripts,faq} from './data.mjs';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const cta=(h,p)=>`<section class="band magenta end"><div class="wrap split"><h2>${h}</h2><div><p>${p}</p><p class="acts"><a class="btn yellow" href="/contact">Talk to us</a>${waBtn}</p></div></div></section>`;
const inr=n=>'₹'+n.toLocaleString('en-IN');
const wa=`https://wa.me/${C.whatsapp}`;
const waBtn=C.whatsapp?`<a class="btn line" href="${wa}">WhatsApp us</a>`:'';
const steps=a=>`<ol class="steps n${a.length}">${a.map(([t,d])=>`<li><b>${t}</b><p>${d}</p></li>`).join('')}</ol>`;
const qa=a=>a.map(([q,t])=>`<details><summary>${q}</summary><p>${t}</p></details>`).join('');
const flow=k=>`<ol class="flow" data-flow="${k}"${k==='joiner'?' hidden':''}>${flows[k].s.map(([a,b])=>`<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`;
const demo=`<div class="demo" data-demo><div class="tabs" role="group" aria-label="Choose a workflow"><button type="button" aria-pressed="true" data-show="leaver">Someone leaves</button><button type="button" aria-pressed="false" data-show="joiner">Someone joins</button><button type="button" class="run" data-run>Play the run</button></div>${flow('leaver')}${flow('joiner')}<p class="status" role="status" data-status>This is the order the steps run in. Any step that fails is flagged to a person.</p></div>`;

export const pages=[
{slug:'home',path:'/',title:'Microsoft 365 and Azure managed services in Delhi',desc:'AIKorp secures, automates and supports Microsoft 365 and Azure for growing companies, and works white-label for other IT providers.',body:`
<section class="hero"><div class="wrap">
 <div class="lead"><h1>We run your Microsoft 365, room by room</h1>
 <p class="big">AIKorp is a managed service provider in Delhi. We secure your tenant, automate the repeat work and pick up when something breaks.</p>
 <p class="acts"><a class="btn" href="/microsoft-365-health-check">Get a free health check</a><a class="btn line" href="/pricing">See prices</a></p></div>
 <div class="pic">${building({interactive:true})}</div>
 <div class="caption" data-caption aria-live="polite"><b>Pick a room</b><p>Each room is a part of Microsoft 365 or Azure that we look after.</p><a href="/services">See all services</a></div>
</div></section>

<section class="band plum"><div class="wrap">
 <h2>Three dates to plan for in 2027</h2>
 <ol class="dates">
 <li><b>Your next renewal</b><h3>New Microsoft 365 prices apply</h3><p>Microsoft raised most business prices on 1 July 2026, and existing customers move over when they renew. Business Premium did not go up, so it is worth comparing plans again.</p><a href="https://www.microsoft.com/en-us/licensing/news/2026-m365-packaging-pricing-updates">Microsoft’s price notice</a></li>
 <li><b>1 April</b><h3>Exchange Web Services is switched off</h3><p>Backup tools, CRM links and scripts that still use it to reach Exchange Online will stop. We find them and move them to Microsoft Graph.</p><a href="https://learn.microsoft.com/exchange/clients-and-mobile-in-exchange-online/deprecation-of-ews-exchange-online">Microsoft’s timeline</a></li>
 <li><b>Mid-May</b><h3>DPDP duties begin for Indian companies</h3><p>The 18-month preparation period ends. Weak security safeguards can bring a penalty of up to ₹250 crore. We set up the technical side in Microsoft 365.</p><a href="https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf">Government summary (PDF)</a></li>
 </ol></div></section>

<section class="band"><div class="wrap">
 <div class="head"><h2>What we take off your hands</h2><p>Ten areas, one team, one set of notes. Start with the room that worries you most.</p></div>
 <div class="rooms">${services.map(s=>`<a href="/services#svc-${s.k}">${room(s.k)}<b>${s.n}</b><span>${s.short.replace(/^The [^.]+\. /,'')}</span></a>`).join('')}</div>
</div></section>

<section class="band sand"><div class="wrap"><div class="head"><h2>The leaver nobody forgot</h2><p>An old account is an open door. We turn offboarding into a run that starts by itself, finishes in order and leaves a record.</p></div>${demo}<p class="more"><a href="/automation">More automation, with scripts you can copy</a></p></div></section>

<section class="band"><div class="wrap"><div class="head"><h2>How we start</h2><p>You see what we found before you commit to anything monthly.</p></div>
 ${steps([['Talk','A free 30-minute health check of your tenant, by video call.'],['Look','You share your screen, or grant a read-only role that you can remove.'],['Report','Your top five fixes in plain words, ranked by risk.'],['Fix','The security baseline goes in first, in small steps that you approve.'],['Run','A monthly plan, or a one-off project. Or take the report and stop there.']])}</div></section>

<section class="band teal"><div class="wrap split"><div><h2>Ten questions, ten lights</h2><p class="big">Answer for your own tenant and watch the building light up. You get a score and a fix for each dark room. Nothing is sent to us unless you choose to send it.</p><p class="acts"><a class="btn yellow" href="/self-check">Start the self-check</a></p></div><div class="mini">${['entra','exchange','purview','azure'].map(room).join('')}</div></div></section>

<section class="band"><div class="wrap faq"><h2>Questions we expect</h2><div>${qa(faq)}</div></div></section>
${cta('Which room is dark right now?','Tell us what is bothering you about Microsoft 365. An engineer reads every message, and replies within one business day.')}`},

{slug:'services',path:'/services',title:'Microsoft 365 and Azure services',desc:'Identity, email, threat protection, devices, files, Teams, data protection, Copilot, automation and Azure, plus migrations and day-to-day support.',body:`
<section class="top"><div class="wrap split"><h1>Every admin centre, looked after</h1><p class="big">Take one room or the whole building. Each service can be a fixed-price project or part of a monthly plan.</p></div>
<div class="wrap"><nav class="jump" aria-label="Services on this page">${services.map(s=>`<a href="/services#svc-${s.k}">${s.n}</a>`).join('')}<a href="/services#svc-migration">Migration</a><a href="/services#svc-support">Support</a></nav></div></section>
<section class="band list"><div class="wrap">${services.map(s=>`<article id="svc-${s.k}">${room(s.k)}<div><h2>${s.n}</h2><p class="prod">${s.p}</p><p>${s.short}</p><p class="wrong"><b>What we usually look for:</b> ${s.wrong}</p></div>${ul(s.items)}</article>`).join('')}</div></section>
<section class="band sand"><div class="wrap two">
<article id="svc-migration"><h2>Migration</h2><p>Moving in, moving out or merging. We copy first, test with a small group, then switch your domain over at a quiet hour.</p>${ul(['Google Workspace, Zoho and cPanel mail to Microsoft 365','Exchange Server and file servers to the cloud','Tenant-to-tenant moves after a merger or split','Hybrid clean-up, and on-premises Exchange retired safely','A written rollback plan before each switch'])}</article>
<article id="svc-support"><h2>Everyday support</h2><p>Your people contact us directly for the small things, so your team can get on with theirs.</p>${ul(['User requests: access, mailboxes, devices, apps','Microsoft support cases raised and chased for you','Message Center changes explained before they land','Documentation of your tenant, kept current','A monthly report a non-technical owner can read'])}</article>
</div></section>${cta('Not sure where it fits?','Describe the problem in your own words. Working out which product it belongs to is our job.')}`},

{slug:'automation',path:'/automation',title:'Microsoft 365 automation with PowerShell and Graph',desc:'Joiner and leaver workflows, licence reclaim, audits and reports, built with PowerShell, Microsoft Graph and Power Automate. Includes scripts to copy.',body:`
<section class="top orange"><div class="wrap split"><h1>If we do it twice, we script it</h1><div><p class="big">PowerShell, Microsoft Graph, Power Automate and Azure Automation. You own what we build, and you can read the log.</p></div></div><div class="wrap wideroom">${room('automation')}</div></section>
<section class="band"><div class="wrap"><div class="head"><h2>Watch a run</h2><p>Two workflows most companies ask for first. The steps change to match how you work.</p></div>${demo}</div></section>
<section class="band sand"><div class="wrap"><div class="head"><h2>What else runs by itself</h2></div><dl class="cat">
${[['Licence reclaim','Finds idle seats each month, asks the manager, then takes them back.'],['Guest review','Asks each sponsor if a guest is still needed. No answer means access ends.'],['Sharing clean-up','Reports links open to anyone and removes the old ones after notice.'],['Security report','Secure Score, risky sign-ins and open alerts in one monthly page.'],['Configuration drift','Compares policies with the agreed baseline and tells us what changed.'],['Azure shutdown','Stops test machines at night and at weekends, with a way to opt out.'],['Approvals','Purchase, access and leave requests in Teams, with a record of who said yes.'],['Certificate and secret expiry','Warns well before an app registration stops working.']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>
<section class="band plum"><div class="wrap"><div class="head"><h2>Three checks to run today</h2><p>All three only read data. Run them with an account that has the right role, and test in your own tenant first.</p></div>
<div class="scripts">${scripts.map((s,i)=>`<article><h3>${s.t}</h3><p>${s.d}</p><button type="button" class="copy" data-copy="code-${i}">Copy script</button><pre tabindex="0"><code id="code-${i}">${esc(s.c)}</code></pre></article>`).join('')}</div></div></section>
${cta('What do you repeat every week?','Send us the steps. We will tell you if it can run by itself, and what that would take.')}`},

{slug:'self-check',path:'/self-check',title:'Microsoft 365 self-check',desc:'Ten questions about your Microsoft 365 tenant. Get a score and a first fix for each weak area. Runs in your browser.',body:`
<section class="top teal check"><div class="wrap"><div class="qs"><h1>How well lit is your tenant?</h1><p class="big">Ten questions, one for each room. Your answers stay in this browser.</p>
<form data-check>${questions.map(([k,q,,yes],i)=>`<fieldset data-q="${k}"><legend>${q}</legend>${[[yes||'Yes',2],['Partly',1],['No or not sure',0]].map(([t,v])=>`<label><input type="radio" name="q-${k}" id="q-${k}-${v}" value="${v}"><span>${t}</span></label>`).join('')}</fieldset>`).join('')}</form></div>
<div class="board"><div class="stick">${building()}<div class="score"><p data-score-line role="status"><b data-score>0</b> of 100, with <span data-left>10 questions</span> to go</p><button type="button" class="btn line" data-reset>Clear answers</button></div></div></div></div></section>
<section class="band" data-results><div class="wrap"><div class="head"><h2 data-res-title>Your list of fixes</h2><p data-res-sub>Answer a question above and its first fix appears here. The full list comes from our free health check.</p></div><ol class="fixes" data-fixes></ol><p class="acts"><a class="btn" href="/contact" data-send>Send these results with a message</a></p></div></section>`},

{slug:'pricing',path:'/pricing',title:'Prices for managed Microsoft 365',desc:'Per-user Microsoft 365 support plans from ₹799 or US$9 a month, fixed-price projects, and a calculator for idle licences.',body:`
<section class="top"><div class="wrap split"><h1>One price per user, no surprises</h1><p class="big">Pay month to month, or save 10% on an annual agreement. Add or remove people as your team changes.</p></div></section>
<section class="band flush"><div class="wrap plans">${C.plans.map(p=>`<article${p.hot?' class="hot"':''}><h2>${p.n}</h2><p>${p.for}</p><p class="price"><b>${inr(p.inr)}</b> or US$${p.usd}, per user, per month</p>${ul(p.items)}<a class="btn ${p.hot?'yellow':'line'}" href="/contact">Choose ${p.n}</a></article>`).join('')}</div><div class="wrap"><p class="small">Minimum five users. Rupee prices exclude 18% GST, and customers outside India pay in US dollars. Microsoft licences and onboarding are separate. Backup is an add-on with Essentials.</p></div></section>
<section class="band plum"><div class="wrap"><div class="head"><h2>One job, one price</h2><p>Fixed-price work, with or without a monthly plan.</p></div><ol class="dates four">${offers.map(o=>`<li><b>${o.price}</b><h3>${o.title.replace(' at a fixed price','')}</h3><p>${o.note}</p><a href="/${o.slug}">What you get</a></li>`).join('')}<li><b>US$25 an hour</b><h3>White-label work for IT providers</h3><p>Or US$225 for a prepaid block of ten hours. Indian partners pay in rupees.</p><a href="/white-label-microsoft-365-support">How it works</a></li></ol></div></section>
<section class="band sand"><div class="wrap calc"><div><h2>What are idle licences costing you?</h2><p>Put in your own numbers. The ones shown are only an example.</p>
<form data-calc><label for="c-seats">Licences you pay for<input id="c-seats" type="number" min="0" max="100000" inputmode="numeric" value="60"></label><label for="c-price">Price per licence, per month (₹)<input id="c-price" type="number" min="0" max="100000" inputmode="numeric" value="900"></label><label for="c-idle">Licences nobody uses<input id="c-idle" type="number" min="0" max="100000" inputmode="numeric" value="7"></label><label for="c-over">People on a bigger plan than they need<input id="c-over" type="number" min="0" max="100000" inputmode="numeric" value="12"></label><label for="c-diff">Saving per person on a smaller plan, per month (₹)<input id="c-diff" type="number" min="0" max="100000" inputmode="numeric" value="500"></label></form></div>
<div class="out" role="status"><p>You could stop paying</p><strong data-year>₹1,47,600</strong><p>a year, or <span data-month>₹12,300</span> a month</p><div class="bar"><i data-bar></i></div><p data-share>That is 23% of your licence bill.</p></div></div></section>
${cta('Want a number for your team?','Tell us how many people you have and what you use today. We will send a written quote.')}`},

{slug:'white-label-microsoft-365-support',path:'/white-label-microsoft-365-support',title:'White-label Microsoft 365 support for MSPs',desc:'Overflow Microsoft 365, Intune, security and migration work for IT providers in the UK, US and Australia, under your brand.',body:`
<section class="top magenta"><div class="wrap split"><h1>Your extra Microsoft&nbsp;365 engineer</h1><div><p class="big">For IT providers whose queue is longer than their day. We work in your ticket system, under your name, on the jobs you choose.</p><p class="rate"><b>US$25 an hour</b> or US$225 for ten hours, prepaid. Projects can have a fixed price.</p><p class="acts"><a class="btn yellow" href="/contact">Send us one ticket</a></p></div></div></section>
<section class="band"><div class="wrap"><div class="head"><h2>Work moves while you sleep</h2><p>Everyone’s office hours, drawn on a clock in Delhi. We keep ours from Monday to Saturday. Evening cover for live work is agreed with each partner.</p></div>
<div class="clock" role="img" aria-label="Office hours in Delhi time, in winter. AIKorp 9 am to 7 pm. London 2:30 pm to 10:30 pm. New York 7:30 pm to 3:30 am. Sydney 3:30 am to 11:30 am."><div class="hrs"><span>12 am</span><span>6 am</span><span>12 pm</span><span>6 pm</span><span>12 am</span></div>
<p><b>Sydney</b><i class="sy"></i><span>3:30 am to 11:30 am</span></p><p><b>AIKorp</b><i class="de"></i><span>9 am to 7 pm</span></p><p><b>London</b><i class="lo"></i><span>2:30 pm to 10:30 pm</span></p><p><b>New York</b><i class="ny"></i><i class="ny2"></i><span>7:30 pm to 3:30 am</span></p></div><p class="small">Winter times in the UK and US, summer time in Sydney.</p></div></section>
<section class="band sand"><div class="wrap two"><article><h2>Work we take</h2>${ul(['Tenant, mailbox and file migrations','Intune and Autopilot builds','Conditional Access and MFA rollouts','Defender and Purview configuration','PowerShell and Graph scripts for your whole client base','Tier 2 Microsoft 365 and Exchange Online tickets'])}</article><article><h2>How we protect you</h2>${ul(['Your NDA, signed first','We never market to your clients, or contact them unless you ask','Named accounts you create, with MFA and least privilege','Notes and time used on each task, ready for your invoice','One small paid task first, so you can judge the work'])}</article></div></section>
${cta('Which ticket has waited longest?','Send the outline without client names. We will tell you if we can do it, when and for how much.')}`},

...offers.map(o=>({slug:o.slug,path:'/'+o.slug,title:o.title,desc:o.desc,body:`
<section class="top ${o.colour} offer"><div class="wrap split"><div><h1>${o.h}</h1><p class="big">${o.lead}</p><p class="acts"><a class="btn${o.colour==='orange'?'':' yellow'}" href="/contact">${o.btn}</a>${waBtn}</p></div>${room(o.room)}</div></section>
<section class="band"><div class="wrap two"><div><p class="cost">${o.price}</p><p>${o.note}</p></div><div><h2>What you get</h2>${ul(o.inc)}</div></div></section>
<section class="band sand"><div class="wrap"><div class="head"><h2>How it works</h2></div>${steps(o.steps)}</div></section>
<section class="band"><div class="wrap faq"><h2>Questions</h2><div>${qa(o.faq)}</div></div></section>${cta('Ready when you are','Send a message or a WhatsApp. We reply within one business day.')}`})),

{slug:'about',path:'/about',title:'About AIKorp',desc:'A small Microsoft 365 and Azure company in Delhi, built on eight years of hands-on admin work.',body:`
<section class="top"><div class="wrap split"><h1>Small on purpose</h1><p class="big">AIKorp is an independent, two-person company in New Delhi. The engineer you speak to is the one who does the work.</p></div></section>
<section class="band plum"><div class="wrap split"><p class="huge">${C.years} years</p><div><p class="big">That is how long our founder has run Microsoft 365 and Azure as an admin: identity in Entra, devices in Intune, mail flow in Exchange, sharing in SharePoint, security in Defender, data protection in Purview, and the PowerShell that ties them together.</p><p>We started AIKorp because smaller companies pay for the same tools as large ones, but rarely have anyone to set them up.</p><p>We are not a Microsoft Partner and we do not resell licences, so our advice does not depend on what you buy.</p></div></div></section>
<section class="band"><div class="wrap"><div class="head"><h2>How we work</h2></div><dl class="cat six">${[['Least access','We ask for the smallest role that does the job, for a set time.'],['Test first','New policies start in report-only mode or with a small group.'],['Write it down','Each change has a reason, a date and a way back.'],['Say so','If you do not need something, we tell you. That includes our own services.'],['Leave it tidy','Documents and scripts are yours from the first day.'],['Plain words','Reports are written for the person who pays the bill.']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></section>
${cta('Meet the people who would do the work','A first call is 30 minutes, on Teams, with an engineer.')}`},

{slug:'contact',path:'/contact',title:'Contact',desc:'Talk to an engineer about Microsoft 365 or Azure.',body:`
<section class="top contact"><div class="wrap"><div><h1>Talk to an engineer</h1><p class="big">Tell us what is going wrong, or what you want to build. We reply within one business day.</p>
<dl class="ways"><div><dt>Email</dt><dd><a href="mailto:${C.email}">${C.email}</a></dd></div>${C.phone?`<div><dt>Phone</dt><dd><a href="tel:${C.phone.replace(/\s/g,'')}">${C.phone}</a></dd></div>`:''}${C.whatsapp?`<div><dt>WhatsApp</dt><dd><a href="https://wa.me/${C.whatsapp}">Start a chat</a></dd></div>`:''}<div><dt>LinkedIn</dt><dd><a href="${C.linkedin}">AIKorp on LinkedIn</a></dd></div><div><dt>Office hours</dt><dd>${C.hours}</dd></div><div><dt>Where we are</dt><dd>${C.city}</dd></div></dl>
<p class="small">Please do not send passwords or customer data through this form.</p></div>
<form data-contact action="/api/contact" method="post" novalidate>
<label for="f-name">Your name<input id="f-name" name="name" required maxlength="100" autocomplete="name"></label>
<label for="f-email">Work email<input id="f-email" name="email" type="email" required maxlength="200" autocomplete="email"></label>
<label for="f-company">Company<input id="f-company" name="company" maxlength="150" autocomplete="organization"></label>
<label for="f-phone">Phone (optional)<input id="f-phone" name="phone" type="tel" maxlength="30" autocomplete="tel"></label>
<label for="f-size" class="full">People in your company<select id="f-size" name="size"><option value="">Choose one</option><option>1 to 10</option><option>11 to 50</option><option>51 to 300</option><option>More than 300</option><option>We are an IT provider</option></select></label>
<label for="f-topic" class="full">What is it about?<select id="f-topic" name="topic"><option>Free health check</option><option>Not sure yet</option><option>Essentials plan</option><option>Business plan</option><option>Secure+ plan</option><option>Security hardening</option><option>Migration</option><option>Copilot</option><option>Automation</option><option>Azure</option><option>DPDP safeguards</option><option>White-label work</option></select></label>
<label for="f-message" class="full">Message<textarea id="f-message" name="message" rows="6" required maxlength="4000"></textarea></label>
<label class="trap" aria-hidden="true">Leave this empty<input name="extra_note" id="f-extra" tabindex="-1" autocomplete="off"></label>
<label class="tick full"><input type="checkbox" id="f-consent" name="consent" required><span>AIKorp may use these details to answer me, as set out in the <a href="/privacy">privacy notice</a>.</span></label>
<div class="full"><button class="btn" type="submit">Send message</button><p class="formmsg" role="status" data-formmsg></p></div></form></div></section>`},

{slug:'privacy',path:'/privacy',title:'Privacy notice',desc:'What AIKorp collects on this website, why, and how to have it deleted.',body:`
<section class="top"><div class="wrap"><h1>Privacy notice</h1><p>Last updated ${C.updated}</p></div></section>
<section class="band flush"><div class="wrap prose">
<h2>What we collect</h2><p>When you send the contact form, we receive your name, email, phone number if you give it, company, company size, topic and message, and the time you sent it. We ask for your consent on the form.</p>
<h2>Why we collect it</h2><p>We use it to answer you and to prepare a quote if you ask for one. We do not sell it, and we do not add you to a mailing list.</p>
<h2>Where it is kept</h2><p>Messages are stored in Microsoft Azure in India, and a copy is emailed to our own mailbox, which GoDaddy hosts. The website runs on Azure in several countries, so your message may pass through another country before it is stored. Microsoft and GoDaddy handle this data for us as our providers. If you use the WhatsApp link instead, WhatsApp’s own terms apply.</p>
<h2>How long we keep it</h2><p>If we do not start working together, we delete your message within 12 months.</p>
<h2>Cookies and tracking</h2><p>These pages set no advertising or analytics cookies. The self-check and calculator run in your browser. Your self-check answers are saved on your own device, and you can clear them on that page. The <a href="/invoice/">invoice tool</a> has its own privacy page.</p>
<h2>Your choices</h2><p>You can ask to see, correct or delete your details, or withdraw your consent, by writing to <a href="mailto:${C.email}">${C.email}</a>. If you are in India and we do not resolve your complaint, you can take it to the Data Protection Board of India.</p>
</div></section>`},

{slug:'not-found',path:'/404',noindex:true,title:'Page not found',desc:'This page does not exist.',body:`<section class="top"><div class="wrap split"><h1>That room does not exist</h1><div><p class="big">The page has moved or the address has a typo.</p><p class="acts"><a class="btn" href="/">Go to the front door</a></p></div></div></section>`},
];
export const nav=[['/services','Services'],['/automation','Automation'],['/self-check','Self-check'],['/pricing','Pricing'],['/white-label-microsoft-365-support','For IT providers'],['/about','About']];
