// Приводит файлы уроков к одному виду (одно задание — одна строка) и вставляет уроки из файлов вида 90-*.json на место по плану.
// node tools/fmt.mjs a2
import fs from 'fs';
const lv=process.argv[2],d=`src/${lv}`,plan=JSON.parse(fs.readFileSync('src/plan.json','utf8')).filter(x=>x.lvl===lv.toUpperCase()),pos=new Map(plan.map((x,i)=>[x.id,i])),J=x=>JSON.stringify(x);
const list=a=>'[\n'+a.map(x=>'  '+J(x)).join(',\n')+'\n ]';
const les=l=>{const o=[];for(const k of Object.keys(l)){const v=l[k];if(k==='id'||k==='type'||k==='goal'||typeof v==='string')o.push(`${J(k)}:${J(v)}`);else if(['new','tasks','audio'].includes(k)&&Array.isArray(v))o.push(`\n ${J(k)}:${list(v)}`);else if(v&&Array.isArray(v.lines))o.push(`\n ${J(k)}:{${Object.keys(v).map(q=>`${J(q)}:${q==='lines'?list(v[q]):J(v[q])}`).join(',')}}`);else o.push(`\n ${J(k)}:${J(v)}`)}return '{'+o.join(',')+'}'};
const F=fs.readdirSync(d).filter(f=>f.endsWith('.json')).sort(),all=new Map();for(const f of F)for(const l of JSON.parse(fs.readFileSync(`${d}/${f}`,'utf8'))){if(all.has(l.id))console.log('повтор id',l.id);all.set(l.id,l)}
const by={};for(const p of plan)if(all.has(p.id))(by[p.ch]=by[p.ch]||[]).push(all.get(p.id));
for(const id of all.keys())if(!pos.has(id))console.log('нет в плане',id);
for(const c of Object.keys(by))fs.writeFileSync(`${d}/${String(c).padStart(2,'0')}.json`,'[\n'+by[c].map(les).join(',\n')+'\n]\n');
for(const f of F)if(/^9\d-/.test(f))fs.rmSync(`${d}/${f}`);
console.log(lv,'уроков',all.size,'глав',Object.keys(by).length);
