/* Le petit café — урок: шаги, 12 типов заданий, письмо, голос, экзамен */
const bareT=t=>String(t[0]).replace('@',''),isRef=t=>String(t[0])[0]==='@';
const isFr=s=>/[a-zà-ÿœæ]/i.test(s)&&!/[а-яё]/i.test(s);
const elide=s=>s.replace(/(['’]) (?=\S)/g,'$1');
const TNAME={pick:'Выберите ответ',pairs:'Найдите пары',listen:'Послушайте и ответьте',dict:'Диктант: запишите, что слышите',gap:'Заполните пропуски',build:'Соберите фразу',conj:'Поставьте формы на место',fix:'Найдите ошибку',tr:'Переведите на французский',tf:'Правда или ложь?',order:'Восстановите порядок',img:'Посмотрите на картинку',say:'Повторите вслух'};
const ACCENTS=['é','è','ê','à','ç','ù','î','ô','œ',"'"];

/* ---- генератор заданий по словам: тренировка и первые уроки A2–C2 ---- */
const segs=r=>String(r).toLowerCase().replace(/ё/g,'е').replace(/\([^)]*\)/g,'').split(/[,;/]/).map(x=>x.trim()).filter(Boolean);
const near=(a,b)=>{const B=segs(b);return segs(a).some(x=>B.includes(x))};
const dist=(w,pool,k,n)=>{const out=[];for(const x of shuffle(pool)){if(out.length===(n||3))break;if(x[0]!==w[0]&&!near(x[1],w[1])&&!out.includes(x[k]))out.push(x[k])}return out};
const artOf=f=>f.match(/^(le|la|un|une) (\S+)$/);
function gen(t,w,pool){
  const why=`${w[0]} — ${w[1]}.`;
  if(t==='tr'&&(w[0].length>22||/[…()\d]/.test(w[0])))t='fr';
  if(t==='art'&&!artOf(w[0]))t='listen';
  if(t==='ru')return['pick',w[0],null,[w[1],...dist(w,pool,1)],why];
  if(t==='fr')return['pick',`Как по-французски «${w[1]}»?`,null,[w[0],...dist(w,pool,0)],why];
  if(t==='listen')return['listen',w[0],'Что вы услышали?',[w[1],...dist(w,pool,1)],why];
  if(t==='art'){const m=artOf(w[0]),o=/^l/.test(m[1])?['le','la']:['un','une'];return['pick','___ '+m[2],w[1],[m[1],o.find(x=>x!==m[1])],`${w[0]} — ${/^(le|un)$/.test(m[1])?'мужской':'женский'} род.`]}
  if(t==='tf'){const wr=dist(w,pool,1,1)[0],yes=!wr||Math.random()<.5;return['tf',`${w[0]} — это «${yes?w[1]:wr}»`,yes,why]}
  return['tr',w[1],uniq([w[0]].concat(pool.filter(x=>near(x[1],w[1])).map(x=>x[0]))),why];
}
const extraW=(fr,pool)=>{const low=toks(fr).map(x=>x.toLowerCase());return shuffle(pool.map(w=>w[0]).filter(y=>!/[\s…]/.test(y)&&!low.includes(y.toLowerCase()))).slice(0,2)};
/* первые уроки A2–C2 (простой формат) → задания нового движка */
function legacyLesson(l){
  const N=[],W=l.words,T=[],pool=uniqW(LEGACY.filter(x=>x.lvl===l.lvl).flatMap(x=>x.words));
  if(l.tip)N.push(['rule',l.tip.h,l.tip.p,l.tip.ex]);W.forEach(w=>N.push(['word',w[0],w[1]]));
  const q=shuffle(W);['ru','listen','fr','tf','art','tr'].forEach((t,i)=>{if(q[i])T.push(gen(t,q[i],pool))});
  (l.fill||[]).forEach(f=>T.push(['pick',f.q,f.ru,f.o,'Верно: '+elide(f.q.replace('___',f.a))]));
  (l.sent||[]).forEach((s,i)=>T.push(i%2?['dict',s[0],s[1],s[1]]:['build',s[0],s[1],extraW(s[0],pool),s[1]]));
  return{id:l.id,type:l.tip?'grammar':'words',old:true,goal:'Слова, фразы и правило в шести простых шагах',new:N,tasks:T};
}
/* бесконечная тренировка: задания пройденных уроков + новые вопросы по их словам */
function makePractice(lv){
  const M=LV[lv]||{},Ls=lessonsOf(lv).map(x=>M[x.id]).filter(Boolean);let base=Ls.filter(l=>S.done[l.id]!=null);const nx=Ls.find(l=>S.done[l.id]==null);
  if(nx&&base.length<3)base=base.concat(nx);if(!base.length)base=Ls.slice(0,2);
  const words=uniqW(base.flatMap(l=>(l.new||[]).filter(c=>c[0]==='word').map(c=>[c[1],c[2],c[3],c[4]]))),pool=wordCards(M),out=[];
  const W=uniqW(shuffle(words.filter(w=>S.miss[w[0]])).slice(0,4).concat(shuffle(words))).slice(0,7);
  const ty=shuffle(['ru','listen','fr','tr','tr','tf','art']);W.forEach((w,i)=>out.push({t:gen(ty[i],w,pool),w}));
  if(words.length>4)out.push({t:['pairs',shuffle(words.filter(w=>w[1].length<=26)).slice(0,5).map(w=>[w[0],w[1]])]});
  const ex=shuffle(words.filter(w=>w[2]&&toks(w[2]).length>=3&&toks(w[2]).length<=8)).slice(0,1);ex.forEach(w=>out.push({t:['build',w[2],w[3],extraW(w[2],pool),`${w[0]} — ${w[1]}.`]}));
  const old=shuffle(base.filter(l=>S.done[l.id]!=null).flatMap(l=>(l.tasks||[]).filter(t=>!isRef(t)&&!['say','pairs'].includes(bareT(t))).map(t=>({t,L:l})))).slice(0,5);
  return shuffle(out.concat(old)).slice(0,13);
}

/* ---- шаги урока ---- */
function buildSteps(L){
  const st=[{k:'goal'}],N=L.new||[],W=N.filter(c=>c[0]==='word'),T=(L.tasks||[]).map((t,i)=>({k:'task',t,i,L,mini:L.tasks.length-3<=i?i-L.tasks.length+4:0}));
  N.filter(c=>c[0]==='rule').forEach(c=>st.push({k:'rule',c}));
  if(L.type==='words'||L.old&&!N.some(c=>c[0]==='rule')){const h=W.length>5?Math.ceil(W.length/2):W.length;[W.slice(0,h),W.slice(h)].forEach(p=>{p.forEach(c=>st.push({k:'word',c}));if(p.length>=4&&W.length>5)st.push({k:'task',bonus:true,L,t:['pairs',p.slice(0,5).map(c=>[c[1],c[2]])]})})}
  else if(W.length)st.push({k:'lex',w:W});
  if(L.audio)st.push({k:'audio',L});if(L.text)st.push({k:'text',L});if(L.scene)st.push({k:'scene',L});if(L.yt)st.push({k:'yt',L});
  T.forEach(x=>st.push(x));if(L.audio)st.push({k:'script',L});if(L.compose)st.push({k:'compose',L,c:L.compose});
  return st;
}
/* состояние одного задания: перемешанные варианты и ответ */
function arm(st){
  const t=st.t,k=bareT(t);st.ty=k;
  if(['pick','listen','img'].includes(k))st.o=shuffle(t[3]);
  if(k==='pairs'){st.a=shuffle(t[1].map((_,i)=>i));st.b=shuffle(t[1].map((_,i)=>i))}
  if(k==='gap'){st.bl=(t[1].match(/\{[^{}]+\}/g)||[]).map(x=>x.slice(1,-1));st.bank=shuffle(st.bl.concat(t[3]||[]))}
  if(k==='build')st.bank=shuffle(toks(t[1]).concat(t[3]||[]));
  if(k==='conj')st.bank=shuffle(t[3].map(x=>x[1]));
  if(k==='order'){do{st.o=shuffle(t[1].map((_,i)=>i))}while(st.o.every((x,i)=>x===i))}
  return st;
}
const nw=x=>String(x).normalize('NFC').toLowerCase().replace(/[’‘`´]/g,"'").replace(/[.,!?;:«»"…()]/g,' ').replace(/\s+/g,' ').trim();
const bare=x=>nw(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/-/g,' ');
const lev=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
/* 2 — точно, 1 — верно, но акценты, артикль или опечатка, 0 — ошибка */
function cmpText(txt,vars,strict){
  const a=nw(txt);let best=0;const art=x=>(x.match(/^(le|la|les|un|une|des) |^l'/)||[''])[0].trim(),g={un:1,le:1,une:2,la:2};
  for(const v of vars){const b=nw(v);if(a===b)return 2;if(bare(a)===bare(b)){best=1;continue}if(strict)continue;
    const x=art(a),y=art(b),wa=bare(a.slice(x.length)),wb=bare(b.slice(y.length));if(b.split(' ').length<=2&&wa===wb&&(!x||!y||x===y||g[x]===g[y])){best=1;continue}
    const A=bare(a).split(' '),B=bare(b).split(' ');if(A.length===B.length&&B.length>1){const df=A.map((q,i)=>q===B[i]?0:(B[i].length>4&&q.length>4&&lev(q,B[i])===1&&q.slice(-1)===B[i].slice(-1)?1:9)).reduce((p,q)=>p+q,0);if(df===1)best=1}}
  return best;
}
const strip=w=>w.replace(/^[«"(]+/,'').replace(/[.,!?;:»")…]+$/,'');

/* ---- кирпичики интерфейса ---- */
const ti=n=>`<i class="ti ti-${n}" aria-hidden="true"></i>`,ico=n=>`<em class="ico">${ti(n)}</em>`;
const spk=(t,cls,v)=>`<button class="spk ${cls||''}" data-a="say" data-v="${esc(t)}" ${v?`data-w="${v}"`:''} aria-label="Послушать">${ti('volume')}</button>`;
const slow=t=>`<button class="spk slow" data-a="sayslow" data-v="${esc(t)}" aria-label="Послушать медленно">0.75</button>`;
const accBar=()=>`<div class="acc" role="group" aria-label="Французские буквы">${ACCENTS.map(c=>`<button type="button" data-a="acc" data-v="${esc(c)}" ${V.chk?'disabled':''}>${c}</button>`).join('')}</div>`;
const optHTML=(o,i,sel,chk,ok)=>`<button class="op ${chk?(o===ok?'ok':o===sel?'no':'dim'):o===sel?'sel':''}" data-a="tpick" data-v="${esc(o)}" ${chk?'disabled':''}><span>${esc(o)}</span></button>`;
const optsHTML=(st,ok)=>`<div class="ops ${st.o.every(o=>o.length<=15)?'two':''}">${st.o.map((o,i)=>optHTML(o,i,V.a.sel,V.chk,ok)).join('')}</div>`;
const colette=(m,c)=>ill('COLETTE.svg',{mood:m,cls:c||''});
const artImg=s=>ill('ART.img',s,{night:isNight()})||`<div class="noart">${esc(s)}</div>`;
const chipBank=(st,used)=>`<div class="bank">${st.bank.map((w,i)=>`<button class="chip ${used.includes(i)?'used':''}" data-a="tbank" data-v="${i}" ${V.chk?'disabled':''}>${esc(w)}</button>`).join('')}</div>`;
const speedBtn=()=>`<button class="mini" data-a="spd" aria-label="Скорость">${S.speed===1?'1×':S.speed+'×'}</button>`;

const TASKS={
pick:{
  html(st){const[,q,ru]=st.t,fr=isFr(q),g=q.includes('___'),ok=st.t[3][0],full=g?elide(q.replace('___',ok)):q;let h;
    if(g){const p=q.split('___');h=esc(p[0])+`<span class="gap ${V.chk?(V.right?'ok':'no'):''}">${V.a.sel?esc(V.a.sel):'&nbsp;'}</span>`+esc(p[1])}else h=esc(q);
    return `<div class="qline">${fr&&(!g||V.chk)?spk(full):''}<h2 class="q ${fr?'fr':''}">${h}</h2></div>${ru?`<p class="qru">${esc(ru)}</p>`:''}${optsHTML(st,ok)}`},
  ready:()=>V.a.sel!=null,check:st=>V.a.sel===st.t[3][0],right:st=>st.t[1].includes('___')?elide(st.t[1].replace('___',st.t[3][0])):st.t[3][0],
  say:st=>{const q=st.t[1],o=st.t[3][0];return q.includes('___')?isFr(q)&&elide(q.replace('___',o)):isFr(o)&&!isFr(q)?o:isFr(q)?q:null},why:4},
listen:{
  html(st){const[,say,q]=st.t;return `<div class="ear">${spk(say,'xl')}${slow(say)}</div>${V.chk?`<p class="heard">${esc(say)}</p>`:'<p class="heard hid">Текст появится после ответа</p>'}<h2 class="q">${esc(q)}</h2>${optsHTML(st,st.t[3][0])}`},
  ready:()=>V.a.sel!=null,check:st=>V.a.sel===st.t[3][0],right:st=>st.t[3][0],auto:st=>st.t[1],why:4},
img:{
  html(st){return `<div class="pic" data-k="${esc(st.t[1])}">${artImg(st.t[1])}</div><h2 class="q">${esc(st.t[2])}</h2>${optsHTML(st,st.t[3][0])}`},
  ready:()=>V.a.sel!=null,check:st=>V.a.sel===st.t[3][0],right:st=>st.t[3][0],say:st=>isFr(st.t[3][0])&&st.t[3][0],why:4},
tf:{
  html(st){const q=st.t[1],b=(v,l,fr,ic)=>`<button class="op vf ${V.chk?(v===st.t[2]?'ok':v===V.a.sel?'no':'dim'):v===V.a.sel?'sel':''}" data-a="ttf" data-v="${v?1:0}" ${V.chk?'disabled':''}>${ti(ic)}<b>${fr}</b><small>${l}</small></button>`;return `<div class="qline">${isFr(q)?spk(q):''}<h2 class="q ${isFr(q)?'fr':''}">${esc(q)}</h2></div><div class="ops two">${b(true,'правда','Vrai','check')}${b(false,'ложь','Faux','x')}</div>`},
  ready:()=>V.a.sel!=null,check:st=>V.a.sel===st.t[2],right:st=>st.t[2]?'Vrai — правда':'Faux — ложь',why:3},
pairs:{
  html(st){const P=st.t[1],c=(i,s)=>{const d=V.a.ok&&V.a.ok.includes(i),f=V.a.bad&&V.a.bad[s]===i,sel=V.a[s]===i;return `<button class="pr ${s==='l'?'fr':''} ${d?'done':f?'no':sel?'sel':''}" data-a="tpair" data-s="${s}" data-v="${i}" ${d?'disabled':''}>${esc(P[i][s==='l'?0:1])}</button>`};return `<div class="pairs"><div>${st.a.map(i=>c(i,'l')).join('')}</div><div>${st.b.map(i=>c(i,'r')).join('')}</div></div>`},
  ready:()=>false,check:()=>(V.a.miss||0)<=1,right:st=>st.t[1].map(p=>p.join(' — ')).join('; '),noBtn:true},
dict:{
  html(st){return `<div class="ear">${spk(st.t[1],'xl')}${slow(st.t[1])}</div><input class="f ans ${(V.a.txt||'').length>24?'long':''}" id="ans" lang="fr" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Écrivez ici…" aria-label="Запишите фразу" value="${esc(V.a.txt||'')}" ${V.chk?'disabled':''}>${accBar()}${V.chk?`<p class="qru center">${esc(st.t[2])}</p>`:''}`},
  ready:()=>!!(V.a.txt||'').trim(),check:st=>{const r=cmpText(V.a.txt,[st.t[1]],true);V.almost=r===1;return r>0},right:st=>st.t[1],auto:st=>st.t[1],say:st=>st.t[1],why:3},
tr:{
  html(st){return `<h2 class="q">${esc(st.t[1])}</h2><input class="f ans ${(V.a.txt||'').length>24?'long':''}" id="ans" lang="fr" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="En français…" aria-label="Перевод на французский" value="${esc(V.a.txt||'')}" ${V.chk?'disabled':''}>${accBar()}`},
  ready:()=>!!(V.a.txt||'').trim(),check:st=>{const r=cmpText(V.a.txt,st.t[2]);V.almost=r===1;return r>0},right:st=>st.t[2][0],say:st=>st.t[2][0],why:3},
gap:{
  html(st){let n=0;const F=V.a.f||[],h=esc(st.t[1]).replace(/\{[^{}]+\}/g,()=>{const i=n++,b=F[i],w=b==null?'':st.bank[b],ok=V.chk&&w&&w.toLowerCase()===st.bl[i].toLowerCase();return `<button class="slot ${w?'full':''} ${V.chk?(ok?'ok':'no'):(i===F.findIndex(x=>x==null)||(!F.length&&i===0)?'next':'')}" data-a="tslot" data-v="${i}" ${V.chk?'disabled':''}>${w?esc(w):'&nbsp;'}</button>`});return `<h2 class="q fr gapq">${h}</h2><p class="qru">${esc(st.t[2])}</p>${chipBank(st,F.filter(x=>x!=null))}`},
  ready:st=>st.bl.every((_,i)=>(V.a.f||[])[i]!=null),check:st=>st.bl.every((w,i)=>st.bank[V.a.f[i]].toLowerCase()===w.toLowerCase()),right:st=>st.t[1].replace(/[{}]/g,''),say:st=>st.t[1].replace(/[{}]/g,''),why:4},
build:{
  html(st){const b=V.a.b||[];return `<h2 class="q">${esc(st.t[2])}</h2><div class="line ${V.chk?(V.right?'ok':'no'):''}" aria-live="polite">${b.map(i=>`<button class="chip on" data-a="tunbank" data-v="${i}" ${V.chk?'disabled':''}>${esc(st.bank[i])}</button>`).join('')||'<span class="ph">Нажимайте на слова по порядку</span>'}</div>${chipBank(st,b)}`},
  ready:()=>(V.a.b||[]).length>1,check:st=>V.a.b.map(i=>st.bank[i]).join(' ').toLowerCase()===toks(st.t[1]).join(' ').toLowerCase(),right:st=>st.t[1],say:st=>st.t[1],why:4},
conj:{
  html(st){const F=V.a.f||[];return `<div class="slate"><div class="sl-h"><b>${esc(st.t[1])}</b><span>${esc(st.t[2])}</span></div>${st.t[3].map((x,i)=>{const w=F[i]==null?'':st.bank[F[i]],ok=V.chk&&w===x[1];return `<div class="sl-r"><span>${esc(x[0])}</span><button class="slot ${w?'full':''} ${V.chk?(ok?'ok':'no'):i===st.t[3].findIndex((_,j)=>F[j]==null)?'next':''}" data-a="tslot" data-v="${i}" ${V.chk?'disabled':''}>${w?esc(w):'&nbsp;'}</button></div>`}).join('')}</div>${chipBank(st,F.filter(x=>x!=null))}`},
  ready:st=>st.t[3].every((_,i)=>(V.a.f||[])[i]!=null),check:st=>st.t[3].every((x,i)=>st.bank[V.a.f[i]]===x[1]),right:st=>st.t[3].map(x=>/['’]$/.test(x[0])?x[0]+x[1]:x[0].replace(/ \/.*/,'')+' '+x[1]).join(', '),why:4},
fix:{
  html(st){const T=st.t[1].split(/\s+/);return `<p class="hint">Нажмите на слово, которое здесь неверно</p><div class="fixl">${T.map((w,i)=>{const bad=V.chk&&strip(w)===st.t[2];return `<button class="fw ${V.a.sel===i?(V.chk?(V.right?'hit':'no'):'sel'):''} ${bad?'bad':''}" data-a="tfix" data-v="${i}" ${V.chk||!/[a-zà-ÿœ0-9]/i.test(w)?'disabled':''}>${esc(w)}${bad?`<em>${esc(st.t[3])}</em>`:''}</button>`}).join(' ')}</div>${V.chk?`<p class="qru center">${esc(st.t[4])}</p>`:''}`},
  ready:()=>V.a.sel!=null,check:st=>strip(st.t[1].split(/\s+/)[V.a.sel])===st.t[2],right:st=>fixed(st.t),say:st=>fixed(st.t),why:5},
order:{
  html(st){const q=V.a.q||[],n=st.t[1].length;return `<p class="hint">Нажимайте по порядку: что было сначала</p><div class="ord">${st.o.map(i=>{const p=q.indexOf(i);return `<button class="or ${p>=0?'sel':''} ${V.chk?(q[i]===i?'ok':'no'):''}" data-a="tord" data-v="${i}" ${V.chk?'disabled':''}><b>${V.chk?i+1:p>=0?p+1:''}</b><span>${esc(st.t[1][i])}</span></button>`}).join('')}</div>`},
  ready:st=>(V.a.q||[]).length===st.t[1].length,check:()=>V.a.q.every((x,i)=>x===i),right:st=>st.t[1].map((x,i)=>`${i+1}. ${x}`).join(' '),why:2},
say:{
  html(st){const r=V.a.rec;return `<div class="sayc"><h2 class="q fr center">${esc(st.t[1])}</h2><p class="qru center">${esc(st.t[2])}</p><div class="ear">${spk(st.t[1],'xl')}${slow(st.t[1])}</div>${micOK()?`<button class="rec ${V.a.on?'on':''}" data-a="rec" aria-label="${V.a.on?'Остановить запись':'Записать себя'}">${ti(V.a.on?'player-stop':'microphone')}<span>${V.a.on?'Говорите… нажмите, чтобы закончить':r?'Записать ещё раз':'Записать себя'}</span></button>${r?`<div class="cmp"><div>${ti('volume')}<button data-a="say" data-v="${esc(st.t[1])}">Диктор</button><canvas id="wv1" width="440" height="80"></canvas></div><div>${ti('user')}<button data-a="recplay">Вы</button><canvas id="wv2" width="440" height="80"></canvas></div></div><p class="hint center">Сравните ритм: где подъём, где пауза, как звучит конец фразы.</p>`:''}`:'<p class="hint center">Послушайте и повторите вслух два-три раза, подражая ритму.</p>'}</div>`},
  ready:()=>true,check:()=>true,right:st=>st.t[1],auto:st=>st.t[1],free:true}
};
const fixed=t=>elide(t[1].split(/(\s+)/).map(w=>strip(w)===t[2]?w.replace(t[2],t[3]):w).join(''));
const whyOf=st=>{const i=TASKS[st.ty].why;return i?st.t[i]||'':''};

/* ---- экран урока ---- */
const curStep=()=>V.steps[V.i];
function refBar(st){
  const L=st.L||V.L;if(!isRef(st.t)||!L)return'';
  if(L.audio)return `<div class="refb">${`<button class="spk ${V.playing?'on':''}" data-a="refplay" aria-label="${V.playing?'Остановить':'Слушать запись'}">${ti(V.playing?'player-stop':'player-play')}</button>`}<span><b>Запись урока</b><small>${V.playing?'Реплика '+((V.li||0)+1)+' из '+L.audio.length:'Можно слушать сколько угодно'}</small></span>${speedBtn()}</div>`;
  return `<button class="refb link" data-a="refopen">${ti(L.text?'file-text':'movie')}<span><b>${L.text?'Открыть текст':L.yt?'Вернуться к видео':'Пересмотреть сцену'}</b><small>${esc(L.text?L.text.title:'Ответ — в том, что было на экране')}</small></span>${ti('chevron-right')}</button>`;
}
const STEP={
goal(st){const L=V.L,m=V.meta||{},T=TYPES[L.type]||TYPES.words,n=(L.tasks||[]).length;return `<div class="goal"><div class="emblem">${ti(T.i)}</div><p class="over">${T.fr} · ${T.ru}</p><h1>${esc(m.fr||L.fr||'')}</h1><p class="sub">${esc(m.ru||'')}</p><div class="frame goalc"><span class="lbl">Цель</span><p>${esc(L.goal||m.goal||'')}</p><div class="meta"><span>${ti('clock')} 5–8 минут</span><span>${ti('list-check')} ${n} ${plural(n,'задание','задания','заданий')}</span></div></div>${colette('calm','peek')}</div>`},
rule(st){const[,h,p,ex]=st.c;return `<p class="over">Правило</p><h1 class="rh">${esc(h)}</h1><p class="rp">${esc(p)}</p><div class="frame rule">${ex.map(e=>`<button class="rx" data-a="say" data-v="${esc(e[0])}"><b>${esc(e[0])}</b><span>${esc(e[1])}</span></button>`).join('')}</div><p class="hint center">Нажмите на строку, чтобы услышать</p>`},
word(st){const[,f,r,ef,er,im]=st.c,d=drawImg(f);return `<div class="frame wcard">${d?`<img class="wpic" src="${esc(d)}" alt="Ваш рисунок">`:im&&ill('ART.icon',im)?`<div class="wpic">${ill('ART.icon',im)}</div>`:'<div class="wmono" aria-hidden="true">'+esc(f.replace(/^(le |la |les |l'|un |une |des )/i,'').charAt(0).toUpperCase())+'</div>'}<h1>${esc(f)}</h1><p class="wru">${esc(r)}</p>${spk(f,'lg')}${ef?`<button class="wex" data-a="say" data-v="${esc(ef)}"><b>${esc(ef)}</b><span>${esc(er)}</span></button>`:''}</div>`},
lex(st){return `<p class="over">Пригодится в уроке</p><h1 class="rh">${V.L.type==='talk'?'Готовые фразы':'Ключевые слова'}</h1><div class="lex">${st.w.map(c=>`<div class="lx"><button class="spk" data-a="say" data-v="${esc(c[1])}" aria-label="Послушать">${ti('volume')}</button><div><b>${esc(c[1])}</b><span>${esc(c[2])}</span>${c[3]?`<small data-a="say" data-v="${esc(c[3])}">${esc(c[3])} — ${esc(c[4])}</small>`:''}</div></div>`).join('')}</div>`},
audio(st){const L=st.L;return `<p class="over">Écoute · слушаем</p><h1 class="rh">${esc((V.meta||{}).fr||'')}</h1><div class="vinyl ${V.playing?'on':''}"><i></i><b>${ti('coffee')}</b></div><div class="dots">${L.audio.map((_,i)=>`<i class="${V.playing&&i===V.li?'cur':V.heard||i<(V.li||0)?'past':''}"></i>`).join('')}</div><div class="ctrl">${speedBtn()}<button class="spk xl" data-a="refplay" aria-label="${V.playing?'Остановить':'Слушать'}">${ti(V.playing?'player-stop':'player-play')}</button><button class="mini" data-a="refagain" aria-label="Сначала">${ti('rotate')}</button></div><p class="hint center">Сначала просто послушайте: кто говорит, где, о чём. Текст откроется после заданий.</p>`},
script(st){return `<p class="over">Текст записи</p><h1 class="rh">Теперь с текстом</h1><div class="sheetp">${st.L.audio.map((x,i)=>`<button class="ln ${V.playing&&V.li===i?'cur':''}" data-a="refline" data-v="${i}"><b>${esc(x[1])}</b><span>${esc(x[2])}</span></button>`).join('')}</div><div class="ctrl">${speedBtn()}<button class="spk lg" data-a="refplay" aria-label="Слушать">${ti(V.playing?'player-stop':'player-play')}</button></div>`},
text(st){return textHTML(st.L)},
scene(st){return `<p class="over">Ciné-club · смотрим</p><h1 class="rh">${esc((V.meta||{}).fr||'')}</h1>${sceneHTML(st.L.scene)}`},
yt(st){const y=st.L.yt;return `<p class="over">En vidéo · смотрим</p><h1 class="rh">${esc(y.title)}</h1><p class="sub">${esc(y.author)} · YouTube</p>${ytHTML(y)}<p class="hint center">${esc(y.hint||'Посмотрите ролик один раз без остановки, потом ответьте на вопросы.')}</p>`},
task(st){const k=st.ty;return `${st.again?`<p class="tag2">${ti('rotate')} Вернёмся к ошибке</p>`:st.mini&&!V.mode?`<p class="tag2 brass">${ti('rubber-stamp')} Mini-contrôle · ${st.mini} из 3</p>`:''}${V.mode==='exam'&&!(st.L&&st.L.text)?'':refBar(st)}<p class="over">${TNAME[k]}</p>${TASKS[k].html(st)}`},
compose(st){return composeHTML(st.c)},
exam(st){return EXSTEP[st.x](st)}
};
const ytHTML=y=>`<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${esc(y.id)}?playsinline=1&rel=0&hl=fr&cc_lang_pref=fr${y.start?'&start='+y.start:''}${y.end?'&end='+y.end:''}" title="${esc(y.title)}" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
function textHTML(L){const X=L.text,gl=X.gl||{};const tk=s=>s.split(/(\s+)/).map(w=>{const c=strip(w).toLowerCase().replace(/^(l|d|j|qu|n|s|c|m|t)['’]/,''),k=gl[strip(w).toLowerCase()]?strip(w).toLowerCase():gl[c]?c:null;return k?`<button class="gw" data-a="gw" data-v="${esc(k)}">${esc(w)}</button>`:esc(w)}).join('');
  return `<p class="over">Lecture · читаем</p><div class="sheetp read"><h1>${esc(X.title)}</h1>${X.lines.map((l,i)=>`<div class="rl ${V.playing&&V.li===i?'cur':''}"><p>${tk(l[0])}</p>${V.tr?`<span>${esc(l[1])}</span>`:''}</div>`).join('')}</div><div class="ctrl"><button class="mini ${V.tr?'on':''}" data-a="ttr">Перевод</button><button class="spk lg" data-a="refplay" aria-label="Слушать текст">${ti(V.playing?'player-stop':'player-play')}</button>${speedBtn()}</div>${Object.keys(gl).length?'<p class="hint center">Подчёркнутые слова можно нажать</p>':''}`}
const mediaLines=L=>L.audio?L.audio.map(x=>[x[1],x[0]]):L.text?L.text.lines.map(x=>[x[0],'f']):L.scene?L.scene.lines.map(x=>[x[1],voiceOf(x[0])]):[];

VIEWS.lesson=()=>{
  const st=curStep(),info=st.k!=='task'&&st.k!=='exam',pct=Math.round(V.i/V.steps.length*100),T=st.ty&&TASKS[st.ty];
  let foot;
  if(V.mode==='exam')foot=examFoot(st);
  else if(st.k==='task')foot=V.chk?fbkHTML(st):T.noBtn?'':T.free?`<button class="btn" data-a="next">Дальше</button>`:`<button class="btn" data-a="check" ${T.ready(st)?'':'disabled'}>Проверить</button>`;
  else if(st.k==='compose')foot=V.comp?`<button class="btn" data-a="next">Сохранить и дальше</button>`:`<button class="btn" data-a="compcheck">Проверить текст</button>`;
  else foot=`<button class="btn ${['audio','scene'].includes(st.k)&&!V.heard?'ghost':''}" data-a="next">${st.k==='goal'?'Начать':['audio','text','scene','yt'].includes(st.k)?'К заданиям':'Дальше'}</button>`;
  return `<div class="lbar"><button class="icon" data-a="lquit" aria-label="Закрыть урок">${ti('x')}</button><div class="tube" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(3,pct)}%"></i></div>${V.mode==='exam'?`<span class="small num" id="xt">${examClock()}</span>`:`<span class="small num">${V.i+1}/${V.steps.length}</span>`}</div><div class="step ${V.fresh?'enter':''} k-${st.k} t-${st.ty||''}">${STEP[st.k](st)}</div><div class="lfoot">${foot}</div>${V.modal?`<div class="modal" data-a="mclose"><div class="mbox" data-a="noop"><button class="icon mx" data-a="mclose" aria-label="Закрыть">${ti('x')}</button>${V.modal==='quit'?`<h2 class="center">Уйти из урока?</h2><p class="sub">Прогресс этого урока не сохранится.</p>${colette('sad','sm')}<button class="btn" data-a="mclose">Остаться</button><button class="btn ghost" data-a="lleave">Уйти</button>`:st.L&&st.L.text?textHTML(st.L):st.L&&st.L.scene?sceneHTML(st.L.scene):st.L&&st.L.yt?ytHTML(st.L.yt):''}</div></div>`:''}`;
};
function fbkHTML(st){const g=V.gp||BARISTA.ok[0],w=whyOf(st),last=V.i===V.steps.length-1;return `<div class="fbk ${V.right?'ok':'no'} ${V.pop?'pop':''}"><div class="fbt">${colette(V.right?'happy':'sad','fbc')}<div><b>${esc(g[0])}</b><span>${esc(g[1])}</span></div>${V.right&&w&&!V.why?'<button class="mini" data-a="why">Почему?</button>':''}</div>${V.right?(V.almost?`<p class="fbr">Верно! Точное написание: <b>${esc(st.ty==='dict'?st.t[1]:bestVar(st))}</b></p>`:''):['pairs','order'].includes(st.ty)?'':`<p class="fbr">Правильно: <b>${esc(TASKS[st.ty].right(st))}</b></p>`}${w&&(!V.right||V.why)?`<p class="fbw">${esc(w)}</p>`:''}<button class="btn" data-a="next">${last?'Завершить':'Дальше'}</button></div>`}
const bestVar=st=>{const v=st.t[2];const b=bare(V.a.txt||'');return v.find(x=>bare(x)===b)||v.slice().sort((x,y)=>lev2(bare(x),b)-lev2(bare(y),b))[0]};
const lev2=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};

/* ---- ход урока ---- */
function startPlayer(d){stopSeq();d.steps.forEach(s=>{if(s.k==='task')arm(s)});go('lesson',Object.assign({i:0,ok:0,n:0,a:{},chk:false,right:false,fresh:true,li:0},d));enterStep()}
async function openLesson(id){
  const m=IDX&&IDX.by[id];if(!m)return;toastLoad(true);
  try{const M=await loadLevel(m.lvl);const L=M[id];if(!L)throw 0;S.lvl=m.lvl;store();sfx('bell');startPlayer({L,meta:m,lv:m.lvl,id,steps:buildSteps(L)})}
  catch(e){toast('Урок не загрузился. Проверьте интернет и попробуйте ещё раз')}finally{toastLoad(false)}
}
const toastLoad=on=>{const l=$('#load');if(l)l.hidden=!on};
function enterStep(){
  const st=curStep();if(!st)return;V.fresh=false;const T=st.ty&&TASKS[st.ty];
  if(st.k==='task'&&T.auto&&!V.chk)speak(T.auto(st));else if(st.k==='word')speak(st.c[1]);
  const nx=V.steps[V.i+1];if(nx){if(nx.k==='word')preload([[nx.c[1]],nx.c[3]?[nx.c[3]]:[nx.c[1]]]);else if(nx.ty&&TASKS[nx.ty].auto)preload([[TASKS[nx.ty].auto(nx)]]);else if(['audio','scene'].includes(nx.k))preload(mediaLines(nx.L))}
}
function checkTask(){
  const st=curStep(),T=TASKS[st.ty];if(V.chk||!st.ty||(!T.noBtn&&!T.ready(st)))return;V.almost=false;const right=T.check(st);
  V.chk=true;V.right=right;V.why=false;V.pop=true;V.gp=pick(right?BARISTA.ok:BARISTA.no);
  if(V.mode==='exam'){V.pop=false;examMark(st,right);ACT.next();return}
  if(!st.bonus&&!st.again){V.n++;S.total++;if(right){V.ok++;S.ok++}}
  if(right){S.coins=(S.coins||0)+1;bump('correct');if(st.ty==='tr')bump('write');if(st.ty==='dict'||st.ty==='build')bump('dict')}
  if(st.w){const f=st.w[0];if(!right)S.miss[f]=2;else if(S.miss[f]&&--S.miss[f]<=0)delete S.miss[f]}
  errTrack(st,right);
  if(!right&&!st.again)V.steps.push(...[Object.assign(arm(Object.assign({},st)),{again:true,mini:0})]);
  ding(right);hap(right?'ok':'no');store();render();V.pop=false;
  const s=T.say&&T.say(st);if(s)speak(s);
}
/* ошибки возвращаются: в конце урока и в «Повторении» через день, потом через четыре */
function errTrack(st,right){
  if(st.i==null||st.bonus)return;const id=(st.L||V.L).id,e=(S.err=S.err||[]).find(x=>x.l===id&&x.i===st.i);
  if(!right&&!st.again){if(e){e.n=0;e.due=addDays(1)}else S.err.push({l:id,i:st.i,n:0,due:addDays(1)});S.err=S.err.slice(-150)}
  else if(right&&e&&V.mode==='err'){e.n++;if(e.n>=2)S.err=S.err.filter(x=>x!==e);else e.due=addDays(4)}
}
Object.assign(ACT,{
  lesson:id=>{openLesson(id)},
  practice:async lv=>{if(!S.unlocked.includes(lv))return;toastLoad(true);try{await loadLevel(lv);const T=makePractice(lv);if(!T.length){toast('Пройдите первый урок — и тренировка соберётся');return}startPlayer({mode:'prac',lv,L:{id:'prac',type:'words'},steps:T.map(x=>({k:'task',t:x.t,w:x.w,L:x.L}))})}catch(e){toast('Нет связи. Попробуйте ещё раз')}finally{toastLoad(false)}},
  errors:async()=>{const D=shuffle(dueErr()).slice(0,10);if(!D.length){toast('Ошибок на сегодня нет');return}toastLoad(true);try{await loadIndex();for(const lv of uniq(D.map(e=>(IDX.by[e.l]||{}).lvl).filter(Boolean)))await loadLevel(lv);const st=[];D.forEach(e=>{const m=IDX.by[e.l],L=m&&LV[m.lvl][e.l],t=L&&L.tasks[e.i];if(t&&!L.old)st.push({k:'task',t,i:e.i,L});else S.err=S.err.filter(x=>x!==e)});if(!st.length){toast('Ошибок на сегодня нет');store();render();return}startPlayer({mode:'err',lv:curLevel().id,L:{id:'err',type:'words'},steps:st})}catch(e){toast('Нет связи. Попробуйте ещё раз')}finally{toastLoad(false)}},
  check:()=>checkTask(),why:()=>{V.why=true;render()},
  next:()=>{const st=curStep();if(!st)return;stopSeq();recStop(true);if(st.ty==='say'&&!V.chk){bump('say');S.coins=(S.coins||0)+1}
    if(st.k==='compose'){if(!V.comp)return;S.texts.forEach(t=>{delete t.draft});save()}V.comp=null;V.i++;V.a={};V.chk=false;V.right=false;V.almost=false;V.why=false;V.heard=false;V.li=0;V.tr=false;V.fresh=true;V.modal=null;
    if(V.i>=V.steps.length){V.mode==='exam'?examDone():finishLesson();return}sfx('page');render();window.scrollTo(0,0);enterStep()},
  tpick:v=>{if(V.chk)return;V.a.sel=v;hap('sel');sfx('tap');render()},
  ttf:v=>{if(V.chk)return;V.a.sel=v==='1';hap('sel');sfx('tap');render()},
  tfix:v=>{if(V.chk)return;V.a.sel=Number(v);hap('sel');render()},
  tord:v=>{if(V.chk)return;const q=V.a.q=V.a.q||[],i=Number(v),p=q.indexOf(i);if(p>=0)V.a.q=q.slice(0,p);else q.push(i);hap('sel');sfx('tap');render()},
  tbank:v=>{if(V.chk)return;const st=curStep(),i=Number(v);if(st.ty==='build'){V.a.b=V.a.b||[];if(!V.a.b.includes(i))V.a.b.push(i)}else{const n=st.ty==='gap'?st.bl.length:st.t[3].length,f=V.a.f=V.a.f||Array(n).fill(null);if(f.includes(i))return;const e=f.findIndex(x=>x==null);if(e<0)return;f[e]=i}hap('sel');sfx('tap');render()},
  tunbank:v=>{if(V.chk)return;V.a.b=(V.a.b||[]).filter(x=>x!==Number(v));render()},
  tslot:v=>{if(V.chk||!V.a.f)return;V.a.f[Number(v)]=null;render()},
  tpair:(v,el)=>{if(V.chk)return;const st=curStep(),s=el.dataset.s,i=Number(v);V.a.ok=V.a.ok||[];V.a.bad=null;V.a[s]=V.a[s]===i?null:i;hap('sel');if(s==='l'&&V.a.l!=null)speak(st.t[1][i][0]);
    if(V.a.l!=null&&V.a.r!=null){if(V.a.l===V.a.r||st.t[1][V.a.l][1]===st.t[1][V.a.r][1]){V.a.ok.push(V.a.l);sfx('tap')}else{V.a.miss=(V.a.miss||0)+1;V.a.bad={l:V.a.l,r:V.a.r};hap('no');sfx('no');const my=V;setTimeout(()=>{if(V===my&&V.a.bad){V.a.bad=null;render()}},600)}V.a.l=V.a.r=null}
    if(V.a.ok.length===st.t[1].length){checkTask();return}render()},
  acc:c=>{const el=$('#ans')||$('#comp');if(!el||el.disabled)return;const a=el.selectionStart==null?el.value.length:el.selectionStart,b=el.selectionEnd==null?a:el.selectionEnd;el.value=el.value.slice(0,a)+c+el.value.slice(b);el.focus();el.setSelectionRange(a+c.length,a+c.length);el.dispatchEvent(new Event('input',{bubbles:true}))},
  sayslow:v=>{stopSeq();speak(v,.78)},
  refplay:()=>{const st=curStep(),L=st.L||V.L;if(V.playing){stopSeq();render();return}const ln=mediaLines(L);if(!ln.length)return;stopSeq();V.playing=true;const my=V;playLines(ln,V.li>0&&V.li<ln.length-1&&!V.heard?V.li:0,i=>{if(V!==my)return;V.li=i;V.playing=true;render();scrollCur()},()=>{if(V!==my)return;V.playing=false;V.heard=true;V.li=0;render()})},
  refagain:()=>{stopSeq();V.li=0;V.heard=false;ACT.refplay()},
  refline:v=>{const L=curStep().L;stopSeq();V.li=Number(v);render();speak(mediaLines(L)[V.li][0],prate(),mediaLines(L)[V.li][1])},
  refopen:()=>{stopSeq();V.modal='ref';render()},
  mclose:()=>{stopSeq();V.modal=null;render()},noop:()=>{},
  lquit:()=>{if(V.i>1&&V.mode!=='cine'){V.modal='quit';render()}else ACT.lleave()},
  lleave:()=>{stopSeq();recStop(true);go(V.mode==='prac'||V.mode==='err'?'home':'map')},
  gw:v=>{const L=curStep().L,g=L&&L.text&&L.text.gl[v];if(g)toast(`${v} — ${g}`)},
  ttr:()=>{V.tr=!V.tr;render()},
  spd:()=>{S.speed=S.speed===1?0.75:1;store();render()}
});
const scrollCur=()=>{const c=$('.ln.cur,.rl.cur');if(c)c.scrollIntoView({block:'nearest',behavior:reduced()?'auto':'smooth'})};
function finishLesson(){
  const pct=V.n?Math.round(V.ok/V.n*100):100,m=V.meta||{};if(pct===100&&V.n)bump('perfect');
  if(V.mode==='prac'){S.prac=(S.prac||0)+1;bump('prac');addCup('Тренировка '+V.lv);go('done',{title:'Тренировка '+V.lv,pct,what:'набор собран и пройден',again:['practice',V.lv,'Ещё одна тренировка']});return}
  if(V.mode==='err'){bump('review',V.n);addCup('Разбор ошибок: '+V.n);const w=dueWords().length;go('done',{title:'Работа над ошибками',pct,what:'ошибки разобраны',again:w?['words','','Повторить слова · '+w]:null});return}
  const first=S.done[V.id]==null;S.done[V.id]=Math.max(S.done[V.id]||0,pct);(V.L.new||[]).forEach(c=>{if(c[0]==='word')addWord(c[1],c[2])});
  bump('lesson');if(V.L.type==='video')bump('scene');if(V.L.type==='listen')bump('radio');addCup('Урок: '+(m.fr||V.id));
  const nx=nextLesson(V.lv);go('done',{title:m.fr||'',pct,what:'урок пройден',lesson:V.id,first,back:'map',nx:nx&&nx.id!==V.id?nx.id:null,comp:V.compScore});
}

/* ---- письмо: автопроверка, чек-лист, образец ---- */
const TYPO=[[/\bje est\b/i,'После je — suis: je suis.'],[/\bje a\b/i,"«У меня есть» — j'ai."],[/\bje suis \w+ ans\b/i,"О возрасте говорят с avoir: j'ai vingt ans."],[/\b(il|elle|on) sont\b/i,'Il / elle — est; sont — это ils / elles.'],[/\b(le|la|je|de|ne|me|te|se|que) ([aeiouéèêàâîô]|habit|homme|hôtel|heure|hiver|histoire|hôpital)/i,"Перед гласной короткое слово теряет букву: l'ami, j'aime, d'eau."],[/\bde le \w/i,'Проверьте «de le»: перед существительным это du.'],[/\bde les \w/i,'Проверьте «de les»: перед существительным это des.'],[/(^|\s)à le \w/i,'Проверьте «à le»: перед существительным это au.'],[/(^|\s)à les \w/i,'Проверьте «à les»: перед существительным это aux.'],[/\bsi il\b/i,"Si + il пишется s'il."],[/\b(ai|as|a|avons|avez|ont|veux|mange|bois) pas (un|une|des|du) /i,"После отрицания un, une, des, du меняются на de: je n'ai pas de chat."],[/[а-яё]/i,'В тексте остались русские буквы.'],[/[^\s!?][!?]/,'По-французски перед ! и ? ставят пробел.']];
function autoCheck(txt,c){
  const n=wcount(txt),low=nw(txt),raw=txt.toLowerCase().replace(/[’‘]/g,"'"),items=[];
  if(c.kind==='dictee'){const A=bare(txt).split(' '),B=bare(c.model).split(' ');const m=lcs(A,B);items.push({ok:m>=B.length*.95,t:`Слов верно: ${m} из ${B.length}`},{ok:m>=B.length*.75,t:'Большая часть текста записана'})}
  else items.push({ok:n>=c.min,t:`Объём: ${n} ${plural(n,'слово','слова','слов')}, нужно от ${c.min}`});
  (c.check||[]).forEach(([l,ks])=>items.push({ok:ks.some(k=>{const q=String(k).toLowerCase();return raw.includes(q)||low.includes(nw(q))}),t:l}));
  const sn=txt.split(/[.!?…]\s*|\n+/).map(x=>x.trim()).filter(x=>x.length>2);
  items.push({ok:sn.length>0&&sn.every(x=>!/^[a-zà-ÿœ]/.test(x)),t:'Предложения начинаются с большой буквы'});
  const notes=uniq(TYPO.filter(([r])=>r.test(raw)).map(x=>x[1])).slice(0,5);
  return{n,items,notes,score:Math.round(items.filter(x=>x.ok).length/items.length*100*(notes.length>2?.9:1))};
}
const lcs=(a,b)=>{let p=Array(b.length+1).fill(0);for(const x of a){const q=[0];b.forEach((y,j)=>{q[j+1]=x===y?p[j]+1:Math.max(p[j+1],q[j])});p=q}return p[b.length]};
const sentOf=s=>(s.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g)||[]).map(x=>x.trim()).filter(Boolean);
const KIND={carte:'Открытка',lettre:'Письмо',message:'Сообщение',fiche:'Анкета',avis:'Отзыв',journal:'Дневник',dictee:'Диктант',essai:'Эссе'};
function composeHTML(c){const n=wcount(V.a.txt||''),R=V.comp;return `<p class="over">${KIND[c.kind]||'Письмо'}</p><h1 class="rh">Ваш текст</h1><p class="rp">${esc(c.task)}</p>${c.kind==='dictee'?`<div class="ear"><button class="spk xl" data-a="dicplay" aria-label="Слушать диктант">${ti(V.playing?'player-stop':'player-play')}</button><button class="spk slow" data-a="dicslow" aria-label="Медленно">0.75</button></div>`:''}
<div class="letter ${c.kind}"><textarea id="comp" lang="fr" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="${c.kind==='carte'?'Chère Léa,':'Écrivez ici…'}" aria-label="Ваш текст по-французски">${esc(V.a.txt||'')}</textarea><span class="cnt" id="cnt">${n} / ${c.min}</span></div>${accBar()}
${R?`<div class="res"><h3>Автопроверка</h3>${R.items.map(x=>`<p class="ci ${x.ok?'ok':'no'}">${ti(x.ok?'check':'x')} ${esc(x.t)}</p>`).join('')}${R.notes.map(x=>`<p class="ci note">${ti('bulb')} ${esc(x)}</p>`).join('')}<h3>Проверьте сами</h3>${(c.self||[]).map((x,i)=>`<button class="ci self ${V.a.self&&V.a.self[i]?'ok':''}" data-a="selfc" data-v="${i}">${ti(V.a.self&&V.a.self[i]?'square-check':'square')} ${esc(x)}</button>`).join('')}<details class="model"><summary>Образец ответа</summary><p class="fr">${esc(c.model)}</p><p class="ru">${esc(c.modelRu||'')}</p></details><button class="btn ghost" data-a="compcheck">Исправил(а) — проверить снова</button></div>`:`<div class="todo">${(c.check||[]).map(x=>`<span>${esc(x[0])}</span>`).join('')}</div>`}`}
Object.assign(ACT,{
  compcheck:()=>{const st=curStep(),c=st.c,txt=($('#comp')?$('#comp').value:V.a.txt||'').trim();V.a.txt=txt;if(wcount(txt)<3){toast('Напишите хотя бы пару фраз');return}
    stopSeq();V.comp=autoCheck(txt,c);V.compScore=V.comp.score;const good=V.comp.score>=60;const id=V.id||'exam-'+V.lv,t={id,title:(V.meta&&V.meta.fr)||('Examen '+V.lv),body:txt.slice(0,7900),words:V.comp.n,score:V.comp.score,at:Date.now(),draft:1};
    /* черновик: в облако уйдёт последняя версия, когда ученик пойдёт дальше */
    S.texts=(S.texts||[]).filter(x=>x.sent||x.id!==id).concat(t).slice(-40);if(!st.cd){bump('write');logAct(`Текст «${t.title}»: ${t.words} слов`)}
    if(V.mode!=='exam'){if(!st.cd){V.n++;S.total++}if(good&&st.cd!==2){V.ok++;S.ok++}}st.cd=good||st.cd===2?2:1;save();
    ding(good);hap(good?'ok':'no');render();const r=$('.res');if(r)r.scrollIntoView({block:'start',behavior:reduced()?'auto':'smooth'})},
  selfc:v=>{V.a.self=V.a.self||{};V.a.self[v]=!V.a.self[v];hap('sel');const t=$('#comp');if(t)V.a.txt=t.value;render()},
  dicplay:()=>{const c=curStep().c;if(V.playing){stopSeq();render();return}V.playing=true;const my=V;playLines(sentOf(c.model).map(x=>[x,'f']),0,null,()=>{if(V===my){V.playing=false;render()}},1600);render()},
  dicslow:()=>{S.speed=.75;ACT.dicplay()}
});

/* ---- запись голоса ---- */
let MIC=true,REC=null;const micOK=()=>MIC&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
function recStop(quiet){if(REC){const r=REC;REC=null;r.quiet=quiet;try{r.m.state!=='inactive'&&r.m.stop()}catch(e){}r.s.getTracks().forEach(t=>t.stop());clearTimeout(r.t)}}
Object.assign(ACT,{
  rec:async()=>{if(REC){recStop();return}stopSeq();const my=V,st=curStep();let s;
    try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){MIC=false;toast('Микрофон недоступен. Повторяйте вслух — это тоже считается');render();return}
    const m=new MediaRecorder(s),ch=[];const R={m,s,t:setTimeout(()=>recStop(),12000)};REC=R;m.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
    m.onstop=()=>{if(R.quiet||V!==my||curStep()!==st)return;const b=new Blob(ch,{type:m.mimeType||'audio/webm'});V.a.on=false;V.a.rec={b,u:URL.createObjectURL(b)};render();drawWaves(st,b)};
    m.start();V.a.on=true;hap('tap');render()},
  recplay:()=>{if(!V.a.rec)return;stopAudio();AUH={onend:null};AU.onerror=null;AU.onended=null;AU.src=V.a.rec.u;AU.playbackRate=1;AU.play().catch(()=>{})}
});
async function drawWaves(st,blob){
  const draw=(id,buf)=>{const c=$(id);if(!c)return;const x=c.getContext('2d'),d=buf.getChannelData(0),n=64,W=c.width,H=c.height;let a=0,b=d.length;const mx=d.reduce((p,q)=>Math.max(p,Math.abs(q)),0)||1;while(a<b&&Math.abs(d[a])<mx*.05)a+=64;while(b>a&&Math.abs(d[b-1])<mx*.05)b-=64;const s=Math.max(1,Math.floor((b-a)/n));x.clearRect(0,0,W,H);x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--brass')||'#B88A3E';for(let i=0;i<n;i++){let p=0;for(let j=a+i*s;j<a+(i+1)*s&&j<d.length;j++)p=Math.max(p,Math.abs(d[j]));const h=Math.max(3,p/mx*H*.92);x.fillRect(i*W/n+1,(H-h)/2,W/n-3,h)}};
  try{const c=ac();const dec=b=>new Promise((r,j)=>c.decodeAudioData(b,r,j));draw('#wv2',await dec(await blob.arrayBuffer()));const f=await fetch(apath(st.t[1]));if(f.ok)draw('#wv1',await dec(await f.arrayBuffer()))}catch(e){}
}

/* ---- экзамен в формате DELF ---- */
const PARTS=['co','ce','pe','po'];
async function openExam(lv){toastLoad(true);try{await loadLevel(lv);const E=LV[lv+'-exam'];if(!E){toast('Экзамен этого уровня ещё готовится');return}
  const st=[];E.parts.forEach(p=>{st.push({k:'exam',x:'intro',p});p.blocks.forEach((b,bi)=>{if(b.audio||b.text)st.push({k:'exam',x:'doc',p,b,bi,plays:2});(b.tasks||[]).forEach((t,i)=>st.push({k:'task',t,p,b,L:b,xi:i}));if(b.form)st.push({k:'exam',x:'form',p,b});if(b.compose)st.push({k:'compose',p,b,L:b,c:b.compose});if(b.speak)st.push({k:'exam',x:'speak',p,b,bi})})});
  startPlayer({mode:'exam',lv,E,L:{id:'exam-'+lv,type:'write'},steps:st,mk:{},t0:Date.now()})}catch(e){toast('Экзамен не загрузился. Проверьте интернет')}finally{toastLoad(false)}}
const examClock=()=>{const s=Math.floor((Date.now()-V.t0)/1000);return pad(Math.floor(s/60))+':'+pad(s%60)};
setInterval(()=>{const e=$('#xt');if(e&&V&&V.t0)e.textContent=examClock()},1000);
function examMark(st,right){const k=st.p.k;(V.mk[k]=V.mk[k]||[]).push(right?1:0)}
function examFoot(st){if(st.k==='task'){const T=TASKS[st.ty];return T.noBtn?'':`<button class="btn" data-a="check" ${T.ready(st)?'':'disabled'}>Ответить</button>`}
  if(st.k==='compose')return `<button class="btn" data-a="xcomp">Сдать работу</button>`;
  if(st.x==='form')return `<button class="btn" data-a="xform">Сдать анкету</button>`;
  if(st.x==='speak')return `<button class="btn" data-a="xspeak">Ответил(а) — дальше</button>`;
  return `<button class="btn" data-a="next">${st.x==='intro'?'Начать часть':'К вопросам'}</button>`}
const EXSTEP={
intro(st){const p=st.p,i=PARTS.indexOf(p.k)+1;return `<div class="goal"><div class="emblem">${ti({co:'headphones',ce:'book-2',pe:'pencil',po:'message-circle'}[p.k])}</div><p class="over">Examen ${esc(V.lv)} · часть ${i} из 4</p><h1>${esc(p.fr)}</h1><p class="sub">${esc(p.ru)} · ${p.pts} баллов</p><div class="frame goalc"><p>${esc({co:'Каждую запись можно прослушать два раза. Вопросы — после записи.',ce:'Читайте внимательно: ответ всегда есть в тексте.',pe:(p.blocks.some(b=>b.form)?'Анкета и короткий текст.':'Два текста.')+' Проверяются объём, содержание и формы.',po:'Говорите вслух, как на экзамене, потом оцените себя по пунктам честно.'}[p.k])}</p></div>${colette('think','peek')}</div>`},
doc(st){const b=st.b;return b.audio?`<p class="over">Document ${st.bi+1}</p><h1 class="rh">Послушайте запись</h1><p class="rp">${esc(b.intro||'')}</p><div class="vinyl ${V.playing?'on':''}"><i></i><b>${ti('coffee')}</b></div><div class="ctrl"><button class="spk xl" data-a="xplay" ${st.plays<1&&!V.playing?'disabled':''} aria-label="Слушать">${ti(V.playing?'player-stop':'player-play')}</button></div><p class="hint center">${st.plays>0?`Осталось прослушиваний: ${st.plays}`:'Запись больше не звучит — переходите к вопросам'}</p>`:`<p class="over">Document ${st.bi+1}</p><p class="rp">${esc(b.intro||'')}</p><div class="sheetp read"><h1>${esc(b.text.title)}</h1>${b.text.lines.map(l=>`<div class="rl"><p>${esc(l[0])}</p></div>`).join('')}</div>`},
form(st){const F=st.b.form;return `<p class="over">Анкета</p><h1 class="rh">${esc(F.title)}</h1><div class="frame formx">${F.fields.map((f,i)=>`<label><span>${esc(f[0])} <small>${esc(f[1])}</small></span><input class="f" data-ff="${i}" value="${esc((V.a.f||{})[i]||'')}" autocomplete="off" spellcheck="false" lang="fr"></label>`).join('')}</div>${''}`},
speak(st){const s=st.b.speak;return `<p class="over">Задание ${st.bi+1} из 3</p><h1 class="rh">Говорите вслух</h1><p class="rp">${esc(s.ru)}</p>${micOK()?`<button class="rec ${V.a.on?'on':''}" data-a="rec">${ti(V.a.on?'player-stop':'microphone')}<span>${V.a.on?'Идёт запись… нажмите, чтобы закончить':V.a.rec?'Записать ещё раз':'Записать ответ'}</span></button>${V.a.rec?`<button class="btn ghost" data-a="recplay">${ti('player-play')} Прослушать себя</button>`:''}`:''}<div class="res"><h3>Отметьте, что получилось сказать</h3>${s.points.map((x,i)=>`<button class="ci self ${V.a.self&&V.a.self[i]?'ok':''}" data-a="selfc" data-v="${i}">${ti(V.a.self&&V.a.self[i]?'square-check':'square')} ${esc(x)}</button>`).join('')}<details class="model"><summary>Образец ответа</summary><p class="fr">${esc(s.model)}</p><p class="ru">${esc(s.modelRu||'')}</p></details></div>`}
};
Object.assign(ACT,{
  exam:lv=>openExam(lv),
  xplay:()=>{const st=curStep();if(V.playing){stopSeq();render();return}if(st.plays<1)return;st.plays--;V.playing=true;const my=V;playLines(mediaLines(st.b),0,null,()=>{if(V===my){V.playing=false;render()}});render()},
  xform:()=>{const st=curStep(),n=st.b.form.fields.length,f=V.a.f||{};const ok=Object.values(f).filter(x=>String(x).trim().length>1||/^\d+$/.test(String(x).trim())).length;if(ok<2){toast('Заполните анкету');return}(V.pe=V.pe||[]).push(ok/n*(st.b.pts||10));ACT.next()},
  xcomp:()=>{const st=curStep(),t=$('#comp');V.a.txt=t?t.value:V.a.txt;if(wcount(V.a.txt||'')<5){toast('Напишите текст');return}ACT.compcheck();(V.pe=V.pe||[]).push(V.comp.score/100*(st.b.pts||15));ACT.next()},
  xspeak:()=>{const st=curStep(),p=st.b.speak.points.length,n=Object.values(V.a.self||{}).filter(Boolean).length;(V.po=V.po||[]).push(n/p);ACT.next()}
});
function examDone(){
  const avg=k=>{const a=V.mk[k]||[];return a.length?a.reduce((x,y)=>x+y,0)/a.length*25:0},r1=x=>Math.round(x*10)/10,po=V.po||[];
  const parts={co:r1(avg('co')),ce:r1(avg('ce')),pe:r1(Math.min(25,(V.pe||[]).reduce((a,b)=>a+b,0))),po:r1(po.length?po.reduce((a,b)=>a+b,0)/po.length*25:0)},score=Math.round(PARTS.reduce((a,k)=>a+parts[k],0)),ok=score>=50&&PARTS.every(k=>parts[k]>=5),lv=V.lv,i=LEVELS.findIndex(l=>l.id===lv);
  if(ok&&(!S.exams[lv]||S.exams[lv].score<score))S.exams[lv]={score,date:today(),no:(S.exams[lv]&&S.exams[lv].no)||Math.floor(1000+Math.random()*9000)};
  addCup(`Экзамен ${lv}: ${score} из 100`);const res={title:'Examen '+lv,lv,parts,score,ok,next:LEVELS[i+1]};go('examres',res);
  if(CLOUD&&!NEEDROW)sync().then(()=>sb.rpc('submit_exam',{p_level:lv,p_parts:parts})).then(r=>{if(!r.error&&r.data&&r.data.unlocked){S.unlocked=r.data.unlocked;if(ok&&LEVELS[i+1])S.lvl=LEVELS[i+1].id;save();if(view==='examres')render()}}).catch(()=>{});
}
