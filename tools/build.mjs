// node tools/build.mjs — собирает lessons/index.json и lessons/<уровень>.json, проверяет уроки, ставит новый BUILD в index.html
// Урок «готов», если он есть в src/<уровень>/NN.json и tools/check.mjs не нашёл в нём ошибок.
// Для пробы: SRC=/tmp/уроки OUT=/tmp/куда node tools/build.mjs — index.html тогда не меняется.
import fs from 'fs';import path from 'path';import crypto from 'crypto';import{fileURLToPath}from'url';
process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)),'..'));
const{checkLesson}=await import('./check.mjs');
const SRC=process.env.SRC||'src',OUT=process.env.OUT||'lessons',read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
/* уровни, которые есть в src, но не показываются в приложении */
const HIDDEN=['A1'],LV=['A1','A2','B1','B2','C1','C2'].filter(x=>!HIDDEN.includes(x)),plan=read('src/plan.json'),chapters=read('src/chapters.json');
const LEGACY=new Function(fs.readFileSync('js/content.js','utf8')+'\nreturn LEGACY')();
/* пока у уровня нет плана, его первые уроки живут на временных улицах — по пять-шесть на улицу */
const STREETS={
 A2:[['Place des Vosges','Что было вчера'],['Rue des Rosiers','Планы и люди'],['Rue de Bretagne','Дом и здоровье'],['Marché des Enfants-Rouges','Покупки и праздники']],
 B1:[['Rue Mouffetard','Мнения и споры'],['Place de la Contrescarpe','Чувства и учёба'],['Rue de la Huchette','Мир вокруг'],['Jardin des Plantes','Истории и встречи']],
 B2:[['Place Saint-Sulpice','Точность мысли'],['Rue de Buci','Кино, город, оттенки'],['Boulevard Saint-Germain','Живая речь и стиль']],
 C1:[['Quai de Bourbon','Тон и мысль'],['Rue Saint-Louis-en-l\'Île','Память и образы'],['Quai d\'Orléans','Письмо и порядок слов']],
 C2:[['Place de l\'Opéra','Тонкости книжного языка'],['Rue de la Paix','Речь и мысль']]};
fs.mkdirSync(OUT,{recursive:true});
const index={files:[],chapters:[]},all=new Map(),bad=[];let ready=0,total=0,extra=0;const line=[];
for(const lv of LV){
  const P=plan.filter(x=>x.lvl===lv),dir=`${SRC}/${lv.toLowerCase()}`,have={},exam=`${SRC}/${lv.toLowerCase()}-exam.json`;
  if(fs.existsSync(dir))for(const f of fs.readdirSync(dir).filter(x=>/^\d+\.json$/.test(x)).sort()){let D;try{D=read(`${dir}/${f}`)}catch(e){bad.push(`${dir}/${f}: не читается JSON — ${e.message}`);continue}
    for(const L of D){if(!P.some(p=>p.id===L.id)){bad.push(`${f}: ${L.id} нет в плане`);continue}let r;try{r=checkLesson(L,all)}catch(e){r={E:['проверка упала: '+e.message]}}if(r.E.length)bad.push(`${L.id}: ${r.E[0]}${r.E.length>1?` (и ещё ${r.E.length-1})`:''}`);else have[L.id]=L}}
  const old=LEGACY.filter(l=>l.lvl===lv);let n=0;
  if(P.length){
    for(const c of chapters.filter(c=>c.lvl===lv))index.chapters.push({lvl:lv,ch:c.ch,place:c.place,ru:c.ru,l:P.filter(p=>p.ch===c.ch).map(p=>{const ok=!!have[p.id]||old.some(o=>o.id===p.id);if(ok)n++;return[p.id,p.type,p.fr,p.ru,p.goal,ok]})});
    total+=P.length;ready+=n;line.push(`${lv}: ${n} из ${P.length}`);
    // первые уроки, которых нет в плане, остаются достижимыми отдельной улицей
    const lost=old.filter(o=>!P.some(p=>p.id===o.id));if(lost.length){index.chapters.push(street(lv,90,'Bonus','Первые уроки',lost));extra+=lost.length}
  }else{const S=STREETS[lv],k=Math.ceil(old.length/S.length);S.forEach(([place,ru],i)=>{const part=old.slice(i*k,(i+1)*k);if(part.length)index.chapters.push(street(lv,i+1,place,ru,part))});extra+=old.length;line.push(`${lv}: плана нет, первых уроков ${old.length}`)}
  if(n||fs.existsSync(exam)){const data={lessons:have};if(fs.existsSync(exam))data.exam=read(exam);index.files.push(lv);fs.writeFileSync(`${OUT}/${lv.toLowerCase()}.json`,JSON.stringify(data));}
}
function street(lvl,ch,place,ru,L){return{lvl,ch,place,ru,l:L.map(l=>[l.id,l.tip?'grammar':'words',l.fr,l.ru,'',true])}}
fs.writeFileSync(`${OUT}/index.json`,JSON.stringify(index));
HIDDEN.forEach(l=>fs.rmSync(`${OUT}/${l.toLowerCase()}.json`,{force:true}));
if(OUT==='lessons'){
  const h=crypto.createHash('sha1');for(const d of ['js','css','lessons'])for(const f of fs.readdirSync(d).sort())h.update(fs.readFileSync(`${d}/${f}`));h.update(fs.readFileSync('config.js'));
  const t=new Date(Date.now()+5*36e5).toISOString(),B=t.slice(2,10).replace(/-/g,'')+'-'+t.slice(11,16).replace(':','')+'-'+h.digest('hex').slice(0,5),s=fs.readFileSync('index.html','utf8');
  fs.writeFileSync('index.html',s.replace(/window\.BUILD='[^']*'/,`window.BUILD='${B}'`).replace(/\?v=[\w-]+/g,'?v='+B));console.log('BUILD',B);
}
bad.forEach(x=>console.log('не готов —',x));
console.log(line.join(' | '));console.log(`готово по плану ${ready} из ${total}; первых уроков вне плана ${extra}; файлы: ${index.files.join(', ')||'нет'}`);
