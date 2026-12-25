// Собирает src/plan.json и src/chapters.json из src/plan_*.txt и проверяет количество и повторы
import fs from 'fs';
const NEED={A1:[50,50,30,15,15,10,10],A2:[55,45,35,20,20,15,10],B1:[55,45,40,25,25,20,10],B2:[45,35,35,25,30,20,10],C1:[25,20,25,20,25,10,5],C2:[15,10,15,15,20,10,5]},T=['grammar','words','listen','read','write','video','talk'];
const plan=[],ch=[],err=[],seen=new Map(),ids=new Set();
for(const lv of Object.keys(NEED)){const f=`src/plan_${lv.toLowerCase()}.txt`;if(!fs.existsSync(f))continue;let c=0,n=0,area;
  for(const raw of fs.readFileSync(f,'utf8').split('\n')){const s=raw.trim();if(!s)continue;const p=(s[0]==='@'||s[0]==='#'?s.slice(1):s).split('|').map(x=>x.trim());
    if(s[0]==='@'){area={lvl:p[0],fr:p[1],ru:p[2]};continue}
    if(s[0]==='#'){c++;n=0;ch.push({lvl:lv,ch:c,place:p[0],ru:p[1],area:area.fr,areaRu:area.ru});continue}
    n++;const[type,fr,ru,goal,old]=p;const id=old||`${lv.toLowerCase()}-${String(c).padStart(2,'0')}-${String(n).padStart(2,'0')}`;
    if(!T.includes(type)||!fr||!ru||!goal)err.push(`${lv} гл.${c}: плохая строка: ${s}`);
    if(ids.has(id))err.push('повтор id '+id);ids.add(id);
    const k=fr.toLowerCase();if(seen.has(k))err.push(`повтор названия: ${fr} (${seen.get(k)} и ${id})`);seen.set(k,id);
    plan.push({id,lvl:lv,ch:c,type,fr,ru,goal})}
  const L=plan.filter(x=>x.lvl===lv),got=T.map(t=>L.filter(x=>x.type===t).length);
  console.log(lv,'уроков',L.length,'из',NEED[lv].reduce((a,b)=>a+b),'глав',c,'| '+T.map((t,i)=>`${t} ${got[i]}/${NEED[lv][i]}`).join(', '));
  got.forEach((g,i)=>{if(g!==NEED[lv][i])err.push(`${lv}: ${T[i]} ${g}, нужно ${NEED[lv][i]}`)});
}
fs.writeFileSync('src/plan.json','[\n'+plan.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');fs.writeFileSync('src/chapters.json','[\n'+ch.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
console.log('всего',plan.length);if(err.length){console.log(err.slice(0,40).join('\n'));process.exit(1)}
