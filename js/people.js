/* Le petit café · персонажи. PEOPLE и COLETTE — только строки SVG, без зависимостей. */
(()=>{'use strict';
const INK='#3B2314',PAPER='#FFF9EE',CREAM='#F6ECDA',BRASS='#B88A3E',GOLD='#E6C478',BORD='#7C2D32';
const COL={rouge:'#B23A35',bleu:'#447596',vert:'#6F8F5E',jaune:'#E6B84F',noir:'#382C36',blanc:'#FBF3E4',rose:'#E3A09B',marron:'#80502F',gris:'#9D978F',orange:'#D57F3C',violet:'#7A5A8C'};
let uid=0;
/* геометрия */
const n=v=>{const r=Math.round(v*10)/10;return r===0?0:r};
const pt=p=>n(p[0])+' '+n(p[1]);
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const rot=(x,y,a)=>{a*=Math.PI/180;const c=Math.cos(a),s=Math.sin(a);return[x*c-y*s,x*s+y*c]};
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const mix=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const dark=(c,t=.24)=>mix(c,INK,t),lite=(c,t=.3)=>mix(c,PAPER,t);
/* сустав */
const ik=(a,b,l1,l2,side)=>{let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||.01;const m=l1+l2-.25;
if(d>m){b=[a[0]+dx*m/d,a[1]+dy*m/d];dx=b[0]-a[0];dy=b[1]-a[1];d=m}
const u=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-u*u));
return[a,[a[0]+(u*dx-side*h*dy)/d,a[1]+(u*dy+side*h*dx)/d],b]};
/* ось конечности: точки, нормали, доля длины */
const bone=(p,r=5)=>{const[A,B,C]=p,l1=Math.hypot(B[0]-A[0],B[1]-A[1])||.01,l2=Math.hypot(C[0]-B[0],C[1]-B[1])||.01;
const P=lerp(B,A,Math.min(r/l1,.5)),Q=lerp(B,C,Math.min(r/l2,.5)),q=t=>lerp(lerp(P,B,t),lerp(B,Q,t),t);
const s=[A,lerp(A,P,.5),P,q(.33),q(.67),Q,lerp(Q,C,.5),C],o=[];let len=0;
s.forEach((c,i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
if(i)len+=Math.hypot(c[0]-a[0],c[1]-a[1]);o.push({x:c[0],y:c[1],nx:-(b[1]-a[1])/d,ny:(b[0]-a[0])/d,t:len})});
o.forEach(c=>{c.t/=len});return o};
const at=(S,t)=>{let i=1;while(i<S.length-1&&S[i].t<t)i++;const a=S[i-1],b=S[i],k=Math.max(0,Math.min(1,(t-a.t)/((b.t-a.t)||1)));
return{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,nx:a.nx+(b.nx-a.nx)*k,ny:a.ny+(b.ny-a.ny)*k,t}};
const wid=(W,t)=>{const k=t*(W.length-1),i=Math.min(W.length-2,Math.floor(k));return W[i]+(W[i+1]-W[i])*(k-i)};
const smooth=(p,c)=>{let s=c+pt(p[0]);if(p.length<3)return s+'L'+pt(p[p.length-1]);
for(let i=1;i<p.length-1;i++)s+='Q'+pt(p[i])+' '+pt(i===p.length-2?p[i+1]:lerp(p[i],p[i+1],.5));return s};
/* трубка вдоль оси: a…b — по длине, k0…k1 — по ширине */
const tube=(S,W,a=0,b=1,k0=-1,k1=1)=>{const m=[at(S,a),...S.filter(p=>p.t>a+.02&&p.t<b-.02),at(S,b)],e=k=>m.map(p=>{const w=wid(W,p.t)*k;return[p.x+p.nx*w,p.y+p.ny*w]});
return smooth(e(k0),'M')+smooth(e(k1).reverse(),'L')+'Z'};
const ring=(S,W,t)=>{const p=at(S,t),w=wid(W,t);return`M${pt([p.x-p.nx*w,p.y-p.ny*w])}L${pt([p.x+p.nx*w,p.y+p.ny*w])}`};
const circ=(x,y,r,q=r)=>`M${n(x-r)} ${n(y)}a${n(r)} ${n(q)} 0 1 0 ${n(2*r)} 0a${n(r)} ${n(q)} 0 1 0 ${n(-2*r)} 0Z`;
/* рисование: S — с контуром, F — без, L — линия */
const S=(d,f,w)=>`<path d="${d}" fill="${f}"${w?` stroke-width="${w}"`:''}/>`;
const F=(d,f,o)=>`<path d="${d}" fill="${f}" stroke="none"${o?` opacity="${o}"`:''}/>`;
const L=(d,w=1.2,c,o)=>`<path d="${d}" fill="none" stroke-width="${w}"${c?` stroke="${c}"`:''}${o?` opacity="${o}"`:''}/>`;
const G=(x,y,a,s,m)=>`<g transform="translate(${n(x)} ${n(y)})${a?` rotate(${n(a)})`:''}${s&&s!==1?` scale(${s})`:''}">${m}</g>`;
/* шаблон с округлением чисел */
const q=(s,...v)=>s.reduce((a,t,i)=>a+(typeof v[i-1]==='number'?n(v[i-1]):v[i-1])+t);
/* телосложение */
const BODY={
f:{leg:62,tor:39,sh:11,hip:4.4,au:17.5,af:15.5,neck:5.4,hs:1,aw:[4.1,3.4,2.7],lw:[5.6,4.1,2.8],w:7.4,h:10.4,hand:.92,nk:2.7,fs:.94,bu:1.6},
m:{leg:63,tor:41,sh:13.4,hip:5,au:18.6,af:16.4,neck:4.4,hs:1.02,aw:[5,4.2,3.4],lw:[6.4,5.2,4],w:10.6,h:11,hand:1.06,nk:3.8,fs:1.06},
x:{leg:54,tor:46,sh:15.4,hip:6.6,au:18.4,af:16.2,neck:2.8,hs:1.07,aw:[6.3,5.3,4.1],lw:[8,6.5,4.9],w:16.5,h:16,hand:1.12,nk:5,fs:1.1,bel:4.5},
o:{leg:55,tor:36,sh:11.2,hip:4.7,au:16,af:14.4,neck:3.8,hs:1,aw:[4.6,3.9,3],lw:[6,4.5,3],w:10,h:11.6,hand:.94,nk:2.8,fs:.96,bel:1.5},
k:{leg:36,tor:27,sh:8.4,hip:3.5,au:11.8,af:10.6,neck:2.2,hs:.98,aw:[3.6,3.1,2.6],lw:[4.4,3.6,2.8],w:7.4,h:8.2,hand:.8,nk:2.3,fs:.8}};
/* лица: (0,0) — подбородок, взгляд вправо */
const FACE={
oval:'M-11.6-16C-12-8.2-6.6-1 1.6-.2C7.6-.4 11.7-7.4 11.8-15.6C11.8-24.4 7-29 0-29C-7.2-29-11.4-24-11.6-16Z',
man:'M-11.4-17C-11.8-9.5-10-5-6-1.6C-3.6 .4 5 .7 7.4-1.4C10.6-4 11.6-9 11.8-17C11.8-25 7-29.4 0-29.4C-7-29.4-11.2-25-11.4-17Z',
kid:'M-12-14.4C-12.2-6-6-.2 1.4-.2C8.4-.2 12.4-6 12.4-14.4C12.4-23.6 7.4-28.6 0-28.6C-7.4-28.6-11.9-23.6-12-14.4Z',
fat:'M-12.2-16C-13.6-8-10-1.4-3-.2C1 .6 5 .6 8-1C12.6-3.4 13.6-10 12.2-17C11.6-25 7-29 0-29C-7-29-11.6-24.4-12.2-16Z'};
const NOSE={
a:'M4.4-13Q6.4-10.8 4.9-10Q3.8-9.5 2.9-10.2',
b:'M3.8-15.8L6.9-10.6Q6.6-9 3.4-9.4',
c:'M3-13.6C6.2-14.8 9-12.6 8.4-10C7.8-7.8 4-7.6 2.4-9.6',
d:'M3.6-16.6L8.2-10.4Q7.8-8.6 3.6-9.2',
e:'M3.2-15.6C5.8-15.2 8.6-12 8.2-9.2C6.8-8.2 4.8-8.4 3.2-9.4'};
const LX=-2.7,RX=7.7,ROUGE='#D9776B',MAW='#6E2A2C',TONG='#C9746C';
const MOODS={joie:'joie',calme:'calme',triste:'triste',fatigue:'fatigue',fache:'fache',colere:'fache',surpris:'surpris',surprise:'surpris',pense:'pense'};
const eyesOf=(m,D)=>{const w=D.lash,dot=(x,y=-15.2,r=D.big?1.8:1.55,k=D.big?2.45:2.05)=>q`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${k}" fill="${INK}" stroke="none"/><circle cx="${x+.5}" cy="${y-.7}" r=".55" fill="${PAPER}" stroke="none"/>`;
const la=w?L(q`M${LX-3.7}-16.7Q${LX-2.2}-16.2 ${LX-1.7}-16.5Q${LX}-18.9 ${LX+1.8}-16.7M${RX+3.4}-16.7Q${RX+2}-16.2 ${RX+1.6}-16.5Q${RX}-18.9 ${RX-1.7}-16.7`,1.1):'';
if(m==='joie')return L(q`M${LX-2.4}-14.4Q${LX}-18 ${LX+2.4}-14.4M${RX-2.2}-14.4Q${RX}-18 ${RX+2.2}-14.4`,1.6)+(w?L(q`M${LX-2.4}-14.6l-1.5-.8M${RX+2.2}-14.6l1.4-.8`,.9):'');
if(m==='ferme')return L(q`M${LX-2.4}-15.4Q${LX}-12.6 ${LX+2.4}-15.4M${RX-2.2}-15.4Q${RX}-12.6 ${RX+2.2}-15.4`,1.5)+(w?L(q`M${LX-1.6}-14.2l-1.2 1M${LX}-13.8v1.4M${RX+1.4}-14.2l1 1M${RX}-13.8v1.4`,.9):'');
if(m==='surpris')return[LX,RX].map(x=>q`<ellipse cx="${x}" cy="-15.4" rx="3.5" ry="4.1" fill="${PAPER}" stroke-width="1.4"/><circle cx="${x+.4}" cy="-15.2" r="1.5" fill="${INK}" stroke="none"/>`).join('')+(w?L(q`M${LX-3}-17.8l-1.5-1M${RX+3}-17.8l1.3-1`,1):'');
if(m==='fatigue')return[LX,RX].map(x=>F(q`M${x-2.5}-15h5q-.4 2.6-2.5 2.6t-2.5-2.6Z`,PAPER)+F(q`M${x-1.2}-15h2.6q-.2 2-1.3 2t-1.3-2Z`,INK)+L(q`M${x-2.8}-15.1h5.6`,1.4)+L(q`M${x-2}-11.2q2 1 4 0`,.8,0,.6)).join('');
if(m==='pense')return dot(LX+.9,-16.2)+dot(RX+.7,-16.2)+la;
if(m==='triste')return dot(LX,-14.8)+dot(RX,-14.8)+L(q`M${LX-2.6}-15.8q1.6-1.8 4.4-2M${RX+2.6}-15.8q-1.6-1.8-4.2-2`,.9);
if(m==='bas')return dot(LX+.4,-14.4,1.5,1.5)+dot(RX+.2,-14.4,1.5,1.5)+L(q`M${LX-2.4}-15.6q2.4-1.2 5 0M${RX-2.4}-15.6q2.4-1.2 4.8 0`,1.2)+la;
return dot(LX)+dot(RX)+la};
/* [сдвиг, наклон] бровей */
const BROW={calme:[-.8,-.3],content:[-1.4,-.3],joie:[-1.6,0],triste:[-1,-2.2],fatigue:[.8,-1],fache:[1.6,2.6],surpris:[-4.4,.2],pense:[-1.4,-1],ferme:[-.6,0],chante:[-1.8,-.8],bas:[.2,0]};
const browsOf=(m,D)=>{const[dy,t]=BROW[m]||[0,0],y=-20.4+dy,u=m==='pense'?-1.6:0;
return L(q`M${LX-3} ${y-t*.5}Q${LX-.4} ${y-1.6-t*.1} ${LX+2.4} ${y+t}M${RX-2.4} ${y+t+u}Q${RX+.4} ${y-1.6-t*.1+u} ${RX+2.8} ${y-t*.5+u}`,D.bw||1.3,D.brow||mix(D.hair,INK,.45))};
const maw=d=>S(d,MAW,2.2);
const mouthOf=(m,D)=>{const lip=D.lip;let s;
if(m==='chante')s=maw('M.2-7.4Q3-8.6 5.8-7.4Q6.6-2.4 3-2.2Q-.6-2.4 .2-7.4Z')+F('M1.4-3.6Q3-4.8 4.6-3.6Q3-2.2 1.4-3.6Z',TONG);
else if(m==='joie')s=maw('M-1.8-7.8Q2.8-6.6 7-8Q6.8-2.4 2.8-2.2Q-1.2-2.2-1.8-7.8Z')+F('M-1.2-7.2Q2.8-6 6.5-7.4L6.2-5.8Q2.8-4.8-.8-5.8Z',PAPER)+F('M.6-3.4Q2.8-4.8 5-3.6Q2.8-1.6 .6-3.4Z',TONG);
else if(m==='parle')s=maw('M0-7.2Q2.8-8 5.6-7.3Q5.6-2.8 2.8-2.8Q0-2.8 0-7.2Z')+F('M1-3.8Q2.8-5 4.6-3.8Q2.8-2.2 1-3.8Z',TONG);
else if(m==='langue')s=L('M-1.2-6.4Q2.8-4.4 6.4-6.8',1.4)+S('M3.4-5.4Q3.4-2.2 5-2.4Q6.5-2.6 5.8-6Z',TONG,1.2);
else if(D.gap&&m==='content')s=maw('M-1.8-7.6Q2.8-6.6 7-7.8Q6.4-3 2.8-2.8Q-.8-3-1.8-7.6Z')+F('M-1.2-7Q2.8-6 6.5-7.2L6-5.2Q2.8-4.4-.5-5.2Z',PAPER)+F('M2.3-6.5h1.8v2h-1.8Z',MAW);
else if(m==='surpris')s=maw('M1-5.4C1-8.4 5-8.4 5-5.4C5-2.6 1-2.6 1-5.4Z');
else if(m==='triste')s=L('M-.4-4.6Q2.8-7.4 5.8-5',1.4,lip);
else if(m==='fache')s=L('M-1-4.8Q2.4-6.8 6.4-5.8',1.5)+L('M-1.6-4.2l.8-1',1);
else if(m==='fatigue')s=L('M-.2-5.4Q1.6-6.6 3-5.6T6-5.8',1.3,lip);
else if(m==='pense')s=L('M1.6-5.4Q4-5.6 6.2-6.8',1.4,lip);
else if(m==='content')s=lip?F('M-1-7Q1.2-7.6 2.8-6.9Q4.4-7.7 6.4-7.2Q3-2.6-1-7Z',lip)+L('M-1.5-7.3Q2.8-4.6 6.9-7.5',1):L('M-1.4-7.2Q2.8-3.2 6.8-7.4',1.5)+L('M-1.9-6.8l.7-1',.9);
else s=lip?F('M-.2-6.5Q1.4-7.5 2.8-6.9Q4.2-7.6 5.7-6.6Q2.8-3.9-.2-6.5Z',lip)+L('M-.6-6.6Q2.8-5 6-6.8',.9):L('M-.4-6.2Q2.8-4.6 6-6.5',1.4);
return`<g class="p-mouth"${D.md?` transform="translate(0 ${D.md})"`:''}><g class="p-m0">${s}</g><g class="p-m1" opacity="0">${maw('M-.8-7.4Q2.8-8 6.4-7.5Q6-2.6 2.8-2.6Q-.4-2.6-.8-7.4Z')}${F('M.6-3.8Q2.8-5 5-3.8Q2.8-2 .6-3.8Z',TONG)}</g></g>`};
/* кисти: запястье (0,0), пальцы вдоль +x, большой палец к −y */
const HAND={
rest:['M-1.4-2.9C2-3.8 6-3.7 9-2C11.4-.6 11.4 2 9 2.7C6 3.6 2 3.3-1.4 2.9','M2.4-2.2Q5.4-4.6 7.8-2.8','M6.6 .5L10 .5'],
fist:['M-1.4-3C1.5-4.7 6-4.7 7.6-2.8C8.9-1 8.7 2.6 6.8 3.9C4.5 5 1 4.2-1.4 3',0,'M4.8-1.4h3.4M4.6 .5h3.7M4.4 2.4h3'],
open:['M-1.4-2.8C1.5-3.9 5.5-3.8 6.8-1.8C7.6 0 7 2.8 5.6 3.4C3.5 3.9 1 3.5-1.4 2.8','M5-2.2L10.2-5M6-.7L12-1.6M5.9 1L11.5 2M4.9 2.5L9.4 5.2M2-2.3L4.4-7.2',0],
pinch:['M-1.4-2.9C1.5-4 5-3.8 6.4-1.8C7.2 0 6.8 2.8 5.2 3.5C3.5 4 1 3.5-1.4 2.9','M4.4-1.8L9.4-3M2.4-2.4L7.4-5M5.4 .2L9 .8M4.6 2.4L8 5.2',0],
point:['M-1.4-3C1.5-4.6 6-4.6 7.2-2.6C8.2-.8 8 2.6 6.4 3.8C4.5 4.8 1 4.2-1.4 3','M5.4-2.2L12.8-3.2M2.4-2.4L5-5.6','M4.6 .8h3M4.4 2.5h2.6']};
const hand=(t,x,y,a,s,sk,m)=>{const H=HAND[t],f=H[1];return`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${s} ${n(s*(m||1)*100)/100})">${f?L(f,4.7):''}${S(H[0],sk,1.8)}${f?L(f,2.5,sk):''}${H[2]?L(H[2],1):''}</g>`};
/* обувь: щиколотка (0,-4.5), подошва y=0, носок вправо */
const SHOE={
flat:['M-3.6-4C-4.6-1.2-4.4 .3-3 .3H9.6C11.6 .2 11.2-1.7 9-2.2C6-2.7 4.5-3.6 3.4-4.6C1-2.6-1.5-2.8-3.6-4Z'],
heel:['M-3.6-6C-4.4-3-4 .4-3.7 .4H-2.3L-1.4-2.2C1.5-1.4 3.5 .4 5.6 .4H10.2C11.6 .2 11.2-1.3 9.2-1.8C6-2.6 4.4-3.8 3.2-5.2C1-3.6-1.6-4-3.6-6Z'],
boot:['M-3.9-13.5C-3.5-9-4.6-3-4.2 .3H10C11.6 0 11.2-2.2 9.2-3C6.4-3.9 4.3-4.8 4.2-7.2L4.3-13.5Z','M-4-1.3H10.4M-3.7-11.6H4'],
oxford:['M-4-6C-4.5-3-4.8 0-4 .3H10.2C12-.2 11.6-2.6 9.4-3.4C6.6-4.2 5-5 3.8-6.6Z','M-4.4-1.3H10.8M4.6-5.2l-1.4 1.7M6.6-4.2l-1.3 1.6'],
sneak:['M-4-6.5C-4.3-3.5-5-.6-4.2 .5H10.4C12.2 .2 11.8-2.6 9.6-3.4C6.6-4.2 5-5.2 3.8-7Z','M4.8-5.5l-1.6 1.9M6.8-4.4l-1.5 1.7'],
clog:['M-3.8-5C-4.6-1.5-4.4 .3-3.4 .3H9.8C12 0 11.8-2.8 9.4-4C7-5.2 4.6-5.6 3-5.4C2-4-1.5-3.8-3.8-5Z','M-4-1.5H10.8']};
const shoe=(D,A,a,s)=>{const[t,c]=D.shoe,H=SHOE[t];return`<g transform="translate(${n(A[0])} ${n(A[1])}) rotate(${n(a)}) scale(${s}) translate(0 4.5)">${S(H[0],c)}${t==='sneak'?S('M-4.5-1.5H11C11.8 .4 11 .7 10.4 .7H-4C-4.8 .4-4.7-1-4.5-1.5Z',PAPER,1.4):''}${H[1]?L(H[1],1,t==='sneak'?PAPER:0):''}${t==='flat'||t==='heel'?'':L('M6.5-2.2Q8-2 9-1.4',1,lite(c,.5))}</g>`};
const K=(d,w,f)=>L(d,w+3)+L(d,w,f);
/* клип и заливка с рисунком */
const clip=(d,m)=>{const i='pc'+(++uid);return`<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})">${m}</g>`};
const O=(d,f,m,w)=>F(d,f)+(m?clip(d,m):'')+L(d,w||2);
const Z=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('');
/* трубка с круглым началом (плечо) */
const cap=(B,W,a,b)=>{const p=at(B,a),w=wid(W,a);return tube(B,W,a,b).slice(0,-1)+q`A${w} ${w} 0 0 1 ${p.x-p.nx*w} ${p.y-p.ny*w}Z`};
/* рука. t=[x,y,локоть ±1,кисть,доворот,зеркало] */
const arm=(b,D,c,A,t,far)=>{const J=ik(A,t,b.au,b.af,t[2]),B=bone(J,7),a=Math.atan2(J[2][1]-J[1][1],J[2][0]-J[1][0])*180/Math.PI,ez=D.ez||.3;
const W=b.aw.map((v,i)=>v+ez*(i?1:.4)),sl=D.sl||.97,f=far?dark(D.slc||c,.12):D.slc||c,k=J[2][1]<A[1]-4?1:-1,xs=J.map(p=>p[0]),ys=J.map(p=>p[1]),mx=Math.min(...xs),my=Math.min(...ys);
let s=sl<.9?S(tube(B,b.aw,sl-.08,1),D.sk):'';
if(t[3])s+=hand(t[3],J[2][0],J[2][1],a+(t[4]||0),b.hand,D.sk,t[5]);
s+=S(cap(B,W,0,sl),f)+(D.str?clip(tube(B,W,0,sl),Z(7,i=>L(ring(B,W,.1+i*.13),1.7,D.str))):'')+F(tube(B,W.map(v=>v-.8),.02,sl-.01,Math.min(k,k*.25),Math.max(k,k*.25)),INK,.14);
if(D.cuf)s+=S(tube(B,W.map(v=>v+.5),sl-(sl<.9?.13:.1),sl+.015),D.cuf===1?lite(f,.25):D.cuf);
if(!far&&!t[6]&&!D.str)s+=F(circ(A[0]+W[0]*.55,A[1]+W[0]*.25,W[0]*.82),f);
return{s:`<g class="${far?'p-far':'p-ges'}" style="transform-origin:${n((A[0]-mx+5)/(Math.max(...xs)-mx+10)*100)}% ${n((A[1]-my+5)/(Math.max(...ys)-my+10)*100)}%">`+s,w:J[2],a:a+(t[4]||0)}};
/* нога: голая, чулок, брюки, шорты */
const leg=(b,D,B,a,far)=>{const o=D.low,A=[at(B,1).x,at(B,1).y],w=b.lw,sh=(W,x,y)=>F(tube(B,W.map(v=>v-.8),x,y,-1,-.25),INK,far?.24:.13);let s='';
if(o.k==='pants'){const e=o.e||0,W=[w[0]+.8,w[1]+.6+e*.6,w[2]+1+e],h=o.h||.96;
if(h<.9)s+=S(tube(B,w,h-.1,1),o.sock||D.sk);
s+=shoe(D,A,a,b.fs)+S(tube(B,W,0,h),far?dark(o.c,.14):o.c)+sh(W,.03,h-.01)+(o.roll?S(tube(B,W.map(v=>v+.6),h-.07,h+.01),lite(o.c,.35)):'')}
else{const t=o.tights;s+=S(tube(B,w,0,1),t||D.sk)+sh(w,.03,.98);
if(o.sock)s+=S(tube(B,w.map(v=>v+.3),far&&o.fall?.8:o.st||.62,1),o.sock)+L(ring(B,w,(far&&o.fall?.8:o.st||.62)+.05),1.2,o.sb||dark(o.sock,.3));
s+=shoe(D,A,a,b.fs);
if(o.k==='shorts'){const W=[w[0]+1.2,w[1]+2,w[2]+2];s+=S(tube(B,W,0,.42),far?dark(o.c,.14):o.c)+sh(W,.03,.41)}}
return s};
/* туловище */
const trunk=(b,y=4,o)=>{const t=b.tor,s=b.sh,w=b.w,h=y<0?w+.9:b.h,B=b.bel||0,u=b.bu||0,v=y<0?.36:.23;
return q`M${-b.nk-1.4} ${-t-1.6}C${-b.nk-2.6} ${-t+1.5} ${-s+1.6} ${-t+1.2} ${-s-.6} ${-t+6}Q${-s-1} ${-t+12} ${-w-.8} ${-t*.46}Q${-w-.9} ${-t*v} ${-h} ${y}`+(o?'M':q`Q0 ${y+2.6} `)+q`${h+B*(y<0?.9:.4)} ${y}Q${w+B+1.1} ${-t*v} ${w+B+u*.2} ${-t*.44}Q${s+u} ${-t*.62} ${s*.94} ${-t+6}C${s-1.5} ${-t+1.5} ${b.nk+3.6} ${-t+1.5} ${b.nk+2.2} ${-t-1.6}Z`};
/* низ платья, пальто или фартука — в координатах сцены */
const flare=(K,b,t,fl,ins=0)=>{const{H,N,R,lean,sit}=K,w0=rot(0,-b.tor*.3,lean),X=H[0]+w0[0],Y=H[1]+w0[1],W=b.w+.8-ins*.8,B=(b.bel||0)*.8,A=at(N,t),C=at(R,t),lw=wid(b.lw,t);
if(sit){const kn=K.kn,e=at(R,t),k=b.lw[1]+1.5,d=q`M${X-W} ${Y}Q${H[0]-b.h-2.5} ${H[1]-2} ${H[0]-b.h-1+ins*2} ${H[1]+b.lw[0]}L${kn[0]-k-3} ${kn[1]+k+1.5}Q${A.x-k} ${kn[1]+k+4} ${A.x-lw-fl*.4} ${A.y}Q${A.x+3} ${A.y+3} ${e.x+lw+fl*.6-ins} ${e.y}Q${kn[0]+k+6-ins} ${kn[1]+3} ${kn[0]+k+1-ins*.5} ${kn[1]-k-1}Q${H[0]+b.h+3} ${H[1]-b.lw[0]-2.5} ${X+W+B} ${Y}Z`;
return{d,p:Z(3,i=>L(q`M${kn[0]-1+i*4} ${kn[1]+i}Q${kn[0]+1+i*4.5} ${kn[1]+8} ${A.x+i*(e.x-A.x+5)/3} ${A.y-1}`,1,0,.55)),sh:q`M${H[0]-b.h} ${H[1]+b.lw[0]-2}L${kn[0]} ${kn[1]+k-1}L${A.x+3} ${A.y+4}H${A.x-14}L${kn[0]-k} ${kn[1]+k+5}L${H[0]-b.h} ${H[1]+b.lw[0]+4}Z`}}
const L0=A.x<C.x?A:C,R0=A.x<C.x?C:A,l=[L0.x-lw-fl+ins*2,L0.y],r=[R0.x+lw+fl-ins*.7,R0.y],wl=[X-W+ins*.6,Y],wr=[X+W+B,Y],m=lerp(l,r,.5),g=3+fl*.35,
d=q`M${wl[0]} ${wl[1]}Q${H[0]-b.h-1+ins} ${H[1]} ${l[0]} ${l[1]}Q${m[0]} ${m[1]+g} ${r[0]} ${r[1]}Q${H[0]+b.h+1.5+B-ins*.4} ${H[1]} ${wr[0]} ${wr[1]}Z`;
const ln=(i,e=1)=>{const a=lerp(wl,wr,i),z=lerp(l,r,i),y=z[1]+g*2*i*(1-i),c=[lerp([H[0]-b.h,0],[H[0]+b.h+B,0],i)[0],H[1]];return[a,c,lerp(a,[z[0],y],e)]};
return{d,p:Z(4,i=>{const v=ln(.2+i*.2);return L(q`M${lerp(v[0],v[2],.3)[0]} ${lerp(v[0],v[2],.3)[1]}Q${v[1][0]} ${v[1][1]+8} ${v[2][0]} ${v[2][1]-1}`,1,0,.5)}),
sh:(v=>q`M${v[0][0]} ${v[0][1]}Q${v[1][0]} ${v[1][1]} ${v[2][0]} ${v[2][1]+4}L${r[0]+6} ${r[1]+6}L${r[0]+6} ${Y}Z`)(ln(.68)),l,r,ln}};
/* гардероб: внутри выреза туловища и поверх него */
const wear=(b,c)=>{const T=-b.tor,x=b.sh*.2,k=b.nk,B=b.bel||0,h={T,x,k,B,
sh:F(q`M${b.w*.5+B} ${T-8}H40V14H${b.w*.3+B}Q${b.w*.75+B} ${T*.45} ${b.w*.5+B} ${T-8}Z`,INK,.14),
stripes:(f,w=2,s=5)=>Z(12,i=>L(q`M-26 ${T+7+i*s}Q0 ${T+10+i*s} 28 ${T+6+i*s}`,w,f)),
vee:(d,f)=>S(q`M${-k-2.5} ${T-4}L${x} ${T+d}L${k+3.2} ${T-4}Z`,f,1.6),
open:(d,a,z,f)=>S(q`M${-k-2.5} ${T-4}L${x-a} ${T+d}L${x-z} 9H${x+z+B*.6}L${x+a} ${T+d}L${k+3.2} ${T-4}Z`,f,1.6),
mid:(d,o)=>L(q`M${x} ${T+d}Q${x+B*.9} ${T*.4} ${x+B*.4} 6`,1.5,0,o),
btn:(y,s,m,f,X=x)=>Z(m,i=>S(circ(X+B*.5*Math.sin((y+i*s)/b.tor*3),T+y+i*s,1.25),f||GOLD,.9)),
pock:(X,Y,w,g)=>L(q`M${X} ${Y}h${w}v${g*.6}q0 ${g*.4} ${-w*.5} ${g*.4}t${-w*.5} ${-g*.4}Z`,1.2),
hem:(y=0)=>L(q`M${-b.h-3} ${y}Q0 ${y+3} ${b.h+B+3} ${y}`,1.2)+Z(6,i=>L(q`M${-b.h+2+i*b.h*.4} ${y+1.8}v3`,1,0,.6)),
crew:f=>S(q`M${-k-2.2} ${T-2}Q${x*.5} ${T+4} ${k+2.9} ${T-2.2}L${k+4} ${T+.4}Q${x*.6} ${T+8} ${-k-3.7} ${T+.6}Z`,f),
turtle:f=>S(q`M${-k-1.3} ${T-b.neck-1.5}Q${x*.5} ${T-b.neck+1} ${k+2} ${T-b.neck-2}L${k+3.2} ${T+1}Q${x*.5} ${T+5.5} ${-k-2.8} ${T+1}Z`,f)+L(q`M${-k-1.6} ${T-1.5}Q${x*.5} ${T+1.5} ${k+2.5} ${T-1.8}`,1,0,.5),
col:f=>S(q`M${x} ${T+3.5}L${-k-1.5} ${T-3.6}L${-k-4.8} ${T+2.2}L${x-4.8} ${T+8.5}Z`,f)+S(q`M${x} ${T+3.5}L${k+2.3} ${T-3.4}L${k+5.2} ${T+2.2}L${x+4} ${T+8}Z`,f),
claud:f=>S(q`M${x} ${T+3}Q${-k-1} ${T+1} ${-k-1.8} ${T-3}Q${-k-6} ${T+3} ${-k-3} ${T+6}Q${x-3} ${T+9.5} ${x} ${T+3}Z`,f)+S(q`M${x} ${T+3}Q${k+2} ${T+1} ${k+2.5} ${T-3}Q${k+6.5} ${T+2} ${k+4} ${T+5.5}Q${x+4} ${T+9} ${x} ${T+3}Z`,f),
lapel:(d,f)=>S(q`M${-k-2.2} ${T-3.5}L${-k-6} ${T+3}L${-k-3.5} ${T+7}L${-k-4.6} ${T+9.5}L${x-.6} ${T+d}Z`,f)+S(q`M${k+2.8} ${T-3.5}L${k+6} ${T+3}L${k+4} ${T+6.5}L${k+5} ${T+9}L${x+.6} ${T+d}Z`,f),
belt:(f,y=T*.36)=>S(q`M${-b.w-3} ${y}Q0 ${y+3} ${b.w+B+3} ${y-.5}v4.2Q0 ${y+7.5} ${-b.w-3} ${y+4.2}Z`,f,1.6)};
/* нагрудник фартука */
h.bib=(f,t=13)=>S(q`M${x-b.sh*.52} ${T+t}Q${x} ${T+t+1.5} ${x+b.sh*.5} ${T+t}Q${x+b.sh*.56} ${T*.55} ${x+b.w*.72+B} ${T*.32}L${b.w*.9+B} 5Q0 8 ${-b.w*.92} 5L${x-b.w*.98} ${T*.32}Q${x-b.sh*.6} ${T*.55} ${x-b.sh*.52} ${T+t}Z`,f)+K(q`M${x-b.sh*.5} ${T+t}L${-k-2} ${T-.5}M${x+b.sh*.48} ${T+t}L${k+2.6} ${T-.5}`,1,f);
return h};
/* вещи */
const cane=(x,y,g)=>K(q`M${x} ${y}L${x+1.5} ${g}`,1.8,'#7B4A2D')+K(q`M${x-6} ${y-1.5}Q${x-5} ${y-5} ${x-1} ${y-4}Q${x+1.2} ${y-3} ${x} ${y+3}`,1.8,GOLD);
/* волосы: контур-облачко */
const cloud=(p,k=.6)=>'M'+pt(p[0])+[...p.slice(1),p[0]].map((v,i)=>{const a=p[i],r=Math.hypot(v[0]-a[0],v[1]-a[1])*k;return q`A${r} ${r} 0 0 1 ${v[0]} ${v[1]}`}).join('')+'Z';
const orb=(x,y,rx,ry,m,a=0)=>cloud(Array.from({length:m},(_,i)=>{const t=(a+i*360/m)*Math.PI/180;return[x-rx*Math.cos(t),y-ry*Math.sin(t)]}));
/* герои */
const SK=['#F4D2B4','#F8DCC8','#E3B58E','#BC865D','#A26A49'],WHITE='#FBF4E6';
const WHO={
lea:{b:'f',sk:SK[1],hair:'#8E4B2C',face:'oval',nose:'a',lash:1,lip:'#B4554B',c:'#D9A441',ez:1.5,cuf:1,long:1,tilt:-5,
H:{b:'M-11-25C-20-17-14-5-18 7C-22 17-17 26-22 38C-14 43-8 38-2 41C5 44 13 41 18 35C13 28 19 18 15 8C12-2 17-14 12-25Z',bl:'M-15 6C-18 14-13 22-17 35M14 9C16 16 11 24 15 33M-8 30Q-9 34-8 38M6 30Q8 35 6 40',
f:'M-12.5 2C-17-12-17.5-34-1-35C13-36 17.5-22 14-2C12.6-11 12-19 6-25C4-20-3-17-8.6-15.5C-9.5-9-9.5-4-12.5 2Z',l:'M-1-32C-10-29-13.5-20-13-9M6-25C5.5-28 4-31 1-33'},
T:(b,c,h,T)=>[h.sh+h.hem(),h.col(WHITE)],low:{k:'skirt',c:'#3F6470',t:.8,fl:4.5,pl:1,tights:'#5A3420'},shoe:['boot','#7B4A2D'],
it:(b,h,p,T=h.T)=>({mid:p?'':K(q`M${-h.k-3} ${T}L${b.w+4} -6`,1.4,'#B5763A')+G(b.w+4,-1,8,1,S('M-7-4H7V5.5H-7Z','#3F3A44')+S('M-3-7.5H4V-4H-3Z','#5A5360',1.5)+S(circ(.5,.8,3.4),'#A9C0C9',1.5)+F(circ(-5,-2,.9),GOLD))}),
n:b=>[-b.sh+1,-9,1,'rest',-30],f:0},
hugo:{b:'m',bd:{leg:66,w:9.6},sk:SK[0],hair:'#4A3026',face:'man',nose:'b',c:'#4C7183',ez:.9,cuf:1,tilt:4,
H:{f:cloud([[-12,-10],[-15.5,-17],[-16,-25],[-12,-33],[-5,-38.5],[4,-39.5],[12,-36],[16.5,-29],[15,-21],[11.5,-18],[8,-22.5],[3,-20.5],[-1.5,-23],[-6,-19.5],[-8.5,-14]]),l:'M-9-30q3-4 6-1M0-34q4-3 6 1M8-29q4-1 4 3M-12-22q3-3 5 0M-1-28q3-2 5 1'},
fac:s=>F('M-9-12C-10-6-7-1-3 .2C2 1.5 7 .5 9-3C10.5-6 11-9 11.4-12C10-9 8-8 6-8.5C3-9 0-9-2-8.2C-5-8-8-9-9-12Z','#4A3026',.2),
T:(b,c,h,T)=>[S(q`M${-h.k-2.5} ${T-4}L-4 ${T+14}L-4.5 9H9L8 ${T+14}L${h.k+3.2} ${T-4}Z`,WHITE,1.6)+clip(q`M${-h.k-2} ${T-4}L-3.4 ${T+14}L-3.9 9H8.4L7.4 ${T+14}L${h.k+2.6} ${T-4}Z`,h.stripes('#7C2D32',1.7,4.5))+h.sh+h.pock(-10.5,T+15,5.5,6)+h.btn(16,8,3,GOLD,-6),h.col(c)],
low:{k:'pants',c:'#3B3A48',roll:1,h:.93},shoe:['sneak','#A8413A'],
it:(b,h,p,T=h.T)=>({back:G(1,T+8,-27,1.12,S('M-9.5 26C-20 30-22 12-13 8C-17 1-13-8-3-7H3C13-8 17 1 13 8C22 12 20 30 9.5 26Q0 24-9.5 26Z','#D08F4C')+S('M-2.6-6V-37H2.6V-6Z','#5A3420')+S('M-4.2-50Q0-47 4.2-50L3.4-36H-3.4Z','#D08F4C')+L('M-6.4-46h1.5M-6-41h1.5M4.9-46h1.5M4.5-41h1.5',2.6)+L('M-2.5-31h5M-2.5-26h5M-2.5-21h5',1,GOLD)),mid:K(q`M${-b.sh+3} ${T+3}L${b.w-2} -7`,2.2,'#B5763A')}),
n:b=>[-1,-b.tor*.56,1,'fist',-40],f:0},
ines:{b:'f',sk:SK[2],hair:'#2F2430',face:'oval',nose:'c',lash:1,lip:'#A9483F',c:'#4E7A93',ez:1.6,sl:.72,cuf:1,gl:'round',
H:{b:circ(-3,-41,8.6,8.4)+'M-12-22C-15-14-15-8-13-4L12-6C14-12 14-18 12-24Z',bl:'',f:'M-13-4C-16.5-20-13-35 0-35C13.5-35 16.5-21 13.6-6C12.4-10 12.3-15 12-19.5C5-22-2-22-8.4-19.5C-9-14-10-9-13-4Z',l:'M-1-33v8M4-33l1 8M-6-32l-1 9'},
x:()=>K('M-14-52L4-34',1.8,'#E6B84F')+L('M-14-52l-1.2-1.2',2.4,INK)+L('M3-35l2 2',2.6,'#D9776B')+L('M-9-42q2 4 6 5M-2-47q4 1 5 5',1.2,'#6B5B6C'),
T:(b,c,h,T)=>[h.sh+h.pock(3,T+17,7,8)+L(q`M5 ${T+17}v-5M8 ${T+17}v-4`,2,'#E6B84F')+h.mid(6)+h.btn(9,8,4,PAPER)+F(circ(-4,-9,1.8)+circ(-6.5,-14,1),'#D9776B')+F(circ(6,-5,1.5),GOLD),h.col(WHITE)],
low:{k:'pants',c:'#D8BB8E',e:2.6,h:.8},shoe:['clog','#7C2D32'],tail:7,
n:b=>[-b.h-1,-6,1,'rest',10],f:0},
paul:{b:'x',md:2.2,sk:SK[1],hair:'#6B4A35',face:'fat',nose:'d',c:'#A9C0C9',ez:.6,sl:.52,cuf:1,bw:2.2,
H:{f:'M-12.5-24C-14.5-15-13-9-10.5-7.5C-9-10-9.5-14-8-23Z'},
fac:()=>S('M3.2-10C0-11-5.5-9-7.5-5C-4-4 0-4.6 3-7C5.5-4.6 9-4.6 11.5-5.6C10-9.4 6.5-11 3.2-10Z','#6B4A35',1.5),
x:()=>G(0,-3,0,1,S('M-12.5-25C-22-31-15-44-4-41C1-48 15-45 15-37C21-33 19-26 12.6-24.5Z',PAPER)+L('M-6-29Q-9-34-7-37M2-29Q1-35 3-39M8-29Q11-33 11-36',1.2,0,.55)+S('M-13-26.5Q0-22.5 13-26L12.6-19.5Q0-16-12.8-20Z',PAPER)),
T:(b,c,h,T)=>[h.stripes('#FBF4E6',1.6,4.5)+h.sh+h.bib(PAPER,14)+F(q`M9 ${T+15}L20 ${T+20}V8H10Q18 ${T*.4} 9 ${T+15}Z`,INK,.1),S(q`M${-h.k-4} ${T-1}Q${h.x} ${T+7} ${h.k+4.5} ${T-1.5}L${h.x+2} ${T+13}Z`,'#B23A35')+F(circ(-4,T+2,.8)+circ(4,T+5,.8)+circ(8,T+1.5,.7),PAPER)],
low:{k:'pants',c:'#6F6A72'},shoe:['clog','#5A3420'],ap:{c:PAPER,t:.52,fl:-1,ins:2.5},
n:b=>[-b.h-1,-8,1,'rest',10],f:b=>[b.w+7,-7,-1,'fist',0],
hold:(w)=>G(w[0]+2,w[1]+5,-14,1,S('M-3.2-32C-3-35.5 3-35.5 3.2-32L3.6 10C3.4 13.5-3 13.5-3.4 10Z','#D9A257')+L('M-1.8-27l3.6 3M-1.8-19l3.6 3M-1.8-11l3.6 3M-1.8-3l3.6 3',1.5,'#8A5427'))},
nina:{b:'f',sk:SK[4],hair:'#2E1F22',face:'oval',nose:'c',lash:1,lip:'#7E2A33',c:'#CF6B3E',ez:.5,ph:'#7C2D32',brow:'#1F1417',
H:{b:orb(-1,-21,20,19,13,8),f:cloud([[-11.5,-9],[-15,-15],[-14.5,-23],[-10,-30],[-2,-34],[6,-33],[12.5,-28],[14.5,-21],[12,-17],[8.5,-22],[4,-24],[-.5,-23.5],[-5,-21.5],[-8,-17],[-9,-12]]),bl:'M-16-26q3-4 6-1M-10-36q4-3 6 1M4-38q4-1 5 3M14-28q4 0 4 4M-18-14q4-2 6 1'},
x:()=>S(circ(-10.5,-5.5,2.2),GOLD,1.2),
T:(b,c,h,T)=>[h.sh+Z(5,i=>L(q`M${-6+i*3.4} ${T+9}V${T*.45}`,1,0,.22)),h.turtle(c)],low:{k:'pants',c:'#EBD9BC',e:3.6},shoe:['heel','#7C2D32'],waist:'#5A3420',
n:b=>[-b.h-1,-7,1,'rest',10],f:0},
karim:{one:2,b:'m',sk:SK[3],hair:'#2C2226',face:'man',nose:'e',c:'#5F8DA8',ez:.8,slc:WHITE,cuf:'#FBF4E6',brow:'#241B1E',bw:1.7,
H:{f:'M-12.4-12C-15.5-24-11-35 1-35C11.5-35 15-27 12.8-17.5C12.4-21 11-24 8.6-25.5C3-24-3-24.5-7.5-25C-8.8-22-8.8-18-9-14.5C-10-15-11.5-14-12.4-12Z',l:'M-6-32Q2-35 9-30'},
fac:()=>S('M-9.2-14C-10.5-6-8.5-.5-4.5 1.3C-1 2.8 5 2.8 8 1C11.2-1.6 12.2-8 12-13.5C10.8-9.6 9.4-9 7.4-9.2C4-10.4 1-10.2-1-9.2C-4-8.6-7.6-9.6-9.2-14Z','#2C2226',1.4)+F('M-.8-7.5Q2.8-9 6.3-7.6Q6-3.4 2.8-3.2Q-.4-3.4-.8-7.5Z',SK[3]),
T:(b,c,h,T)=>[F('M-40-60H40V20H-40Z',WHITE)+h.vee(20,c)+S(q`M${-h.k-1} ${T-4}L${h.x} ${T+9}L${h.k+2} ${T-4}Z`,PAPER,1.4)+h.sh+h.pock(-11,T+19,7,7)+L(q`M-9.5 ${T+19}v-4`,2,'#B23A35')+h.mid(20)+h.btn(25,7,2,PAPER),h.lapel(20,WHITE)+K(q`M${-h.k-2.5} ${T-2}C-9 ${T+14}-3 ${T+20}-1 ${T+22}M${h.k+3} ${T-2}C12 ${T+10} 9 ${T+18} 3 ${T+22}M1 ${T+22}v5`,1.3,'#7C2D32')+S(circ(1,T+29,2.6),GOLD,1.3)],
low:{k:'pants',c:'#4B4F5C'},coat:{c:WHITE,t:.52,fl:3.5,mid:1},shoe:['oxford','#7B4A2D'],n:b=>[-b.h+5.5,3,1,0],f:0,pk:WHITE},
odette:{one:1,b:'o',bd:{leg:57,w:8,h:10,bel:0,bu:1.2},sk:SK[1],hair:'#D9D3CC',face:'oval',nose:'e',lash:1,lip:'#A5303A',c:'#7C2D32',ez:.8,gl:'cat',brow:'#8D8580',old:1,
H:{b:'M-10-14C-20-14-23-25-17-31C-17-40-4-45 2-40C-2-30-4-20-10-14Z',f:'M-12-9C-17-17-17-31-7-34C-7-42 6-44 10-38C17-36 17.5-26 13.2-17C12.2-21 11-24 7.5-26C1-27-5-25-8-19.5C-9-15-10-12-12-9Z',l:'M-7-34C-3-31-2-27-5-24M10-38C6-37 3-34 3-30M-14-30C-10-28-8-24-9-19M5-40C1-40-2-38-3-35'},
x:()=>S(circ(-9,-6.6,1.9),PAPER,1.1)+L('M-12-37l-4-4',2.6)+S(circ(-17,-42,2),GOLD,1.2),
T:(b,c,h,T)=>[h.vee(12,SK[1])+h.sh+h.mid(12)+h.btn(16,7,3)+h.belt(dark(c,.35)),S(q`M${-h.k-1} ${T-4}C${-h.k-9} ${T-2} ${-b.sh-1} ${T+6} ${-b.sh+3} ${T+13}C-4 ${T+16} 0 ${T+15} ${h.x} ${T+12}C-2 ${T+8}-3 ${T+2} ${-h.k-1} ${T-4}Z`,'#E8DCC8')+S(q`M${h.k+2} ${T-4}C${h.k+9} ${T-2} ${b.sh+1} ${T+6} ${b.sh-2} ${T+12}C5 ${T+15} 4 ${T+14} ${h.x} ${T+12}C4 ${T+7} 4 ${T+2} ${h.k+2} ${T-4}Z`,'#E8DCC8')+Z(5,i=>S(circ(-3+i*1.9,T+3+Math.sin(i*.8)*3.2,1.25),PAPER,.9))],
low:{k:'skirt',main:1,t:.72,fl:4,mid:1,tights:'#C99C7E'},shoe:['heel','#3B2314'],
n:b=>[-b.h,-7,1,'rest',10],f:b=>[b.w+11,-10,-1,'fist',-40],hold:(w,g)=>cane(w[0]+5,w[1]+3,g),keep:1},
blanc:{b:'m',md:2,bd:{leg:65,w:9.4,h:10},sk:SK[1],hair:'#EFE8DC',face:'man',nose:'d',c:'#3C4A63',ez:.6,brow:'#CFC5B6',bw:2.3,cuf:'#B88A3E',old:1,
H:{f:'M-12-24C-13.5-15-12.5-9.5-10-8C-8.6-11-8.8-16-8-23Z'},
fac:()=>S('M3.2-10.2C0-11.4-4.5-8.5-8-10.4C-7.5-6-1.5-4 3-7.2C6-4.2 11.5-5.4 12.4-10C9.5-8.5 6-11.4 3.2-10.2Z','#EFE8DC',1.5),
x:c=>G(0,-2.6,0,1,S('M-13-25C-18-35-7-40 3-39C14-38.5 18.5-32 13.6-25.5Z',c)+S('M-13-27Q1-23 13.6-27.5L13.2-21.5Q1-17.5-12.8-21.5Z',dark(c,.35))+S('M1.5-19Q9-20 13-21.5Q19.5-18.5 19-16Q10-19 1.5-19Z','#2A1E22')+S('M2.5-31.5l3 1.2 3-1.2-.8 5.5h-4.4Z',GOLD,1.2)),
T:(b,c,h,T)=>[h.sh+h.mid(6)+h.btn(9,8,4,GOLD,-1.5)+h.btn(9,8,4,GOLD,6.5)+h.belt('#2A1E22',T*.3)+S(q`M-1 ${T*.3-.5}h7v5.6h-7Z`,GOLD,1.3)+L(q`M-10.5 ${T+16}h6`,1.3),S(q`M${-h.k-1.6} ${T-4}Q${h.x} ${T+1} ${h.k+2.4} ${T-4}L${h.k+3.2} ${T+1.5}Q${h.x} ${T+6} ${-h.k-2.8} ${T+1.5}Z`,dark(c,.35))],
low:{k:'pants',main:1},shoe:['oxford','#2A1E22'],it:(b,h,p,T=h.T)=>({mid:S(circ(-7,-2,3.4),'none',1.4)+K('M-8 1l-2 8M-6 1l1 9',1,GOLD)}),
back:1,n:b=>[-2,-9,1,'rest'],f:b=>[3,-10,-1,'rest']},
camille:{b:'f',sk:SK[1],hair:'#C2602C',face:'oval',nose:'a',lash:1,lip:'#C0584E',c:'#3F6470',ez:.5,sl:.62,cuf:1,frk:1,slc:WHITE,str:1,
H:{b:'M-8-31C-19-42-32-32-28-15C-26-6-30 1-34 4C-24 8-16 0-17-11C-17-18-14-24-9-25Z',bl:'M-13-32C-23-32-25-20-23-9',f:'M-12-10C-16-22-11-35 1-35C12.5-35 15.5-25 13-15.5C12.2-20 10-24 6-26.5C2-21.5-4-19.5-8-19.5C-9-16-10-12-12-10Z',l:'M-9-30Q-3-32 6-27M-10-26Q-5-27 1-24'},
x:()=>S('M-12.5-33l5 1.5-1 6-5.5-1.5Z','#7C2D32',1.5)+K('M-12-17.5L-1.5-21',1.2,'#E6B84F'),
T:(b,c,h,T)=>[F('M-40-60H40V20H-40Z',WHITE)+h.stripes(c,2,4.5)+h.sh+h.bib('#7C2D32',15)+S(circ(6,T+20,1.6),GOLD,1)+S(q`M-3 -4h9v6h-9Z`,'#8E3A3E',1.2)+S('M-1.5-8h5v5h-5Z',PAPER,1.1),h.crew(WHITE)],
low:{k:'pants',c:'#5B7C93',h:.9,roll:1},shoe:['sneak','#EFE3CC'],ap:{c:'#7C2D32',t:.34,fl:-1.5,ins:1.5},
n:b=>[-b.h-1,-7,1,'rest',10],f:b=>[b.w+8,-b.tor*.5,1,'rest',-12],hold:w=>G(w[0]+7,w[1]-3,-14,1,S('M-4.5-9H5V4H-4.5Z',PAPER)+S('M-4.5-9H5v3h-9.5Z','#7C2D32',1.4)+L('M-2.5-3h5M-2.5-.5h4',1,0,.6))},
louis:{b:'k',sk:SK[1],hair:'#C08A48',face:'kid',nose:'a',c:'#6F8F5E',ez:.7,sl:.4,slc:WHITE,cuf:1,frk:1,big:1,gap:1,
H:{f:'M-12.5-11C-17-20-15.5-31-7-34C-8-38-5-42 1-42.5C-1-39-1-37 1-35.5C10-36.5 16-30 13.8-19C12.6-22 11-24.5 8-26C8.5-23.5 7-22 5-21.5C5-24 3.5-25.5 1-26C.5-22.5-3-20-6.5-20C-8-17-9-13.5-9.5-11Z',l:'M-7-34C-4-34-2-33-1-31M9-32q2 1 3 4M-12-24q1-3 3-5'},
T:(b,c,h,T)=>[h.vee(12,WHITE)+h.sh+h.hem(-1)+L(q`M-8 ${T*.42}h15`,1.6,PAPER)+Z(5,i=>L(q`M${-7+i*3.2} ${T*.42+3.5}l1.5 2 1.5-2`,1,PAPER)),h.col(WHITE)],
low:{k:'shorts',c:'#6B4A35',sock:'#EFE3CC',sb:'#B23A35',st:.66,fall:1},shoe:['oxford','#7B4A2D'],
it:(b,h,p,T=h.T)=>({back:S(q`M${-b.sh-6} ${T+5}Q${-b.sh-8} ${T+4} ${-b.sh-8} ${T+9}V-6Q${-b.sh-8}-2 ${-b.sh-3}-2H2V${T+4}Z`,'#B5763A')+L(q`M${-b.sh-8} ${T+15}H-2`,1.3),mid:K(q`M${-b.sh+3.5} ${T+3}Q${-b.sh+2} ${T+12} ${-b.w+1.5} ${T+19}`,1.9,'#B5763A')}),
pk:'#6B4A35',n:b=>[-b.h+5,2,1,0],f:b=>[b.w+7,-b.tor*.72,1,'fist',-20],hold:w=>G(w[0]+4,w[1]-3,18,1,K('M0 0V-6',1.8,'#7B4A2D')+S(circ(0,-12,6),'#CFE0E2')+L('M-3-14q1-2.5 3.5-2.5',1.3,PAPER)+L(circ(0,-12,6),1.6,BRASS)),keep:1},
serveur:{b:'m',md:.8,bd:{w:9.4,h:10,sh:12.8},sk:SK[0],hair:'#2F2529',face:'man',nose:'b',c:'#3A2E36',ez:.8,slc:WHITE,cuf:1,
H:{f:'M-12.2-11C-15-23-12-34 0-34C10.5-34.5 15-27 12.8-17.5C11.8-23 9-26.5 4-28C-2-27-6-24-8-20C-8.6-17-9-14-9.2-11.5Z',l:'M4-28C5-30 7-31.5 9-31.5M-11-22Q-9-29-2-31'},
fac:()=>S('M2.8-8.4C.5-9.8-2.5-6.8-5.5-8.2C-5-6-1-5.5 2.8-7.4C5.5-5.5 9-6 10.4-8.2C8-7 5-9.8 2.8-8.4Z','#2F2529',.9),
T:(b,c,h,T)=>[h.vee(17,WHITE)+L(q`M${h.x} ${T+3}v12`,1)+h.sh+h.mid(17)+h.btn(20,6,3)+h.pock(-10,T+21,6,4),h.col(WHITE)+S(q`M${h.x} ${T+4.5}l-6-3.2v6.8Zl6-3.2v6.8Z`,'#7C2D32',1.5)],
low:{k:'pants',c:'#3A2E36'},shoe:['oxford','#2A1E22'],ap:{c:WHITE,t:.8,fl:-.5,ins:1.5,band:1},
n:b=>[4,-b.tor*.36,1,'fist',0],f:b=>[b.sh+11,-b.tor+4,1,'open',4],
towel:1,hold:w=>G(w[0]+6.5,w[1]-12.5,0,1,S('M-16-1.5H16Q14 2.5 9 2.5H-9Q-14 2.5-16-1.5Z',BRASS)+L('M-12-.2H10',1.2,GOLD)+G(-5,-6,0,.95,S('M5-3C9-4 9 1.5 4 1.5','none')+S('M-5.5-4.5H5.5C5.5 0 3 4 0 4S-5.5 0-5.5-4.5Z',PAPER))+S('M5.5-1.5V-10Q5.5-12 7.5-13V-18H10.5V-13Q12.5-12 12.5-10V-1.5Z','#6F8A63')+S('M6-9h6.5v4.5H6Z',CREAM,1)),keep:1},
vendeuse:{one:1,b:'f',sk:SK[0],hair:'#A8703A',face:'oval',nose:'c',lash:1,lip:'#B4554B',c:'#8FA878',ez:1.3,sl:.36,cuf:PAPER,tilt:-2,
H:{b:'M-12-24C-19-15-19-2-15 3C-9 6 9 6 14 2C19-4 17-16 12-24Z',f:'M-13-1C-18-14-16-34 0-34.5C13-35 17.5-21 14-1C12.6-9 12-18 6-25C3-20-4-18-8.6-16C-9.5-10-10-5-13-1Z',l:'M-16-10q2 4 0 9M15.5-9q-1 4 .5 8M-13-9C-13-18-9-24-2-27'},
x:()=>S('M-14.5-20C-14-31-5-36 2-36C10-36 15.5-30 14.5-22C9-28.5-6-29.5-14.5-20Z','#B23A35')+F(circ(-9,-26.5,1)+circ(-3,-30.5,1)+circ(4,-31.5,1)+circ(10,-28.5,1),PAPER)+S('M4-34C-1-43 3-46 6-37C10-46 15-41 8-33.5Z','#B23A35'),
T:(b,c,h,T)=>[h.sh+h.bib(PAPER,14)+L(q`M${h.x-5.5} ${T+14}q1 2 2 0t2 0 2 0 2 0 2 0`,1.1)+S(q`M4 ${T+19}h6v3.4H4Z`,GOLD,1.1),h.claud(PAPER)],
low:{k:'skirt',main:1,t:.58,fl:6,tights:SK[0]},shoe:['flat','#7C2D32'],ap:{c:PAPER,t:.46,fl:1,ins:3.5,frill:1},
n:b=>[-b.h-1,-7,1,'rest',10],f:b=>[b.w+7,-6,-1,'fist',10],hold:w=>L(q`M${w[0]-1} ${w[1]+6}q-5 3-5 9M${w[0]+1} ${w[1]+6}q5 3 5 9`,1.6,'#7C2D32')+S(q`M${w[0]-9} ${w[1]+15}h18l1.5 20h-21Z`,'#E9BDB4')+S(circ(w[0],w[1]+25,4.2),CREAM,1.2)+L(q`M${w[0]-2} ${w[1]+24.5}q2 3 4 0`,1.1)},
femme:{one:1,b:'f',sk:SK[0],hair:'#6A3D2A',face:'oval',nose:'a',lash:1,lip:'#B23F3F',c:'#A9484A',ez:.4,long:1,
H:{b:'M-12-24C-20-12-17 2-19 13C-12 19-5 15 0 16C6 17 13 16 17 11C14 3 18-12 12-24Z',bl:'M-15 0Q-16 7-15 13M14-1Q14 6 14 11',f:'M-13-1C-18-14-16-34.5 0-35C14-35.5 17.5-21 14-2C12.6-11 12-19 5-25.5C0-20.5-5-19-9-15C-9.5-9-10.5-5-13-1Z',l:'M5-25.5C4-29 1-32-3-33M-1-27C-8-25-12.5-19-13-8'},
T:(b,c,h,T)=>[h.vee(11,SK[0])+h.sh+h.btn(16,7,2,PAPER)+h.belt('#5A3420')+S(q`M0 ${T*.36+.8}h5v5h-5Z`,GOLD,1.2),h.col(c)],
low:{k:'skirt',main:1,t:.56,fl:7,pl:1,tights:'#EBC3A2'},shoe:['heel','#5A3420'],n:b=>[-b.h-1,-7,1,'rest',10],f:0},
homme:{b:'m',sk:SK[2],hair:'#5A3828',face:'man',nose:'b',c:'#447596',ez:1,cuf:1,
H:{f:'M-12.4-11C-16.5-23-12.5-34-1-35.5C7-38 15.5-32 13.4-18.5C12.2-22 10.5-24 8-26C4-22.5-3-22.5-7.5-23C-8.6-19-9-15-9.2-11.5Z',l:'M-1-35.5C3-34 6-32 8-26M-9-28Q-4-32 2-31'},
T:(b,c,h,T)=>[h.sh+h.hem()+Z(3,i=>L(q`M${-5+i*5.5} ${T+11}q2.5 3 0 6t0 6 0 6 0 6`,1.1,0,.28)),h.col(WHITE)+S(q`M${-h.k-4.6} ${T+2.5}L${h.x} ${T+10}L${h.k+5} ${T+2.5}L${h.x} ${T+13.5}Z`,lite(c,.2),1.5)],
low:{k:'pants',c:'#6B5648'},shoe:['oxford','#5A3420'],n:0,f:0},
fille:{one:1,b:'k',sk:SK[0],hair:'#8F5B34',face:'kid',nose:'a',lash:1,lip:'#C0584E',c:'#C9605A',ez:.5,sl:.34,cuf:PAPER,big:1,
H:{b:'M-10-20C-20-26-29-15-24-3C-22 2-24 7-27 8C-18 12-13 4-15-5C-15-11-13-15-9-17ZM11-20C20-25 27-15 22-3C20 2 22 7 25 8C17 11 12 4 14-5C14.5-11 13-14 11-16Z',f:'M-12.6-11C-16.5-22-12-34 0-34C12.5-34 16.5-23 13-12C12.5-18 10-23 3-27C-1-22-7-19-9-17C-9.5-15-10-13-12.6-11Z',l:'M3-27C3-30 2-32 1-33.5M-3-26Q-9-24-11.5-17'},
x:c=>S('M-13-19l-6-4.5 .5 7ZM-13-19l4-5.5 1 6.5Z',c,1.5)+S('M13.5-19l6-4.5-.5 7ZM13.5-19l-3-5-1 5.5Z',c,1.5),
T:(b,c,h,T)=>[h.sh+h.btn(11,5,2,PAPER),h.claud(PAPER)],low:{k:'skirt',main:1,t:.46,fl:7,pl:1,sock:WHITE,sb:'#A9C0C9',st:.6},shoe:['flat','#3B2314'],n:b=>[-3,-7,1,'rest',10],f:b=>[4,-6.5,-1,'rest',10]},
garcon:{b:'k',sk:SK[3],hair:'#2C1F20',face:'kid',nose:'c',c:'#E0A93F',ez:1,sl:.4,brow:'#241719',big:1,str:'#FBF4E6',
H:{f:cloud([[-12,-10],[-15,-16],[-14.5,-23],[-11,-29.5],[-5,-33.5],[2,-34.5],[9,-32],[13.5,-26.5],[14.5,-20],[12,-16.5],[9,-21.5],[4,-23],[-1,-22.5],[-5.5,-21],[-8.5,-16]]),l:'M-9-27q3-3 5 0M0-30q3-2 5 1M8-26q3 0 3 3'},
T:(b,c,h,T)=>[h.stripes(WHITE,2.2,6)+h.sh,h.crew(dark(c,.2))],low:{k:'shorts',c:'#3F6470',sock:WHITE,sb:'#3F6470',st:.74},shoe:['sneak','#B23A35'],n:0,f:0},
'grand-mere':{b:'o',bd:{leg:50,w:13,h:14.5,bel:4},sk:SK[1],hair:'#CFC9C6',face:'fat',nose:'c',lash:1,lip:'#B76A60',c:'#9A7AA0',ez:1.4,cuf:1,gl:'round',brow:'#9A918C',old:1,
H:{b:circ(-6,-37,8,7.5),bl:'M-11-38q4-5 9-2M-9-34q4 2 8-1',f:'M-13-9C-17-22-13-34 0-34.5C13-34 17-23 13.2-11C12-17 9-22.5 3.5-26C-1-22-7-20-9.5-15Z',l:'M3.5-26C3-29 2-31 0-33M-2-26Q-9-24-12-16M7-27Q12-24 12.5-17'},
T:(b,c,h,T)=>[h.open(20,2.5,4,'#F2E4C8')+h.sh+h.hem()+h.btn(24,6,2,PAPER,h.x-5),h.claud('#F2E4C8')+S(circ(h.x,T+5.5,2),'#7C2D32',1.1)],
low:{k:'skirt',c:'#5F6B57',t:.84,fl:4,check:1,tights:'#C99C7E'},shoe:['clog','#7C2D32'],n:b=>[-3,-7,1,'rest',10],f:b=>[5,-6,-1,'rest',10]},
'grand-pere':{b:'o',bd:{sh:12.8,w:12,h:12,bel:3.5,aw:[5,4.2,3.3]},sk:SK[0],hair:'#EDE6DA',face:'man',nose:'d',c:'#8A6B45',ez:1.2,cuf:1,brow:'#D8CFC0',bw:2.2,old:1,
H:{f:'M-12-20C-14-14-13-8.5-10-7C-8.6-10-8.8-15-8-19Z'},
fac:()=>S('M-10-14C-12.5-3-8 6 0 8C7 8 12.5 1 12.2-12.5C10.5-9.5 8.5-9.2 6.5-9.8C3.5-11 0-11-2-9.4C-5-8.8-8.5-10-10-14Z','#EDE6DA',1.6)+L('M-4 1Q-3 4 0 5M4 2Q4 4 3 6',1,0,.4),
x:()=>S('M-14.5-21C-18-32-6-38 4-37C15-36.5 21-29 19-22C12-25.5-4-26-14.5-21Z','#7B6A55')+L('M-6-26Q-4-33 3-36M6-26Q8-31 6-36',1,0,.4)+S('M5-24.5Q16-26 21-20.5Q14-20.5 5.5-21.5Z','#6A5A48'),
T:(b,c,h,T)=>[h.open(17,.6,1.5,'#E8DCC8')+h.sh+h.hem()+h.btn(21,6,2,'#5A3420',h.x-3),h.col('#E8DCC8')],
low:{k:'pants',c:'#5C5550'},shoe:['oxford','#5A3420'],pk:'c',n:b=>[-b.h+7,-6,1,0],f:b=>[b.w+11,-9,-1,'fist',-40],hold:(w,g)=>cane(w[0]+5,w[1]+3,g),keep:1}};
/* реквизит поз */
const cup=(x,y,a,s=1)=>G(x,y,a,s,K('M5.5-3C11-5 11 3.5 4 2.5',1.7,PAPER)+S('M-6.5-5H6.5C6.5 1 4 4.8 0 4.8S-6.5 1-6.5-5Z',PAPER)+F('M-6.2-2.5Q0-.8 6.2-2.5L5.7-.4Q0 1.2-5.7-.4Z',BORD)+F('M2-4.5H6C6 0 4 4 .5 4.2Q3 0 2-4.5Z',INK,.1));
const steam=(x,y)=>`<g class="p-steam">${L(q`M${x} ${y}q-3-3 0-6t0-6M${x+5} ${y+1}q-3-3 0-6t0-5`,1.5,'#D9B48A')}</g>`;
const phones=c=>K('M-11-17C-14.5-42 14-43 13-18',2,GOLD)+S(circ(12.6,-14.5,2.3,5),dark(c,.2))+S(circ(-10,-13,4.2,6),c)+F(circ(-10.4,-13.5,2,3.4),lite(c,.35));
const note=(x,y,s,c,k)=>G(x,y,k?8:-8,s,k?S(circ(-2,0,2.7,2),c,1.2)+S(circ(7,-1.5,2.7,2),c,1.2)+L('M.5-.5V-11L9.5-12.5V-2',1.8)+L('M.5-10.5L9.5-12',3):S(circ(-2,0,3,2.2),c,1.2)+L('M.8-.5V-12Q2-8.5 6-7.5',1.8));
const fork=(a,z)=>{const t=lerp(a,z,.72);return K(q`M${a[0]} ${a[1]}L${t[0]} ${t[1]}`,1.3,'#D9DDDC')+S(circ(z[0],z[1],3.2,2.8),'#E6B84F',1.6)};
const chair=()=>K('M-23-36C-29-62-31-82-22-83C-13-83-12-62-12-37M-22-37L-27-1M-8-36L-4-1M4-36L9-1M-19-36L-16-3',1.9,'#B5763A')+L('M-25-62Q-20-59-13-62M-24.5-52Q-19-49-12.5-52',1.6,'#7B4A2D')+S(circ(-8,-34.5,18,3.6),'#E3C48E')+L('M-22-34.5q14 3.5 28 0',1,'#7C2D32');
const doodle=L('M-6 3C-8-4-5-5-3.5-2Q-1-3 1.5-2C3-5 6-4 4 3Q-1 6-6 3',1.3,BORD)+L('M-3 1h.1M1.5 1h.1',1.7,BORD);
const zed=(x,y,s,o)=>L(q`M${x} ${y}h${s}l${-s} ${s}h${s}`,1.7,'#6E6A8C',o);
/* стойка */
const SEAT=36;
const stance=(b,D,p)=>{const g=b.leg,a=4.5*b.fs,l=g/2,o=D.old?3:0,ad=(p,r)=>[p[0]+r[0],p[1]+r[1]];
const mk=(H,lean,n,nf,f,ff)=>({H,lean,nf,ff,N:bone(ik(ad(H,rot(-b.hip,0,lean)),n,l,l,-1),9),R:bone(ik(ad(H,rot(b.hip,-.6,lean)),f,l,l,-1),9)});
if(p==='assis'||p==='lit'){const H=[-9,-SEAT-b.lw[0]*.9],y=Math.min(H[1]+6,-(l+a)),x=H[0]+l*.88,kid=D.b==='k'?1:0;
return{H,lean:o+(p==='lit'?3:0),sit:1,kn:[x,y],nf:kid*12,ff:-kid*10,N:bone([[H[0]-1,H[1]+.5],[x,y],[x-1-kid*3,y+l]],8),R:bone([[H[0]+4,H[1]-.5],[x+5,y-1],[x+9+kid*3,y+l-1.5]],8)}}
if(p==='marche')return mk([0,-(g*.955+a)],3+o,[g*.31,-a-.5],-12,[-g*.33,-a-5],36);
if(p==='court')return mk([2,-(g*1.01+a)],14,[g*.36,-g*.38],-4,[-g*.6,-g*.46],72);
if(p==='danse')return mk([-2,-(g+a+1.5)],-5,[-5,-a-3],30,[g*.52,-g*.34],24);
const w=b.hip+(D.b==='x'?3.5:1.2);
return mk([0,-(g+a)+.12],o+(p==='dessine'?2:0),[-w,-a+.4],4,[w,-a-.8],0)};
/* лицо и голова */
const TILT={joie:-5,content:-3,triste:12,fatigue:15,fache:5,surpris:-6,pense:-8,boit:-7,lit:14,dessine:13,chante:-13,danse:-6,court:-7,telephone:-5,ecoute:7,cuisine:9,mange:-1};
const PEYE={boit:'ferme',chante:'ferme',ecoute:'ferme',dort:'ferme',lit:'bas',dessine:'bas',cuisine:'bas',danse:'joie',debout:'calme'};
const PMOU={chante:'chante',mange:'parle',danse:'joie',court:'parle',telephone:'parle',dessine:'langue',lit:'calme',boit:'calme',debout:'calme',assis:'calme',dort:'calme'};
const HD=(b,D)=>[1.6+(D.old?2.5:0),-b.tor-b.neck+1];
const strand=c=>hex(c)[0]<80?lite(c,.22):dark(c,.38);
const headBack=(D,z)=>z&&D.long?S('M-12-7C-22-9-24-33-8-37C6-41 15-33 13-20Z',D.hair)+L('M-17-14Q-20-22-14-30',1.2,strand(D.hair)):D.H.b?S(D.H.b,D.hair)+(D.H.bl?L(D.H.bl,1.2,strand(D.hair)):''):'';
const head=(D,c,e,mo,br,ph)=>{const G2=D.gl,h=D.H;
let s=S('M-6.5-16C-8.5-18.5-12.5-17-11.8-12.8C-11.2-9.4-8.6-7.6-6.8-9.4',D.sk)+S(FACE[D.face],D.sk)+F('M6-28C14-24 13-6 5-.4C11-3 12-10 11.8-16C11.8-22 10-26 6-28Z',INK,.08);
s+=F(circ(-5.5,-9.2,3,1.9)+circ(9.2,-9.2,2.1,1.8),ROUGE,D.sk===SK[3]||D.sk===SK[4]?.4:.38);
if(D.frk)s+=F([[-6,-10.5],[-4,-9.2],[-6.8,-8.5],[8,-10.2],[10,-9]].map(p=>circ(p[0],p[1],.5)).join(''),'#A65E35',.8);
if(D.old)s+=L('M-6.8-14.6l-2-.8M-6.8-13.3l-2 .2M-2.2-9.5Q-3-7.5-2.4-6',.9,0,.45);
if(D.fac)s+=D.fac();
s+=S(h.f,D.hair)+(h.l?L(h.l,1.2,strand(D.hair)):'');
s+=`<g class="p-eyes">${eyesOf(e,D)}</g>`+browsOf(br,D)+L(NOSE[D.nose],1.4)+mouthOf(mo,D);
if(G2==='round')s+=S(circ(LX,-15,4.9)+circ(RX,-15,4.5),'#FFF9EE47',1.5)+L('M2.2-15.6q.6-1 1-.1M-7.6-15.8l-3.6.6',1.4);
if(G2==='cat')s+=S('M-8.5-19C-6-18.5-1-19 1.8-17.5C2-13-.5-11-3-11C-6-11-7.5-14-8.5-19ZM3.8-17.6C6-19 11-18.5 13.5-19.5C12.6-14 11-11 8.5-11C5.5-11 4-13 3.8-17.6Z','#FFF9EE47',1.7)+L('M-8-17.5l-3 1.5',1.4);
if(D.x)s+=D.x(c);
return s+(ph?phones(ph):'')};
/* лёжа */
const sleep=(b,D,c,mood)=>{const H=b.leg+b.tor+b.neck+30,x0=-H/2,cx=x0+32,sh=cx+6,f=H/2,k=D.b==='k'?.8:1,B=(b.bel||0)*1.2+(b.w>9?2:0),y=-15*k-B*.4,
d=q`M${sh-3} 0V${y+2}Q${sh} ${y-4} ${sh+14*k} ${y-6-B}Q${sh+30*k} ${y-6-B} ${sh+44*k} ${y+1}T${f-22*k} ${y+3}Q${f-13*k} ${y-6} ${f-6*k} ${y-4}Q${f+1} ${y+2} ${f} -2Q${f} 0 ${f-3} 0Z`,bl=mix(c,PAPER,.12);
const A=[sh+5,y+2],w=[sh+27*k,y-7-B*1.1];
return S(q`M${x0-8}-2Q${x0-14}-19 ${x0+1}-17Q${x0+18}-22 ${x0+38}-15Q${x0+45}-9 ${x0+41}-1Q${x0+20} 1.5 ${x0} 0Q${x0-7} 1 ${x0-8}-2Z`,PAPER)+L(q`M${x0+2}-4Q${x0+20}-1 ${x0+36}-4`,1.2,'#D9B48A')
+G(cx,-14*k-1,-79,b.hs,headBack(D,1))+S(q`M${cx-1} ${-14*k-3}L${sh+4} ${y+1}V-1H${cx-4}Z`,D.sk,1.5)
+G(cx,-14*k-1,-79,b.hs,`<g class="p-head">${head(D,c,mood&&mood!=='content'&&mood!=='calme'&&mood!=='fatigue'?mood:'ferme',mood==='triste'?'triste':'calme','ferme')}</g>`)
+O(d,bl,Z(9,i=>L(q`M${sh+i*13*k} ${y-14-B}q-7 14 0 40`,2,lite(bl,.45)))+F(q`M${sh-8}-5Q0-9 ${f+6}-6V4H${sh-8}Z`,INK,.13))
+S(q`M${sh-4} 0V${y+3}Q${sh-1} ${y-4} ${sh+9*k} ${y-5-B*.6}Q${sh+5} ${y+6} ${sh+8*k} 0Z`,PAPER)
+arm(b,D,c,A,[w[0],w[1],-1,'rest',14,-1,1]).s+'</g>'
+`<g class="p-zzz">${zed(cx-2,-46*k,5,.55)}${zed(cx+7,-56*k,7,.75)}${zed(cx+18,-69*k,9,1)}</g>`};
/* человек целиком */
const person=(k,o={})=>{const D=WHO[k]||WHO.femme,b=Object.assign({},BODY[D.b],D.bd),p=POSES.includes(o.pose)?o.pose:'debout',m=MOODS[o.mood]||(o.mood==='content'?'content':''),c=COL[o.c]||D.c,T=-b.tor,hard=m&&m!=='content'&&m!=='calme';
const wrap=(s,w)=>`<g class="pp p-${p}" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${o.flip?' transform="scale(-1 1)"':''}><g class="p-in">${F(circ(w[0],0,w[1],3.4),INK,.15)}${s}</g></g>`;
if(p==='dort')return wrap(sleep(b,D,c,m),[0,(b.leg+b.tor+b.neck+34)/2]);
const J=Object.assign({},D);['low','coat'].forEach(z=>{if(J[z]&&J[z].main)J[z]=Object.assign({},J[z],{c})});if(D.str===1)J.str=c;
const KK=stance(b,J,p),deb=p==='debout';if(deb||p==='assis'||p==='marche')KK.lean+=({fatigue:7,triste:3,fache:4,surpris:-4,joie:-2})[m]||0;
const P0=HD(b,D),tl=(D.tilt||0)*(deb&&!hard?1:.4)+(p==='chante'?TILT.chante:(TILT[p]||0)*(hard?.6:1)+(TILT[m]||0)*(TILT[p]?.6:1)),hd=(x,y)=>{const r=rot(x*b.hs,y*b.hs,tl);return[P0[0]+r[0],P0[1]+r[1]]};
/* руки */
const U=(b.au+b.af)/34,N=[-b.sh+1.4,T+6.6],R=[b.sh*.84-1,T+6.4],nS=(x,y,...r)=>[N[0]+x*U,N[1]+y*U,...r],fS=(x,y,...r)=>[R[0]+x*U,R[1]+y*U,...r],hS=(x,y,...r)=>[...hd(x,y),...r],B=b.bel||0;
let an=D.n?D.n(b):nS(-4,31.5,1,'rest'),af=D.f?D.f(b):fS(4.5,31,-1,'rest'),ff=0,nb=0,hold=deb&&D.hold,back='',mid='',fore='',over='';
const chest=[b.sh*.75+6+B,T*.47];
if(deb||p==='assis'){if(p==='assis'){an=[b.h+3+B,-3,1,'rest',10];af=[b.h+9+B,-5,1,'rest',10];ff=1;hold=0}
else if(D.back&&(!m||m==='calme'))nb=1;
if(m&&m!=='calme'&&(deb||m==='surpris'||m==='pense')){const s={joie:[nS(-17,-21,-1,'open',-4,-1),fS(17,-21,1,'open',4)],content:[an,D.f&&!D.back?af:fS(15,11,1,'open',-18)],triste:[[0,-8,1,'rest',10],[6,-8,-1,'rest',4]],fatigue:[nS(4,33,1,'rest',0),fS(6,33,-1,'rest',0)],
fache:[[-b.h-1.5,-6,1,'fist',30],[b.h+B+2,-6,-1,'fist',-30,-1]],surpris:[hS(-20,3,-1,'open',6,-1),hS(17,3,1,'open',-6)],pense:[hS(-3.5,12,1,'point',6),[-1,T*.46,-1,'rest',0]]}[m];
an=s[0];if(!D.keep||!deb){af=s[1];hold=hold&&m==='content'&&D.f?hold:0;ff=m==='pense'||m==='triste'||p==='assis'}nb=0}}
if(D.towel&&deb&&(!m||m==='calme'||m==='content'))over='towel';
if(p==='boit'){af=hS(18,6.5,1,'pinch',-8);ff=1;an=[chest[0]-10,chest[1]+1,1,'open',-6];fore+=G(chest[0],chest[1]-3.5,0,1,S(circ(0,0,10.5,3),PAPER)+L(circ(0,-.4,6,1.3),1,BORD));const u=hd(11.5,-3.4);fore+=cup(u[0],u[1],-24+tl,1.12)+steam(u[0]+6,u[1]-10)}
if(p==='mange'){af=hS(22,6,1,'pinch',-24);ff=1;an=[chest[0]-10,chest[1]+3,1,'open',-6];fore+=G(chest[0]+1,chest[1]-1,0,1,S('M-10-1.5C-9-8-3-7.5-1-5.5C2-9 9-7 9.5-1.5Z','#8FA878')+S(circ(4,-4,2.7,2.5),'#B23A35',1.4)+S(circ(0,0,13.5,3.6),PAPER)+L('M-9 .4Q0 2.6 9 .4',1.1,BORD));fore+=fork(hd(17,-2),hd(6.5,-5));
mid+=S(q`M${-b.nk-2} ${T}Q${b.sh*.2} ${T+3} ${b.nk+3} ${T}L${b.sh*.55} ${T*.62}L${b.sh*.1} ${T*.55}L${-b.sh*.45} ${T*.62}Z`,PAPER)+L(q`M${-b.nk} ${T+4}L${-b.sh*.25} ${T*.66}M${b.nk+1} ${T+4}L${b.sh*.35} ${T*.66}`,1,0,.35)}
if(p==='chante'){af=hS(14,8,1,'fist',-14);ff=1;an=nS(-20,-6,-1,'open',-6,-1);const u=hd(9.5,-5),v=hd(16,4.5);fore+=K(q`M${u[0]+2} ${u[1]+2}L${v[0]+2} ${v[1]+3}`,3,'#4A4048')+S(circ(u[0],u[1],3.7),'#C9CFCE')+L(q`M${u[0]-2.4} ${u[1]-1}l4.5 2.6M${u[0]-1} ${u[1]-2.8}l3.6 2.2`,.9);over+=note(b.sh+17,T-28,1,GOLD,1)+note(b.sh+31,T-12,.85,BORD)+note(-b.sh-19,T-24,.85,'#6F8A63')}
if(p==='lit'){const u=[chest[0]+3,chest[1]-1];an=[u[0]-12,u[1]+7,1,'rest',-30];af=[u[0]+13,u[1]+6,1,'rest',-120,-1];ff=1;const bk=D.c==='#7C2D32'||c==='#A9484A'?'#3F6470':'#7C2D32';
fore+=G(u[0],u[1],-4,1,S('M-13-8Q-6-11 0-7Q6-11.5 13-9V-5H-13Z',PAPER,1.5)+S('M-14.5-6L0-3.5L14.5-7.5V8L0 12.5L-14.5 9Z',bk)+L('M0-3.5V12.5',1.5)+L('M-11.5-2.5L-3-1V8.5L-11.5 6.5ZM3-1L11.5-3.5V5.5L3 8.5Z',1.1,GOLD)+S('M7.2-.8l1 2 2 .1-1.6 1.5.5 2.2-1.9-1.1-1.8 1.2.4-2.2-1.6-1.4 2.1-.3Z',GOLD,.1))}
if(p==='dessine'){const u=[chest[0]+7,chest[1]-2];af=[u[0]+3,u[1]+11,1,'rest',-60];ff=1;an=[u[0]-15,u[1]+2,1,'pinch',-6];
fore+=G(u[0],u[1],-9,1,S('M-13 7L-9-14H17L14 7Z','#7B4A2D')+S('M-10.5 5L-7-12H14.5L12 5Z',PAPER,1.3)+S('M1-16h6v4h-6Z',GOLD,1.2)+G(4,-3,0,1.05,doodle));over+=K(q`M${u[0]-9} ${u[1]-6}L${u[0]-3} ${u[1]+1}`,1.7,'#E6B84F')+L(q`M${u[0]-3} ${u[1]+1}l1 1.2`,1.7)}
if(p==='danse'){an=nS(-14,-26,-1,'rest',30,-1);af=fS(24,-3,1,'rest',-14);over+=note(b.sh+22,T-26,.95,BORD,1)+note(-b.sh-22,T-8,.85,GOLD)}
if(p==='court'){an=nS(-10,15,1,'fist',0);af=fS(18,1,1,'fist',-14)}
if(p==='marche'){an=nS(-15,26,1,'rest',4);af=fS(13,26,1,'rest',-6)}
if(p==='telephone'){an=hS(-16,-1,-1,'fist',4,-1);af=fS(16,12,1,'open',-26);const u=hd(-9.5,-9);over+=G(u[0],u[1],tl-24,1,S('M-3.2-9.5H2.6Q3.6-9.5 3.6-8.5V8.5Q3.6 9.5 2.6 9.5H-3.2Q-4.2 9.5-4.2 8.5V-8.5Q-4.2-9.5-3.2-9.5Z','#3F3A44')+F(circ(-1.8,-6.8,1.2),'#A9C0C9'))+L(q`M${u[0]-9} ${u[1]-16}q-4-3-4-8M${u[0]-4} ${u[1]-19}q-2-2-2-5`,1.5,BORD)}
if(p==='ecoute'){an=hS(-21,1,-1,'open',10,-1);over+=note(b.sh+14,T-30,.95,BORD,1)+note(b.sh+25,T-10,.8,GOLD)}
if(p==='cuisine'){af=[chest[0]+8,chest[1]+7,1,'fist',0];ff=1;an=nS(-13,-1,-1,'fist',0,-1);const x=chest[0]+31,y=chest[1]+5;
fore+=K(q`M${chest[0]+9} ${chest[1]+7}L${x-9} ${y}`,2.2,'#5A3420')+S(q`M${x-12} ${y-3}H${x+12}L${x+9} ${y+3.5}Q${x} ${y+5} ${x-9} ${y+3.5}Z`,'#4A444C')+L(q`M${x-8} ${y-.2}h9`,1.2,'#A9A2A8')+S(q`M${x-10} ${y-20}Q${x-8} ${y-26} ${x} ${y-24.5}T${x+11} ${y-26}Q${x+11} ${y-20} ${x+3} ${y-20.5}T${x-10} ${y-20}Z`,'#E9B95F')+F(circ(x-3,y-23,1.3,.8)+circ(x+5,y-23.5,1.5,.8),'#B5763A')+L(q`M${x-11} ${y-8}q-2-4 0-8M${x+11} ${y-9}q2-4 0-8`,1.5,'#B88A3E')}
const RG=(cl,s,t)=>s?`<g class="${cl}">${G(KK.H[0],KK.H[1],KK.lean,1,s)}</g>`:'',hG=(s,cl='')=>G(P0[0],P0[1],tl,b.hs,`<g class="p-head${cl}">${s}</g>`);
const Nn=arm(b,J,c,N,an),Ff=arm(b,J,c,R,af,1),fa=RG('p-top',Ff.s+'</g>');
const it=D.it?D.it(b,{T,k:b.nk},!deb):{},ground=(()=>{return rot(0,-KK.H[1],-KK.lean)[1]-2})();
const hv=wear(b,c),tp=D.T(b,c,hv,T),ap=p==='cuisine'&&!D.ap?{c:k==='karim'||D.c===WHITE?'#A9C0C9':PAPER,t:.44,fl:-.5,ins:2,bib:1}:D.ap;
let s=RG('p-top',hG(headBack(D),' p-hb')+(p==='assis'||p==='lit'?'':it.back||'')+(nb?Nn.s+'</g>':'')+(ff?'':Ff.s+'</g>'));
if(KK.sit&&o.seat!==false)s=chair()+s;
s+=leg(b,J,KK.R,KK.ff,1)+leg(b,J,KK.N,KK.nf);
const skirt=(q0,extra='')=>{const f=flare(KK,b,q0.t,q0.fl,q0.ins||0);return O(f.d,q0.c,(q0.check?Z(9,i=>L(q`M-60 ${-60+i*7}H60`,1,lite(q0.c,.3))+L(q`M${-32+i*8}-70V0`,1,lite(q0.c,.3))):'')+F(f.sh,INK,.13)+(q0.pl?f.p:'')+(q0.mid&&f.ln?(v=>L(q`M${v[0][0]} ${v[0][1]}Q${v[1][0]+2} ${v[1][1]} ${v[2][0]} ${v[2][1]}`,1.5))(f.ln(.62)):'')+extra)};
if(J.low.k==='skirt')s+=skirt(J.low);
if(J.coat)s+=skirt(J.coat);
const neck=S(q`M${-b.nk-.8} ${T+2}L${-b.nk} ${T-b.neck-7}H${b.nk+1.2}L${b.nk+1.8} ${T+2}Z`,D.sk)+F(q`M${-b.nk+.4} ${T-b.neck+1}Q${b.nk*.6} ${T-b.neck+5} ${b.nk+1} ${T-b.neck}V${T-b.neck-6}H${-b.nk+.4}Z`,INK,.2);
s+=RG('p-top',neck+(D.one?F(trunk(b,T*.27),c)+clip(trunk(b,T*.27),tp[0])+L(trunk(b,T*.27,D.one>1),2):O(trunk(b),c,tp[0]))+(D.waist?hv.belt(D.waist,-1.5):'')+(tp[1]||'')+(ap&&ap.bib?hv.bib(ap.c):'')+(p==='debout'||p==='marche'||!it.mid||D.b==='k'?it.mid||'':'')+mid);
if(ap){s+=skirt(ap);if(ap.band||ap.bib||D.ap){const w=rot(0,T*.3,KK.lean);s+=G(KK.H[0]+w[0],KK.H[1]+w[1],KK.lean,1,S(q`M${-b.w-1.2}-2Q0 1.5 ${b.w+B+1.5}-2.5v3.6Q0 5 ${-b.w-1.2} 1.8Z`,ap.c,1.5))}}
const ph=p==='ecoute'?D.ph||'#7C2D32':D.ph,ey=hard&&!(p==='chante'||p==='boit')?m:PEYE[p]||m||'calme',mo=hard&&!/chante|mange|boit/.test(p)?m:p==='chante'?'chante':m==='content'&&!/mange|court|telephone/.test(p)?'content':PMOU[p]||'content';
const tw=over==='towel';if(tw)over='';
s+=RG('p-top',hG(head(D,c,ey,mo,hard?m:p==='chante'?'chante':PEYE[p]==='bas'?'bas':m||'calme',ph))+(ff?Ff.s+'</g>':'')+fore+(p==='telephone'||p==='dessine'?over:'')+(nb?'':Nn.s+(p==='cuisine'?(w=>K(q`M${w[0]} ${w[1]}L${w[0]-5} ${w[1]-19}`,1.7,'#B5763A')+S(q`M${w[0]-5} ${w[1]-17}Q${w[0]-10} ${w[1]-21} ${w[0]-7} ${w[1]-27}Q${w[0]-1.5} ${w[1]-26} ${w[0]-2.5} ${w[1]-19}Z`,'#C98C4E')+hand('fist',w[0],w[1],Nn.a,b.hand,D.sk,-1))(Nn.w):'')+(tw?(w=>S(q`M${w[0]-8} ${w[1]-4}Q${w[0]-3} ${w[1]-7} ${w[0]+3} ${w[1]-4}L${w[0]+4} ${w[1]+15}L${w[0]-9} ${w[1]+17}Z`,WHITE)+L(q`M${w[0]-8.5} ${w[1]+12}l12.2-1.8`,1.3,BORD))(Nn.w):'')+'</g>'+(D.pk&&an[3]===0?G(an[0],an[1],0,D.b==='k'?.72:1,S('M-5.5-2.5L5-1L4.5 8Q-.5 10-5.5 7.5Z',D.pk==='c'?c:D.pk,1.6)):''))
+(hold?`<g class="p-hold">${D.hold(Ff.w,ground)}${D.f&&(D.keep||deb)?hand((af[3]||'fist'),Ff.w[0],Ff.w[1],Ff.a,b.hand,D.sk,af[5]):''}</g>`:'')
+(p==='telephone'||p==='dessine'?'':over));
if(p==='court')s=(D.b==='k'?L('M-24-66h-14M-28-50h-18M-26-32h-12',1.8,BRASS,.8):L('M-34-92h-17M-40-70h-22M-37-46h-15',1.8,BRASS,.8))+G(D.b==='k'?16:0,0,0,D.b==='k'?.85:1,S('M-52 0C-58-1-57-8-51-7C-50-13-41-12-41-7C-35-9-33-1-38 0Z',CREAM,1.5))+s;
return wrap(s,KK.sit?[-2,24]:p==='court'?[4,20]:p==='marche'?[0,24]:p==='danse'?[0,14]:[2,b.h+9])};
const size=(k,p)=>{const D=WHO[k]||WHO.femme,b=Object.assign({},BODY[D.b],D.bd),h=Math.round(b.leg+b.tor+b.neck+39+(k==='paul'?9:0)),kid=D.b==='k';return p==='dort'?{w:h+12,h:kid?34:42}:{w:({chante:92,cuisine:100,danse:96,court:96,marche:62,mange:66,boit:66}[p]||58)*(kid?.75:1),h:p==='assis'||p==='lit'?Math.round(h-b.leg-4.5+SEAT+b.lw[0]):h}};
const POSES='debout assis boit mange lit dessine chante danse dort court telephone ecoute marche cuisine'.split(' ');
window.PEOPLE={person,size,seat:SEAT,keys:Object.keys(WHO),poses:POSES};
/* Colette: (0,0) головы — между глаз */
const FUR='#CC8D4D',STR='#8E5629',MUZ='#F9EAD2',LID='#A9643C',APR='#4E2C1C';
const catEye=(m,s)=>{const su=m==='surprise',sd=m==='sad',E='M-6.4 1.2C-4.8-6 4.2-6.6 6.9-1.2C5.6 6-3.6 7.2-6.4 1.2Z',g=q`<g transform="translate(${s*10.2} 1)${` scale(${s*(su?1.12:1)} ${su?1.15:1})`}${sd?' rotate(12)':''}">`;
if(m==='happy')return g+L('M-6 3Q.4-6.6 6.6 1.6',2)+L('M6.6 1.6l3.2-.6M5.3-.8l3-2',1.2)+'</g>';
if(m==='proud'||(m==='wink'&&s>0))return g+F('M-6.4 1.5C-4.8-5 4.2-5.5 6.9-1.5Q1 7-6.4 1.5Z',LID)+L('M-6.4 1.6Q.8 6.8 6.9-1',2)+L('M6.9-1l3.3 1M5.4 1.6l2.9 2.2M3 3.4l1.7 2.9',1.2)+'</g>';
const lid=su||sd?-9:m==='think'?-3.2:-2.7,dx=(m==='think'?1.7:.5)*s,dy=m==='think'?-1.3:0,o=lid<-5;
return g+F(E,'#F4ECCF')+clip(E,F(circ(dx,.4+dy,5.3),'#7F9A5E')+F(circ(dx,2+dy,4.3,3.4),'#B9C888')+F(circ(dx,.3+dy,su?1.3:sd?3.4:2.3,su?2.6:4),'#2A1A16')+F(circ(dx*s*s+1.7,-1.5+dy,1.4)+circ(dx-1.7,2.6+dy,.7),PAPER)
+(o?'':F(q`M-9-9H10V${lid+.8}Q1 ${lid-1.8}-9 ${lid+3.6}Z`,LID))+`<g class="c-lid">${F('M-9-26H10V-9Q0-6-9-9Z',LID)}</g>`)
+L('M-6.4 1.2C-3.6 7.2 5.6 6 6.9-1.2',1)+`<g class="c-lash">${o?L('M-6.4 1.2C-4.8-6 4.2-6.6 6.9-1.2',2)+L('M6.9-1.2l3.5-2.4M5.7-3.4l2.7-3.2M3.6-4.8l1.5-3.3',1.2):L(q`M-6.6 1Q-1.5 ${lid-2.2} 7.2-1.6`,2.2)+L('M7.2-1.6l3.7-2M5.6-2.3l3-3.1M3.5-2.8l1.9-3.3',1.2)}</g></g>`};
const catEar=(a,cl)=>`<g class="c-ear ${cl}">`+G(0,0,a,1,S('M-9.5 6C-12-6-10-17-6.5-22C0-18 6-11 8.5-4L6 5Z',FUR)+F('M-6.4 0C-8-7-7.2-12.5-5.8-15.5C-1.5-12.5 2-8 4-3.5Z','#E2A295')+L('M-4.5-1l-.5-6M-1.5-2l0-5',1.2,MUZ))+'</g>';
const ribbon=(x,y,a,s)=>G(x,y,a,s,S('M-1 1L-6 11L-2 9.5L1 12L2 2Z','#6A2329')+S('M0 0C-3-7-12-9-12.5-3.5C-13.5 2-12 6.5-8 5.5C-5 5-2 3 0 0Z',BORD)+S('M0 0C3-7 12-9 12.5-3.5C13.5 2 12 6.5 8 5.5C5 5 2 3 0 0Z',BORD)+L('M-9.5-4Q-6-2.5-3-.8M9.5-4Q6-2.5 3-.8M-9 3l5-2M9 3l-5-2',1,'#C2727A')+S(circ(0,0,2.8,3.2),'#93383E')+F(circ(-.7,-1,.9),'#E9BDB4'));
const catHead=(m,ta)=>{const e={sad:[-40,-40],think:[-16,3],surprise:[7,7],happy:[-7,-7]}[m]||[0,0],br={sad:[-1,-3],surprise:[-4,0],think:[-3,0],proud:[-2,0],happy:[-2.5,0]}[m]||[0,0];
const mo={happy:S('M-4.8 13Q0 14.6 4.8 13Q4 19.4 0 19.4Q-4 19.4-4.8 13Z',MAW,1.5)+F('M-2.6 17Q0 15 2.6 17Q1.5 19 0 19Q-1.5 19-2.6 17Z',TONG),surprise:S(circ(0,15.5,2,2.7),MAW,1.5),sad:L('M0 11.5V13M-5 15.5Q-2.6 12.4 0 13Q2.6 12.4 5 15.5',1.5)}[m]||L('M0 11.5V13M-4.6 13.2Q-2.4 15.6 0 13Q3 15.8 6.2 11.8',1.5)+L('M5.8 11l1.5.4',1.2);
return G(-13,-12,e[0],1,catEar(0,'l'))+`<g transform="translate(13 -12) scale(-1 1)">${catEar(e[1],'r')}</g>`
+O('M-14-16Q0-20.5 14-16C20.5-12 24-4 23.6 3Q25.5 5 28 5.6Q25 8.5 23 8.3Q23.8 11 25.3 12.4Q21.5 13.5 18.6 12.6C14 18.5 7 20.5 0 20.5C-7 20.5-14 18.5-18.6 12.6Q-21.5 13.5-25.3 12.4Q-23.8 11-23 8.3Q-25 8.5-28 5.6Q-25.5 5-23.6 3C-24-4-20.5-12-14-16Z',FUR,
L('M0-21V-10.5M-7-19Q-6.4-13-4.2-9.5M7-19Q6.4-13 4.2-9.5M-26-2L-19-.5M-27 4L-20 4M26-2L19-.5M27 4L20 4',2.6,STR)+F(circ(-5,13,7.5,6)+circ(5,13,7.5,6)+circ(0,18,6,4),MUZ)+F('M-1.5-9Q0-10.5 1.5-9L3 9H-3Z',MUZ,.55)+F(circ(-15,9.5,4,2.6)+circ(15,9.5,4,2.6),'#D9776B',.4)+F('M8 20Q24 14 24-6L34 0V26H4Z',INK,.1))
+catEye(m,-1)+catEye(m,1)+L(q`M-14.5 ${-8.6+br[0]-br[1]*-.6}Q-10 ${-11+br[0]}-6 ${-8.8+br[0]+br[1]}M14.5 ${-8.6+br[0]-br[1]*-.6-(m==='think'?2.5:0)}Q10 ${-11+br[0]-(m==='think'?2.5:0)} 6 ${-8.8+br[0]+br[1]}`,1.5,STR)
+S('M-3 8Q0 6.8 3 8Q2 11 0 11.6Q-2 11-3 8Z','#C4675F',1.4)+F(circ(-1,8.6,.7,.5),PAPER,.8)
+`<g class="p-mouth"><g class="p-m0">${mo}</g><g class="p-m1" opacity="0">${S('M-4 13Q0 14.2 4.4 13Q3.6 18 0 18Q-3.4 18-4 13Z',MAW,1.5)}${F('M-2 16.5Q0 14.8 2.2 16.5Q1 17.6 0 17.6Q-1 17.6-2 16.5Z',TONG)}</g></g>`
+F(circ(9.6,15.2,.8)+circ(-7,11.8,.5)+circ(-8.5,13.6,.5)+circ(7,11.8,.5),INK,.75)
+`<g class="c-wh">${L('M-12 11Q-22 7-32 7.5M-12 13Q-23 12.5-33 15M-12 15Q-20 17-28 21M12 11Q22 7 32 7.5M12 13Q23 12.5 33 15M12 15Q20 17 28 21',.9,'#6B4A35')}</g>`
+(m==='sad'?S('M-15.5 7.5Q-18.5 12-15.5 13.5Q-12.5 12-15.5 7.5Z','#CFE3E8',1):'')+ribbon(-17.5,-20,-24,.82)};
/* лапка: запястье (0,0), подушечка вверх */
const paw=(x,y,a,s=1)=>G(x,y,a,s,S('M-4.6 4C-6.5-1-6-7.5 0-7.8C6-7.5 6.5-1 4.6 4Z',MUZ)+L('M-2-7.2v3M2-7.2v3',1.2));
const limb=(d,w=8)=>L(d,w+3.6)+L(d,w,FUR);
const pin=(x,y)=>S(circ(x,y,3.2),GOLD,1.3)+L(q`M${x-1.5} ${y-.8}h2.6q0 2.2-1.3 2.2t-1.3-2.2M${x+1.2} ${y-.4}q1.2 0 .2 1.2`,.8);
const HTL={calm:-4,happy:3,sad:8,think:7,surprise:-2,wink:7,proud:-9};
const mood=o=>HTL[o&&o.mood]!=null?o.mood:({content:'happy',joie:'happy',triste:'sad',pense:'think',surpris:'surprise'})[o&&o.mood]||'calm';
const GA=(cl,w)=>`class="colette ${cl}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
window.COLETTE={
svg(o){const m=mood(o),up=m==='proud'?-2:0;
return`<svg ${GA('c-'+m+' '+(o&&o.cls||''),1.7)} viewBox="-40 -47 80 86" role="img" aria-label="Colette" fill="none"><g class="c-in"><g class="c-body">`
+O('M-11 14C-20 20-30 26-33 42H33C30 26 20 20 11 14Z',FUR,L('M-32 32l8-2M-34 38l9-1M32 32l-8-2M34 38l-9-1',2.6,STR)+F('M14 14Q32 24 34 44H22Q24 26 14 14Z',INK,.12))
+O('M-17 42L-14.5 29Q0 33 14.5 29L17 42Z',APR,L('M-15 32.5Q0 36.5 15 32.5',1,'#B88A3E'))+K('M-14 30Q-16 22-10 17M14 30Q16 22 10 17',2,APR)
+S('M-10 14Q-13 20-9.5 21Q-9.5 25-5.5 25Q-4 29 0 29.5Q4 29 5.5 25Q9.5 25 9.5 21Q13 20 10 14Z',MUZ)+pin(9.5,35)+'</g>'
+G(0,up,HTL[m],1,`<g class="c-head">${catHead(m)}</g>`)
+(m==='think'?limb('M27 44Q26 32 14 27',8)+paw(11.5,25,-42):m==='surprise'?limb('M-28 44Q-30 36-24 30',8)+paw(-22.5,27,18)+limb('M28 44Q30 36 24 30',8)+paw(22.5,27,-18):m==='wink'?limb('M29 44Q36 34 32 25',8)+paw(31.5,22,8):m==='happy'?limb('M-22 44Q-22 38-10 36',8)+limb('M22 44Q22 38 10 36',8)+paw(-7.5,35.5,68)+paw(7.5,35.5,-68)+cup(0,32,0,1.35)+paw(-7.5,37,60,.8)+steam(-3,23):'')
+'</g></svg>'},
full(o){const m=mood(o),h=m==='happy',a1=m==='sad'?'M-13-68Q-24-52-6-45':m==='surprise'||h?'M-13-69Q-30-66-29-82':'M-13-69Q-31-56-15-44',a2=m==='sad'?'M13-68Q24-52 7-44':m==='surprise'?'M13-69Q30-66 29-82':m==='think'?'M13-69Q26-50 12-65':m==='proud'?'M13-69Q31-56 15-44':h?'M13-69Q30-60 29-80':'M13-69Q22-50 28-64';
return`<g ${GA('cfull c-'+m,2)}><g class="c-in">${F(circ(0,0,21,3.4),INK,.15)}<g class="c-tail">${L('M10-20C30-14 40-30 32-44C27-53 34-62 41-57',10.6)}${L('M10-20C30-14 40-30 32-44C27-53 34-62 41-57',7,FUR)}${L('M24.5-22l4 5M32.5-32l6 1M30.5-46l6-2.5',2.4,STR)}${L('M38.5-58.5Q40-58.5 41-57',7,MUZ)}</g>`
+S('M-14-10C-15-4-17 0-12 .3H-3C-.5 .3-1-4-2-10ZM14-10C15-5 18 0 13.5 .3H4C1 .3 1-4 2-10Z',MUZ)+L('M-11-3v3M-7.5-3v3M7.5-3v3M11-3v3',1.2)
+'<g class="c-body">'+O('M-9-80C-17-72-17-56-18-44C-20-30-18-16-15.5-7H-1.5L0-13L1.5-7H15.5C18-16 20-30 18-44C17-56 17-72 9-80Z',FUR,L('M-22-26l8 1M-22-19l8 0M22-26l-8 1M22-19l-8 0M-20-60l6 1M20-60l-6 1',2.6,STR)+F('M8-84Q14-50 11-4H26V-84Z',INK,.12))
+O('M-9.5-66Q0-63.5 9.5-66L13.5-50Q17-32 15.5-16Q0-11-15.5-16Q-17-32-13.5-50Z',APR,F('M5-68Q12-40 8-12H20V-68Z',INK,.25)+L('M-20-18.5Q0-13.5 20-18.5',1.1,'#B88A3E'))+K('M-9.5-65Q-11-72-7-78M9.5-65Q11-72 7-78',2,APR)+L('M-13.5-49.5Q0-46.5 13.5-49.5',1.5)+L('M-6-39h12v7q0 3-6 3t-6-3Z',1.2,'#B88A3E')
+S('M-8-81Q-11-76-7.5-74.5Q-7-71-3.5-71Q-2-68 0-68Q2-68 3.5-71Q7-71 7.5-74.5Q11-76 8-81Z',MUZ,1.6)+pin(6,-58)+'</g>'
+`<g class="p-ges" style="transform-origin:90% 10%">${limb(a1,7)}${m==='surprise'||h?paw(-29,-85,-6,.85):m==='sad'?paw(-3.5,-44.5,80,.8):paw(-12.5,-43,110,.8)}</g>`
+(m==='think'?'':`<g class="c-serve">${limb(a2,7)}${m==='sad'?paw(4.5,-43.5,-80,.8):m==='proud'?paw(12.5,-43,-110,.8):m==='surprise'?paw(29,-85,6,.85):(h?cup(30,-91,8,1.05)+steam(27,-99)+paw(29,-83,4,.85):S(circ(31,-68.5,10.5,2.8),PAPER,1.7)+cup(31,-73,0,1.05)+steam(28,-81)+paw(28.5,-65,14,.85))}</g>`)
+G(0,-93+(m==='proud'?-1:0),HTL[m],.8,`<g class="c-head">${catHead(m)}</g>`)
+(m==='think'?limb(a2,7)+paw(9.5,-72,-24,.85):'')+'</g></g>'}};
})();
