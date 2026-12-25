// The Aikorp building: one room per service. Rooms carry data-room so the page scripts can light them.
const P='#2b1230',M='#d81e5b',Y='#ffc629',T='#0e7c7b',S='#9fd8e8',W='#fff',O='#f0803c',L='#f3e9f0';
const r=(x,y,w,h,f,q=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${q}" ${e}/>`;
const c=(x,y,q,f)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const p=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const l=(d,s=P,w=3)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// person standing with feet at y; seated hides the legs
const man=(x,y,shirt,skin='#a86a43',sit=0)=>(sit?'':r(x-9,y-24,7,24,P,2)+r(x+2,y-24,7,24,P,2))+
  p(`M${x-13} ${y-20}v-20q0-12 13-12t13 12v20z`,shirt)+c(x,y-62,10,skin)+p(`M${x-10.5} ${y-62}a10.5 10.5 0 0 1 21 0q-6-6-12-5t-9 5z`,P);
const desk=(x,y,w,f=P)=>r(x,y-28,w,5,f,1)+r(x+5,y-24,4,24,f)+r(x+w-9,y-24,4,24,f);
const screen=(x,y,w=34,h=24,f=S)=>r(x,y-h-6,w,h,P,3)+r(x+3,y-h-3,w-6,h-6,f,1)+r(x+w/2-3,y-6,6,6,P);

const rooms={
 teams:{n:'Teams',x:28,y:118,w:372,h:120,f:'#dcd3f3',i:
  r(180,134,120,52,P,5)+r(185,139,110,42,'#7d6ac8',2)+c(212,155,8,'#e3b591')+p('M198 178q0-12 14-12t14 12z',W)+c(266,155,8,'#8d5a3b')+p('M252 178q0-12 14-12t14 12z',Y)+
  man(110,238,M,'#c68863',1)+man(168,238,T,'#8d5a3b',1)+man(310,238,O,'#a86a43',1)+man(362,232,W,'#c68863',0)+
  r(82,210,256,8,P,4)+r(204,216,12,22,P)+r(140,203,20,7,W,2)+r(270,203,20,7,W,2)},
 copilot:{n:'Copilot',x:408,y:118,w:184,h:120,f:'#ffd3df',i:
  man(462,238,Y,'#8d5a3b',1)+desk(476,238,74)+screen(496,210,40,28,W)+p('M516 186l3 6 6 3-6 3-3 6-3-6-6-3 6-3z',M)+
  p('M548 146h30q6 0 6 6v16q0 6-6 6h-16l-8 8v-8h-6q-6 0-6-6v-16q0-6 6-6z',W)+l('M550 156h26M550 164h16',M,3)+r(424,218,14,20,T,2)+p('M431 220q-14-16-4-28 6 10 4 28zM431 220q14-12 8-24-10 8-8 24z',T)},
 exchange:{n:'Exchange',x:28,y:246,w:183,h:120,f:'#ffe39a',i:
  [0,1,2].map(a=>[0,1,2].map(b=>r(112+a*30,277+b*20,27,17,'#8a5a1e',1)+(((a+b)%2)?r(116+a*30,283+b*20,19,11,W,1):'')).join('')).join('')+
  man(70,366,T,'#c68863')+r(88,322,34,22,W,2,`stroke="${P}" stroke-width="2.5"`)+l('M89 324l16 11 16-11',P,2.5)+r(128,344,74,22,'#b97a2c',3)+r(136,336,24,10,W,1)+r(164,336,24,10,W,1)+r(170,338,8,4,M)},
 sharepoint:{n:'SharePoint',x:219,y:246,w:182,h:120,f:'#c4e6e2',i:
  [0,1,2].map(b=>r(232,298+b*28,104,4,P)+[0,1,2,3,4,5,6,7].map(a=>r(235+a*12.4,278+b*28+(a*7%5),9.5,20-(a*7%5),[T,W,M,Y,T,O,W,P][(a+b*3)%8],1)).join('')).join('')+
  r(232,276,4,90,P)+r(332,276,4,90,P)+man(370,366,W,'#a86a43')+r(350,320,20,26,Y,2)+l('M354 328h12M354 334h12',P,2)},
 purview:{n:'Purview',x:409,y:246,w:183,h:120,f:'#d9c9e0',i:
  r(476,276,104,90,P,6)+c(526,321,38,'#8b7893')+c(526,321,30,'#b7a6be')+l('M526 299v44M504 321h44M510 305l32 32M542 305l-32 32',P,4)+c(526,321,8,Y)+r(570,310,7,22,Y,2)+
  man(440,366,M,'#8d5a3b')},
 defender:{n:'Defender',x:28,y:374,w:183,h:130,f:'#f7b9a5',i:
  [0,1,2].map(a=>r(96+a*36,404,32,24,P,2)+r(99+a*36,407,26,18,a==1?M:S,1)).join('')+l('M144 416l3 3 6-7',W,2.5)+
  [0,1,2].map(a=>r(96+a*36,432,32,24,P,2)+r(99+a*36,435,26,18,a==2?Y:S,1)).join('')+
  man(74,504,P,'#c68863',1)+desk(92,504,108)},
 entra:{n:'Entra ID',x:219,y:374,w:182,h:130,f:'#bfe2ee',i:
  r(282,410,60,94,P,3)+r(287,415,24,89,W)+r(313,415,24,89,'#e4f3f8')+c(307,462,2.5,P)+c(317,462,2.5,P)+
  r(348,440,16,26,P,3)+r(351,443,10,8,'#41c98b',1)+c(356,458,3,Y)+
  man(252,504,O,'#a86a43')+r(268,448,14,18,W,2,`stroke="${P}" stroke-width="2"`)+c(275,454,3,M)+man(382,504,T,'#8d5a3b')},
 intune:{n:'Intune',x:409,y:374,w:183,h:130,f:'#ffd98a',i:
  r(424,472,152,6,P,2)+r(430,478,5,26,P)+r(565,478,5,26,P)+
  r(432,440,46,30,P,3)+r(435,443,40,24,S,1)+r(426,468,58,4,'#8b7893',2)+r(494,436,24,36,P,3)+r(497,440,18,28,W,1)+r(528,446,15,26,P,3)+r(530,449,11,19,Y,1)+
  l('M449 455l5 5 9-10M501 454l4 4 7-8',T,3)+man(560,472,M,'#c68863',1)},
 automation:{n:'Automation',x:28,y:520,w:278,h:122,f:'#f4c7a8',i:
  r(48,612,240,12,P,6)+[60,100,140,180,220,260].map(a=>c(a+6,618,4,'#8b7893')).join('')+
  r(62,586,30,26,W,2)+l('M69 594l6 5-6 5M79 605h8',M,3)+r(132,586,30,26,W,2)+l('M139 594l6 5-6 5M149 605h8',M,3)+r(236,586,30,26,W,2)+l('M243 598l6 6 11-12',T,3.5)+
  p('M184 612h30l-5-12h-20z',P)+l('M199 600L206 566 184 548',O,9)+c(206,566,7,P)+c(199,600,6,P)+l('M184 548l-14 10M184 548l-20-2',P,4)},
 azure:{n:'Azure',x:314,y:520,w:278,h:122,f:'#a9d3f0',i:
  [0,1,2,3].map(a=>r(396+a*46,538,40,104,P,3)+[0,1,2,3,4,5].map(b=>r(401+a*46,545+b*16,30,11,'#4d3a57',1)+c(406+a*46,550.5+b*16,2.4,(a*3+b)%5==0?Y:'#58d6a0')).join('')).join('')+
  man(356,642,Y,'#a86a43')+r(368,590,18,24,W,2)}
};
export const roomNames=Object.fromEntries(Object.entries(rooms).map(([k,v])=>[k,v.n]));

export function building({interactive=false,label='Cutaway drawing of an office building with one room for each Microsoft 365 and Azure service'}={}){
 const sky=p('M-900 512V452h70v-26h50v-30q20-34 40 0v30h60v30h90v-60h16v-90l8-20 8 20v90h16v76h120v-30h80v-34q34-52 68 0v34h80v30h100v40z','#ffd35c')+
  p('M620 512v-70h70v-40h54v26h60v-70h10v-60l7-18 7 18v60h10v84h90v-44q40-60 80 0v44h400v70z','#ffd35c');
 const tree=(x,s=1)=>`<g transform="translate(${x} 512) scale(${s})">`+r(-5,-60,10,60,'#7a4a2a',2)+c(0,-88,34,T)+c(-24,-66,24,T)+c(24,-64,26,T)+p('M0-122a34 34 0 0 0-10 66 60 60 0 0 0 40 16 26 26 0 0 0 18-38 34 34 0 0 0-48-44z','#0a6463')+'</g>';
 return `<svg class="bldg${interactive?' live':''}" viewBox="0 0 620 652" ${interactive?'role="group"':'role="img"'} aria-label="${label}">
<g class="scene">${sky}${r(-3000,512,6620,3000,'#b8432f')}${r(-3000,512,6620,10,'#8f2f22')}${tree(-56,1.15)}${tree(-142,.8)}${tree(690,1.1)}${tree(790,.8)}
${c(-250,600,12,'#a33827')+c(-90,580,9,'#a33827')+c(-140,640,16,'#a33827')+c(700,600,14,'#a33827')+c(820,570,10,'#a33827')}</g>
${r(20,110,580,542,P,4)}
${r(70,62,64,48,'#1d1d1d',6)+r(64,54,76,10,'#333',5)+r(76,72,52,4,'#333')+r(76,86,52,4,'#333')+l('M420 110V34M400 48h40M406 62h28',P,4)+p('M500 110l16-40 44 26z',W)+l('M540 82l14-14',P,3)+c(556,66,4,M)+r(512,96,8,14,P)}
${l('M232 110V28',P,4)+p('M234 27h88l-13 15.5 13 15.5h-88z',M)}<text x="243" y="50" class="flag">AIKorp</text>
${Object.entries(rooms).map(([k,v])=>`<g class="room" data-room="${k}"${interactive?` role="button" tabindex="0" aria-label="${v.n}"`:''}><rect class="wall" x="${v.x}" y="${v.y}" width="${v.w}" height="${v.h}" fill="${v.f}"/><g class="kit">${v.i}</g><text x="${v.x+9}" y="${v.y+22}">${v.n}</text><rect class="frame" x="${v.x+2}" y="${v.y+2}" width="${v.w-4}" height="${v.h-4}"/></g>`).join('\n')}
</svg>`;
}

// One room on its own, cropped from the same drawing.
export const room=k=>{const v=rooms[k];return `<svg class="roomcut" viewBox="${v.x-6} ${v.y-6} ${v.w+12} ${v.h+12}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Drawing of the ${v.n} room">${r(v.x-6,v.y-6,v.w+12,v.h+12,P,4)}<g class="room"><rect class="wall" x="${v.x}" y="${v.y}" width="${v.w}" height="${v.h}" fill="${v.f}"/><g class="kit">${v.i}</g></g></svg>`};
