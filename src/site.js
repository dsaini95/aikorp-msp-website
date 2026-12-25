{
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const D=window.AIKORP, preview=document.documentElement.hasAttribute('data-preview');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const link=p=>preview?'#'+(p.split('#')[1]||p.replace('/','')||'home'):p;

// menu
const menu=$('.menu'), nav=$('#nav');
const openNav=on=>{nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);menu.textContent=on?'Close':'Menu'};
menu.addEventListener('click',()=>openNav(!nav.classList.contains('open')));
nav.addEventListener('click',e=>e.target.closest('a')&&openNav(false));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){openNav(false);menu.focus()}});

// preview only: every page is a view in one document
if(preview){
 const show=first=>{const id=location.hash.slice(1)||'home', el=document.getElementById(id), view=el&&(el.matches('.view')?el:el.closest('.view'));
  if(!view)return;$$('.view').forEach(v=>v.hidden=v!==view);
  $$('a',nav).forEach(a=>a.getAttribute('href')==='#'+view.id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(el===view){if(!first)scrollTo(0,0)}else el.scrollIntoView();if(view.id==='contact')prefill()};
 addEventListener('hashchange',()=>show());addEventListener('DOMContentLoaded',()=>show(true));
}

// hero building
$$('.bldg.live').forEach(b=>{const cap=$('[data-caption]');
 const pick=g=>{const k=g.dataset.room,[n,s]=D.svc[k];$$('.room',b).forEach(x=>x.setAttribute('aria-pressed',x===g));
  const t=document.createElement('b'),p=document.createElement('p'),a=document.createElement('a');t.textContent=`${D.names[k]}: ${n.toLowerCase()}`;p.textContent=s;a.href=link('/services#svc-'+k);a.textContent='What we do here';cap.replaceChildren(t,p,a)};
 $$('.room',b).forEach(g=>{g.addEventListener('click',()=>pick(g));g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(g)}})});
 pick($('[data-room=exchange]',b))});

// workflow player
$$('[data-demo]').forEach(d=>{const st=$('[data-status]',d),idle=st.textContent;let timer;
 const cur=()=>$('.flow:not([hidden])',d);
 const stop=()=>{clearInterval(timer);$$('.flow',d).forEach(f=>{f.classList.remove('playing');$$('li',f).forEach(l=>l.className='')});st.textContent=idle};
 $$('[data-show]',d).forEach(b=>b.addEventListener('click',()=>{stop();$$('[data-show]',d).forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.flow',d).forEach(f=>f.hidden=f.dataset.flow!==b.dataset.show)}));
 $('[data-run]',d).addEventListener('click',()=>{stop();const f=cur(),li=$$('li',f);let i=0;f.classList.add('playing');
  const step=()=>{if(i)li[i-1].className='did';if(i===li.length){clearInterval(timer);f.classList.remove('playing');st.textContent='Finished. Every step is in the log.';return}
   li[i].className='on';st.textContent=`Step ${i+1} of ${li.length}: ${$('b',li[i]).textContent}`;i++};
  step();timer=setInterval(step,calm?1800:1100)})});

// copy buttons
$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{const code=document.getElementById(b.dataset.copy);
 try{await navigator.clipboard.writeText(code.textContent);b.textContent='Copied'}catch{getSelection().selectAllChildren(code);b.textContent='Selected, now press Ctrl+C'}
 setTimeout(()=>b.textContent='Copy script',2500)}));

// health check
const KEY='aikorp-check';
const summary=()=>{const a=store.get(KEY)||{},k=Object.keys(a);if(!k.length)return'';const s=k.reduce((t,x)=>t+a[x]*5,0),w=['No or not sure','Partly','Yes'];
 return `Self-check: ${s} out of 100, ${k.length} of 10 answered.\n`+k.map(x=>`- ${D.svc[x][0]}: ${w[a[x]]}`).join('\n')};
const check=$('[data-check]');
if(check){const keys=$$('[data-q]',check).map(f=>f.dataset.q), board=$('.board');
 const saved=store.get(KEY)||{};keys.forEach(k=>{if(k in saved){const i=document.getElementById(`q-${k}-${saved[k]}`);if(i)i.checked=true}});
 const draw=()=>{const a={};keys.forEach(k=>{const i=$(`[name="q-${k}"]:checked`,check);if(i)a[k]=+i.value});
  const n=Object.keys(a).length, s=keys.reduce((t,k)=>t+(a[k]||0)*5,0);n?store.set(KEY,a):store.del(KEY);
  $$('.room',board).forEach(g=>{const v=a[g.dataset.room];g.classList.toggle('off',!v);g.classList.toggle('half',v===1)});
  const line=$('[data-score-line]'),b=document.createElement('b');b.textContent=s;line.replaceChildren(b,n===10?' of 100':` of 100, with ${10-n} ${n===9?'question':'questions'} to go`);
  const weak=keys.filter(k=>k in a&&a[k]<2).sort((x,y)=>a[x]-a[y]);
  $('[data-res-title]').textContent=!n?'Your list of fixes':weak.length?`${weak.length} ${weak.length===1?'room needs':'rooms need'} work`:n===10?'Every room is lit':'Nothing to fix so far';
  $('[data-res-sub]').textContent=!n?'Answer a question above and its first fix appears here. The full list comes from our free health check.':weak.length?'Darkest rooms first. These are starting points, based only on your answers.':n===10?'By your own answers you are in good shape. A second pair of eyes can still confirm it.':'Keep going to see the rest.';
  $('[data-fixes]').replaceChildren(...weak.map(k=>{const li=document.createElement('li'),t=document.createElement('b'),p=document.createElement('p');t.textContent=D.svc[k][0];p.textContent=D.fix[k];li.append(t,p);return li}));
  $('[data-send]').parentElement.hidden=!n};
 check.addEventListener('change',draw);$('[data-reset]').addEventListener('click',()=>{check.reset();draw()});
 $('[data-send]').addEventListener('click',()=>{try{sessionStorage.setItem('aikorp-send','1')}catch{}});draw()}

// calculator
const calc=$('[data-calc]');
if(calc){const v=id=>Math.min(1e5,Math.max(0,+document.getElementById(id).value||0)), inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
 const draw=()=>{const seats=v('c-seats'),price=v('c-price'),idle=Math.min(v('c-idle'),seats),over=Math.min(v('c-over'),seats-idle),bill=seats*price,m=Math.min(bill,idle*price+over*Math.min(v('c-diff'),price)),pc=bill?Math.round(m/bill*100):0;
  $('[data-year]').textContent=inr(m*12);$('[data-month]').textContent=inr(m);$('[data-bar]').style.width=pc+'%';$('[data-share]').textContent=`That is ${pc}% of your licence bill.`};
 calc.addEventListener('input',draw);calc.addEventListener('submit',e=>e.preventDefault());draw()}

// contact form
const form=$('[data-contact]'), born=Date.now();
function prefill(){if(!form)return;try{if(sessionStorage.getItem('aikorp-send')){const m=$('#f-message'),s=summary();if(s&&!m.value.includes('Self-check:'))m.value=(m.value?m.value+'\n\n':'')+s+'\n\n';sessionStorage.removeItem('aikorp-send')}}catch{}}
if(form){if(!preview)prefill();const msg=$('[data-formmsg]');
 const say=(t,bad)=>{msg.textContent=t;msg.classList.toggle('bad',!!bad)};
 form.addEventListener('submit',async e=>{e.preventDefault();
  const bad=$$('[required]',form).filter(i=>{const ok=i.checkValidity()&&(i.type==='checkbox'||i.value.trim());i.setAttribute('aria-invalid',!ok);return !ok});
  if(bad.length){bad[0].focus();return say(bad[0].type==='checkbox'?'Please tick the box so that we may reply to you.':bad[0].id==='f-email'?'Please enter a work email we can reply to.':'Please fill in your name, email and message.',true)}
  if(preview)return say('This is a preview, so nothing was sent. The form works once the site is on Azure.');
  const b=$('button[type=submit]',form);b.disabled=true;say('Sending…');
  const body=Object.fromEntries(new FormData(form));body.consent=true;body.elapsed=Date.now()-born;
  try{const r=await fetch('/api/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
   const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'');form.reset();say('Thank you. Your message has reached us, and we will reply by email.')}
  catch(x){say((x.message&&x.message.length<160&&!/fetch/i.test(x.message)?x.message+' ':'Your message was not sent. ')+`You can also write to ${D.email}.`,true)}
  finally{b.disabled=false}});
 form.addEventListener('input',e=>e.target.removeAttribute('aria-invalid'))}
}
