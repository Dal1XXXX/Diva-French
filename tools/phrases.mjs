// Собирает все фразы, которые приложение читает вслух: [текст, голос f|m]. Вывод — JSON в stdout.
// Правила те же, что у TASKS[..].say/auto, STEP и mediaLines в js/player.js.
import fs from 'fs';import vm from 'vm';
const isFr=s=>/[a-zà-ÿœæ]/i.test(s)&&!/[а-яё]/i.test(s),elide=s=>s.replace(/(['’]) (?=\S)/g,'$1'),strip=w=>w.replace(/^[«"(]+/,'').replace(/[.,!?;:»")…]+$/,'');
const MALE='hugo paul karim blanc louis homme garcon grand-pere serveur'.split(' '),vo=k=>MALE.includes(k)?'m':'f';
const out=new Map(),add=(t,v='f')=>{if(typeof t!=='string')return;t=t.normalize('NFC').trim();if(t&&isFr(t))out.set(v+'|'+t,[t,v])};
function task(t){const k=String(t[0]).replace('@','');
  if(k==='pick'){const q=t[1],o=t[3][0];if(q.includes('___')){if(isFr(q))add(elide(q.replace('___',o)))}else if(isFr(q))add(q);else add(o)}
  else if(k==='img')add(t[3][0]);else if(['listen','tf','dict','build','say'].includes(k))add(t[1]);
  else if(k==='gap')add(t[1].replace(/[{}]/g,''));else if(k==='tr')add(t[2][0]);else if(k==='pairs')t[1].forEach(p=>add(p[0]));
  else if(k==='fix')add(elide(t[1].split(/(\s+)/).map(w=>strip(w)===t[2]?w.replace(t[2],t[3]):w).join('')))}
function doc(L){(L.new||[]).forEach(c=>{if(c[0]==='rule')c[3].forEach(e=>add(e[0]));else{add(c[1]);add(c[3])}});(L.tasks||[]).forEach(task);
  (L.audio||[]).forEach(x=>add(x[1],x[0]));if(L.text)L.text.lines.forEach(x=>add(x[0]));if(L.scene)L.scene.lines.forEach(x=>add(x[1],vo(x[0])));
  if(L.speak)JSON.stringify(L.speak,(k,v)=>{if(typeof v==='string')add(v);return v})}
for(const lv of ['a2','b1','b2','c1','c2']){const d=`src/${lv}`;
  if(fs.existsSync(d))for(const f of fs.readdirSync(d).sort())if(f.endsWith('.json')){let J;try{J=JSON.parse(fs.readFileSync(`${d}/${f}`,'utf8'))}catch(e){continue}J.forEach(doc)}
  if(fs.existsSync(`src/${lv}-exam.json`)){try{JSON.parse(fs.readFileSync(`src/${lv}-exam.json`,'utf8')).parts.forEach(p=>p.blocks.forEach(doc))}catch(e){}}}
// прежнее содержание: сцены (мужские роли — мужским голосом), истории, факты, реплики Колетт, песня, первые уроки
const c={};vm.createContext(c);vm.runInContext(fs.readFileSync('js/content.js','utf8').replace(/^window\..*$/gm,'')+`;this.X={SCENES,STORIES,FACTS,DEMO_SONG,BARISTA,GL,LEGACY}`,Object.assign(c,{window:{}}));const X=c.X;
const m=fs.readFileSync('js/views.js','utf8').match(/const CAST=(\{.*?\});/s),CAST=m?new Function('return '+m[1])():{};
X.SCENES.forEach(s=>s.lines.forEach(l=>{add(l[0]);add(l[0],vo(CAST[l[2]]||'femme'))}));X.STORIES.forEach(s=>s.lines.forEach(l=>add(l[0])));X.FACTS.forEach(f=>add(f.fr));X.DEMO_SONG.lines.forEach(l=>add(l.fr));Object.keys(X.GL).forEach(k=>add(k));

JSON.stringify(X.BARISTA,(k,v)=>{if(typeof v==='string')add(v);return v});
X.LEGACY.filter(l=>l.lvl!=='A1').forEach(l=>{l.words.forEach(w=>add(w[0]));(l.tip?l.tip.ex:[]).forEach(e=>add(e[0]));(l.sent||[]).forEach(s=>add(s[0]));(l.fill||[]).forEach(f=>add(elide(f.q.replace('___',f.a))))});
process.stdout.write(JSON.stringify([...out.values()]));
