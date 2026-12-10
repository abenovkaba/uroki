#!/usr/bin/env node
// Проверка генераторов «Повторение к МОДО»: ответ пересчитывается заново по тексту задачи.
// Запуск: node tools/check-modo-practice.js [прогонов]
const P=require('../4/modo/practice.js');
const RUNS=+process.argv[2]||20,bad=[],count={};
const num=s=>+String(s).replace(/\s/g,'');
const mins=s=>{const h=/(\d+) ч/.exec(s),m=/(\d+) мин/.exec(s);return(h?+h[1]*60:0)+(m?+m[1]:0)};
const MM={км:1000000,м:1000,см:10,мм:1},BACK={метров:'м',сантиметров:'см',миллиметров:'мм'};
function expect(t,q){
  let m;
  if(t==='p1'){m=/Сколько (\S+) в ([\d ]+) (км|м|см)\?/.exec(q);const u=BACK[m[1]];return{v:num(m[2])*MM[m[3]]/MM[u],read:o=>num(o.replace(/[^\d ]/g,''))}}
  if(t==='p2'){if((m=/Переведите (\d+) км\/ч в м\/мин/.exec(q)))return{v:+m[1]*1000/60,read:o=>num(o.replace(/м\/мин/,''))};
    m=/Переведите ([\d ]+) м\/мин в км\/ч/.exec(q);return{v:num(m[1])*60/1000,read:o=>num(o.replace(/км\/ч/,''))}}
  if(t==='p3'){
    if((m=/в 1\/(\d+) часа/.exec(q)))return{v:60/+m[1],read:mins};
    if(/\? минут$/.test(q))return{v:[...q.matchAll(/1\/(\d+) ч/g)].reduce((s,x)=>s+60/+x[1],0),read:mins};
    m=/^(.+?) \+ (.+?) − (.+?) = \?$/.exec(q);return{v:mins(m[1])+mins(m[2])-mins(m[3]),read:mins}}
  const time=[...q.matchAll(/(\d\d):(\d\d)/g)].map(x=>+x[1]*60+ +x[2]),x=+/Через (\d+) минут/.exec(q)[1],y=+/перерыв на (\d+) минут/.exec(q)[1];
  return{v:/не считая перерыва/.test(q)?time[1]-time[0]-y:time[1]-time[0]-x-y,read:mins};
}
for(let run=0;run<RUNS;run++)for(const t of P.ids){
  const list=P.items(t);if(list.length!==8)bad.push([t,'заданий '+list.length]);
  for(const o of list){
    const q=o.q,vals=Object.values(q.opts),e=expect(t,q.q);count[t]=(count[t]||0)+1;
    const err=w=>bad.push([t,w,q.q,vals.join(' | '),q.a]);
    if(vals.length!==4||new Set(vals).size!==4)err('не 4 разных варианта');
    if(!q.opts[q.a])err('нет верного');
    if(!Number.isInteger(e.v)||e.v<=0)err('ответ не целый: '+e.v);
    if(e.read(q.opts[q.a])!==e.v)err('верный вариант не совпал с пересчётом '+e.v);
    if(vals.filter(v=>e.read(v)===e.v).length!==1)err('верных по значению не один');
    if(vals.some(v=>/NaN|undefined|Infinity|\.|(^|\s)-/.test(v)))err('плохой вариант');
    if(t==='p3'&&/в 1\/\d+ часа/.test(q.q)&&vals.some(v=>!/^(30|20|15|12|10|6|5) мин$/.test(v)))err('вариант не доля часа');
    for(const c of q.cols)if((c.op===':'?c.a/c.b:c.a*c.b)!==c.c||!Number.isInteger(c.c))err('столбик не сходится');
    if(!q.why||!q.plan)err('нет подсказки или решения');
  }
}
// естествознание: вопросы и объяснения совпадают с набором, верный вариант остаётся верным после перемешивания
const SCI=require('../4/modo/science.js'),seen={};
for(let run=0;run<RUNS;run++)for(const t of SCI){
  const list=P.items(t.id);if(list.length!==t.questions.length)bad.push([t.id,'вопросов '+list.length]);
  for(const o of list){const x=t.questions.find(x=>x.q===o.q.q),right=x.options.filter(v=>v.ok);
    P.mix(o.q);const vals=Object.values(o.q.opts);seen[o.q.a]=(seen[o.q.a]||0)+1;
    if(right.length!==1||o.q.opts[o.q.a]!==right[0].t||o.q.why!==x.why||vals.length!==4||new Set(vals).size!==4||x.options.some(v=>!vals.includes(v.t)))bad.push([t.id,'не совпало с набором',x.q]);}
}
console.log('Естествознание, тем:',SCI.length,'вопросов:',SCI.reduce((n,t)=>n+t.questions.length,0),'позиция верного:',seen);
console.log('Прогонов:',RUNS,'заданий по темам:',count);
if(bad.length){console.log('ОШИБКИ:',bad.length);bad.slice(0,15).forEach(b=>console.log(b.join(' · ')));process.exit(1)}
console.log('Все проверки пройдены.');
