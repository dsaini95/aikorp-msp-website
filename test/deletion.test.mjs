import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/deletion-rules.mjs';
const T=R.utc(2026,12,28), iso=t=>new Date(t).toISOString().slice(0,10);
const lic=(u,s=null,x=false)=>R.unlicensed({name:'a',unlicensed:u,scheduled:s,blocked:''},T,x);
test('unlicensed OneDrive follows Microsoft’s published examples',()=>{
 assert.equal(iso(lic(R.utc(2026,1,1)).final[0]),'2027-07-01');
 assert.equal(iso(lic(R.utc(2026,7,1)).final[0]),'2027-07-01');
 assert.equal(iso(lic(R.utc(2026,8,1)).final[0]),'2027-08-01');
 const i=lic(R.utc(2026,10,25));assert.equal(iso(i.next[0]),'2027-01-26');assert.equal(i.past,'Read-only')});
test('a date from Microsoft wins, and exempt tenants use only that date',()=>{
 const i=lic(R.utc(2026,12,8),R.utc(2027,1,7));assert.equal(iso(i.final[0]),'2027-01-07');assert.equal(i.basis,'Date given by Microsoft');
 assert.equal(lic(R.utc(2026,1,1),null,true),null);assert.ok(lic(R.utc(2026,1,1),R.utc(2027,2,1),true))});
test('deleted users: 30 days, then 93 more, with a longer retention setting',()=>{
 const u={displayName:'P',deletedDateTime:'2026-12-18T09:00:00Z'};let i=R.deletedUser(u,T);
 assert.deepEqual([iso(i.next[0]),iso(i.final[0]),i.days],['2027-01-17','2027-04-20',20]);
 i=R.deletedUser(u,T,365);assert.equal(iso(i.next[0]),'2027-01-17');assert.equal(iso(i.final[0]),iso(R.utc(2026,12,18)+458*R.DAY));
 assert.equal(R.bareUpn('0123456789abcdef0123456789abcdefp@c.com'),'p@c.com')});
test('security groups and groups without an expiry are left out',()=>{
 assert.equal(R.deletedGroup({groupTypes:[],deletedDateTime:'2026-12-01T00:00:00Z'},T),null);
 assert.equal(R.expiringGroup({expirationDateTime:null},T),null);
 const late=R.deletedGroup({displayName:'x',groupTypes:['Unified'],deletedDateTime:'2026-11-01T00:00:00Z'},T);assert.ok(late.overdue);assert.equal(late.days,0)});
const H='Url,Owner email,Unlicensed due to,Deletion blocked by,Unlicensed on,Deletion scheduled on\r\n';
test('the CSV is read by column name, with quotes and either date order',()=>{
 const r=R.readUnlicensed('\uFEFF'+H+'https://x/personal/a_b/,A@b.com,"x, y","Say ""hi""",25/10/2026,\r\nhttps://x/personal/old/,,,,10/01/2026,07/02/2027\r\n');
 assert.equal(r.length,2);assert.equal(r[0].blocked,'Say "hi"');assert.equal(iso(r[0].unlicensed),'2026-10-25');assert.equal(r[1].name,'old');assert.equal(iso(r[1].scheduled),'2027-02-07');
 assert.equal(iso(R.readUnlicensed(H+'u,a,,,10/25/2026,')[0].unlicensed),'2026-10-25');
 for(const s of ['2026-10-25','2026-10-25T08:00:00Z','25 Oct 2026','October 25, 2026','10/25/2026 8:00:00 AM'])assert.equal(iso(R.readUnlicensed(H+`u,a,,,"${s}",`)[0].unlicensed),'2026-10-25',s)});
test('unclear dates are asked about, never guessed',()=>{
 assert.throws(()=>R.readUnlicensed(H+'u,a,,,03/04/2026,'),R.AskOrder);
 assert.equal(iso(R.readUnlicensed(H+'u,a,,,03/04/2026,','dmy')[0].unlicensed),'2026-04-03');
 assert.equal(iso(R.readUnlicensed(H+'u,a,,,03/04/2026,','mdy')[0].unlicensed),'2026-03-04');
 assert.throws(()=>R.readUnlicensed(H+'u,a,,,03/14/2026,','dmy'),/not a date/);
 assert.throws(()=>R.readUnlicensed('Foo\n1'),/Unlicensed on/);assert.throws(()=>R.readUnlicensed(''),/empty/)});
test('names cannot run as formulas in the spreadsheet',()=>assert.match(R.toCsv([['=1+1','a"b']]),/"'=1\+1","a""b"/));
