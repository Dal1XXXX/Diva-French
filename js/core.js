/* Le petit café — ядро: помощники, состояние ученика, облако, голос и звуки */
const CFG=window.APP_CONFIG||{},BUILD=window.BUILD||'dev';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const fmt=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>fmt(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return fmt(d)};
const dnum=s=>{const[y,m,d]=String(s).split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5)};
const stampOf=d=>pad(d.getDate())+'.'+pad(d.getMonth()+1)+' '+pad(d.getHours())+':'+pad(d.getMinutes());
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const uniqW=a=>[...new Map(a.map(w=>[w[0],w])).values()];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const toks=s=>String(s).replace(/[.,!?;:«»"…]/g,' ').trim().split(/\s+/);
const wcount=s=>(String(s).match(/[a-zà-ÿœæ0-9]+(?:['’-][a-zà-ÿœæ0-9]+)*/gi)||[]).length;
const plural=(n,a,b,c)=>{n=Math.abs(n)%100;const m=n%10;if(n>10&&n<20)return c;if(m>1&&m<5)return b;if(m===1)return a;return c};
/* скрипты Telegram и Supabase грузятся сами по себе и не держат первый экран: window.wait.tg и window.wait.sb */
let TG=null;const tgInit=()=>{const w=window.Telegram&&window.Telegram.WebApp;TG=w&&w.initData?w:null};tgInit();
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),sbReady=()=>Promise.race([window.wait?window.wait.sb:1,sleep(9000)]);
const tgVer=v=>{try{return !!TG&&TG.isVersionAtLeast(v)}catch(e){return false}};
const VIEWS={},ACT={};
const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;

const LEVELS=[
 {id:'A2',cafe:'Cappuccino',fr:'Le Marais',ru:'Маре',mot:'Дворики, лавки и разговоры'},
 {id:'B1',cafe:'Latte',fr:'Quartier latin',ru:'Латинский квартал',mot:'Книги, споры и студенты'},
 {id:'B2',cafe:'Café crème',fr:'Saint-Germain',ru:'Сен-Жермен',mot:'Кафе, где думают вслух'},
 {id:'C1',cafe:'Café noisette',fr:'Île Saint-Louis',ru:'Остров Сен-Луи',mot:'Тишина, река и оттенки смысла'},
 {id:'C2',cafe:'Café gourmand',fr:"L'Opéra",ru:'Опера',mot:'Большая сцена языка'}];
/* курс начинается с этого уровня: он открыт всегда */
const BASE=LEVELS[0].id;
const openLv=u=>LEVELS.map(l=>l.id).filter(x=>x===BASE||(u||[]).includes(x));
/* прежние сцены и истории: оставляем только уровни курса */
[SCENES,STORIES].forEach(a=>{for(let i=a.length;i--;)if(!LEVELS.some(l=>l.id===a[i].lvl))a.splice(i,1)});
const lvOf=x=>LEVELS.some(l=>l.id===x)?x:BASE;
const TYPES={grammar:{i:'feather',fr:'Grammaire',ru:'Грамматика'},words:{i:'coffee',fr:'Vocabulaire',ru:'Слова'},listen:{i:'headphones',fr:'Écoute',ru:'Аудирование'},read:{i:'book-2',fr:'Lecture',ru:'Чтение'},write:{i:'pencil',fr:'Écriture',ru:'Письмо'},video:{i:'movie',fr:'Ciné-club',ru:'Видео'},talk:{i:'message-circle',fr:'Conversation',ru:'Разговор'}};

/* ================= Состояние ================= */
const KEY='petitcafe-v1';
const mk=()=>({name:'',goal:'',unlocked:[BASE],done:{},cups:{},streak:0,best:0,last:'',words:{},drawings:[],scenes:{},radio:{},sung:{},facts:{},songs:[],log:[],ok:0,total:0,sound:true,vib:true,theme:'auto',speed:1,coins:0,owned:[],hidden:[],wall:'',freeze:0,day:{d:'',c:{}},qdone:{d:'',ids:[]},bestg:{match:0,express:0},prac:0,miss:{},err:[],texts:[],exams:{},lvl:''});
let S=mk();
try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(mk(),JSON.parse(raw))}catch(e){}
S.unlocked=openLv(S.unlocked);
let NEEDROW=false,CLOUD=false,sb=null,sbA=null,UID=null,SONGS=[],DRAW=[],pend=[],syncT=null,errShown=false;
let COINMARK=0,view='home',V={},onbGoal=GOALS[0],KT=null,TOK=0;
const cfgOK=()=>!!(CFG.SUPABASE_URL&&CFG.SUPABASE_KEY&&!/ВАШ/.test(CFG.SUPABASE_URL+CFG.SUPABASE_KEY)&&window.supabase);

function store(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}}
function save(){const ok=store();if(CLOUD){clearTimeout(syncT);syncT=setTimeout(sync,1500)}return ok}
const sumCups=()=>Object.values(S.cups).reduce((a,b)=>a+b,0);
const cupsToday=()=>S.cups[today()]||0;
const curStreak=()=>{if(!S.last)return 0;const g=dnum(today())-dnum(S.last);return g<=1||g-1<=(S.freeze||0)?S.streak:0};
const weekKey=()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return fmt(d)};
const weekCups=()=>{const k=weekKey();return Object.entries(S.cups).filter(([d])=>d>=k).reduce((a,[,n])=>a+n,0)};
function bump(k,n){const t=today();if(!S.day||S.day.d!==t)S.day={d:t,c:{}};S.day.c[k]=(S.day.c[k]||0)+(n||1)}
const qprog=q=>q.k==='cups'?cupsToday():(S.day&&S.day.d===today()?S.day.c[q.k]||0:0);
function todayQuests(){let x=dnum(today());const idx=[];while(idx.length<3){x=(x*1103515245+12345)%2147483648;const i=x%QUESTS.length;if(!idx.some(j=>QUESTS[j].k===QUESTS[i].k))idx.push(i)}return idx.map(i=>QUESTS[i])}
const acc=()=>S.total?Math.round(S.ok/S.total*100):0;
const topLevel=()=>LEVELS.filter(l=>S.unlocked.includes(l.id)).pop()||LEVELS[0];
/* район по умолчанию — самый дальний из открытых, где уже есть пройденные уроки */
const curLevel=()=>LEVELS.find(l=>l.id===S.lvl&&S.unlocked.includes(l.id))||LEVELS.filter(l=>S.unlocked.includes(l.id)&&Object.keys(S.done).some(d=>d.startsWith(l.id.toLowerCase()+'-'))).pop()||LEVELS[0];
const drawings=()=>CLOUD?DRAW:S.drawings;
const songs=()=>[DEMO_SONG].concat(CLOUD?SONGS:S.songs);
const drawImg=f=>{const d=drawings().filter(x=>x.fr===f).pop();return d?d.img:''};
const dueWords=()=>{const t=today();return Object.keys(S.words).filter(f=>S.words[f].due<=t)};
const dueErr=()=>{const t=today();return (S.err||[]).filter(e=>e.due<=t)};
/* Факт дня: сначала те, которых ещё нет в музее */
const factIdx=()=>{const t=today(),got=FACTS.findIndex((_,i)=>S.facts[i]===t);if(got>=0)return got;const left=FACTS.map((_,i)=>i).filter(i=>!S.facts[i]);return left.length?left[dnum(t)%left.length]:dnum(t)%FACTS.length};
function logAct(w){S.log.unshift({t:stampOf(new Date()),w});S.log=S.log.slice(0,60);pend.push(w)}
function addCup(w){const t=today();S.cups[t]=(S.cups[t]||0)+1;S.coins=(S.coins||0)+10;if(S.last!==t){const g=S.last?dnum(t)-dnum(S.last):0;if(g===1)S.streak++;else if(g>1&&(S.freeze||0)>=g-1){S.freeze-=g-1;S.streak++;toast('Заморозка сохранила вашу серию')}else S.streak=1;S.last=t}S.best=Math.max(S.best||0,S.streak);logAct(w);save()}
function addWord(fr,ru){if(fr&&!S.words[fr])S.words[fr]={ru:ru||'',int:0,due:today()}}

/* ================= Уроки: список и содержание по уровням ================= */
let IDX=null;const LV={},LVP={};
const getJSON=u=>fetch(u+'?v='+encodeURIComponent(BUILD)).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
async function loadIndex(){if(IDX)return IDX;IDX=await getJSON('lessons/index.json');IDX.by={};IDX.chapters.forEach(c=>c.l.forEach((x,i)=>{IDX.by[x[0]]={id:x[0],type:x[1],fr:x[2],ru:x[3],goal:x[4],ready:x[5],lvl:c.lvl,ch:c.ch,n:i+1,place:c.place,theme:c.ru}}));return IDX}
function loadLevel(lv){if(LV[lv])return Promise.resolve(LV[lv]);if(!LVP[lv])LVP[lv]=(IDX&&IDX.files.includes(lv)?getJSON(`lessons/${lv.toLowerCase()}.json`):Promise.resolve({lessons:{}})).then(d=>{const m=d.lessons||{};LEGACY.filter(l=>l.lvl===lv&&!m[l.id]).forEach(l=>{m[l.id]=legacyLesson(l)});LV[lv]=m;LV[lv+'-exam']=d.exam||null;return m}).catch(e=>{delete LVP[lv];throw e});return LVP[lv]}
const lessonsOf=lv=>IDX?IDX.chapters.filter(c=>c.lvl===lv).flatMap(c=>c.l.map(x=>IDX.by[x[0]])).filter(x=>x.ready):[];
const chaptersOf=lv=>IDX?IDX.chapters.filter(c=>c.lvl===lv):[];
const doneIn=lv=>lessonsOf(lv).filter(x=>S.done[x.id]!=null).length;
const nextLesson=lv=>lessonsOf(lv).find(x=>S.done[x.id]==null);
/* слова уровня: карточки новых уроков, которые уже загружены */
const wordCards=m=>uniqW(Object.values(m||{}).flatMap(L=>(L.new||[]).filter(c=>c[0]==='word').map(c=>[c[1],c[2],c[3],c[4],c[5]])));
function wordsOf(lvs){return uniqW(lvs.flatMap(l=>wordCards(LV[l])))}

/* ================= Облако (Supabase) ================= */
function cloudState(){const c=Object.assign({},S);delete c.drawings;delete c.songs;delete c.log;c.texts=(S.texts||[]).filter(t=>!t.sent);return c}
function stats(){const tu=TG&&TG.initDataUnsafe&&TG.initDataUnsafe.user;return{name:S.name||null,goal:S.goal||null,state:cloudState(),level:topLevel().id,cups_total:sumCups(),streak:curStreak(),lessons_done:Object.keys(S.done).length,words:Object.keys(S.words).length,accuracy:acc(),last_active:S.last||null,coins:S.coins||0,week_key:weekKey(),week_cups:weekCups(),tg_id:tu?tu.id:null,username:tu&&tu.username||null}}
async function sync(){
  if(!CLOUD)return;
  if(NEEDROW){if(!S.name)return;const ins=await sb.from('students').insert(Object.assign({id:UID},stats()));if(ins.error){if(!errShown){errShown=true;toast('Не удалось сохранить в облако — попробуем ещё раз')}return}NEEDROW=false}
  const acts=pend.splice(0);
  const r=await sb.from('students').update(stats()).eq('id',UID);
  if(r.error){pend=acts.concat(pend);if(!errShown){errShown=true;toast('Не удалось сохранить в облако — попробуем ещё раз')}return}
  if(acts.length){const a=await sb.from('activity').insert(acts.map(w=>({what:String(w).slice(0,200)})));if(a.error)pend=acts.concat(pend)}
  await sendTexts();
}
/* тексты учеников: сначала на телефоне, потом в облаке */
async function sendTexts(){const w=(S.texts||[]).filter(t=>!t.sent&&!t.draft);if(!CLOUD||NEEDROW||!w.length)return;const r=await sb.from('writings').insert(w.map(t=>({lesson_id:t.id,title:t.title,body:t.body,words:t.words,score:t.score})));if(!r.error){w.forEach(t=>{t.sent=1});store()}}
/* Пока облако было недоступно, прогресс копился на телефоне: объединяем, а не затираем */
function mergeState(c,l){
  const n=x=>x&&typeof x==='object'?x:{},sum=o=>Object.values(n(o)).reduce((a,b)=>a+(Number(b)||0),0);
  const cloudNewer=(c.total||0)>(l.total||0)||sum(c.cups)>sum(l.cups),nw=cloudNewer?c:l,od=cloudNewer?l:c;
  const mx=k=>{const o=Object.assign({},n(od[k]));Object.entries(n(nw[k])).forEach(([x,v])=>{o[x]=o[x]==null?v:Math.max(o[x],v)});return o},un=k=>Object.assign({},n(od[k]),n(nw[k]));
  const tx=(l.texts||[]).concat((c.texts||[]).filter(t=>!(l.texts||[]).some(x=>x.at===t.at)));
  return Object.assign({},od,nw,{done:mx('done'),cups:mx('cups'),words:un('words'),scenes:un('scenes'),radio:un('radio'),sung:un('sung'),facts:un('facts'),exams:un('exams'),owned:uniq((od.owned||[]).concat(nw.owned||[])),best:Math.max(c.best||0,l.best||0),texts:tx});
}
async function connect(){
  try{
    await sbReady();if(!cfgOK())throw new Error('Supabase не загрузился');
    sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_KEY,{auth:{storageKey:'pc-student'}});
    let {data:{session}}=await sb.auth.getSession();
    if(!session){const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;session=r.data.session}
    UID=session.user.id;
    let {data:row,error}=await sb.from('students').select('*').eq('id',UID).maybeSingle();
    if(error)throw error;
    if(!row&&!S.name){NEEDROW=true;row={unlocked:[BASE]}}
    else if(!row){const r=await sb.from('students').insert(Object.assign({id:UID},stats())).select().single();if(r.error)throw r.error;row=r.data}
    else if(row.state&&Object.keys(row.state).length){const keep={sound:S.sound,vib:S.vib,theme:S.theme};S=Object.assign(mk(),mergeState(row.state,S),keep)}
    S.unlocked=openLv(row.unlocked);
    const sg=await sb.from('songs').select('*').order('created_at');SONGS=sg.data||[];
    const dr=await sb.from('drawings').select('id,fr,ru,img,created_at').eq('student_id',UID).order('created_at');DRAW=dr.data||[];
    if(S.drawings.length&&!NEEDROW){const up=await sb.from('drawings').insert(S.drawings.map(d=>({fr:d.fr,ru:d.ru,img:d.img}))).select('id,fr,ru,img,created_at');if(!up.error){DRAW=DRAW.concat(up.data||[]);S.drawings=[]}}
    CLOUD=true;save();
  }catch(e){console.warn(e);toast('Нет связи с сервером. Прогресс пока сохраняется на этом устройстве')}
}

/* ================= Голос ================= */
let VOICE=null;
function pickVoice(){const vs=speechSynthesis.getVoices();VOICE=vs.find(v=>/fr[-_]FR/i.test(v.lang))||vs.find(v=>/^fr/i.test(v.lang))||null}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
/* Записи: audio/<хеш>.mp3 — женский голос siwis, audio/m/<хеш>.mp3 — мужской. Нет файла — читает голос телефона */
const ahash=t=>{t=String(t).normalize('NFC').replace(/\u00a0/g,' ').trim();let h=0x811c9dc5;for(const ch of t){h^=ch.codePointAt(0);h=Math.imul(h,0x01000193)>>>0}return ('0000000'+h.toString(16)).slice(-8)};
const apath=(t,v)=>'audio/'+(v==='m'?'m/':'')+ahash(t)+'.mp3';
const AU=new Audio();AU.preload='auto';let AUH=null;
function ttsSpeak(text,r,h){if(!('speechSynthesis' in window)){if(h.onend)setTimeout(h.onend,600);return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='fr-FR';if(VOICE)u.voice=VOICE;u.rate=0.9*(r||1);let fin=false;const end=()=>{if(fin)return;fin=true;if(AUH===h){AUH=null;if(h.onend)h.onend()}};u.onend=end;u.onerror=end;setTimeout(end,1500+text.length*110/(r||1));speechSynthesis.speak(u)}
function stopAudio(){AUH=null;try{AU.pause()}catch(e){}if('speechSynthesis' in window)speechSynthesis.cancel()}
function speak(text,r,v){stopAudio();const h={onend:null};AUH=h;let fell=false;const fall=()=>{if(fell||AUH!==h)return;fell=true;ttsSpeak(text,r,h)};
  AU.onended=()=>{if(AUH===h){AUH=null;if(h.onend)h.onend()}};AU.onerror=fall;AU.src=apath(text,v);AU.defaultPlaybackRate=r||1;AU.playbackRate=r||1;try{AU.preservesPitch=true}catch(e){}
  try{const pr=AU.play();if(pr&&pr.catch)pr.catch(e=>{if(e&&(e.name==='AbortError'||e.name==='NotAllowedError'))return;fall()})}catch(e){fall()}return h}
const preload=list=>list.slice(0,6).forEach(([t,v])=>{try{fetch(apath(t,v)).catch(()=>{})}catch(e){}});
const prate=()=>({'1':1,'0.75':0.78,'0.5':0.65})[String(S.speed)]||1;
/* последовательно читает реплики: lines=[[текст, голос]], cb(i) перед каждой, end() в конце */
function playLines(lines,from,cb,end,gap){const my=++TOK;const step=i=>{if(my!==TOK)return;if(i>=lines.length){end&&end();return}cb&&cb(i);const h=speak(lines[i][0],prate(),lines[i][1]);h.onend=()=>{if(my===TOK)setTimeout(()=>step(i+1),gap||320)};if(lines[i+1])preload([lines[i+1]])};step(from||0);return my}
function stopSeq(){TOK++;stopAudio();if(V)V.playing=false}

/* ================= Звуки кафе и вибрация ================= */
let AC=null;const ac=()=>{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC};
function tone(f,t0,d,g,type,f2){const c=ac(),t=c.currentTime+t0,o=c.createOscillator(),a=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.004);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(c.destination);o.start(t);o.stop(t+d+.02)}
function noise(t0,d,g,f,q,type){const c=ac(),t=c.currentTime+t0,n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource(),fl=c.createBiquadFilter(),a=c.createGain();s.buffer=b;fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q||1;a.gain.value=g;s.connect(fl).connect(a).connect(c.destination);s.start(t)}
const SFX={
  /* фарфор: чашка о блюдце */
  ok(){[[2093,.09],[3136,.05],[4710,.03],[5920,.015]].forEach(([f,g])=>tone(f,0,.5,g));[[2637,.08],[3951,.045],[5920,.02]].forEach(([f,g])=>tone(f,.09,.7,g))},
  no(){tone(196,0,.18,.11,'triangle',150);tone(147,.11,.26,.1,'triangle',110);noise(0,.05,.05,500)},
  tap(){tone(1760,0,.07,.022);noise(0,.02,.02,3200,2)},
  /* штамп: глухой удар и бумага */
  stamp(){tone(110,0,.22,.35,'sine',48);noise(0,.09,.3,420,.8,'lowpass');noise(.13,.12,.05,2600,.7)},
  bell(){[[1568,.06],[2349,.04],[3136,.03]].forEach(([f,g])=>{tone(f,0,1.1,g);tone(f*1.006,.16,1.2,g*.7)})},
  coin(){tone(2489,0,.09,.05);tone(3322,.06,.32,.05)},
  page(){noise(0,.18,.06,1900,.6);noise(.06,.16,.05,3400,.8)}};
function sfx(k){if(!S.sound)return;try{SFX[k]&&SFX[k]()}catch(e){}}
const ding=ok=>sfx(ok?'ok':'no');
function hap(k){if(S.vib===false)return;try{if(TG&&TG.HapticFeedback){const H=TG.HapticFeedback;if(k==='ok')H.notificationOccurred('success');else if(k==='no')H.notificationOccurred('error');else if(k==='heavy')H.impactOccurred('heavy');else if(k==='sel')H.selectionChanged();else H.impactOccurred('light')}else if(navigator.vibrate)navigator.vibrate(k==='no'?[30,40,30]:k==='heavy'?35:k==='ok'?18:8)}catch(e){}}

let toastT;function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.hidden=false;t.classList.remove('in');void t.offsetWidth;t.classList.add('in');clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},3000)}
const reduced=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const isNight=()=>document.documentElement.classList.contains('night');
/* иллюстрации живут в отдельных файлах (art, people, paris): нет файла или рисунок сломался — экран всё равно работает */
const ill=(path,...a)=>{try{const[o,f]=path.split('.'),g=window[o];return g&&g[f]?g[f](...a)||'':''}catch(e){console.warn(path,e);return''}};
