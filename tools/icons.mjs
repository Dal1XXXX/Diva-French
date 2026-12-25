// Собирает css/icons.css из SVG Tabler (MIT): только те значки, что есть в приложении.
// npm pack @tabler/icons@3.19.0 && tar xzf tabler-icons-*.tgz  →  node tools/icons.mjs <папка package>
import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)),'..'));
const src=process.argv[2];if(!src||!fs.existsSync(src+'/icons/outline')){console.log('Укажите папку пакета @tabler/icons');process.exit(1)}
const LIST=`arrow-left arrow-back-up bike bolt book-2 books brand-youtube brush building-bank building-carousel building-store bulb cards certificate chart-bar check chevron-down chevron-right chevron-up clock coffee coin copy cup eraser feather file-text flame flower headphones infinity list-check lock map-2 message-circle microphone microphone-2 movie music pencil photo plant-2 player-pause player-play player-skip-back player-skip-forward player-stop refresh rotate rubber-stamp search snowflake sparkles square square-check texture trash trophy user volume walk x`.split(' ');
// заливка: у этих значков контур красивее закрашенным
const FILLED=new Set(['player-play','player-pause','player-stop','player-skip-back','player-skip-forward','flame','bolt']);
// проверка: каждое имя из кода есть в списке
const code=fs.readdirSync('js').filter(f=>f.endsWith('.js')&&!/^(art|people|paris)\.js$/.test(f)).map(f=>fs.readFileSync('js/'+f,'utf8')).join('\n');
const used=new Set([...code.matchAll(/ti\('([a-z0-9-]+)'\)/g)].map(m=>m[1]).concat([...code.matchAll(/\bi"?:["']([a-z0-9-]+)["']/g)].map(m=>m[1])));
const miss=[...used].filter(x=>!LIST.includes(x));if(miss.length){console.log('нет в списке:',miss.join(' '));process.exitCode=1}
let css=`/* Значки: Tabler Icons 3.19.0 (MIT, © Paweł Kuna), подмножество. Собрано tools/icons.mjs — руками не править */
.ti{display:inline-block;flex:none;width:1em;height:1em;vertical-align:-.14em;background:currentColor;-webkit-mask:var(--i) 50%/contain no-repeat;mask:var(--i) 50%/contain no-repeat}
`;
for(const n of LIST){const fill=FILLED.has(n)&&fs.existsSync(`${src}/icons/filled/${n}.svg`),s=fs.readFileSync(`${src}/icons/${fill?'filled':'outline'}/${n}.svg`,'utf8');
  const body=[...s.matchAll(/<(path|circle|rect|line|polyline)\b([^>]*?)\/?>/g)].filter(m=>!/stroke="none"/.test(m[2])||fill).map(m=>`<${m[1]}${m[2].replace(/\s+/g,' ').trimEnd()}/>`).join('').replace(/"/g,"'");
  const attr=fill?"fill='#000'":"fill='none' stroke='#000' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'";
  css+=`.ti-${n}{--i:url("data:image/svg+xml,${`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' ${attr}>${body}</svg>`.replace(/%/g,'%25').replace(/#/g,'%23').replace(/</g,'%3C').replace(/>/g,'%3E')}")}\n`}
fs.writeFileSync('css/icons.css',css);console.log('значков',LIST.length,'| css/icons.css',(css.length/1024).toFixed(1)+' КБ');
