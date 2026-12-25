/* Le petit café — картинки к заданиям по строке «фон: предметы» (ART.img), кафе ученика (ART.room), сертификат (PARIS.certificate).
   Грамматика строки — в src/BRIEF.md и tools/spec.mjs. */
(function(){'use strict';
const A=window.ART;if(!A||!A.bg)return;
const PEO='femme homme fille garcon grand-mere grand-pere lea hugo ines paul nina karim odette blanc camille louis serveur vendeuse'.split(' '),
 POSE='debout assis boit mange lit dessine chante danse dort court telephone ecoute marche cuisine'.split(' '),MOOD='content triste fatigue fache surpris'.split(' '),
 COL='rouge bleu vert jaune noir blanc rose marron gris orange violet'.split(' '),PREP='sur sous dans devant derriere gauche droite'.split(' '),
 BIG='maison immeuble eglise tour-eiffel moulin arbre pont metro train bus avion bateau lampadaire fontaine'.split(' '),
 SEATS='chaise banc canape lit'.split(' '),GARM='manteau robe pull chemise jupe pantalon'.split(' '),PLATE='assiette soupe salade tapis'.split(' ');
const n=v=>Math.round(v*10)/10,hum=k=>PEO.includes(k),raw=(k,c)=>A._?A._.raw(k,c):A.obj(k,c);let uid=0;
function parse(str){const m=String(str).match(/^\s*([a-z-]+)\s*:\s*([\s\S]*)$/),bg=m?m[1]:'vide',it=[];
  (m?m[2]:String(str)).split(',').forEach(p=>{const w=p.trim().split(/\s+/).filter(Boolean);if(!w.length)return;const o={n:1,kids:[]};if(/^\d+$/.test(w[0]))o.n=Math.max(1,Math.min(8,+w.shift()));o.k=w.shift();if(!o.k||!(A.size[o.k]||hum(o.k)))return;
    while(w.length){const x=w.shift();if(PREP.includes(x)){o.prep=x;o.ref=w.shift()}else if(hum(o.k)&&POSE.includes(x))o.pose=o.pose==='assis'?'assis':x;else if(hum(o.k)&&MOOD.includes(x))o.mood=x;else if(COL.includes(x))o.c=x}
    it.push(o)});
  const base=[];it.forEach((o,i)=>{let q=null;if((A.size[o.k]||{}).at==='sky')o.prep=o.ref='';if(o.prep)for(let j=i-1;j>=0;j--)if(it[j].k===o.ref){q=it[j];break}
    if(q&&A.size[q.k]&&A.size[q.k].at==='sky'){q.over=o;base.push(o)}else if(q)q.kids.push(o);else base.push(o)});
  return{bg,it,base}}
const sizeOf=o=>{const f=o.f||1,s=hum(o.k)?(window.PEOPLE&&PEOPLE.size?PEOPLE.size(o.k,o.pose||'debout'):{w:58,h:148}):A.size[o.k];return{w:s.w*f,h:s.h*f}};
const fig=()=>'<g fill="#7B4A2D" stroke="#3B2314" stroke-width="2"><path d="M-20 0v-62q0-34 20-34t20 34V0z"/><circle cy="-114" r="17" fill="#E9BDB4"/></g>';
const one=(o,c)=>hum(o.k)?(window.PEOPLE?PEOPLE.person(o.k,{pose:o.pose||'debout',mood:o.mood,c:c||o.c}):fig()):null;
const at=(x,y,s,m,r)=>`<g transform="translate(${n(x)} ${n(y)})${r?` rotate(${r})`:''}${s!==1?` scale(${Math.round(s*1000)/1000})`:''}">${m}</g>`;
/* ряд из n одинаковых предметов вместе с их спутниками; начало координат — середина низа */
function row(o){const u=unit(o),g=o.n>1?u.r-u.l+(o.n>4?2:6)*(o.f||1):0,W=g*(o.n-1);let s='';for(let i=0;i<o.n;i++)s+=at(-W/2+i*g,o.n>1&&!o.prep?(i%2?3:-3):0,1,i?unit(o).s:u.s);return{s,l:-W/2+u.l,r:W/2+u.r,t:u.t}}
function unit(o){
  const f=o.f||1,z=A.size[o.k]||{},Z=sizeOf(o),kids=o.kids,by=p=>kids.filter(k=>k.prep===p);let back='',mid='',top='',front='',l=-Z.w/2,r=Z.w/2,t=-Z.h,col=o.c;
  const ext=(x,R,s,y)=>{l=Math.min(l,x+R.l*s);r=Math.max(r,x+R.r*s);t=Math.min(t,(y||0)+R.t*s)};
  if(hum(o.k)){by('sur').concat(by('dans')).forEach(k=>{if(GARM.includes(k.k)){col=k.c||col;return}const kid=['louis','garcon','fille'].includes(o.k)&&Z.h<125,q=kid?.86:1,P={chapeau:[-Z.h+15,.86],beret:[-Z.h+12,.92],casque:[-Z.h+41,.8],lunettes:[-Z.h+37,.5],echarpe:[-Z.h+88,.62]}[k.k];
      if(P)front+=at(0,P[0],P[1]*q,raw(k.k,k.c).replace('~',''));else{const R=row(k),y=o.pose==='assis'?-46:-Z.h*.6;front+=at(o.pose==='assis'?8:Z.w*.42,y,.8,R.s);ext(Z.w*.42,R,.8,y)}})}
  else{
    const S=by('sur').concat(PLATE.includes(o.k)?by('dans'):[]);if(S.length){const R=S.map(row),y0=(z.top!=null?z.top:z.flat?-7:-z.h*.96)*f,tw=(z.tw||z.w*.8)*f,tx=(z.tx||0)*f,ws=R.map(q=>q.r-q.l),sum=ws.reduce((a,b)=>a+b,0)+(R.length-1)*4,big=S.some(k=>hum(k.k)),k=big?1:Math.max(.6,Math.min(1,tw*1.08/sum));let x=tx-sum*k/2;
      R.forEach((q,i)=>{const c=S[i],sit=hum(c.k)&&SEATS.includes(o.k)&&['assis','lit'].includes(c.pose),cx=x-q.l*k,y=sit?y0+(window.PEOPLE&&PEOPLE.seat||36)*(c.f||1):y0;top+=at(cx,y,k,q.s);ext(cx,q,k,y);x+=ws[i]*k+4*k})}
    const U=by('sous');if(U.length)if(o.k==='parapluie'&&hum(U[0].k)){const R=row(U[0]),h=-R.t;return{s:R.s+at(16*f,-h*.6,f,raw(o.k,o.c).replace('~','')),l:Math.min(R.l,-34*f),r:Math.max(R.r,62*f),t:-h*.6-Z.h}}
      else{const R=U.map(row),ws=R.map(q=>q.r-q.l),sum=ws.reduce((a,b)=>a+b,0)+(R.length-1)*4,uw=(z.u?z.u[0]:z.w*.7)*f,uh=(z.u?z.u[1]:z.h*.4)*f,hh=Math.max(...R.map(q=>-q.t)),k0=Math.min(1,uw*1.12/sum,uh*1.1/hh),k=Math.max(.62,k0),low=k0<.62;let x=(z.ux||0)*f-sum*k/2;R.forEach((q,i)=>{const cx=x-q.l*k,g=at(cx,low?9:1,k,q.s);if(low)front+=g;else mid+=g;ext(cx,q,k);x+=ws[i]*k+4*k})}
    const D=PLATE.includes(o.k)?[]:by('dans');D.forEach((c,ci)=>{const q=sizeOf(c),N=c.n;for(let i=0;i<N;i++){const s1=unit(c).s;let x,y,k,rot=0;
      if(z.in){const[ix,iy,iw,ih]=z.in,cw=z.cl?iw:iw/N;x=(z.wx?z.wx[(ci+i)%z.wx.length]:ix+(N>1?(i-(N-1)/2)*cw:0))*f;if(hum(c.k)&&z.cl){k=ih*f/(66*(c.f||1));y=iy*f+(q.h-66*(c.f||1))*k}else{k=Math.min(1,cw*f/q.w,ih*f/q.h);y=iy*f}}
      else if(o.k==='voiture'){k=.5/(c.f||1)*f;x=(i||ci?-19:12)*f;y=-75*f+q.h*k}else if(q.w>q.h*1.5){k=.8;x=(i-(N-1)/2)*Math.min(13,z.w*.7/N)*f;y=-(q.w*k*.45+4*f);rot=-62-i*7}else{k=Math.min(.95,z.w*.86*f/(q.w*Math.min(N,2)));x=(N>1?(i-(N-1)/2)*q.w*k*.8:0);y=Math.min(-z.h*.42*f,-z.h*.52*f+q.h*k*.38)}
      const g=at(x,y,k,s1,rot),cl=o.k==='voiture'?'M-40-80h80v35h-80z':z.cl;if(cl&&hum(c.k)){const id='ai'+(++uid);mid+=`<clipPath id="${id}"><path d="${cl}"${f!==1?` transform="scale(${f})"`:''}/></clipPath><g clip-path="url(#${id})">${g}</g>`}else mid+=g;if(!z.in)t=Math.min(t,y-q.h*k)}});
  }
  by('derriere').forEach(c=>{const q=row(c),tall=-q.t>Z.h*1.25,x=tall?0:(Z.w/2+(q.r-q.l)*.08);back+=at(x,-9,1,q.s);ext(x,q,1,-9)});
  by('devant').forEach(c=>{const q=row(c),w=q.r-q.l,x=w<Z.w*.6?-Z.w*.14:Z.w*.36;front+=at(x,13,1,q.s);ext(x,q,1,13)});
  const gap=8*f;by('gauche').forEach(c=>{const q=row(c),x=l-gap-q.r;front+=at(x,2,1,q.s);ext(x,q,1)});by('droite').forEach(c=>{const q=row(c),x=r+gap-q.l;front+=at(x,2,1,q.s);ext(x,q,1)});
  let me;if(hum(o.k))me=at(0,0,f,one(o,col));else{const R=raw(o.k,o.c),i=R.indexOf('~'),F=x=>f!==1?`<g transform="scale(${f})">${x}</g>`:x;me=i>=0?(f===1?R.slice(0,i)+mid+R.slice(i+1):F(R.slice(0,i)+(mid?`<g transform="scale(${n(1/f*1000)/1000})">${mid}</g>`:'')+R.slice(i+1))):mid+F(R)}
  return{s:back+me+top+front,l,r,t};
}
A.img=(str,opt)=>{const N=!!(opt&&opt.night);let p;try{p=parse(str)}catch(e){p={bg:'vide',it:[],base:[]}}
  const big=p.it.some(o=>BIG.includes(o.k));p.it.forEach(o=>{const z=A.size[o.k];o.f=big?(BIG.includes(o.k)?1:hum(o.k)||z.h>44?.74:.9):1});
  const sky=p.base.filter(o=>(A.size[o.k]||{}).at==='sky'),gr=p.base.filter(o=>!sky.includes(o)),R=gr.map(o=>row(o));let s='';
  if(R.length){const w=R.map(q=>q.r-q.l),sum=w.reduce((a,b)=>a+b,0),H=Math.max(...R.map(q=>-q.t)),g=Math.min(26,Math.max(8,(336-sum)/(R.length+1))),k=Math.min(332/(sum+g*(R.length-1)),(sky.length?150:192)/H,H<72?(R.length===1&&gr[0].n===1?2.1:1.75):H<110?1.45:1.24);
    let x=180-(sum+g*(R.length-1))*k/2;R.forEach((q,i)=>{const o=gr[i],z=A.size[o.k]||{},cx=x-q.l*k,wall=z.at==='wall',y=wall?Math.max(136,-q.t*k+14):o.k==='bateau'?206:216;o.x=cx;if(!wall&&!z.flat&&!z.water)s+=`<ellipse cx="${n(cx+(q.l+q.r)*k/2)}" cy="${y}" rx="${n(w[i]*k*.48)}" ry="${n(Math.min(8,3+w[i]*k*.03))}" fill="#1B1020" opacity="${N?.38:.16}"/>`;s+=at(cx,y,k,q.s);x+=(w[i]+g)*k})}
  const X=[300,62,182,240,120];let j=0,wet='';const sk=sky.map(o=>{const z=A.size[o.k];let g='';for(let i=0;i<o.n;i++){const x=o.over&&o.over.x&&o.n===1?Math.max(46,Math.min(314,o.over.x)):X[j++%5];g+=at(x,12+z.h,1,A.obj(o.k,o.c))}if(o.k==='pluie'||o.k==='neige')wet=o.k;return g}).join('');
  if(wet)for(let i=0;i<34;i++){const x=(i*67)%356+4,y=(i*41)%196+30;s+=wet==='pluie'?`<path d="M${x} ${y}l-3 11" stroke="${N?'#A9C0C9':'#3F6470'}" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`:`<circle cx="${x}" cy="${y}" r="${1.6+i%3*.6}" fill="#FFF9EE" opacity=".92"/>`}
  return `<svg class="art-img" viewBox="0 0 360 240" role="img" aria-label="Картинка к заданию">${A.bg(p.bg,N)}${sk}${s}</svg>`};
/* ---- кафе ученика ---- */
A.room=o=>{o=o||{};const N=!!o.night,W={'wall-rose':'#EBC3C4','wall-mint':'#BFD8C6','wall-mustard':'#EBCF92'}[o.wall],has=k=>(o.owned||[]).includes(k)&&!(o.hidden||[]).includes(k),id='ar'+(++uid),P=(k,x,y,s,c)=>at(x,y,s,A.obj(k,c));let s='';
  if(window.COLETTE)s+=`<clipPath id="${id}"><path d="M0 0H360V124H0z"/></clipPath><g clip-path="url(#${id})">${at(180,192,.98,COLETTE.full({mood:'happy'}))}</g>`;
  if(has('flowers'))s+=P('bouquet',104,126,.62);if(has('lamp'))s+=`<circle cx="238" cy="92" r="34" fill="#FFC66B" opacity="${N?.34:.2}"/>`+P('lampe',238,126,.62);if(has('gramophone'))s+=P('vinyle',268,126,.6);
  if(has('garland'))s+='<path d="M0 16q60 30 120 6t120 0 120-4" fill="none" stroke="#5A3420" stroke-width="1.4"/>'+Array.from({length:15},(_,i)=>{const x=12+i*24,y=16+Math.abs(Math.sin(x/38))*13+7;return `<circle cx="${x}" cy="${n(y)}" r="7" fill="#FFC66B" opacity="${N?.3:.16}"/><circle cx="${x}" cy="${n(y)}" r="3.4" fill="${['#F2D99B','#E9BDB4','#A9C0C9'][i%3]}" stroke="#5A3420" stroke-width=".8"/>`}).join('');
  if(has('shelf'))s+=P('etagere',326,206,.84);if(has('rug'))s+=P('tapis',188,228,1.3,'rouge');if(has('frame'))s+=P('chevalet',268,220,.76);if(has('plant'))s+=P('plante',28,208,1);if(has('bike'))s+=P('velo',86,230,.84);
  return `<svg viewBox="0 0 360 240" role="img" aria-label="Ваше кафе">${A.bg('cafe',N,{wall:W})}${s}</svg>`};
/* ---- сертификат ---- */
if(window.PARIS&&!PARIS.certificate)PARIS.certificate=o=>{const e=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),F="font-family=\"'Playfair Display',Georgia,'Times New Roman',serif\"",id='ce'+(++uid),nm=e(o.name||'—'),fs=Math.min(54,Math.floor(1010/Math.max(12,nm.length)));
  const T=(y,s,t,x)=>`<text x="300" y="${y}" font-size="${s}" text-anchor="middle" ${F} ${x||'fill="#3B2314"'}>${t}</text>`,cor=(x,y,a,b)=>`<g transform="translate(${x} ${y}) scale(${a} ${b})" fill="none" stroke="#B88A3E" stroke-width="1.6"><path d="M0 62C4 26 26 4 62 0M10 62C14 34 34 14 62 10M0 0q22 4 26 26Q4 22 0 0z"/><circle cx="33" cy="33" r="4" fill="#B88A3E"/><path d="M62 0q14 0 16 8t-6 10-8-6M0 62q0 14 8 16t10-6-6-8"/></g>`;
  let view='';try{view=PARIS.district(o.level,{night:false}).replace(/^<svg /,'<svg x="44" y="604" width="512" height="200" preserveAspectRatio="xMidYMax slice" ').replace(/ (id|class)="[^"]*"/,'')}catch(x){}
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 848" role="img" aria-label="Certificat ${e(o.level)}"><defs><linearGradient id="${id}b" x2="1" y2="1"><stop stop-color="#E6C478"/><stop offset=".5" stop-color="#A9782F"/><stop offset="1" stop-color="#E6C478"/></linearGradient><radialGradient id="${id}p" cy=".35"><stop stop-color="#FFFBF1"/><stop offset="1" stop-color="#F1E2C6"/></radialGradient><linearGradient id="${id}f" x2="0" y2="1"><stop stop-color="#F6EBD5"/><stop offset=".45" stop-color="#F6EBD5" stop-opacity="0"/></linearGradient><clipPath id="${id}c"><rect x="44" y="604" width="512" height="200"/></clipPath></defs>
<rect width="600" height="848" fill="#4A2A1A"/><rect x="14" y="14" width="572" height="820" fill="url(#${id}b)"/><rect x="20" y="20" width="560" height="808" fill="url(#${id}p)"/><rect x="34" y="34" width="532" height="780" fill="none" stroke="#7C2D32" stroke-width="1.4"/><rect x="40" y="40" width="520" height="768" fill="none" stroke="#B88A3E" stroke-width="3"/>
<g clip-path="url(#${id}c)" opacity=".8">${view}<rect x="44" y="604" width="512" height="200" fill="url(#${id}f)"/></g>${cor(50,50,1,1)}${cor(550,50,-1,1)}
${T(112,17,'LE PETIT CAFÉ','fill="#7C2D32" letter-spacing="7"')}<path d="M210 128h70M320 128h70" stroke="#B88A3E" stroke-width="1.4"/><path d="M292 128l8-6 8 6-8 6z" fill="#B88A3E"/>${T(190,50,'Certificat')}${T(222,21,'de langue française','fill="#5A3420" font-style="italic"')}${T(278,19,'est remis à','fill="#7B4A2D" font-style="italic"')}${T(336,fs,nm,'fill="#7C2D32" font-weight="600"')}<path d="M130 356h340" stroke="url(#${id}b)" stroke-width="2"/>${T(396,19,"pour avoir réussi l'examen du niveau",'fill="#7B4A2D" font-style="italic"')}${T(486,92,e(o.level),'fill="#3B2314" font-weight="700"')}${T(520,18,'за успешно сданный экзамен уровня '+e(o.level),'fill="#7B4A2D"')}
<g ${F} font-size="16" fill="#5A3420"><text x="70" y="570">${e(o.date)}</text><text x="70" y="589" font-size="12" fill="#8A6A4A">дата</text><text x="196" y="570">${o.score!=null?e(o.score)+' / 100':''}</text><text x="196" y="589" font-size="12" fill="#8A6A4A">${o.score!=null?'баллы':''}</text>${o.no?`<text x="318" y="570">№ ${e(o.no)}</text><text x="318" y="589" font-size="12" fill="#8A6A4A">номер</text>`:''}</g>
<g transform="translate(492 590) scale(.92)"><path d="M-22 26l-10 58 22-14 12 22 8-62zM22 26l10 58-22-14-12 22-6-62z" fill="#7C2D32"/>${Array.from({length:20},(_,i)=>`<circle cx="${n(Math.cos(i*Math.PI/10)*44)}" cy="${n(Math.sin(i*Math.PI/10)*44)}" r="7.4" fill="url(#${id}b)"/>`).join('')}<circle r="44" fill="url(#${id}b)"/><circle r="36" fill="#7C2D32" stroke="#F2D99B" stroke-width="1.6"/><path d="M-16-10h27c0 14-4 22-13.500 22S-16 4-16-10zM11-6c9-1 9 10-2 11" fill="none" stroke="#F6ECDA" stroke-width="3" stroke-linejoin="round"/><path d="M-20 17h36" stroke="#F6ECDA" stroke-width="3" stroke-linecap="round"/></g>
${T(824,11,'Сертификат приложения Le petit café. Не является официальным дипломом DELF/DALF.','fill="#7B5A3A"')}</svg>`};
})();
