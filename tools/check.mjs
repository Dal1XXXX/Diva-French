// node tools/check.mjs src/a1/01.json …   — проверка уроков в авторском формате
import fs from 'fs';import{parseImg,SMOOD,PEOPLE,OBJ,BG}from'./spec.mjs';
const plan=new Map(JSON.parse(fs.readFileSync('src/plan.json','utf8')).map(x=>[x.id,x]));
const CY=/[а-яё]/i,LA=/[a-zà-ÿœæ]/i,words=s=>String(s).split(/\s+/).filter(w=>LA.test(w)||/\d/.test(w)),tok=s=>String(s).replace(/[.,!?;:«»"…]/g,' ').trim().split(/\s+/);
const LIM={A1:{aud:[45,95],txt:[55,130],dict:8,wmin:15},A2:{aud:[80,170],txt:[110,220],dict:10,wmin:35},B1:{aud:[140,280],txt:[180,340],dict:13,wmin:70},B2:{aud:[200,380],txt:[260,480],dict:16,wmin:120},C1:{aud:[260,480],txt:[350,650],dict:18,wmin:160},C2:{aud:[330,600],txt:[420,800],dict:20,wmin:180}};
export function checkLesson(L,all){
  const E=[],W=[],e=m=>E.push(m),w=m=>W.push(m),P=plan.get(L.id);if(!P)return{E:['id нет в плане: '+L.id],W};
  if(L.type!==P.type)e(`type ${L.type}, в плане ${P.type}`);if(!L.goal)e('нет goal');const lim=LIM[P.lvl];
  const fr=(s,m)=>{if(typeof s!=='string'||!s.trim())return e('пустая фраза: '+m);if(CY.test(s))e('кириллица во французском: '+s);if(/[’‘]/.test(s))e('кривой апостроф: '+s);if(/\S[!?:;»]/.test(s.replace(/\d:\d/g,''))||/«\S/.test(s))e('нет пробела перед знаком: '+s);if(/  /.test(s))e('двойной пробел: '+s)};
  const ru=(s,m)=>{if(typeof s!=='string'||!s.trim())return e('пустой перевод: '+m);if(!CY.test(s)&&!/^[\d\s:.,–€%-]+$/.test(s))e('перевод не по-русски: '+s)};
  const N=L.new||[];const rules=N.filter(c=>c[0]==='rule'),wc=N.filter(c=>c[0]==='word');
  N.forEach(c=>{if(c[0]==='rule'){if(!c[1]||!c[2]||!Array.isArray(c[3])||c[3].length<2)e('rule неполная: '+c[1]);else{c[3].forEach(x=>{if(!Array.isArray(x)||x.length!==2||!x[0]||!x[1])e('rule: пример '+JSON.stringify(x))});if(c[2].length>330)w('длинное правило: '+c[1])}}
    else if(c[0]==='word'){fr(c[1],'word');ru(c[2],c[1]);fr(c[3],'пример к '+c[1]);ru(c[4],'пример к '+c[1]);if(c[5]&&!OBJ.includes(c[5]))e('нет картинки '+c[5])}else e('неизвестная карточка '+c[0])});
  if(P.type==='grammar'&&!rules.length)e('grammar без rule');if(P.type==='words'&&(wc.length<6||wc.length>10))e('words: карточек '+wc.length+', нужно 6–10');if(!['grammar','words'].includes(P.type)&&wc.length<3)e('мало карточек word: '+wc.length);
  const A=L.tasks||[];if(A.length<10||A.length>14)e('заданий '+A.length+', нужно 10–14');const types=new Set(),texts=new Map();let at=0;
  const opts=(o,m)=>{if(!Array.isArray(o)||o.length<3||o.length>4)return e('вариантов нужно 3–4: '+m);const n=o.map(x=>String(x).trim().toLowerCase());if(n.some(x=>!x))e('пустой вариант: '+m);if(new Set(n).size!==n.length)e('одинаковые варианты: '+m);const l=o.map(x=>String(x).length);if(l[0]>22&&l[0]>1.8*Math.max(...l.slice(1)))w('верный вариант заметно длиннее: '+m)};
  const why=(s,m)=>{if(typeof s!=='string'||s.trim().length<8)e('нет объяснения: '+m);else{if(!CY.test(s))e('объяснение не по-русски: '+m);if(s.length>170)w('длинное объяснение: '+s.slice(0,50))}};
  A.forEach((t,i)=>{const raw=String(t[0]),k=raw.replace('@',''),m=`№${i+1} ${raw}: ${JSON.stringify(t[1]).slice(0,60)}`;types.add(k);if(raw[0]==='@'){at++;if(!L.audio&&!L.text&&!L.scene&&!L.yt)e('@ без текста: '+m)}
    const key=JSON.stringify([k,t[1]]).toLowerCase();if(texts.has(key))e('повтор задания: '+m);texts.set(key,1);
    if(k==='pick'){const q=t[1];if(!q)return e('нет вопроса '+m);if(LA.test(q)&&!CY.test(q)){fr(q,m);if(!t[2])w('вопрос без перевода: '+m)}if((q.match(/___/g)||[]).length>1)e('больше одного ___: '+m);if(/_/.test(q.replace('___','')))e('пропуск пишется ___: '+m);opts(t[3],m);why(t[4],m)}
    else if(k==='pairs'){const p=t[1];if(!Array.isArray(p)||p.length<4||p.length>6)return e('пар нужно 4–6: '+m);p.forEach(x=>{if(!Array.isArray(x)||x.length!==2||!x[0]||!x[1])e('пара: '+JSON.stringify(x))});[0,1].forEach(j=>{const a=p.map(x=>String(x[j]).toLowerCase());if(new Set(a).size!==a.length)e('повтор в парах: '+m)})}
    else if(k==='listen'){fr(t[1],m);ru(t[2],m);opts(t[3],m);why(t[4],m)}
    else if(k==='dict'){fr(t[1],m);ru(t[2],m);why(t[3],m);if(words(t[1]).length>lim.dict)w('длинный диктант: '+t[1])}
    else if(k==='gap'){const b=(t[1].match(/\{[^{}]+\}/g)||[]).map(x=>x.slice(1,-1));if(b.length<1||b.length>4)e('пропусков '+b.length+': '+m);fr(t[1].replace(/[{}]/g,''),m);ru(t[2],m);if(!Array.isArray(t[3])||t[3].length<1)e('нет лишних слов: '+m);else{const low=b.map(x=>x.toLowerCase());t[3].forEach(x=>{if(low.includes(String(x).toLowerCase()))e('лишнее слово совпало с ответом: '+m)})}why(t[4],m)}
    else if(k==='build'){fr(t[1],m);ru(t[2],m);const n=tok(t[1]);if(n.length<3||n.length>12)e('в сборке слов '+n.length+': '+m);(t[3]||[]).forEach(x=>{if(/\s/.test(x))e('лишнее слово с пробелом: '+m);if(n.map(y=>y.toLowerCase()).includes(String(x).toLowerCase()))e('лишнее слово есть во фразе: '+m)});why(t[4],m)}
    else if(k==='conj'){if(!t[1]||!t[2])e('conj: глагол и время '+m);if(!Array.isArray(t[3])||t[3].length<3||t[3].length>6)return e('conj: форм '+m);t[3].forEach(x=>{if(!Array.isArray(x)||x.length!==2||!x[0]||!x[1])e('conj форма '+JSON.stringify(x))});why(t[4],m)}
    else if(k==='fix'){fr(t[1],m);const n=tok(t[1]),c=n.filter(x=>x===t[2]).length;if(c!==1)e(`неверное слово «${t[2]}» встречается ${c} раз: ${m}`);if(!t[3]||t[3]===t[2])e('fix: замена '+m);ru(t[4],m);why(t[5],m)}
    else if(k==='tr'){ru(t[1],m);if(!Array.isArray(t[2])||!t[2].length)return e('tr: нет вариантов '+m);t[2].forEach(x=>fr(x,m));why(t[3],m)}
    else if(k==='tf'){if(!t[1])e('tf пусто '+m);if(typeof t[2]!=='boolean')e('tf: нужен true/false '+m);why(t[3],m)}
    else if(k==='order'){if(!Array.isArray(t[1])||t[1].length<3||t[1].length>6)return e('order: пунктов '+m);if(new Set(t[1]).size!==t[1].length)e('order: повтор '+m);why(t[2],m)}
    else if(k==='img'){const p=parseImg(t[1]);if(typeof p==='string')e('картинка: '+p+' — '+m);if(!t[2])e('img без вопроса '+m);opts(t[3],m);why(t[4],m)}
    else if(k==='say'){fr(t[1],m);ru(t[2],m)}
    else e('неизвестный тип '+m)});
  if(types.size<6)e('разных типов '+types.size+', нужно не меньше 6');A.forEach((t,i)=>{if(i>1&&String(t[0]).replace('@','')===String(A[i-1][0]).replace('@','')&&String(t[0]).replace('@','')===String(A[i-2][0]).replace('@','')&&t[0]!=='say')w('три одинаковых типа подряд с №'+(i-1))});
  if(P.type==='listen'){if(!L.audio)e('нет audio');else{L.audio.forEach(x=>{if(!['f','m'].includes(x[0]))e('голос f/m: '+x);fr(x[1],'audio');ru(x[2],x[1])});const n=L.audio.reduce((a,x)=>a+words(x[1]).length,0);if(n<lim.aud[0])e(`audio ${n} слов, нужно от ${lim.aud[0]}`);if(n>lim.aud[1])w(`audio ${n} слов, желательно до ${lim.aud[1]}`)}}
  if(P.type==='read'){if(!L.text||!L.text.lines||!L.text.title)e('нет text');else{L.text.lines.forEach(x=>{fr(x[0],'text');ru(x[1],x[0])});const n=L.text.lines.reduce((a,x)=>a+words(x[0]).length,0);if(n<lim.txt[0])e(`текст ${n} слов, нужно от ${lim.txt[0]}`);if(n>lim.txt[1])w(`текст ${n} слов`)}}
  if(P.type==='video'&&!L.yt){const S=L.scene;if(!S)e('нет scene');else{if(!BG.includes(S.bg))e('фон '+S.bg);if(!Array.isArray(S.cast)||S.cast.length>3||S.cast.some(c=>!PEOPLE.includes(c)&&c!=='colette'))e('cast '+S.cast);if(S.lines.length<7||S.lines.length>18)e('реплик '+S.lines.length);S.lines.forEach(x=>{if(!S.cast.includes(x[0]))e('нет героя '+x[0]);fr(x[1],'scene');ru(x[2],x[1]);if(x[3]&&!SMOOD.includes(x[3]))e('настроение '+x[3]);if(x[4]&&!/^(entre|sort|[+-].+)$/.test(x[4]))e('действие '+x[4]);if(x[4]&&/^[+-]/.test(x[4])&&!OBJ.includes(x[4].slice(1)))e('нет предмета '+x[4])})}}
  if(['listen','read','video'].includes(P.type)&&at<(L.yt?2:5))e('заданий с @ '+at+', нужно от '+(L.yt?2:5));
  if(P.type==='talk'){const s=A.filter(t=>t[0]==='say').length;if(s<4||s>6)e('say '+s+', нужно 4–6')}
  if(P.type==='write'){const c=L.compose;if(!c)e('нет compose');else{if(!c.task||!c.model||!c.modelRu||!Array.isArray(c.check)||c.check.length<3||!Array.isArray(c.self)||c.self.length<3)e('compose неполный');else{fr(c.model,'model');ru(c.modelRu,'modelRu');const n=words(c.model).length,mt=c.model.toLowerCase();if(c.min<lim.wmin)e('min меньше '+lim.wmin);if(n<c.min)e(`образец ${n} слов меньше min ${c.min}`);c.check.forEach(x=>{if(!Array.isArray(x)||!Array.isArray(x[1])||!x[1].some(y=>mt.includes(String(y).toLowerCase())))e('образец не проходит пункт «'+x[0]+'»')})}}}
  // фразы, повторяющиеся между уроками
  if(all)for(const t of A){const k=String(t[0]).replace('@',''),s=k==='tr'?t[2][0]:['dict','build','listen','say'].includes(k)?t[1]:null;if(s){const z=s.toLowerCase();if(all.has(z)&&all.get(z)!==L.id&&words(s).length>3)w(`фраза уже есть в ${all.get(z)}: ${s}`);else all.set(z,L.id)}}
  return{E,W};
}
const files=process.argv.slice(2);if(files.length){let ne=0,nw=0,n=0;const all=new Map();
  for(const f of files){let D;try{D=JSON.parse(fs.readFileSync(f,'utf8'))}catch(x){console.log(f,'ERR не читается JSON:',x.message);process.exitCode=1;ne++;continue}
    const m=f.match(/([abc]\d)\/(\d+)\.json$/i);if(m){const need=[...plan.values()].filter(p=>p.lvl===m[1].toUpperCase()&&p.ch===+m[2]).map(p=>p.id),have=D.map(x=>x.id);const miss=need.filter(x=>!have.includes(x));if(miss.length){console.log(f,'ERR нет уроков:',miss.join(', '));ne++}}
    for(const L of D){n++;const{E,W}=checkLesson(L,all);E.forEach(x=>console.log(L.id,'ERR',x));W.forEach(x=>console.log(L.id,'WARN',x));ne+=E.length;nw+=W.length}}
  console.log(`уроков ${n}, ошибок ${ne}, предупреждений ${nw}`);if(ne)process.exitCode=1}
