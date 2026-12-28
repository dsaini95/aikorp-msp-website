// Deletion check: the page. build.mjs puts CONFIG and deletion-rules.mjs above this file.
const $=(s,e=document)=>e.querySelector(s), root=$('[data-deletion]');
if(root){
const el=(t,c,...kids)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...kids.filter(k=>k!==''&&k!=null));return e};
const today=floorDay(Date.now()), nice=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}), plain=t=>new Date(t).toISOString().slice(0,10);
const G='https://graph.microsoft.com/', SCOPES=['User.Read.All','Group.Read.All'], back=location.origin+'/deletion-check';
const status=$('[data-say]',root), say=(t,bad)=>{status.textContent=t;status.classList.toggle('bad',!!bad)};
const val=id=>document.getElementById(id);

// What has been read so far. It lives in this tab's memory only and is never stored or sent.
let graph=null, file=null, fileName='', order='';
const settings=()=>({keep:Math.min(3650,Math.max(30,Math.round(+val('d-keep').value)||30)),exempt:val('d-exempt').checked,client:val('d-client').value.trim(),by:val('d-by').value.trim()});

const ago=n=>new Date(today-n*DAY+9*36e5).toISOString();
const sample=()=>({graph:{users:[{displayName:'Tom Reed',userPrincipalName:'tom@example.com',deletedDateTime:ago(28)},{displayName:'Priya Rao',userPrincipalName:'priya@example.com',deletedDateTime:ago(9)}],groups:[{displayName:'Finance 2025',groupTypes:['Unified'],deletedDateTime:ago(26)},{displayName:'Office move',groupTypes:['Unified'],deletedDateTime:ago(12)}],expiring:[{displayName:'Marketing campaign',expirationDateTime:ago(-41)}],errors:{}},
 file:[{email:'ana@example.com',name:'ana@example.com',unlicensed:today-64*DAY,scheduled:null,blocked:'Owner active in Entra ID'},{email:'sam@example.com',name:'sam@example.com',unlicensed:today-20*DAY,scheduled:today+10*DAY,blocked:'Retention period'},{email:'lee@example.com',name:'lee@example.com',unlicensed:today-200*DAY,scheduled:null,blocked:'Retention policy'}]});

function collect(g,f,s){const items=[],checks=[],put=(name,list,done,why)=>{if(!done)return checks.push([name,false,why]);const got=list.filter(Boolean);items.push(...got);checks.push([name,true,`${got.length} found`])};
 const listed=new Set((f||[]).map(r=>r.email).filter(Boolean)), later=CONFIG.appId?'Sign in with Microsoft above to check this.':'Sign-in is coming soon. Until then, look in the Microsoft 365 admin center.', err=k=>g?g.errors[k]:later;
 put('Deleted users',(g?.users||[]).filter(u=>u.userType!=='Guest').map(u=>deletedUser(u,today,s.keep,listed.has(bareUpn(u.userPrincipalName).toLowerCase()))),g&&!g.errors.users,err('users'));
 put('Deleted groups and teams',(g?.groups||[]).map(x=>deletedGroup(x,today)),g&&!g.errors.groups,err('groups'));
 put('Groups set to expire',(g?.expiring||[]).map(x=>expiringGroup(x,today)),g&&!g.errors.expiring,err('expiring'));
 put('Unlicensed OneDrives',(f||[]).map(r=>unlicensed(r,today,s.exempt)),!!f,'Add the CSV file from the SharePoint admin center above.');
 checks.push(['Power Platform environments',false,'A web page cannot read these. See “What this page cannot check” below.'],['Teams recordings',false,'A web page cannot read everyone’s recordings. By default they expire after 120 days.']);
 return {items:items.sort((a,b)=>a.next[0]-b.next[0]||a.kind.localeCompare(b.kind)||a.name.localeCompare(b.name)),checks}}

const BANDS=[['Act this week','in the next 7 days',0,7],['Decide this month','in 8 to 30 days',8,30],['Plan ahead','in 31 to 90 days',31,90],['On the horizon','after 90 days',91,Infinity]];
let shown=null;
function draw(){const real=graph||file, d=real?{graph,file}:sample(), s=settings(), {items,checks}=collect(d.graph,d.file,s), soon=items.filter(i=>i.days<=90).length;
 shown={items,real,s};
 const left=i=>i.overdue?'overdue':i.days===0?'today':i.days===1?'1 day left':`${i.days} days left`;
 $('[data-tag]',root).textContent=real?'Your report':'Sample report with invented names';
 $('[data-headline]',root).textContent=soon===1?'1 item changes or is deleted in the next 90 days':`${soon} items change or are deleted in the next 90 days`;
 const meta=[['Prepared for',s.client],['Prepared by',s.by],['Date',nice(today)],['Items found',String(items.length)]].filter(x=>x[1]);
 $('[data-meta]',root).replaceChildren(...meta.map(([a,b])=>el('div','',el('dt','',a),el('dd','',b))));
 const missed=checks.slice(0,4).filter(c=>!c[1]).length, warn=$('[data-warn]',root);warn.hidden=!missed;warn.textContent=`This list is not complete yet. ${missed} of the 4 checks on this page ${missed===1?'has':'have'} not run. See Coverage below.`;
 const within=([,,a,b])=>items.filter(i=>i.days>=a&&i.days<=b);
 $('[data-figures]',root).replaceChildren(...BANDS.map(b=>el('div','',el('strong','',String(within(b).length)),el('span','',b[1]))));
 const weeks=Array.from({length:13},(_,w)=>items.filter(i=>Math.floor(i.days/7)===w).length), top=Math.max(1,...weeks);
 $('[data-weeks]',root).replaceChildren(...weeks.map((n,w)=>{const bar=el('i');bar.style.height=Math.round(110*n/top)+'px';return el('div','',el('b','',n?String(n):''),bar,el('span','',new Date(today+w*7*DAY).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})))}));
 $('[data-lists]',root).replaceChildren(...BANDS.map((b,n)=>{const list=within(b);if(!list.length)return '';
  const body=el('tbody','',...list.map(i=>{const what=el('td','',i.next[1]);if(!i.overdue&&i.final[0]>i.next[0])what.append(el('small','',`Then on ${nice(i.final[0])}: ${i.final[1]}`));if(i.past)what.append(el('small','',`Already happened: ${i.past}`));
   return el('tr','',el('td','',el('b','',i.overdue?'Now':nice(i.next[0])),el('small','',left(i))),el('td','',el('b','',i.name),el('small','',i.kind)),what,el('td','',i.keep,i.note?el('small','',i.note):''),el('td','',el('small','',i.basis)))}));
  return el('section',n?'':'urgent',el('h3','',b[0]),el('table','',el('thead','',el('tr','',...['Date','Item','What happens','To keep it','Source of date'].map(t=>el('th','',t)))),body))}).filter(Boolean));
 if(!items.length)$('[data-lists]',root).replaceChildren(el('p','',missed?'Nothing was found in the checks that ran.':'Nothing was found. That is good news.'));
 $('[data-cover]',root).replaceChildren(...checks.map(([n,ok,t])=>el('tr','',el('td','',el('b','',n)),el('td',ok?'':'no',ok?'Checked':'Not checked'),el('td','',t))));
 $('[data-clear]',root).hidden=!real}

// Reads one list from Microsoft Graph, page by page. GET only.
async function readAll(path,token){const out=[];let next=G+'v1.0/'+path,tries=0;
 while(next){if(!next.startsWith(G))throw new Error('Microsoft sent an address we did not expect, so the check stopped.');
  const r=await fetch(next,{headers:{authorization:'Bearer '+token}});
  if((r.status===429||r.status===503)&&tries++<4){await new Promise(f=>setTimeout(f,1000*Math.min(30,+r.headers.get('retry-after')||2*tries)));continue}
  if(r.status===401||r.status===403)throw new Error('Your account is not allowed to read this. Ask for the Global Reader role, then try again.');
  if(!r.ok)throw new Error(`Microsoft answered with error ${r.status}. Try again in a few minutes.`);
  const j=await r.json();out.push(...(j.value||[]));next=j['@odata.nextLink'];tries=0}
 return out}
async function readTenant(token){const errors={}, get=(k,p)=>readAll(p,token).catch(e=>{errors[k]=e instanceof TypeError?'Microsoft could not be reached. Check your connection and try again.':e.message;return []});
 const [users,groups,expiring]=await Promise.all([get('users','directory/deletedItems/microsoft.graph.user?$select=id,displayName,userPrincipalName,userType,deletedDateTime&$top=999'),
  get('groups','directory/deletedItems/microsoft.graph.group?$select=id,displayName,groupTypes,deletedDateTime&$top=999'),
  get('expiring',"groups?$filter=groupTypes/any(c:c eq 'Unified')&$select=id,displayName,expirationDateTime&$top=999")]);
 return {users,groups,expiring,errors}}

// Microsoft's own sign-in library, loaded only when it is needed and served from this site.
let app;
async function signin(){if(app)return app;
 if(!window.msal)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=CONFIG.msal;s.onload=ok;s.onerror=()=>no(new Error('The sign-in code did not load. Check your connection and try again.'));document.head.append(s)});
 app=await window.msal.createStandardPublicClientApplication({auth:{clientId:CONFIG.appId,authority:'https://login.microsoftonline.com/organizations',redirectUri:back},cache:{cacheLocation:'sessionStorage'}});return app}
const adminLink=()=>`https://login.microsoftonline.com/organizations/v2.0/adminconsent?${new URLSearchParams({client_id:CONFIG.appId,scope:SCOPES.map(s=>G+s).join(' '),redirect_uri:back,state:'approved'})}`;
const needAdmin=()=>{const box=$('[data-admin]',root);box.hidden=false;$('a',box).href=adminLink()};
function explain(e){const t=`${e?.errorCode||''} ${e?.errorMessage||e?.message||''}`;
 if(/AADSTS(90094|900941|900981|65001|65004)|access_denied|consent/i.test(t)){needAdmin();return 'Nothing was read, because an admin has not approved this check yet.'}
 if(/user_cancelled/i.test(t))return 'You closed the sign-in, so nothing was read.';
 return e?.errorCode?`Sign-in did not work (${e.errorCode}). Please try again.`:e?.message||'Sign-in did not work. Please try again.'}

const go=$('[data-signin]',root);
if(CONFIG.appId){
 go.addEventListener('click',async()=>{go.disabled=true;say('Opening the Microsoft sign-in page…');try{await (await signin()).loginRedirect({scopes:SCOPES,prompt:'select_account'})}catch(e){go.disabled=false;say(explain(e),true)}});
 addEventListener('pageshow',e=>{if(e.persisted)go.disabled=false});
 const q=new URLSearchParams(location.search);
 if(q.has('admin_consent')||q.has('error')&&q.get('state')==='approved'){history.replaceState(null,'','/deletion-check');q.has('error')?(needAdmin(),say('The approval was not given.',true)):say('Approved. You can sign in now.')}
 else if(/[#&](code|error)=/.test(location.hash))(async()=>{go.disabled=true;say('Reading your tenant…');
  try{const a=await signin(), r=await a.handleRedirectPromise();
   if(r?.accessToken){try{graph=await readTenant(r.accessToken)}finally{await a.clearCache()}
    draw();const bad=Object.keys(graph.errors).length;say(bad?'Finished, but some checks could not run. See Coverage in the report.':'Finished. Your report is below.',!!bad);$('[data-report]',root).scrollIntoView()}
   else say('Please sign in again.')}
  catch(e){say(explain(e),true)}finally{go.disabled=false}})();
}

const pick=val('d-file'), ask=$('[data-order]',root);let text='';
function readFile(){try{file=readUnlicensed(text,order);ask.hidden=true;draw();say(`${fileName} read. It stayed on this computer.`)}
 catch(e){file=null;draw();if(e instanceof AskOrder){ask.hidden=false;say('One question about the dates in your file.');$('button',ask).focus()}else say(e.message,true)}}
pick.addEventListener('change',async()=>{const f=pick.files[0];if(!f)return;pick.value='';order='';ask.hidden=true;
 if(f.size>2e7)return say('This file is too big. It should be the CSV from the SharePoint admin center.',true);
 fileName=f.name;try{text=await f.text()}catch{return say('The file could not be read.',true)}readFile()});
ask.addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(b){order=b.dataset.set;readFile()}});
$('[data-settings]',root).addEventListener('input',draw);
$('[data-clear]',root).addEventListener('click',()=>{graph=file=null;text=fileName=order='';ask.hidden=true;draw();say('Cleared. This page holds none of your data now.')});
$('[data-print]',root).addEventListener('click',()=>print());
$('[data-save]',root).addEventListener('click',()=>{const rows=[['Type','Name','Next change','Next date','Days left','Final step','Final date','Already happened','Source of date','To keep it','Note'],...shown.items.map(i=>[i.kind,i.name,i.next[1],plain(i.next[0]),i.days,i.final[1],plain(i.final[0]),i.past,i.basis,i.keep,i.note])];
 const a=el('a'), u=URL.createObjectURL(new Blob([toCsv(rows)],{type:'text/csv'}));a.href=u;a.download=`${shown.real?'':'sample-'}deletions-${plain(today)}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
draw();
}
