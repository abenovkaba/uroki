/* «Повторение к МОДО»: темы-генераторы со свежими числами. Задачи свои, по типам из программы.
   MODO_PRACTICE.items(тема) — 8 заданий в формате МОДО-тренажёра (4 варианта, один верный).
   q.plan — первый шаг подсказки, q.why — решение по шагам, q.cols — действия, которые показать в столбик.
   Проверка генераторов: node tools/check-modo-practice.js */
(function(root){
"use strict";
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const F=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' '); // неразрывный: число не рвётся на строки
const glue=t=>t.replace(/ ([·:+−]) /g,' $1 ').replace(/ = /g,' = ');
const cycle=(list,n)=>{let out=[];while(out.length<n)out=out.concat(shuffle(list));return out.slice(0,n)};

// wrong — типичные ошибки по порядку; берутся первые три разные, остальное добирает fill(k)
function item(topic,q,correct,wrong,why,fill,extra){
  const set=[],ok=s=>s!==correct&&!set.includes(s)&&!/(^|\s)-|^0(\s|$)|NaN|Infinity|undefined/.test(s);
  wrong.forEach(w=>{if(set.length<3&&w!=null&&ok(String(w)))set.push(String(w))});
  for(let k=1;set.length<3&&k<80;k++){const s=String(fill(k));if(ok(s))set.push(s)}
  const all=shuffle([correct,...set]),L=['A','B','C','D'],opts={};all.forEach((x,j)=>opts[L[j]]=x);
  return{gen:true,s:'math',topic,id:null,texts:[],q:Object.assign({n:1,q,extra:[],opts,a:L[all.indexOf(correct)],why:glue(why),cols:[]},extra)};
}

/* ---------- A1. переводы длины ---------- */
const STEP={км:['м',1000],м:['см',100],см:['мм',10]};
const MANY={м:'метров',см:'сантиметров',мм:'миллиметров'};
const PAIRS=[['км','м'],['км','см'],['км','мм'],['м','мм'],['м','см'],['см','мм']];
function chain(a,b){const out=[];for(let u=a;u!==b;u=STEP[u][0])out.push([u,STEP[u][0],STEP[u][1]]);return out}
function length([a,b]){
  const n=pick([R(2,9),R(2,19)*5,R(1,9)*100]),ch=chain(a,b),f=ch.reduce((x,s)=>x*s[2],1);
  const opt=m=>Number.isInteger(m)&&m>=1?F(n*m)+' '+b:null;
  // ошибки: на порядок меньше, на порядок больше, пропущенная ступень цепочки
  const skip=ch.length>1?ch.map(s=>f/s[2]).filter(m=>m!==f/10&&m!==f*10):[];
  let v=n;const steps=ch.map((s,i)=>{const prev=v;v*=s[2];return`${i+1}) ${F(prev)} · ${F(s[2])} = ${F(v)} ${s[1]}`});
  return item('p1',`Сколько ${MANY[b]} в ${F(n)} ${a}?`,F(n*f)+' '+b,
    [opt(f/10),opt(f*10),opt(pick(skip.length?skip:[f/100])),opt(f*100)],
    `Идём от ${a} к ${b} по ступеням:\n${steps.join('\n')}\nУмножить на 10, 100, 1000 — значит приписать один, два, три нуля.`,
    k=>F(n*f+k*f)+' '+b,
    {extra:[{p:'1\u00a0км =\u00a01000\u00a0м · 1\u00a0м =\u00a0100\u00a0см · 1\u00a0см =\u00a010\u00a0мм'}],
     plan:`Иди по ступеням: <b>км → м</b> (×1000) <b>→ см</b> (×100) <b>→ мм</b> (×10). Тебе нужно пройти от <b>${a}</b> до <b>${b}</b>. Умножай на каждой ступени.`});
}

/* ---------- A2. перевод скорости ---------- */
function speed(n,back){
  const m=n*1000/60;
  if(!back)return item('p2',`Переведите ${n} км/ч в м/мин.`,F(m)+' м/мин',
    [F(n*1000/6)+' м/мин',F(n*100/60)+' м/мин',F(n*1000)+' м/мин'],
    `1) Километры переводим в метры: ${n} · 1000 = ${F(n*1000)} м за 1 час.\n2) В часе 60 минут, поэтому делим: ${F(n*1000)} : 60 = ${m} м за 1 минуту.`,
    k=>F(m+k*50)+' м/мин',
    {cols:[{a:n*1000,op:':',b:60,c:m}],plan:'<b>1 км = 1000 м, 1 ч = 60 мин.</b> Сначала километры в метры (×1000), потом раздели на 60 минут.'});
  return item('p2',`Переведите ${F(m)} м/мин в км/ч.`,n+' км/ч',
    [n*10+' км/ч',F(m*60)+' км/ч',F(m/10)+' км/ч'],
    `1) За 60 минут: ${m} · 60 = ${F(n*1000)} м.\n2) Метры переводим в километры: ${F(n*1000)} : 1000 = ${n} км. Это за 1 час.`,
    k=>(n+k*6)+' км/ч',
    {cols:[{a:m,op:'·',b:60,c:n*1000}],plan:'<b>1 ч = 60 мин, 1 км = 1000 м.</b> Сначала узнай, сколько метров получится за 60 минут (×60), потом переведи метры в километры (: 1000).'});
}

/* ---------- A3. доли часа ---------- */
const PARTS=[2,3,4,5,6,10,12];
const HALVES='<b>1/2 ч = 30 мин, 1/3 = 20 мин, 1/4 = 15 мин, 1/5 = 12 мин, 1/6 = 10 мин, 1/10 = 6 мин, 1/12 = 5 мин.</b>';
const HM=t=>{const h=Math.floor(t/60),m=t%60;return h?h+' ч'+(m?' '+m+' мин':''):m+' мин'};
function share(k){
  // неверные — другие доли часа (путаница долей), а не «60 − K»
  const v=60/k,others=shuffle(PARTS.filter(x=>x!==k)).map(x=>60/x+' мин');
  return item('p3',`Сколько минут в 1/${k} часа?`,v+' мин',others,
    `1 час = 60 мин. 1/${k} часа — это одна из ${k} равных частей: 60 : ${k} = ${v} мин.`,
    j=>(v+j*5)+' мин',{plan:`1 час = 60 минут. <b>1/${k}</b> — раздели час на ${k} равных частей.`});
}
function shareSum(){
  const p=shuffle(PARTS).slice(0,3),v=p.map(x=>60/x),s=v[0]+v[1]+v[2];
  const i=R(0,2),j=PARTS.indexOf(p[i]),other=60/(PARTS[j+1]||PARTS[j-1]);
  return item('p3',`1/${p[0]} ч + 1/${p[1]} ч + 1/${p[2]} ч = ? минут`,s+' мин',
    [(s+pick([5,-5]))+' мин',(p[0]+p[1]+p[2])+' мин',(s-v[i]+other)+' мин'],
    `1) Каждую долю переводим в минуты: ${p.map((x,n)=>`1/${x} ч = ${v[n]} мин`).join(', ')}.\n2) Складываем: ${v[0]} + ${v[1]} + ${v[2]} = ${s} мин.`,
    n=>(s+n*10)+' мин',{plan:`Переведи каждую долю в минуты и сложи.<br>${HALVES}`});
}
function mixed(){
  let x,y,z,p,q,t,u;
  do{x=R(1,4);y=R(3,11)*5;z=R(3,11)*5;p=R(0,x);q=R(1,11)*5;t=x*60+y+z;u=p*60+q}while(y+z<60||t-u<65||(t-u)%60===0);
  const r=t-u;
  // перенос по 100 вместо 60; перепутан знак; забыт перенос
  // «минут» 60 и больше не пишем: «1 ч 65 мин» равно верному ответу. Тогда ошибка на 40 минут (100 − 60)
  const d=x*100+y+z-(p*100+q),by100=d>0&&d%100&&d%100<60?`${Math.floor(d/100)} ч ${d%100} мин`:HM(r+40);
  return item('p3',`${x} ч ${y} мин + ${z} мин − ${p?p+' ч ':''}${q} мин = ?`,HM(r),
    [by100,HM(t+u),r>60?HM(r-60):null,HM(r+60)],
    `1) Переводим всё в минуты: ${x} ч ${y} мин = ${x*60+y} мин${p?`, ${p} ч ${q} мин = ${u} мин`:''}.\n2) ${x*60+y} + ${z} = ${t} мин.\n3) ${t} − ${u} = ${r} мин.\n4) Обратно в часы: ${r} мин = ${HM(r)}.`,
    n=>HM(r+n*10),{plan:`Переведи всё в минуты (1 ч = <b>60</b> мин, а не 100). Сложи, вычти, а потом снова выдели часы.<br>${HALVES}`});
}

/* ---------- A4. расписание ---------- */
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
const hhmm=t=>Math.floor(t/60)*100+t%60;
const EVENTS=[['Тренировка началась','Тренировка закончилась','занимались'],['Репетиция началась','Репетиция закончилась','репетировали'],['Занятие в кружке началось','Занятие закончилось','занимались'],['Работа в саду началась','Работа закончилась','работали']];
function minutes(a,b){const h=(Math.floor(a/60)+1)*60;return b>h&&h>a?`От ${clock(a)} до ${clock(h)} — ${h-a} мин, от ${clock(h)} до ${clock(b)} — ${b-h} мин. Всего ${h-a} + ${b-h} = ${b-a} мин.`:`От ${clock(a)} до ${clock(b)} — ${b-a} мин.`}
function plan4(total){return total
  ?'Узнай, сколько минут прошло от начала до конца: досчитай <b>до ровного часа</b> и дальше, как в «Часах». Потом убери перерыв.'
  :'Сначала найди, когда <b>закончился перерыв</b>. Оттуда досчитай <b>до ровного часа</b> и дальше, как в «Часах».'}
function schedule(total){
  const ev=pick(EVENTS);let st,x,y,rest,from,end;
  do{st=R(9,17)*60+R(1,11)*5;x=R(3,9)*5;y=pick([5,10,15,20]);rest=R(3,12)*5;from=st+x+y;end=from+rest}
  while(Math.floor(end/60)===Math.floor((total?st:from)/60)||x===rest);
  const v=total?x+rest:rest;
  const q=`${ev[0]} в ${clock(st)}. Через ${x} минут сделали перерыв на ${y} минут. ${ev[1]} в ${clock(end)}. Сколько минут ${total?`всего ${ev[2]}, не считая перерыва`:`${ev[2]} после перерыва`}?`;
  const wrong=total
    ?[(hhmm(end)-hhmm(st)-y)+' мин',(end-st)+' мин',rest+' мин']
    :[(hhmm(end)-hhmm(from))+' мин',(end-st-x)+' мин',x+' мин'];
  const why=total
    ?`1) ${minutes(st,end)}\n2) Перерыв не считаем: ${end-st} − ${y} = ${v} мин.`
    :`1) До перерыва прошло ${x} мин, перерыв ${y} мин. Он закончился в ${clock(from)}.\n2) ${minutes(from,end)}`;
  return item('p4',q,v+' мин',wrong,why+'\nПомни: в часе 60 минут, а не 100.',k=>(v+k*5)+' мин',{plan:plan4(total)});
}

/* ---------- темы ---------- */
const TOPICS={
 p1:{name:'Переводы длины',
   rule:'<span class="formula">1&nbsp;км =&nbsp;1000&nbsp;м · 1&nbsp;м =&nbsp;100&nbsp;см · 1&nbsp;см =&nbsp;10&nbsp;мм</span><br>Переводим в <b>меньшую</b> единицу — <b>умножаем</b>. Идём по ступеням, ни одну не пропускаем.',
   ex:'3 м в миллиметрах: 3 · 100 = 300 см, 300 · 10 = <b>3000 мм</b>.',
   trap:'Посчитай нули: лишний или пропущенный ноль — самая частая ошибка.',
   make:()=>cycle(PAIRS,8).map(length)},
 p2:{name:'Перевод скорости',
   rule:'<b>км/ч → м/мин:</b> умножь на 1000 (метры), раздели на 60 (минуты).<br><b>м/мин → км/ч:</b> умножь на 60, раздели на 1000.',
   ex:'18 км/ч: 18 · 1000 = 18 000 м за час, 18 000 : 60 = <b>300 м/мин</b>.',
   trap:'В часе 60 минут: дели на 60, а не на 6 и не на 100.',
   make:()=>shuffle([6,12,18,24,30,36,42,48]).map((n,i)=>speed(n,i%2===1))},
 p3:{name:'Доли часа',
   rule:`${HALVES}<br>Часы и минуты складываем и вычитаем <b>в минутах</b>.`,
   ex:'1/6 + 1/4 + 1/5 часа = 10 + 15 + 12 = <b>37 мин</b>.',
   trap:'Перенос — по <b>60</b>, а не по 100: 1 ч 80 мин = 2 ч 20 мин.',
   make:()=>{const k=shuffle(PARTS);return[share(k[0]),shareSum(),mixed(),share(k[1]),shareSum(),mixed(),share(k[2]),shareSum()]}},
 p4:{name:'Расписание',
   rule:'Считай по шагам: <b>до ровного часа</b>, потом остаток. Перерыв в занятия не входит. В часе 60 минут.',
   ex:'Перерыв кончился в 15:50, занятие — в 16:25: 10 мин до 16:00 и ещё 25. Всего <b>35 мин</b>.',
   trap:'Нельзя вычитать время как обычные числа: 1625 − 1550 — это не минуты.',
   make:()=>shuffle([false,false,false,false,false,true,true,true]).map(schedule)}
};
/* ---------- естествознание: готовый набор из science.js, без правила и подсказки — вспоминаем сами ---------- */
const SCI=typeof module!=='undefined'&&module.exports?require('./science.js'):root.MODO_SCIENCE;
// варианты в новом порядке; вызывается при каждом показе вопроса
function mix(q){
  const right=q.opts[q.a],all=shuffle(Object.values(q.opts)),L=['A','B','C','D'];
  q.opts={};all.forEach((x,j)=>q.opts[L[j]]=x);q.a=L[all.indexOf(right)];return q;
}
const sciItem=(t,x,i)=>({gen:true,s:'sci',topic:t,id:null,texts:[],q:mix({n:i+1,q:x.q,extra:[],opts:{A:x.options.find(o=>o.ok).t,...Object.fromEntries(x.options.filter(o=>!o.ok).map((o,j)=>[['B','C','D'][j],o.t]))},a:'A',why:x.why,cols:[],set:true})});
SCI.forEach(t=>{TOPICS[t.id]={name:t.name,set:true,make:()=>shuffle(t.questions).map((x,i)=>sciItem(t.id,x,i))}});
const sci=SCI.map(t=>t.id),math=Object.keys(TOPICS).filter(t=>!sci.includes(t));
const api={ids:math,sci,mix,has:t=>Object.prototype.hasOwnProperty.call(TOPICS,t),info:t=>TOPICS[t],items:t=>TOPICS[t].make()};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MODO_PRACTICE=api;
})(typeof window!=='undefined'?window:this);
