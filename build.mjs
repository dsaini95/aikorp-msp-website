// node build.mjs            -> dist/     the website that Azure hosts
// node build.mjs --preview  -> preview/  one page with every view, for sharing a draft
import {mkdirSync,rmSync,writeFileSync,cpSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import C from './src/config.mjs';
import {pages,nav} from './src/pages.mjs';
import {services,questions,runs} from './src/data.mjs';
const preview=process.argv.includes('--preview'), out=preview?'preview':'dist', url=`https://${C.host}`;
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});cpSync('assets',out+'/assets',{recursive:true});if(!preview)cpSync('static',out,{recursive:true});
const data=`window.AIKORP=${JSON.stringify({email:C.email,svc:Object.fromEntries(services.map(s=>[s.k,[s.n,s.short,s.p]])),runs:Object.fromEntries(runs.map(r=>[r.k,r.s])),fix:Object.fromEntries(questions.map(q=>[q[0],q[2]]))})};\n`;
const js=data+readFileSync('src/site.js','utf8'), css=readFileSync('src/site.css','utf8');
const v=s=>createHash('sha256').update(s).digest('hex').slice(0,8);
writeFileSync(`${out}/assets/site.js`,js);writeFileSync(`${out}/assets/site.css`,css);
const msal='/assets/vendor/msal-browser-4.30.0.min.js';
const del=`{\nconst CONFIG=${JSON.stringify({appId:C.deletionAppId,msal})};\n${readFileSync('src/deletion-rules.mjs','utf8').replace(/^export /gm,'')}${readFileSync('src/deletion.js','utf8')}}\n`;
writeFileSync(`${out}/assets/deletion.js`,del);
const logo='<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#0b3b40"/><path d="M11 29 19.2 11h1.6L29 29" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14.8 22.5h10.4" stroke="#17b5a5" stroke-width="3.2" stroke-linecap="round"/><circle cx="30" cy="11" r="3.2" fill="#ff6a3d"/></svg>';
writeFileSync(`${out}/assets/logo.svg`,logo.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));
const header=cur=>`<a class="skip" href="#main">Skip to content</a><header class="site"><div class="wrap"><a class="logo" href="/">${logo}<span>${C.name}</span></a><button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav" aria-label="Main">${nav.map(([h,t])=>`<a href="${h}"${h===cur?' aria-current="page"':''}>${t}</a>`).join('')}<a class="btn" href="/contact"${cur==='/contact'?' aria-current="page"':''}>Talk to us</a></nav></div></header>`;
const footer=`<footer class="site"><div class="wrap"><div><a class="logo" href="/">${logo}<span>${C.name}</span></a><p>Microsoft 365 and Azure managed services.<br>${C.city}</p><p><a href="mailto:${C.email}">${C.email}</a><br><a href="tel:${C.phone.replace(/\s/g,'')}">${C.phone}</a>${C.whatsapp?`<br><a href="https://wa.me/${C.whatsapp}">WhatsApp</a>`:''}</p></div>
<nav aria-label="Services"><b>Services</b>${services.slice(0,6).map(s=>`<a href="/services#svc-${s.k}">${s.n}</a>`).join('')}</nav><nav aria-label="More services"><b>More</b>${services.slice(6).map(s=>`<a href="/services#svc-${s.k}">${s.n}</a>`).join('')}<a href="/services#svc-migration">Migration</a><a href="/services#svc-support">Support</a></nav><nav aria-label="Company"><b>Company</b><a href="/about">About</a><a href="/pricing">Pricing</a><a href="/microsoft-365-health-check">Free health check</a><a href="/deletion-check">Deletion check</a><a href="/microsoft-365-support-delhi-ncr">Support in Delhi NCR</a><a href="/white-label-microsoft-365-support">For IT providers</a><a href="${preview?`https://${C.host}`:''}/invoice/">Invoice tool</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a>${C.linkedin?`<a href="${C.linkedin}">LinkedIn</a>`:''}</nav>
<p class="legal">© ${new Date().getFullYear()} ${C.legalName}. AIKorp is an independent company and not a Microsoft Partner. Microsoft, Microsoft 365, Azure, Entra, Intune, Defender, Purview, Teams, SharePoint, Exchange, Copilot and PowerShell are trademarks of the Microsoft group of companies.</p></div></footer>`;
const ld=p=>JSON.stringify({'@context':'https://schema.org','@type':'ProfessionalService',name:C.name,url,email:C.email,telephone:C.phone,sameAs:[C.linkedin],logo:url+'/assets/logo.svg',image:url+'/assets/og.png',address:{'@type':'PostalAddress',addressLocality:'New Delhi',addressCountry:'IN'},areaServed:['IN','GB','US','AU'],description:pages[0].desc,...(p.slug==='home'?{makesOffer:services.map(s=>({'@type':'Offer',itemOffered:{'@type':'Service',name:`${s.n} (${s.p})`}}))}:{})}).replace(/</g,'\\u003c');
if(preview){
 const fix=h=>h.replaceAll('href="/invoice/"',`href="https://${C.host}/invoice/"`).replace(/href="\/services#(svc-[a-z]+)"/g,'href="#$1"').replace(/href="\/([a-z0-9-]*)"/g,(_,s)=>`href="#${s||'home'}"`);
 writeFileSync(out+'/index.html',fix(`<!DOCTYPE html><html lang="en" data-preview><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AIKorp website preview</title><meta name="claude:search" content="Preview of the AIKorp company website for Microsoft 365 and Azure managed services. All pages are here: services, automation, self-check, pricing, offers, about and contact. Deep teal and white with orange, led by a moving map of a Microsoft 365 tenant that plays real admin workflows."><link rel="stylesheet" href="assets/site.css"></head><body>${header('')}<main id="main">${pages.map(p=>`<div class="view" id="${p.slug}" data-title="${p.title}"${p.slug==='home'?'':' hidden'}>${p.body}</div>`).join('\n')}</main>${footer}<script src="assets/site.js"></script><script src="assets/deletion.js"></script>${readFileSync('src/hot.html','utf8')}</body></html>`));
}else{
 for(const p of pages){const title=p.slug==='home'?`${C.name} | ${p.title}`:`${p.title} | ${C.name}`, file=p.slug==='home'?'index':p.slug==='not-found'?'404':p.slug, link=url+(p.path==='/'?'/':p.path);
 writeFileSync(`${out}/${file}.html`,`<!DOCTYPE html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${p.desc}">${p.noindex?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${link}">`}
<meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${p.desc}"><meta property="og:url" content="${link}"><meta property="og:image" content="${url}/assets/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#0b3b40">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/assets/logo.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="preload" href="/assets/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/site.css?v=${v(css)}"><script type="application/ld+json">${ld(p)}</script></head>
<body>${header(p.path)}<main id="main">${p.body}</main>${footer}<script src="/assets/site.js?v=${v(js)}" defer></script>${p.deletion?`<script src="/assets/deletion.js?v=${v(del)}" defer></script>`:''}</body></html>`)}
 const live=pages.filter(p=>!p.noindex);
 writeFileSync(out+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...live.map(p=>p.path),'/invoice/'].map(p=>`<url><loc>${url}${p}</loc></url>`).join('')}</urlset>\n`);
 writeFileSync(out+'/robots.txt',`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${url}/sitemap.xml\n`);
 mkdirSync(out+'/.well-known');const exp=new Date(Date.now()+360*864e5).toISOString().slice(0,10);
 writeFileSync(out+'/.well-known/security.txt',`Contact: mailto:${C.email}\nExpires: ${exp}T00:00:00Z\nPreferred-Languages: en, hi\nCanonical: ${url}/.well-known/security.txt\n`);
 cpSync('staticwebapp.config.json',out+'/staticwebapp.config.json');
}
console.log('built',out);
