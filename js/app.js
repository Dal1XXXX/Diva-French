/* Le petit café — навигация, действия, запуск */
const NAV=[['home','coffee','Café'],['map','map-2','Promenade'],['club','building-carousel','Loisirs'],['dict','book-2','Carnet'],['profil','user','Moi']];
const navOf=v=>({admin:'profil',cert:'profil',examres:'map',scene:'club',cine:'club',radio:'club',story:'club',karaoke:'club',song:'club',croquis:'club',jeux:'club',musee:'club',cafe:'club',classement:'club'}[v]||v);
const FULL=['lesson','review','done','match','express','gameover','examres'];
const BACK={cine:'club',radio:'club',karaoke:'club',croquis:'club',jeux:'club',musee:'club',cafe:'club',classement:'club',scene:'cine',story:'radio',song:'karaoke',match:'jeux',express:'jeux',gameover:'jeux',admin:'profil',cert:'profil',review:'dict',examres:'map',map:'home',club:'home',dict:'home',profil:'home'};
let booting=location.hash!=='#admin';
function applyTheme(){
  const r=document.documentElement;let dark;if(S.theme==='dark')dark=true;else if(S.theme==='light')dark=false;else if(TG&&TG.colorScheme)dark=TG.colorScheme==='dark';else dark=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches;
  r.classList.toggle('night',!!dark);const c=dark?'#1A1422':'#F3E6D0',m=$('meta[name=theme-color]');if(m)m.content=c;
  if(TG&&TG._pc!==c){TG._pc=c;try{TG.setHeaderColor(c);TG.setBackgroundColor(c);if(tgVer('7.10')&&TG.setBottomBarColor)TG.setBottomBarColor(c)}catch(e){}}
}
/* Перерисовка меняет только то, что изменилось: анимации, фокус, прокрутка и переходы не сбиваются.
   data-k — тяжёлая картинка: тот же ключ — узел остаётся; классы enter и pop — новый узел, чтобы проиграть появление */
const TPL=document.createElement('template');
function morph(a,b){
  if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName)return false;
  if(a.nodeType!==1){if(a.data!==b.data)a.data=b.data;return true}
  if(b.classList.contains('enter')||b.classList.contains('pop'))return false;
  if(a.dataset.k||b.dataset.k)return a.dataset.k===b.dataset.k;
  for(const x of [...b.attributes])if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value);
  for(const x of [...a.attributes])if(!b.hasAttribute(x.name)&&!(x.name==='open'&&a.nodeName==='DETAILS'))a.removeAttribute(x.name);
  if(a.nodeName==='INPUT'||a.nodeName==='TEXTAREA'){const v=a.nodeName==='INPUT'?b.getAttribute('value')||'':b.value;if(b.id&&!['q','aq'].includes(b.id)&&a.value!==v)a.value=v;return true}
  kids(a,b);return true;
}
function kids(A,B){let a=A.firstChild,b=B.firstChild;while(b){const nb=b.nextSibling;if(!a)A.appendChild(b);else{const na=a.nextSibling;if(!morph(a,b))A.replaceChild(b,a);a=na}b=nb}while(a){const na=a.nextSibling;A.removeChild(a);a=na}}
let RV='';
/* французские знаки ? ! : ; не отрываем от слова */
function nbsp(el){const w=document.createTreeWalker(el,4);let n;while(n=w.nextNode()){const t=n.nodeValue;if(/ [?!:;»]|« /.test(t)&&n.parentNode.nodeName!=='TEXTAREA')n.nodeValue=t.replace(/ (?=[?!:;»])/g,'\u00a0').replace(/« /g,'«\u00a0')}}
function render(){
  applyTheme();const onb=!booting&&!S.name&&view!=='admin',main=$('#main'),y=window.scrollY,name=booting?'splash':onb?'onb':view;
  if(booting&&RV==='')return;
  const html=onb?VIEWS.onb():VIEWS[view](),fresh=V.enter||name!==RV||name==='croquis';
  if(fresh){main.innerHTML=html;nbsp(main)}else{TPL.innerHTML=html;nbsp(TPL.content);kids(main,TPL.content)}
  main.className='v-'+name;if(fresh&&RV&&V.enter)slide(main,V.dir==null?1:V.dir);V.enter=false;RV=name;
  const nav=$('#nav'),show=!onb&&!FULL.includes(view),cur=navOf(view);
  if(!nav.firstChild)nav.innerHTML='<i class="lamp"></i>'+NAV.map(([v,i,t])=>`<button data-a="go" data-v="${v}">${ti(i)}<span>${t}</span></button>`).join('');
  nav.hidden=false;nav.classList.toggle('off',!show);nav.inert=!show;nav.style.setProperty('--n',Math.max(0,NAV.findIndex(x=>x[0]===cur)));
  nav.querySelectorAll('button').forEach(b=>{const on=b.dataset.v===cur;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
  $('#app').classList.toggle('wide',view==='admin');$('#app').classList.toggle('full',!show);
  if(TG&&TG.BackButton)try{(onb||view==='home')?TG.BackButton.hide():TG.BackButton.show()}catch(e){}
  if(view==='croquis'&&!onb)initCanvas();if(window.scrollY!==y&&!V.jump)window.scrollTo(0,y);V.jump=false;
}
/* экраны сменяют друг друга, как декорации: вперёд — справа, назад — слева */
function slide(el,dir){if(reduced()||!el.animate)return;el.animate([{opacity:0,transform:`translate3d(${dir*28}px,0,0)`},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:320,easing:'cubic-bezier(.2,.8,.25,1)'})}
const tabI=v=>NAV.findIndex(x=>x[0]===navOf(v));
function go(v,data){
  stopSeq();recStop(true);clearInterval(KT);data=data||{};if(['done'].includes(v)){if(data.coins==null)data.coins=Math.max(0,(S.coins||0)-COINMARK);if(!data.g)data.g=pick(BARISTA.done)}
  const old=view,top=x=>NAV.some(n=>n[0]===x);data.dir=BACK[old]===v?-1:top(old)&&top(v)?Math.sign(tabI(v)-tabI(old)):1;
  COINMARK=S.coins||0;view=v;V=data;V.enter=true;V.jump=true;render();window.scrollTo(0,0);
  if(v==='admin')openAdmin();if(v==='classement')loadBoard();
  if(v==='map'){const c=$('.nd.cur')||$('.street.on');if(c&&!V.lv)setTimeout(()=>{if(view==='map')c.scrollIntoView({block:'center',behavior:reduced()?'auto':'smooth'})},420)}
  if(v==='done'||v==='examres'){setTimeout(()=>{if(view===v){sfx('stamp');hap('heavy')}},420);if(V.g)setTimeout(()=>{if(view===v)speak(V.g[0])},1100)}
  if(v==='gameover'&&V.g)speak(V.g[0]);
  if(TG)try{v==='lesson'?TG.enableClosingConfirmation():TG.disableClosingConfirmation()}catch(e){}
}
function goBack(){if(view==='lesson'){if(V.modal){ACT.mclose();return}ACT.lquit();return}if(view==='admin'&&V.mode==='detail'){ACT.aback();return}go(BACK[view]||'home')}
Object.assign(ACT,{
  go:v=>{sfx('tap');go(v)},
  purr:(v,el)=>{const c=el.querySelector('.colette');if(c){c.classList.remove('hop');void c.offsetWidth;c.classList.add('hop')}hap('tap');stopSeq();speak(v)},
  say:(v,el)=>{const was=V.playing;stopSeq();if(was)render();hap('tap');speak(v,1,el&&el.dataset.w)},
  goal:(v,el)=>{onbGoal=v;document.querySelectorAll('#goals .tg').forEach(b=>b.classList.toggle('on',b===el))},
  mlv:v=>{if(S.unlocked.includes(v)){S.lvl=v;store()}V={lv:v,enter:true};sfx('page');render();if(S.unlocked.includes(v)&&!LV[v])loadLevel(v).catch(()=>{})},
  mch:v=>{const lv=V.lv||curLevel().id,nx=nextLesson(lv),cur=V.ch!=null?V.ch:nx?nx.ch:1;V.ch=Number(v)===cur?-1:Number(v);sfx('page');render();const s=$('#st-'+v);if(s&&V.ch>0){const t=s.getBoundingClientRect().top;if(t<0||t>innerHeight*.5)window.scrollTo({top:window.scrollY+t-12,behavior:reduced()?'auto':'smooth'})}},
  review:()=>{const e=dueErr().length,w=dueWords().length;if(e)ACT.errors();else if(w)ACT.words();else toast('Всё повторено — reviens demain !')},
  words:()=>{const q=shuffle(dueWords()).slice(0,15);if(!q.length){toast('Все слова повторены — reviens demain !');return}go('review',{q,i:0,show:false,n:0,again:{}})},
  reveal:()=>{V.show=true;sfx('page');speak(V.q[V.i]);render()},
  grade:v=>{const f=V.q[V.i],w=S.words[f],g=Number(v);if(g===0){w.int=0;w.due=today();if(!V.again[f]){V.again[f]=1;V.q.push(f)}else w.due=addDays(1)}else if(g===1){w.int=Math.max(1,Math.round(w.int*1.2));w.due=addDays(w.int)}else{w.int=w.int<1?3:Math.round(w.int*2.5);w.due=addDays(w.int)}
    V.n++;V.i++;V.show=false;bump('review');hap('sel');if(V.i>=V.q.length){addCup('Повторение слов: '+V.n);ding(true);go('done',{title:'Повторение',pct:null,what:`повторено карточек: ${V.n}`,back:'dict'})}else{save();render()}},
  scene:id=>{const s=CLUB.find(x=>x.id===id);if(s)go('scene',{s,L:{scene:s.scene},li:0,steps:[{k:'scene',L:{scene:s.scene}}],i:0,mode:'cine'})},
  story:id=>{const s=STORIES.find(x=>x.id===id);if(s)go('story',{s,li:0,txt:true,ru:false,steps:[{k:'text',L:{text:{title:s.fr,lines:s.lines}}}],i:0})},
  sline:i=>{stopSeq();V.li=Number(i);if(V.li===V.s.lines.length-1)V.heard=true;render();speak(V.s.lines[V.li][0],prate())},
  scprev:()=>{stopSeq();const L=(curStep().L||V.L).scene.lines;V.li=Math.max(0,V.li-1);V.w=null;render();speak(L[V.li][1],prate(),voiceOf(L[V.li][0]))},
  scnext:()=>{stopSeq();const L=(curStep().L||V.L).scene.lines;V.li=Math.min(L.length-1,V.li+1);if(V.li===L.length-1)V.heard=true;V.w=null;render();speak(L[V.li][1],prate(),voiceOf(L[V.li][0]))},
  subfr:()=>{S.subfr=S.subfr===false;store();render()},subru:()=>{S.subru=S.subru===false;store();render()},
  ttxt:()=>{V.txt=!V.txt;render()},tru:()=>{V.ru=!V.ru;render()},
  word:k=>{stopSeq();V.w=k;render();speak(k)},
  addw:()=>{if(!V.w)return;addWord(V.w,wordRU(V.w));save();toast('Слово добавлено в словарь');render()},
  toquiz:()=>{stopSeq();V.ph='quiz';setQuiz(V.s.qs);render();window.scrollTo(0,0)},
  qpick:v=>{if(V.qchk)return;V.qsel=v;hap('sel');sfx('tap');render()},
  qcheck:()=>{if(V.qsel==null)return;V.qchk=true;const ok=V.qsel===V.quiz[V.qi].a;if(ok){V.qok++;S.ok++;S.coins=(S.coins||0)+1;bump('correct')}S.total++;ding(ok);hap(ok?'ok':'no');store();render()},
  qnext:()=>{V.qi++;V.qsel=null;V.qchk=false;if(V.qi<V.quiz.length){render();return}const pct=Math.round(V.qok/V.quiz.length*100);
    if(view==='scene'){S.scenes[V.s.id]=true;bump('scene');addCup('Ciné-club: '+V.s.fr);go('done',{title:V.s.fr,pct,what:'сцена просмотрена',back:'cine'})}
    else if(view==='story'){S.radio[V.s.id]=true;bump('radio');addCup('Radio: '+V.s.fr);go('done',{title:V.s.fr,pct,what:'история прослушана',back:'radio'})}
    else if(view==='song'){S.sung[V.s.id]=true;bump('song');addCup('Karaoké: '+V.s.title);go('done',{title:V.s.title,pct,what:'песня спета',back:'karaoke'})}
    else if(V.kind==='fact'){const i=factIdx();S.facts[i]=today();logAct('Факт дня: '+FACTS[i].t);save();V.ph='';sfx('stamp');hap('heavy');toast('Факт добавлен в ваш музей');render()}},
  song:id=>{const s=songs().find(x=>String(x.id)===id);if(s)go('song',{s,li:-1,run:false,el:0,tr:true})},
  kplay:()=>{if(V.run){V.el+=performance.now()-V.t0;clearInterval(KT);V.run=false;render();return}V.t0=performance.now();V.run=true;render();const my=V,L=V.s.lines;
    KT=setInterval(()=>{if(V!==my||!V.run){clearInterval(KT);return}const e=(V.el+performance.now()-V.t0)/1000;let idx=-1;L.forEach((l,k)=>{if(l.t<=e)idx=k});if(e>L[L.length-1].t+6){clearInterval(KT);V.run=false;V.el=0;if(!S.sung[V.s.id]){S.sung[V.s.id]=true;bump('song');logAct('Karaoké: спета «'+V.s.title+'»');save()}render();return}if(idx!==V.li){V.li=idx;render()}},200)},
  krestart:()=>{clearInterval(KT);V.run=false;V.el=0;V.li=-1;render()},ksay:()=>{speak(V.s.lines[Math.max(0,V.li)].fr,prate())},ktr:()=>{V.tr=!V.tr;render()},
  kgame:()=>{clearInterval(KT);V.run=false;const L=V.s.lines,clean=w=>w.replace(/[.,!?;:«»"]/g,'');const all=uniq(L.flatMap(l=>l.fr.split(/\s+/).map(clean).filter(w=>w.length>3))),extra=uniq(STORIES.flatMap(s=>s.lines.flatMap(l=>l[0].split(/\s+/).map(clean)))).filter(w=>w.length>3);
    const qs=L.map(l=>{const ws=l.fr.split(/\s+/).map(clean).filter(w=>w.length>3);if(!ws.length)return null;const a=ws.reduce((x,y)=>y.length>x.length?y:x);const o=shuffle(all.filter(w=>w!==a)).slice(0,2);while(o.length<2){const c=pick(extra);if(c!==a&&!o.includes(c))o.push(c)}return{q:l.fr.replace(a,'___'),o:[a].concat(o),a:0}}).filter(Boolean).slice(0,6);
    if(!qs.length){toast('В этой песне нет слов для игры');return}V.ph='quiz';setQuiz(qs);render();window.scrollTo(0,0)},
  hint:()=>{const h=$('#hintru');if(h)h.hidden=!h.hidden},
  col:(v,el)=>{PEN.c=v;PEN.er=false;document.querySelectorAll('.sw').forEach(b=>b.classList.toggle('on',b===el));const e=$('#erb');if(e)e.classList.remove('on')},
  size:(v,el)=>{PEN.s=Number(v);document.querySelectorAll('.sz').forEach(b=>b.classList.toggle('on',b===el))},
  eraser:(v,el)=>{PEN.er=!PEN.er;el.classList.toggle('on',PEN.er);document.querySelectorAll('.sw').forEach(b=>b.classList.toggle('on',!PEN.er&&b.dataset.v===PEN.c))},
  undo:()=>{if(CV&&SNAP.length)CV.x.putImageData(SNAP.pop(),0,0)},
  cclear:()=>{if(!CV)return;SNAP.push(CV.x.getImageData(0,0,CV.c.width,CV.c.height));CV.x.fillStyle='#FFFDF7';CV.x.fillRect(0,0,CV.W,CV.W);CV.dirty=false},
  cnew:()=>{V.cw=pickWord();render()},csave:()=>{saveDrawing()},
  ftr:()=>{V.tr=!V.tr;render()},fopen:v=>{V.open=Number(v);render()},fquiz:()=>{V.ph='quiz';V.kind='fact';setQuiz([FACTS[factIdx()]]);render()},
  sound:()=>{S.sound=!S.sound;save();sfx('ok');render()},vib:()=>{S.vib=S.vib===false;save();hap('ok');render()},theme:v=>{S.theme=v;save();render()},allt:()=>{V.allt=true;render()},
  privacy:()=>{const u=new URL('privacy.html',location.href.split('#')[0]).href;if(TG&&TG.openLink){try{TG.openLink(u);return}catch(e){}}location.href=u},
  qclaim:id=>{const q=QUESTS.find(x=>x.id===id);if(!q)return;const t=today();if(!S.qdone||S.qdone.d!==t)S.qdone={d:t,ids:[]};if(S.qdone.ids.includes(id)||qprog(q)<q.n)return;S.qdone.ids.push(id);S.coins=(S.coins||0)+20;let m='+20 монет';if(S.qdone.ids.length===3){S.coins+=30;m='Вся Carte du jour выполнена! +50 монет'}logAct('Задание дня: '+q.t);sfx('coin');hap('ok');save();render();toast(m)},
  gmatch:()=>{const p=[],add=w=>{if(p.length<6&&w[0].length<=18&&w[1].length<=24&&!p.some(x=>x[0]===w[0]||near(x[1],w[1])))p.push(w)};shuffle(pairsPool()).forEach(add);[['le chat','кот'],['la tasse','чашка'],['le pain','хлеб'],['la rue','улица'],['le livre','книга'],['la lune','луна']].forEach(add);go('match',{cards:shuffle(p.flatMap((w,i)=>[{id:i,txt:w[0],fr:true},{id:i,txt:w[1],fr:false}])),open:[],got:[],moves:0,lock:false})},
  mcard:i=>{i=Number(i);const c=V.cards[i];if(!c||V.lock||V.open.includes(i)||V.got.includes(c.id))return;V.open.push(i);hap('tap');if(c.fr)speak(c.txt);if(V.open.length<2){render();return}V.moves++;const a=V.cards[V.open[0]],b=V.cards[V.open[1]];if(a.id===b.id&&a.fr!==b.fr){V.got.push(a.id);V.open=[];bump('correct');if(V.got.length===6){finishMatch();return}ding(true);render();return}V.lock=true;render();const my=V;setTimeout(()=>{if(V!==my)return;V.open=[];V.lock=false;render()},900)},
  gexpress:()=>{const P=pairsPool().filter(w=>w[1].length<=40);if(P.length<6){toast('Сначала пройдите пару уроков — нужны слова');return}go('express',Object.assign({score:0,t0:performance.now(),dur:60000,shake:false},mkX()));const my=V;KT=setInterval(()=>{if(V!==my){clearInterval(KT);return}const left=Math.max(0,V.dur-(performance.now()-V.t0)),b=$('#xbar'),t=$('#xsec');if(b)b.style.width=(left/V.dur*100).toFixed(1)+'%';if(t)t.textContent=Math.ceil(left/1000);if(left<=0){clearInterval(KT);finishExpress()}},200)},
  xpick:v=>{if(view!=='express'||!V.w)return;if(performance.now()-V.t0>=V.dur)return;const ok=v===V.w[1];if(ok){V.score++;bump('correct');V.shake=false}else V.shake=true;ding(ok);hap(ok?'tap':'no');Object.assign(V,mkX());render()},
  buy:id=>{const it=SHOP.find(x=>x.id===id);if(!it)return;if((S.coins||0)<it.p){toast(`Не хватает монет: нужно ${it.p}, у вас ${S.coins||0}`);hap('no');return}if(it.consumable){if((S.freeze||0)>=3){toast('Можно хранить не больше 3 заморозок');return}S.freeze=(S.freeze||0)+1}else{if(S.owned.includes(id))return;S.owned.push(id);if(it.slot==='wall')S.wall=id}S.coins-=it.p;logAct('Покупка в кафе: '+it.t);sfx('coin');hap('ok');save();render();toast('Куплено: '+it.t)},
  use:id=>{if(id==='wall-default'){S.wall='';save();render();return}const it=SHOP.find(x=>x.id===id);if(!it||!S.owned.includes(id))return;if(it.slot==='wall')S.wall=id;else S.hidden=S.hidden.includes(id)?S.hidden.filter(x=>x!==id):S.hidden.concat(id);save();render()},
  cert:lv=>go('cert',{lv}),
  certsave:async()=>{const w=$('.certw svg');if(!w)return;try{const font=async(f,n)=>{const b=await(await fetch('fonts/'+f)).arrayBuffer();let s='';new Uint8Array(b).forEach(x=>{s+=String.fromCharCode(x)});return `@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${btoa(s)}) format("woff2");font-weight:400 900}`};const css=await font('pf-latin.woff2','Playfair Display')+(await font('pf-cyrillic.woff2','PFC'));const s=w.cloneNode(true);s.setAttribute('width',1200);s.setAttribute('height',850);const st=document.createElementNS('http://www.w3.org/2000/svg','style');st.textContent=css;s.insertBefore(st,s.firstChild);let x=new XMLSerializer().serializeToString(s).replace(/Playfair Display(['"]?), ?/g,'Playfair Display$1, PFC, ');const im=new Image();await new Promise((r,j)=>{im.onload=r;im.onerror=j;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(x)});const c=document.createElement('canvas');c.width=1200;c.height=850;c.getContext('2d').drawImage(im,0,0,1200,850);const b=await new Promise(r=>c.toBlob(r,'image/png'));const f=new File([b],'certificat.png',{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==='AbortError')return}}$('#certimg').innerHTML=`<img class="certpng" src="${URL.createObjectURL(b)}" alt="Сертификат"><p class="note">Нажмите на картинку и удерживайте, чтобы сохранить.</p>`}catch(e){toast('Не получилось сделать картинку. Сделайте снимок экрана')}}
});
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const f=ACT[el.dataset.a];if(f){e.preventDefault();f(el.dataset.v,el,e)}});
document.addEventListener('mousedown',e=>{if(e.target.closest('[data-a="acc"]'))e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ans'){e.preventDefault();e.target.blur();ACT.check()}});
document.addEventListener('submit',e=>{e.preventDefault();const id=e.target.id;
  if(id==='onbf'){const v=$('#nm').value.trim();if(!v){$('#nmerr').hidden=false;$('#nm').focus();return}S.name=v;S.goal=onbGoal;logAct('Регистрация в кафе');save();sfx('bell');go('home')}
  else if(id==='namef'){const v=$('#nm2').value.trim();if(!v){toast('Имя не может быть пустым');return}S.name=v;save();toast('Имя сохранено');render()}
  else if(id==='adminf')adminLogin();else if(id==='songf')addSong()});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='ans'){V.a.txt=t.value;t.classList.toggle('long',t.value.length>24);const b=$('.lfoot .btn');if(b&&!V.chk)b.disabled=!t.value.trim()}
  if(t.id==='comp'){V.a.txt=t.value;const st=curStep(),c=$('#cnt');if(c&&st.c){const n=wcount(t.value);c.textContent=`${n} / ${st.c.min}`;c.classList.toggle('ok',n>=st.c.min)}const low=t.value.toLowerCase().replace(/[’‘]/g,"'");document.querySelectorAll('.todo span').forEach((s,i)=>s.classList.toggle('ok',(st.c.check[i][1]||[]).some(k=>low.includes(String(k).toLowerCase()))));if(V.comp){V.comp=V.comp}}
  if(t.dataset&&t.dataset.ff!=null){V.a.f=V.a.f||{};V.a.f[t.dataset.ff]=t.value}
  if(t.id==='q'){const q=t.value.trim().toLowerCase();document.querySelectorAll('#wl .wrow').forEach(r=>{r.hidden=!!q&&!r.dataset.k.includes(q)})}
  if(t.id==='aq'){const q=t.value.trim().toLowerCase();document.querySelectorAll('#atb tr').forEach(r=>{r.hidden=!!q&&!r.dataset.k.includes(q)})}
  if(t.id==='nm')$('#nmerr').hidden=true;if(t.closest&&t.closest('#songf')){const er=$('#s_err');if(er)er.hidden=true}});
if(window.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S.theme==='auto')render()});
let rsT;window.addEventListener('resize',()=>{clearTimeout(rsT);rsT=setTimeout(()=>{if(view==='map')render()},200)});
window.addEventListener('pagehide',()=>{stopSeq();if(CLOUD)sync()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSeq()});

/* ================= Запуск ================= */
const inTG=/tgWebApp/.test(location.hash+location.search)||!!window.TelegramWebviewProxy;let tgOn=false;
function tgUp(){tgInit();if(!TG||tgOn)return;tgOn=true;try{TG.ready();TG.expand();if(tgVer('7.7'))TG.disableVerticalSwipes();TG.BackButton.onClick(goBack);TG.onEvent('themeChanged',()=>{if(S.theme==='auto')render()})}catch(e){}if(!booting)render()}
/* нет микрофона или он запрещён — кнопку записи не показываем */
async function micProbe(){try{const p=navigator.permissions&&await navigator.permissions.query({name:'microphone'});if(p&&p.state==='denied')MIC=false}catch(e){}try{const d=navigator.mediaDevices&&await navigator.mediaDevices.enumerateDevices();if(d&&!d.some(x=>x.kind==='audioinput'))MIC=false}catch(e){}}
(async()=>{
  const idx=loadIndex().catch(()=>null),tg=(window.wait?window.wait.tg:Promise.resolve()).then(tgUp);micProbe();
  (S.texts||[]).forEach(t=>{delete t.draft});
  if(!booting){view='admin';V={enter:true};render();openAdmin();idx.then(()=>{if(view==='admin'&&V.mode)render()});return}
  await Promise.race([tg,sleep(inTG?2500:0)]);
  const cloud=CFG.SUPABASE_URL?connect():Promise.resolve();
  /* знакомый гость садится за столик сразу, облако догоняет; незнакомого ждём, только если он уже входил с этого телефона */
  let met=false;try{met=!!localStorage.getItem('pc-student')}catch(e){}
  await Promise.race([idx,sleep(1600)]);if(!S.name&&met)await Promise.race([cloud,sleep(7000)]);
  booting=false;V={enter:true};render();
  const quiet=['home','map','club','dict','profil','classement'];
  cloud.then(()=>{if(quiet.includes(view)&&S.name)render()});
  if(!await idx){toast('Нет связи: уроки не загрузились');for(let i=0;i<20&&!IDX;i++){await sleep(4000);await loadIndex().catch(()=>null)}}
  if(quiet.includes(view))render();if(IDX)loadLevel(curLevel().id).catch(()=>{});
})();
