// The pictures on the site: service icons, the live tenant map, the self-check dial and the result sheets.
import {services,runs} from './data.mjs';
const svc=Object.fromEntries(services.map(s=>[s.k,s]));
const paths={
 entra:'<circle cx="8" cy="15" r="4.5"/><path d="M11.3 11.7 20 3M16 7l3 3"/>',
 exchange:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
 defender:'<path d="M12 3 4.5 6v5.5c0 4.6 3.2 7.8 7.5 9.5 4.3-1.7 7.5-4.9 7.5-9.5V6zM8.7 12l2.3 2.3 4.3-4.6"/>',
 intune:'<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20"/>',
 sharepoint:'<path d="M3 18V6.5A1.5 1.5 0 0 1 4.5 5H9l2.5 3h8A1.5 1.5 0 0 1 21 9.5V18a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18z"/>',
 teams:'<path d="M4 5h16v11h-9l-4.5 4v-4H4zM8 9.5h8M8 12.5h5"/>',
 purview:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5"/>',
 copilot:'<path d="M12 3c.8 5 3.5 7.9 9 9-5.5 1.1-8.2 4-9 9-.8-5-3.5-7.9-9-9 5.5-1.1 8.2-4 9-9z"/>',
 automation:'<path d="M19.5 9A8 8 0 0 0 5 8M5 3.5V8h4.5M4.5 15A8 8 0 0 0 19 16M19 20.5V16h-4.5"/>',
 azure:'<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M7.5 7.5h.1M7.5 16.5h.1M12 7.5h4.5M12 16.5h4.5"/>',
};
export const icon=k=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[k]}</svg>`;

// Five wires from the node rows to the console. The box matches the CSS row height (76) and gap (12).
const wires=side=>`<svg class="wires ${side}" viewBox="0 0 120 428" aria-hidden="true">${[0,1,2,3,4].map(i=>{
 const y=38+88*i,t=214+(i-2)*34,x=i===2?60:i===1||i===3?40:78,s=Math.sign(t-y),r=9;
 const d=s?`M0 ${y}H${x-r}Q${x} ${y} ${x} ${y+s*r}V${t-s*r}Q${x} ${t} ${x+r} ${t}H120`:`M0 ${y}H120`;
 return `<g data-wire="${services[side==='l'?i:i+5].k}"><path d="${d}"/><path class="pulse" pathLength="100" d="${d}"/></g>`}).join('')}</svg>`;
const node=s=>`<a class="node" data-node="${s.k}" href="/services#svc-${s.k}">${icon(s.k)}<span><b>${s.n}</b><i>${s.p}</i></span></a>`;
const first=runs[0];
export const tenantMap=`<div class="map" data-map>
<div class="nodes l">${services.slice(0,5).map(node).join('')}</div>${wires('l')}
<div class="console"><div class="runs" role="group" aria-label="Choose what happens">${runs.map((r,i)=>`<button type="button" data-run-tab="${r.k}" aria-pressed="${!i}">${r.t}</button>`).join('')}</div>
<div class="screen" data-screen><ol>${first.s.map(([t])=>`<li>${t}</li>`).join('')}</ol><p class="now">${first.s[0][1]}</p></div>
<div class="foot"><span>A demonstration. Your steps can differ.</span><button type="button" data-pause hidden>Pause</button></div></div>
${wires('r')}<div class="nodes r">${services.slice(5).map(node).join('')}</div></div>`;

// Ten segments, one for each service. `demo` fills it with example answers.
const pt=(r,a)=>[200+r*Math.cos(a),200+r*Math.sin(a)].map(n=>n.toFixed(1)).join(' ');
export const dial=(demo={})=>`<svg class="dial" viewBox="0 0 400 400" role="img" aria-label="A dial with ten segments, one for each part of Microsoft 365 and Azure">${services.map((s,i)=>{
 const a=(i/10-.25)*2*Math.PI+.025,b=((i+1)/10-.25)*2*Math.PI-.025,m=(a+b)/2,[x,y]=[200+154*Math.cos(m),200+154*Math.sin(m)];
 const c=demo[s.k]===undefined?'':[' off',' half',''][demo[s.k]];
 return `<g class="seg${c}" data-seg="${s.k}"><path d="M${pt(192,a)}A192 192 0 0 1 ${pt(192,b)}L${pt(114,b)}A114 114 0 0 0 ${pt(114,a)}Z"/><svg x="${(x-17).toFixed(1)}" y="${(y-17).toFixed(1)}" width="34" height="34" viewBox="0 0 24 24">${paths[s.k]}</svg></g>`}).join('')}</svg>`;

// A small product-style panel used beside offers: rows of [service, text, state].
export const sheet=({t,note,rows})=>`<figure class="sheet"><figcaption><b>${t}</b><span>${note}</span></figcaption><ul>${rows.map(([k,x,st])=>`<li>${icon(k)}<span>${x}</span><em>${st}</em></li>`).join('')}</ul></figure>`;

// The strip of wires along the foot of each page heading.
export const strip=`<svg class="strip" viewBox="0 0 1440 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${['M0 14H300q10 0 10 10V32q0 10 10 10H820q10 0 10-10V24q0-10 10-10H1440','M0 42H180q10 0 10 10v8q0 10 10 10H620q10 0 10-10','M700 70H1080q10 0 10-10v-8q0-10 10-10H1440'].map(d=>`<path d="${d}"/><path class="pulse" pathLength="100" d="${d}"/>`).join('')}<circle cx="630" cy="56" r="5"/><circle cx="700" cy="70" r="5"/></svg>`;
