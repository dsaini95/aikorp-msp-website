// Deletion check: the date rules and file reading. No page code here, so test/ can run it in Node.
// Every date is midnight UTC in milliseconds, because Microsoft's clocks run in UTC.
export const DAY=864e5;
export const utc=(y,m,d)=>Date.UTC(y,m-1,d);
export const floorDay=v=>{const t=typeof v==='number'?v:Date.parse(v);return Number.isFinite(t)?Math.floor(t/DAY)*DAY:null};
const add=(t,n)=>t+n*DAY;
const RULE='Worked out from Microsoft’s rule', GIVEN='Date given by Microsoft';

// stages: [[date, what happens], ...]. The next one that has not passed leads the row.
export function makeItem({kind,name,stages,basis,keep,note=''},today){
 const s=[...stages].sort((a,b)=>a[0]-b[0]), last=s.at(-1), past=s.filter(x=>x[0]<today).at(-1), next=s.find(x=>x[0]>=today);
 return {kind,name:name||'No name',basis,keep,note,overdue:!next,next:next||[today,`Due since ${new Date(last[0]).toISOString().slice(0,10)}: ${last[1]}`],final:last,past:next&&past?past[1]:'',days:next?Math.round((next[0]-today)/DAY):0};
}
export const deletedUser=(u,today,keepDays=30,listed=false)=>{const d=floorDay(u.deletedDateTime);if(d===null)return null;
 const base={kind:'Deleted user',name:u.displayName||bareUpn(u.userPrincipalName),basis:RULE};
 if(listed)return makeItem({...base,stages:[[add(d,30),'Account can no longer be restored']],keep:'Restore the user in the admin center',note:'Their OneDrive is listed separately.'},today);
 const stages=keepDays===30?[[add(d,30),'Account can no longer be restored, and any OneDrive goes to the recycle bin']]:[[add(d,30),'Account can no longer be restored'],[add(d,keepDays),'Any OneDrive goes to the recycle bin']];
 return makeItem({...base,stages:[...stages,[add(d,keepDays+93),'Any OneDrive is permanently deleted']],keep:'Restore the user, or copy the OneDrive files',note:'This check cannot tell if the person had a OneDrive. A hold can keep it longer.'},today)};
// Entra puts the object id in front of a deleted user's sign-in name.
export const bareUpn=s=>String(s||'').replace(/^[0-9a-f]{32}/i,'');
export const deletedGroup=(g,today)=>{const d=floorDay(g.deletedDateTime);return d===null||!(g.groupTypes||[]).includes('Unified')?null:makeItem({kind:'Deleted group or team',name:g.displayName,stages:[[add(d,30),'Permanently deleted with its files and mail']],basis:RULE,keep:'Restore the group in the admin center'},today)};
export const expiringGroup=(g,today)=>{const d=floorDay(g.expirationDateTime);return d===null?null:makeItem({kind:'Expiring group or team',name:g.displayName,stages:[[d,'Expires and is deleted unless renewed'],[add(d,30),'Permanently deleted']],basis:GIVEN,keep:'Ask an owner to renew it',note:'Groups in active use can renew by themselves.'},today)};
// Education, GCC and DoD tenants are outside the unlicensed OneDrive rules, so only Microsoft's own dates count there.
export const unlicensed=(r,today,exempt=false)=>{let stages=[],basis=RULE;
 if(r.unlicensed!==null&&!exempt)stages=[[add(r.unlicensed,60),'Read-only'],[add(r.unlicensed,93),'Archived, so nobody can open it']];
 if(r.scheduled!==null){stages=[...stages.filter(s=>s[0]<r.scheduled),[r.scheduled,'Microsoft is scheduled to delete it']];basis=GIVEN}
 else if(stages.length)stages.push([Math.max(add(r.unlicensed,365),utc(2027,7,1)),'Microsoft may delete it if storage is still unpaid, even under a hold']);
 return stages.length?makeItem({kind:'Unlicensed OneDrive',name:r.name,stages,basis,keep:'Assign a licence, turn on billing, or move the files',note:r.blocked?`Deletion blocked by: ${r.blocked}.`:''},today):null};

export function parseCsv(text){const rows=[];let row=[],cell='',quoted=false;text=text.replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++){const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else quoted=false}else cell+=c}
  else if(c==='"')quoted=true;else if(c===','){row.push(cell);cell=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);cell='';if(row.some(x=>x.trim()))rows.push(row);row=[]}
  else cell+=c}
 row.push(cell);if(row.some(x=>x.trim()))rows.push(row);return rows}
export class AskOrder extends Error{}
const NUM=/^\s*(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/;
// Columns are found by name, because Microsoft changes the export. order: 'dmy', 'mdy' or '' to work it out.
export function readUnlicensed(text,order=''){const [head,...rows]=parseCsv(text);
 if(!head)throw new Error('This file is empty.');
 const col=re=>head.findIndex(h=>re.test(h.trim())), cDate=col(/^\W*unlicensed\s*(on|date)/i), cPlan=col(/deletion scheduled/i), cBlock=col(/deletion blocked/i), cMail=col(/e-?mail/i), cUrl=col(/url/i);
 if(cDate<0)throw new Error('This file has no “Unlicensed on” column. Use the CSV from SharePoint admin center, Reports, OneDrive accounts.');
 const at=(r,c)=>c<0?'':(r[c]||'').trim();
 if(!order){const seen=rows.flatMap(r=>[at(r,cDate),at(r,cPlan)]).map(x=>x.match(NUM)).filter(Boolean);
  if(seen.length){const d=seen.some(m=>+m[1]>12), m=seen.some(m=>+m[2]>12);if(d===m)throw new AskOrder('The dates can be read two ways.');order=d?'dmy':'mdy'}}
 const date=s=>{if(!s)return null;const m=s.match(NUM);if(!m)return floorDay(/^\d{4}-\d\d-\d\d$/.test(s)||/[zZ]|[+-]\d\d:?\d\d$/.test(s)?s:s+' UTC')??floorDay(s);
  const [dd,mm]=order==='mdy'?[+m[2],+m[1]]:[+m[1],+m[2]], t=utc(+m[3],mm,dd), back=new Date(t);if(back.getUTCMonth()+1!==mm||back.getUTCDate()!==dd)throw new Error(`“${s}” is not a date in the order you chose.`);return t};
 return rows.map(r=>{const mail=at(r,cMail);return {email:mail.toLowerCase(),name:mail||at(r,cUrl).replace(/\/+$/,'').split('/').pop()||'Unknown owner',unlicensed:date(at(r,cDate)),scheduled:date(at(r,cPlan)),blocked:at(r,cBlock)}})}

// A cell that starts with = + - or @ would run as a formula in Excel.
const cell=v=>{v=String(v??'');if(/^[=+\-@\t\r]/.test(v))v="'"+v;return `"${v.replace(/"/g,'""')}"`};
export const toCsv=rows=>'\uFEFF'+rows.map(r=>r.map(cell).join(',')).join('\r\n')+'\r\n';
