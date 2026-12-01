/* Тема «Часы и время», 2 класс, математика. Тексты и объяснения — в data.json, оболочка — в /shared/shell.js (объект U).
   Форматы как в учебнике (Оспанов и др., Атамұра 2022, ч. 1, уроки 51–55): «4 ч 39 мин», «4 ч или 16 ч», «20 минут десятого», «без 20 десять»,
   электронные часы со словами «утра / дня / вечера / ночи», единицы ч, мин, сут, нед., мес., год. */
(function(){
"use strict";
const TOPIC={grade:'2',id:'chasy'};
const ev=(name,...rest)=>U.ev(TOPIC,name,...rest);
const {$,esc,I,mascot}=U;
let D=null,S=null,tab='levels',CUR=null;

/* ---------- прогресс ---------- */
const def=()=>({lv:{},errs:{},hints:{},unlockAll:false});
function load(){S=Object.assign(def(),U.getJ('t:'+TOPIC.id,{}));S.lv=S.lv||{};S.errs=S.errs||{};S.hints=S.hints||{}}
function save(){U.setJ('t:'+TOPIC.id,S);U.setStars(TOPIC.id,totalStars())}
const lvState=id=>S.lv[id]||{best:0,stars:0,done:false,runs:0};
const totalStars=()=>Object.values(S.lv).reduce((a,x)=>a+(x.stars||0),0);
const allLevels=()=>D.sections.flatMap(s=>s.levels);
const secOf=id=>D.sections.find(s=>s.levels.includes(id));
const prevOf=id=>{const L=secOf(id).levels,i=L.indexOf(id);return i>0?L[i-1]:null};
const unlocked=id=>{const p=prevOf(id);return !p||S.unlockAll||lvState(p).done};
const MAXSTARS=()=>allLevels().length*3;
const lvLabel=id=>(id[0]==='a'?'А':'Б')+id.slice(1);

/* ---------- мелочи ---------- */
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const h12=h=>{const x=h%12;return x===0?12:x};
const fmt=(h,m)=>m?`${h} ч ${m} мин`:`${h} ч`;
const yrs=n=>n===1?'1 год':n<5?n+' года':n+' лет';
const partWord=h=>{for(const p of D.partsOfDay){if(p.from<=p.to?(h>=p.from&&h<=p.to):(h>=p.from||h<=p.to))return p.word}return ''};
const parseT=s=>{const[a,b]=String(s).split(':').map(Number);return{h:a,m:b||0}};

/* ---------- циферблат (SVG) ---------- */
// o: {h,m, hl:'hour'|'minute'|'both', arc:[m0,m1], id, drag, small, ghost:{h,m}}
const ang=(h,m)=>({hr:((h%12)*60+m)/720*360,mn:m*6});
function pol(r,deg){const a=(deg-90)*Math.PI/180;return[(100+r*Math.cos(a)).toFixed(2),(100+r*Math.sin(a)).toFixed(2)]}
function handPaths(h,m){
  const A=ang(h,m);
  return{hour:`rotate(${A.hr} 100 100)`,minute:`rotate(${A.mn} 100 100)`};
}
function dial(o){
  o=o||{};const h=o.h==null?12:o.h,m=o.m||0,T=handPaths(h,m);
  let g=`<circle cx="100" cy="100" r="97" fill="var(--card)" stroke="var(--ink)" stroke-width="4"/>`;
  if(o.arc){const[a0,a1]=o.arc;if(a1>a0){const[x0,y0]=pol(90,a0*6),[x1,y1]=pol(90,a1*6);g+=`<path d="M${x0} ${y0} A90 90 0 ${(a1-a0)>30?1:0} 1 ${x1} ${y1}" fill="none" stroke="var(--gold)" stroke-width="10" stroke-linecap="round" opacity=".75"/>`}}
  for(let i=0;i<60;i++){const big=i%5===0,[x0,y0]=pol(big?81:86,i*6),[x1,y1]=pol(93,i*6);g+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="var(--ink)" stroke-width="${big?3.2:1.4}" stroke-linecap="round"/>`}
  for(let k=1;k<=12;k++){const[x,y]=pol(66,k*30);g+=`<text x="${x}" y="${(+y+8).toFixed(2)}" text-anchor="middle" class="num">${k}</text>`}
  // второй круг 13–24, как на часах в учебнике (стр. 104)
  if(o.ring!==false){g+=`<circle cx="100" cy="100" r="53" fill="var(--mabg)" opacity=".9"/>`;
    for(let k=1;k<=12;k++){const[x,y]=pol(45,k*30);g+=`<text x="${x}" y="${(+y+4.5).toFixed(2)}" text-anchor="middle" class="num24">${k+12}</text>`}}
  const glow=c=>`stroke="var(--gold)" stroke-width="${c}" opacity=".85" stroke-linecap="round"`;
  if(o.ghost){const G=handPaths(o.ghost.h,o.ghost.m);
    g+=`<g opacity=".35"><line x1="100" y1="100" x2="100" y2="68" stroke="var(--ok)" stroke-width="9" stroke-linecap="round" transform="${G.hour}"/><line x1="100" y1="100" x2="100" y2="20" stroke="var(--ok)" stroke-width="5" stroke-linecap="round" transform="${G.minute}"/></g>`}
  const hh=o.hl==='hour'||o.hl==='both',mh=o.hl==='minute'||o.hl==='both';
  g+=`<g class="hand-h" transform="${T.hour}">${hh?`<line x1="100" y1="108" x2="100" y2="68" ${glow(17)}/>`:''}<line x1="100" y1="110" x2="100" y2="68" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/></g>`;
  g+=`<g class="hand-m" transform="${T.minute}">${mh?`<line x1="100" y1="112" x2="100" y2="20" ${glow(13)}/>`:''}<line x1="100" y1="114" x2="100" y2="20" stroke="var(--ma)" stroke-width="5" stroke-linecap="round"/>${o.drag?'<circle cx="100" cy="26" r="9" fill="var(--ma)" opacity=".35"/>':''}</g>`;
  if(o.drag)g+=`<g class="hand-h-knob" transform="${T.hour}"><circle cx="100" cy="72" r="9" fill="var(--ink)" opacity=".22"/></g>`;
  g+=`<circle cx="100" cy="100" r="7" fill="var(--ink)"/><circle cx="100" cy="100" r="2.5" fill="var(--card)"/>`;
  return`<svg class="dial ${o.small?'small':''} ${o.drag?'drag':''}" ${o.id?`id="${o.id}"`:''} viewBox="0 0 200 200" role="img" aria-label="Часы">${g}</svg>`;
}
const elec=s=>`<div class="elec" role="img" aria-label="Электронные часы ${esc(s)}"><span>${esc(s)}</span></div>`;
const ICON={
  sun:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="10" fill="#FFC531"/><g stroke="#F2A900" stroke-width="3.5" stroke-linecap="round"><path d="M24 4v6M24 38v6M4 24h6M38 24h6M9.9 9.9l4.2 4.2M33.9 33.9l4.2 4.2M9.9 38.1l4.2-4.2M33.9 14.1l4.2-4.2"/></g></svg>',
  moon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6z" fill="#7B86C8"/><circle cx="38" cy="10" r="2" fill="#FFC531"/><circle cx="43" cy="20" r="1.5" fill="#FFC531"/></svg>'
};
const pad2=n=>String(n).padStart(2,'0');

/* ---------- генераторы заданий: 10 разных на урок ---------- */
function uniq(gen,n,key){const out=[],seen=new Set();let guard=0;while(out.length<n&&guard++<500){const it=gen(out.length);const k=key(it);if(!seen.has(k)){seen.add(k);out.push(it)}}return out}
const GEN={
  a1:()=>mix24(uniq(i=>({kind:'read',h:rnd(1,12),m:i%2?30:0}),10,t=>t.h+':'+t.m)),
  a2:()=>mix24(uniq(()=>({kind:'read',h:rnd(1,12),m:pick([5,10,15,20,25,35,40,45,50,55])}),10,t=>t.h+':'+t.m)),
  a3:()=>mix24(uniq(()=>{let m;do{m=rnd(1,59)}while(m%5===0);return{kind:'read',h:rnd(1,12),m}},10,t=>t.h+':'+t.m)),
  a4:()=>uniq(i=>{const pm=i%2===1,h=pm?rnd(1,10):rnd(1,12),m=pick([0,5,10,15,20,25,30,35,40,45,50,55]);return{kind:'set',h,m,show:pm?h+12:h}},10,t=>t.h+':'+t.m),
  a5:()=>uniq(i=>[genScene,genElec,genConv][i%3](),10,t=>t.key),
  a6:()=>uniq(i=>genSpoken(i%2===0),10,t=>t.key),
  b1:()=>shuffle(D.b1items.slice()).slice(0,10).map(x=>({kind:'choice',key:x.q,q:esc(x.q),opts:shuffle(x.opts.map(o=>({t:o,ok:o===x.a}))),why:D.b1why[x.q]||'',label:x.q})),
  b2:()=>uniq(i=>genConvert(i),10,t=>t.key),
  b3:()=>{const signs=shuffle(['<','<','<','>','>','>','=','=','=',pick(['<','>'])]);return uniq(i=>genCompare(signs[i]),10,t=>t.key)}
};
// Половина заданий «Который час?» — с подсказкой «сейчас день / вечер»: тогда ответ нужен в 24-часовом виде (13–22 ч).
function mix24(list){
  const idx=shuffle(list.map((_,i)=>i)).slice(0,5);
  idx.forEach(i=>{const it=list[i];if(it.h>10){it.h=rnd(1,10);it.m=it.m}
    const H=it.h+12,part=H<=16?'день':'вечер';Object.assign(it,{need24:true,H,part,icon:part==='день'?'sun':'moon'})});
  // разные задания: без повторов после замены часа
  const seen=new Set();list.forEach(it=>{let k=it.h+':'+it.m;while(seen.has(k)){it.h=it.h%10+1;if(it.need24){it.H=it.h+12;it.part=it.H<=16?'день':'вечер';it.icon=it.part==='день'?'sun':'moon'}k=it.h+':'+it.m}seen.add(k)});
  return list;
}
function genScene(){
  const sc=pick(D.a5scenes),H=pick(sc.hours),m=pick([0,0,30]),h=h12(H);
  const alt=H>=12?H-12:H+12,third=H+1;
  const opts=shuffle([{t:fmt(H,m),ok:true},{t:fmt(alt,m),ok:false},{t:fmt(third,m),ok:false}]);
  const why=H>=12?`${sc.part[0].toUpperCase()+sc.part.slice(1)} — это после 12 ч. Часы считают дальше: ${h} + 12 = ${H}. Ответ: ${fmt(H,m)}.`:`${sc.part==='ночь'?'Ночь — это время до утра, раньше 12 ч':'Утро — это время до 12 ч'}. Ответ: ${fmt(H,m)}.`;
  return{kind:'choice',key:'s'+H+':'+m,q:`${esc(sc.text)}. Часы показывают так. Сколько времени?`,vis:{dial:{h,m},icon:sc.icon},opts,why,label:`${sc.text} — ${fmt(H,m)}`,ans:{h,m}};
}
function genElec(){
  const P=pick(D.partsOfDay),H=pick(P.gen),m=rnd(1,59),h=h12(H),w=P.word;
  const opts=[{t:`${fmt(h,m)} ${w}`,ok:true}];
  if(H>12)opts.push({t:`${fmt(H-10,m)} ${w}`,ok:false});
  const others=shuffle(D.partsOfDay.map(p=>p.word).filter(x=>x!==w));
  // первая ловушка — противоположная часть суток (утро ↔ вечер, день ↔ ночь)
  const opp={'утра':'вечера','вечера':'утра','дня':'ночи','ночи':'дня'}[w];
  [opp,...others.filter(x=>x!==opp)].forEach(x=>{if(opts.length<3)opts.push({t:`${fmt(h,m)} ${x}`,ok:false})});
  const part={'утра':'утро','дня':'день','вечера':'вечер','ночи':'ночь'}[w];
  const why=H>12?`${H} ч — это после 12: ${H} − 12 = ${h}. Это ${part}: ${fmt(h,m)} ${w}.`:`${H} ч — это ${part}: ${fmt(h,m)} ${w}.`;
  return{kind:'choice',key:'e'+H+':'+m,q:'Как назвать время на этих часах? Выбери ответ со словом «утра», «дня», «вечера» или «ночи».',vis:{elec:`${pad2(H)}:${pad2(m)}`},opts:shuffle(opts),why,label:`${pad2(H)}:${pad2(m)}`};
}
function genConv(){
  if(Math.random()<.5){
    const H=rnd(13,22),h=H-12,w=partWord(H);
    const opts=shuffle([{t:`${h} ч ${w}`,ok:true},{t:`${h} ч утра`,ok:false},{t:`${H-10} ч ${w}`,ok:false}]);
    return{kind:'choice',key:'c'+H,q:`Как по-другому назвать <b>${H} ч</b>?`,opts,why:`${H} ч — это после 12: ${H} − 12 = ${h}. Получается ${h} ч ${w}.`,label:`${H} ч = ${h} ч ${w}`};
  }
  const H=rnd(13,22),h=H-12,w=partWord(H);
  const opts=shuffle([{t:`${H} ч`,ok:true},{t:`${h} ч`,ok:false},{t:`${h+10} ч`,ok:false}]);
  return{kind:'choice',key:'d'+H,q:`Как по-другому записать <b>${h} ч ${w}</b>?`,opts,why:`После 12 часы считают дальше: ${h} + 12 = ${H}. ${h} ч ${w} — это ${H} ч.`,label:`${h} ч ${w} = ${H} ч`};
}
function spokenOf(h,m){ // h 1..12, m кратно 5, не 0 и не 30
  const nx=h%12+1;
  return m<30?`${m} минут ${D.hourWords.gen[nx]}`:`без ${60-m} ${D.hourWords.nom[nx]}`;
}
function genSpoken(toRecord){
  const h=rnd(1,12),m=pick([5,10,15,20,25,35,40,45,50,55]),nx=h%12+1,sp=spokenOf(h,m),rec=fmt(h,m);
  const why=m<30?`«${D.hourWords.gen[nx]}» — значит, ${h} ч уже прошло, а ${nx} ещё нет. Прошло ещё ${m} мин: ${rec}.`
                :`До ${nx} ч осталось ${60-m} мин. В часе 60 минут: 60 − ${60-m} = ${m}. Это ${rec}.`;
  if(toRecord){
    const tr=m<30?[fmt(nx,m),fmt(h,60-m)]:[fmt(nx,60-m),fmt(h,60-m)];
    const opts=shuffle([{t:rec,ok:true},...[...new Set(tr)].filter(x=>x!==rec).map(t=>({t,ok:false}))]);
    return{kind:'choice',key:'r'+h+':'+m,q:`Как записать: <b>«${esc(sp)}»</b>?`,opts,why,label:`${sp} = ${rec}`,ans:{h,m}};
  }
  const nh=D.hourWords.nom[h%12===0?12:h],gh=D.hourWords.gen[h];
  const tr=m<30?[`${m} минут ${gh}`,`без ${m} ${D.hourWords.nom[nx]}`]:[`без ${60-m} ${nh}`,`${60-m} минут ${D.hourWords.gen[nx]}`];
  const opts=shuffle([{t:sp,ok:true},...tr.map(t=>({t,ok:false}))]);
  return{kind:'choice',key:'s'+h+':'+m,q:`Как говорят: <b>${rec}</b>?`,vis:{dial:{h,m}},opts,why,label:`${rec} = ${sp}`,ans:{h,m}};
}
function genConvert(i){
  const t=[0,1,2,3,4,5,6,7,8,9][i%10];
  const F=(u,a)=>({u,a});let key,parts,fields,why;
  if(t===0){const a=rnd(1,3),b=rnd(1,23),N=a*24+b;if(N>99)return genConvert(i+10);key=`${a}s${b}h`;parts=[`${a} сут ${b} ч =`];fields=[F('ч',N)];why=`В 1 сут 24 ч. ${Array(a).fill(24).join(' + ')} + ${b} = ${N} ч.`}
  else if(t===1){let N;do{N=rnd(25,99)}while(N%24===0);const a=Math.floor(N/24),b=N%24;key=`${N}h`;parts=[`${N} ч =`];fields=[F('сут',a),F('ч',b)];why=`В 1 сут 24 ч. ${a>1?Array(a).fill(24).join(' + ')+' = '+a*24+'. ':''}${N} − ${a*24} = ${b}. Ответ: ${a} сут ${b} ч.`}
  else if(t===2){const a=rnd(1,3),b=rnd(1,11),N=a*12+b;key=`${a}y${b}m`;parts=[`${yrs(a)} ${b} мес. =`];fields=[F('мес.',N)];why=`1 год = 12 мес. ${Array(a).fill(12).join(' + ')} + ${b} = ${N} мес.`}
  else if(t===3){let N;do{N=rnd(13,47)}while(N%12===0);const a=Math.floor(N/12),b=N%12;key=`${N}m`;parts=[`${N} мес. =`];fields=[F('год(а)',a),F('мес.',b)];why=`1 год = 12 мес. ${a>1?Array(a).fill(12).join(' + ')+' = '+a*12+'. ':''}${N} − ${a*12} = ${b}. Ответ: ${yrs(a)} ${b} мес.`}
  else if(t===4){const a=rnd(1,4),b=rnd(1,6),N=a*7+b;key=`${a}w${b}d`;parts=[`${a} нед. ${b} сут =`];fields=[F('сут',N)];why=`1 нед. = 7 сут. ${Array(a).fill(7).join(' + ')} + ${b} = ${N} сут.`}
  else if(t===5){let N;do{N=rnd(8,34)}while(N%7===0);const a=Math.floor(N/7),b=N%7;key=`${N}d`;parts=[`${N} сут =`];fields=[F('нед.',a),F('сут',b)];why=`1 нед. = 7 сут. ${a>1?Array(a).fill(7).join(' + ')+' = '+a*7+'. ':''}${N} − ${a*7} = ${b}. Ответ: ${a} нед. ${b} сут.`}
  else if(t===6){const b=rnd(1,39),N=60+b;key=`1h${b}`;parts=[`1 ч ${b} мин =`];fields=[F('мин',N)];why=`1 ч = 60 мин. 60 + ${b} = ${N} мин.`}
  else if(t===7){const N=rnd(61,99),b=N-60;key=`${N}min`;parts=[`${N} мин =`];fields=[F('ч',1),F('мин',b)];why=`1 ч = 60 мин. ${N} − 60 = ${b}. Ответ: 1 ч ${b} мин.`}
  else if(t===8){const a=rnd(2,4),N=a*24;key=`${a}s`;parts=[`${a} сут =`];fields=[F('ч',N)];why=`В 1 сут 24 ч. ${Array(a).fill(24).join(' + ')} = ${N} ч.`}
  else{const a=rnd(2,4);if(Math.random()<.5){const N=a*12;key=`${a}y`;parts=[`${yrs(a)} =`];fields=[F('мес.',N)];why=`1 год = 12 мес. ${Array(a).fill(12).join(' + ')} = ${N} мес.`}
       else{const a2=rnd(2,9),N=a2*7;key=`${a2}w`;parts=[`${a2} нед. =`];fields=[F('сут',N)];why=`1 нед. = 7 сут. ${a2} раз по 7 = ${N} сут.`}}
  const label=parts[0]+' '+fields.map(f=>f.a+' '+f.u).join(' ');
  return{kind:'num',key,parts,fields,why,label};
}
function genCompare(sign){
  // семейство: [единица, как записать значение в этой единице, перевод]
  const fam=pick(['h','min','mon','day']);let L,R,lv,rv;
  const mk=(v)=>{ // компактная запись составной величины
    if(fam==='h'){const a=Math.floor(v/24),b=v%24;return a?`${a} сут${b?' '+b+' ч':''}`:`${b} ч`}
    if(fam==='min'){const a=Math.floor(v/60),b=v%60;return a?`${a} ч${b?' '+b+' мин':''}`:`${b} мин`}
    if(fam==='mon'){const a=Math.floor(v/12),b=v%12;return a?`${yrs(a)}${b?' '+b+' мес.':''}`:`${b} мес.`}
    const a=Math.floor(v/7),b=v%7;return a?`${a} нед.${b?' '+b+' сут':''}`:`${b} сут`;
  };
  const unit={h:'ч',min:'мин',mon:'мес.',day:'сут'}[fam];
  const big={h:[24,72],min:[60,99],mon:[12,47],day:[7,30]}[fam];
  lv=rnd(big[0],big[1]);
  const d=rnd(1,Math.min(9,lv-1));
  rv=sign==='='?lv:sign==='<'?lv+d:lv-d;
  if(rv>99){rv=lv-d;sign='>'}
  L=mk(lv);R=`${rv} ${unit}`;
  if(L===R)return genCompare(sign);
  const conv={h:'В 1 сут 24 ч',min:'В 1 ч 60 мин',mon:'В 1 году 12 мес.',day:'В 1 нед. 7 сут'}[fam];
  let left=L,right=R,a=lv,b=rv;
  if(Math.random()<.4){left=R;right=L;a=rv;b=lv}
  const s=a<b?'<':a>b?'>':'=';
  const why=`${conv}. ${L} = ${lv} ${unit}. Сравниваем ${a} ${unit} и ${b} ${unit}: ${left} ${s} ${right}.`;
  return{kind:'cmp',key:left+'|'+right,left,right,a,b,sign:s,why,label:`${left} * ${right}`};
}

/* ---------- вкладки ---------- */
const TABS=[['levels','Уровни',I.path],['memo','Памятка','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'],['me','Я',I.me]];
function renderTabs(){$('#tabs').innerHTML=TABS.map(([k,l,ic])=>`<button type="button" data-tab="${k}" ${tab===k?'aria-current="page"':''}>${ic}<span>${l}</span></button>`).join('')}
function go(t){
  if(location.hash==='#teacher'){tab=t;location.hash='';return}
  tab=t;inLesson(false);renderTabs();({levels:renderLevels,memo:renderMemo,me:renderMe})[t]();window.scrollTo(0,0);
}
const app=()=>$('#app');
function inLesson(on){document.body.classList.toggle('inlesson',on);$('#nav').hidden=on;if(!on)$('#checkbar').hidden=true}
function route(){if(location.hash==='#teacher')renderTeacher();else go(tab)}

/* ---------- УРОВНИ ---------- */
function greetText(){
  const st=U.streak(TOPIC.id),runs=Object.values(S.lv).reduce((a,x)=>a+(x.runs||0),0);
  if(!runs)return U.hello()+' Будем учиться понимать часы. Если задание непонятно, нажимай «Что нужно сделать?».';
  if(st>1)return U.hello()+` Ты занимаешься ${st} ${U.plural(st,'день','дня','дней')} подряд. Продолжим?`;
  return U.hello()+' Продолжим?';
}
const discFor=id=>{
  const L={a1:{h:3,m:0},a2:{h:10,m:10},a3:{h:4,m:39},a4:{h:7,m:20},a5:{h:8,m:0},a6:{h:9,m:40}}[id];
  if(L)return dial(Object.assign({small:true,ring:false},L));
  return`<span class="disctx">${{b1:'24 ч',b2:'ч → мин',b3:'&gt; &lt; ='}[id]}</span>`;
};
function renderLevels(){
  app().innerHTML=`
  <div class="topbar"><a class="back" id="back" href="${esc(U.link('../'))}">${I.back}2 класс</a><div id="name"></div></div>
  <header class="hello"><span class="eyebrow">Математика · 2 класс</span><h1>Часы и время</h1></header>
  ${U.statsBar(TOPIC.id)}
  <div class="mascotline">${mascot('happy')}<div class="bubble">${greetText()}</div></div>
  ${D.sections.map(sec=>{const rec=sec.levels.find(id=>unlocked(id)&&!lvState(id).done);
    return`<section class="sec"><div class="sechead"><h2>${esc(sec.name)}</h2><span class="small muted">${sec.levels.length} ${U.plural(sec.levels.length,'уровень','уровня','уровней')}</span></div>
    ${sec.levels.map(id=>{const L=D.levels[id],s=lvState(id),un=unlocked(id),p=prevOf(id);
      return`<button type="button" class="lvl ${un?'':'locked'} ${id===rec?'rec':''} ${s.stars>=3?'done':''}" data-lv="${id}">
      <span class="disc">${un?discFor(id):I.lock}</span>
      <span class="tx"><span class="eyebrow">Уровень ${lvLabel(id)}</span><b>${esc(L.name)}</b>${U.starRow(s.stars,3)}
      <span class="small muted">${un?(s.runs?'Лучший результат: '+s.best+'%':'10 заданий · 5–10 минут'):'Откроется, когда пройдёшь '+lvLabel(p)}</span></span>
      <span class="go">${un?I.arrow:''}</span></button>`}).join('')}</section>`}).join('')}
  <p class="small muted">Оба раздела можно проходить в любом порядке. Тренажёр объясняет, что нужно сделать. Решаешь ты сам.</p>`;
  U.nameUI($('#name'),()=>{const b=document.querySelector('.bubble');if(b)b.innerHTML=greetText()});
  app().querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{const id=b.dataset.lv;if(!unlocked(id)){U.toast(`Сначала пройди уровень ${lvLabel(prevOf(id))}: нужно 7 верных ответов из 10.`,2800);return}startLevel(id)});
}

/* ---------- ПАМЯТКА ---------- */
function renderMemo(){
  app().innerHTML=`<header class="hello"><span class="eyebrow">Как в учебнике</span><h1>Памятка</h1></header>
  <div class="card memo"><div class="dialwrap">${dial({h:4,m:39,hl:'both'})}</div><p class="small" style="text-align:center"><b>4 ч 39 мин</b> или <b>16 ч 39 мин</b></p></div>
  ${D.memo.map(x=>`<div class="card memo"><b>${esc(x.h)}</b><p>${esc(x.t)}</p></div>`).join('')}`;
}

/* ---------- УРОК ---------- */
function startLevel(id){
  CUR={id,list:GEN[id](),i:0,ok:0,wrong:[],hinted:[]};ev('start',id);newTask();
}
function newTask(){
  const it=CUR.list[CUR.i];CUR.item=it;CUR.checked=false;CUR.helped=false;
  if(it.kind==='read')CUR.st={f:['',''],act:0};
  else if(it.kind==='num')CUR.st={f:it.fields.map(()=>''),act:0};
  else if(it.kind==='set')CUR.st={t:((it.h+6)%12)*60,moved:false}; // стартовое положение: обе стрелки видны и не подсказывают ответ
  else CUR.st={sel:null};
  renderLesson();
}
function renderLesson(){
  inLesson(true);const id=CUR.id,L=D.levels[id],N=CUR.list.length;
  app().innerHTML=`<div class="ltop"><button type="button" class="iconbtn" id="quit" aria-label="Выйти из урока">${I.x}</button><div class="pbar"><i style="width:${CUR.i/N*100}%"></i></div><span class="cnt">${CUR.i+1}/${N}</span></div>
  <div class="qhead"><span class="lvtag">${lvLabel(id)} · ${esc(L.short)}</span><h2 class="qtitle">${taskTitle()}</h2>
  <button type="button" class="helpbtn" id="help"><span class="q">?</span><span>Что нужно сделать?</span></button></div>
  <div class="card board" id="board"></div>`;
  $('#quit').onclick=quitSheet;$('#help').onclick=openHelp;
  $('#board').addEventListener('click',onBoard);
  drawBoard();drawCheck();window.scrollTo(0,0);
  if(CUR.i===0&&!lvState(id).runs)nudge(false);else armNudge();
}
// Заголовок — сам вопрос задания (HTML: в вопросах бывает <b>).
function taskTitle(){
  const it=CUR.item;
  if(it.kind==='set')return`Поставь стрелки: <b>${esc(fmt(it.show,it.m))}</b>`;
  if(it.kind==='choice')return it.q;
  if(it.kind==='cmp')return'Сравни и поставь знак &gt;, &lt; или =';
  if(it.kind==='num')return'Переведи и запиши ответ';
  if(it.kind==='read'&&it.need24)return`Сейчас <b>${it.part}</b>. Который час?`;
  return esc(D.levels[CUR.id].task);
}
let NUDGE=null;
function armNudge(){clearTimeout(NUDGE);NUDGE=setTimeout(()=>nudge(true),15000)}
function nudge(withText){const b=$('#help');if(!b||!CUR||CUR.checked||CUR.helped)return;b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge');if(withText)say('Не понятно, что делать? Нажми «Что нужно сделать?» вверху.')}
function say(t){const m=$('#msg');if(m)m.textContent=t}

function fieldsHTML(units,vals,act,locked){
  return`<div class="tfields">${units.map((u,k)=>`<button type="button" class="tf ${k===act&&!locked?'act':''}" data-f="${k}" aria-label="Окошко ${esc(u)}"><span class="v">${esc(vals[k])||'&nbsp;'}</span></button><span class="u">${esc(u)}</span>`).join('')}</div>`;
}
function drawBoard(){
  const it=CUR.item,st=CUR.st;let h='';
  if(it.kind==='read'){
    h=`${it.need24?`<div class="scene">${ICON[it.icon]}</div>`:''}<div class="dialwrap">${dial({h:it.h,m:it.m})}</div>${fieldsHTML(['ч','мин'],st.f,st.act,CUR.checked)}<p class="msg" id="msg">${CUR.checked?'':'Набери ответ на цифрах внизу.'}</p>`;
  }else if(it.kind==='set'){
    const t=st.t;h=`<div class="dialwrap">${dial({h:Math.floor(t/60),m:t%60,drag:!CUR.checked,id:'dset'})}</div><p class="msg" id="msg">${CUR.checked?'':st.moved?'Когда стрелки на месте, нажми «Проверить».':'Тяни длинную стрелку пальцем, потом короткую.'}</p>`;
  }else if(it.kind==='num'){
    const units=it.fields.map(f=>f.u);
    h=`<div class="eq"><span class="eqq">${esc(it.parts[0])}</span>${fieldsHTML(units,st.f,st.act,CUR.checked)}</div><p class="msg" id="msg"></p>`;
  }else if(it.kind==='cmp'){
    h=`<div class="cmp"><span class="cv">${esc(it.left)}</span><span class="cslot ${st.sel?'on':''}">${st.sel?esc(st.sel):'?'}</span><span class="cv">${esc(it.right)}</span></div>
    <div class="signs">${['<','=','>'].map(s=>{let cls='';if(CUR.checked){cls=s===it.sign?'ok':(s===st.sel?'bad':'')}return`<button type="button" class="sgn ${cls}" data-s="${s}" aria-pressed="${st.sel===s}">${s==='<'?'&lt;':s==='>'?'&gt;':'='}</button>`}).join('')}</div><p class="msg" id="msg"></p>`;
  }else{
    const v=it.vis||{};
    h=`${v.icon?`<div class="scene">${ICON[v.icon]}</div>`:''}${v.dial?`<div class="dialwrap">${dial(Object.assign({small:true},v.dial))}</div>`:''}${v.elec?elec(v.elec):''}
    <div class="opts">${it.opts.map((o,k)=>{let cls='';if(CUR.checked){cls=o.ok?'ok':(st.sel===k?'bad':'')}return`<button type="button" class="opt ${cls}" data-o="${k}" aria-pressed="${st.sel===k}">${esc(o.t)}</button>`}).join('')}</div><p class="msg" id="msg"></p>`;
  }
  $('#board').innerHTML=h;
  if(it.kind==='set'&&!CUR.checked)bindDrag();
}
function onBoard(e){
  if(CUR.checked)return;
  const el=e.target.closest('[data-f],[data-o],[data-s]');if(!el)return;
  const st=CUR.st;
  if(el.dataset.f!==undefined)st.act=+el.dataset.f;
  else if(el.dataset.o!==undefined)st.sel=+el.dataset.o;
  else if(el.dataset.s)st.sel=el.dataset.s;
  armNudge();drawBoard();drawCheck();
}
/* перетаскивание стрелок: минутная шагает по 5 минут, часовая едет вместе с ней */
function bindDrag(){
  const svg=$('#dset');if(!svg)return;let which=null;
  const pt=e=>{const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*200-100,y=(e.clientY-r.top)/r.height*200-100;let a=Math.atan2(x,-y)*180/Math.PI;if(a<0)a+=360;return{a,d:Math.hypot(x,y)}};
  const angDiff=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d};
  const apply=p=>{
    const st=CUR.st;let t=st.t;const m=t%60;
    if(which==='m'){let nm=Math.round(p.a/30)*5%60;let dlt=nm-m;if(dlt>30)dlt-=60;if(dlt<-30)dlt+=60;t=(t+dlt+720)%720}
    else{const h=((Math.round(p.a/30-m/60)%12)+12)%12;t=h*60+m}
    if(t!==st.t||!st.moved){st.t=t;st.moved=true;const T=handPaths(Math.floor(t/60),t%60);
      svg.querySelector('.hand-h').setAttribute('transform',T.hour);svg.querySelector('.hand-m').setAttribute('transform',T.minute);
      const k=svg.querySelector('.hand-h-knob');if(k)k.setAttribute('transform',T.hour);drawCheck()}
  };
  svg.addEventListener('pointerdown',e=>{
    if(CUR.checked)return;e.preventDefault();const p=pt(e),A=ang(Math.floor(CUR.st.t/60),CUR.st.t%60);
    const dh=angDiff(p.a,A.hr),dm=angDiff(p.a,A.mn);
    which=(p.d<62&&dh<45)||(dh<dm&&p.d<75)?'h':'m';
    try{svg.setPointerCapture(e.pointerId)}catch(_){}
    svg.classList.add('grab');clearTimeout(NUDGE);apply(p);
  });
  svg.addEventListener('pointermove',e=>{if(!which)return;e.preventDefault();apply(pt(e))});
  const end=()=>{if(!which)return;which=null;svg.classList.remove('grab');armNudge();say('Когда стрелки на месте, нажми «Проверить».')};
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
}
function canCheck(){
  const it=CUR.item,st=CUR.st;
  if(it.kind==='read')return st.f[0]!=='';
  if(it.kind==='num')return st.f.every(v=>v!=='');
  if(it.kind==='set')return st.moved;
  return st.sel!==null;
}
function keypad(){
  const k=n=>`<button type="button" class="key" data-k="${n}">${n}</button>`;
  return`<div class="keys" role="group" aria-label="Цифры">${k(1)}${k(2)}${k(3)}<button type="button" class="key fn" data-k="bs" aria-label="Стереть">⌫</button>${k(4)}${k(5)}${k(6)}<button type="button" class="key fn" data-k="nx" aria-label="Следующее окошко">→</button>${k(7)}${k(8)}${k(9)}${k(0)}</div>`;
}
function onKey(k){
  if(CUR.checked)return;const st=CUR.st,n=st.f.length;
  if(k==='bs'){if(st.f[st.act]==='')st.act=Math.max(0,st.act-1);else st.f[st.act]=st.f[st.act].slice(0,-1)}
  else if(k==='nx')st.act=(st.act+1)%n;
  else{if(st.f[st.act].length>=2)return;st.f[st.act]+=k;
    const it=CUR.item,one=it.kind==='read'?(st.act===0&&+st.f[0]>=3):(it.kind==='num'&&['сут','нед.','год(а)'].includes(it.fields[st.act].u)&&it.fields.length>1);
    if((st.f[st.act].length>=2||one)&&st.act<n-1)st.act++}
  armNudge();drawBoard();drawCheck();
}
function drawCheck(){
  const cb=$('#checkbar');cb.hidden=false;cb.className='checkbar';
  const it=CUR.item,ok=canCheck(),kp=it.kind==='read'||it.kind==='num';
  $('#checkin').innerHTML=`${kp?keypad():''}<button type="button" class="btn wide okb" id="check" ${ok?'':'disabled'}>Проверить</button>`;
  $('#check').onclick=check;
  if(kp)$('#checkin').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>onKey(b.dataset.k));
}

/* ---------- проверка ---------- */
function readWhy(it,H,M){
  const h=it.h,m=it.m,nx=h%12+1,num=m===0?12:m/5;
  if(H%12===(m===0?12:Math.floor(m/5))%12&&M===h*5%60&&!(H%12===h%12&&M===m))return'Стрелки перепутаны: короткая стрелка показывает часы, длинная — минуты.';
  if(H%12!==h%12){
    if(H%12===nx%12&&m>0)return`Короткая стрелка ещё не дошла до ${nx} — значит, ${h} ч.`;
    return`Часы показывает короткая стрелка. Она у ${h}: ${h} ч.`;
  }
  if(m%5===0)return`Длинная стрелка на ${num}: ${m===0?'это 0 мин, ровно '+h+' ч':num+' раз по 5 = '+m+' мин'}.`;
  const b=Math.floor(m/5),base=b*5;
  return`Длинная стрелка прошла ${b===0?12:b}: это ${base} мин и ещё ${m-base} ${U.plural(m-base,'деление','деления','делений')} — ${m} мин.`;
}
function grade(){
  const it=CUR.item,st=CUR.st;
  if(it.kind==='read'){
    const H=+st.f[0],M=st.f[1]===''?0:+st.f[1];
    const alt=it.h===12?0:it.h+12;
    if(it.need24){
      const ok=M===it.m&&H===it.H;
      let why='';
      if(!ok){why=(H%12===it.h%12&&M===it.m)?`Сейчас ${it.part}, а после 12 ч часы считают дальше: ${it.h} + 12 = ${it.H}. На часах это число во внутреннем круге рядом с ${it.h}.`:readWhy(it,H,M)+` Сейчас ${it.part}: ${it.h} + 12 = ${it.H}.`}
      return{ok,why,ans:dial({h:it.h,m:it.m,small:true}),ansText:fmt(it.H,it.m)};
    }
    const ok=M===it.m&&H>=0&&H<=23&&H%12===it.h%12;
    return{ok,why:ok?'':readWhy(it,H,M),ans:dial({h:it.h,m:it.m,small:true}),ansText:`${fmt(it.h,it.m)} или ${fmt(alt,it.m)}`,
      note:ok?`Можно записать и так: ${H<12&&H!==0?fmt(alt,it.m):fmt(it.h,it.m)}.`:''};
  }
  if(it.kind==='set'){
    const t=st.t,H=Math.floor(t/60),M=t%60,want=(it.h%12)*60+it.m,ok=t===want;
    let why='';
    if(!ok){why=M!==it.m?`Длинная стрелка должна стоять на ${it.m===0?12:it.m/5}: ${it.m===0?'0 мин':(it.m/5)+' раз по 5 = '+it.m+' мин'}.`:`Короткая стрелка показывает часы: её место у ${it.h}.`;
      if(it.show!==it.h)why+=` ${it.show} ч — это ${it.h} ч дня.`}
    return{ok,why,ans:dial({h:it.h,m:it.m,small:true,ghost:null}),ansText:fmt(it.show,it.m)};
  }
  if(it.kind==='num'){
    const ok=it.fields.every((f,k)=>+st.f[k]===f.a);
    return{ok,why:it.why,ansText:it.parts[0]+' '+it.fields.map(f=>f.a+' '+f.u).join(' ')};
  }
  if(it.kind==='cmp'){
    const ok=st.sel===it.sign;return{ok,why:it.why,ansText:`${it.left} ${it.sign} ${it.right}`};
  }
  const o=it.opts[st.sel],good=it.opts.find(x=>x.ok);
  return{ok:o.ok,why:it.why,ans:it.ans?dial({h:it.ans.h,m:it.ans.m,small:true}):'',ansText:good.t};
}
function check(){
  if(CUR.checked||!canCheck())return;
  const r=grade();CUR.checked=true;clearTimeout(NUDGE);
  const lab=CUR.item.label||fmt(CUR.item.show||CUR.item.H||CUR.item.h,CUR.item.m);
  // ответ после подсказки не засчитывается как правильный, задание помечается «с подсказкой»
  if(CUR.helped){CUR.hinted.push(lab);S.hints[lab]=(S.hints[lab]||0)+1}
  if(r.ok&&!CUR.helped)CUR.ok++;else if(!r.ok){CUR.wrong.push(lab);S.errs[lab]=(S.errs[lab]||0)+1}
  U.logDay(TOPIC.id);save();
  drawBoard();
  const last=CUR.i>=CUR.list.length-1,cb=$('#checkbar');cb.className='checkbar '+(r.ok?'ok':'bad');
  $('#checkin').innerHTML=`<div class="verdict">${mascot(r.ok?'happy':'think')}<span class="v">${r.ok?(CUR.helped?'Верно, с подсказкой':esc(pick(D.praise))):'Посмотри, как правильно'}</span></div>
   ${r.ok&&r.note?`<p class="why">${esc(r.note)}</p>`:''}
   ${r.ok&&CUR.helped?'<p class="why">Задание с подсказкой не идёт в зачёт. Следующее попробуй сам, и оно засчитается.</p>':''}
   ${r.ok?'':`<div class="answer">${r.ans||''}<p class="anst">${esc(r.ansText)}</p></div><p class="why">${esc(r.why)}</p>${CUR.helped?'':'<p class="small muted">Если задание непонятно, нажми «Что нужно сделать?».</p>'}`}
   <button type="button" class="btn wide" id="next">${last?'Закончить':'Дальше'}</button>`;
  $('#next').onclick=()=>{CUR.i++;if(CUR.i>=CUR.list.length)finish();else newTask()};
}
function finish(){
  const id=CUR.id,N=CUR.list.length,pct=Math.round(CUR.ok/N*100),stars=pct>=90?3:pct>=70?2:1;
  const s=Object.assign({best:0,stars:0,done:false,runs:0},S.lv[id]);const wasDone=s.done;
  s.best=Math.max(s.best,pct);s.stars=Math.max(s.stars,stars);s.done=s.done||pct>=70;s.runs++;S.lv[id]=s;save();
  ev('finish',id);
  inLesson(false);$('#nav').hidden=true;
  const L=secOf(id).levels,nxt=L[L.indexOf(id)+1]||null;
  const opened=!wasDone&&s.done&&nxt;
  const wrong=[...new Set(CUR.wrong)],hinted=[...new Set(CUR.hinted)];
  app().innerHTML=`<div class="card finish">${mascot(pct>=70?'wow':'happy')}
   <h1>${pct>=70?'Уровень пройден!':'Хорошая тренировка!'}</h1>
   ${U.starRow(stars,3)}
   <div class="tiles"><div class="tile" style="--tc:var(--ok)"><span class="h">Верно</span><span class="b">${CUR.ok}/${N}</span></div><div class="tile" style="--tc:var(--gold)"><span class="h">Звёзды</span><span class="b">${stars}</span></div><div class="tile" style="--tc:var(--fire)"><span class="h">Дней подряд</span><span class="b">${U.streak(TOPIC.id)}</span></div></div>
   ${opened?`<p><b>Открыт уровень ${lvLabel(nxt)}: «${esc(D.levels[nxt].name)}»</b></p>`:''}
   ${pct<70?`<p class="muted">Чтобы открыть следующий уровень, нужно 7 верных ответов из 10. Попробуй ещё раз, у тебя получится.</p>`:''}
   ${hinted.length?`<p class="small muted">С подсказкой (не в зачёт): ${hinted.map(esc).join('; ')}</p>`:''}
   ${wrong.length?`<p class="small muted">Повтори: ${wrong.map(esc).join('; ')}</p>`:''}
   <div style="display:flex;flex-direction:column;gap:12px;width:100%">
    ${s.done&&nxt?`<button type="button" class="btn wide" id="f-next">Уровень ${lvLabel(nxt)}</button>`:''}
    <button type="button" class="btn wide ${s.done&&nxt?'ghost':''}" id="f-again">Ещё раз</button>
    <button type="button" class="btn wide ghost" id="f-home">К уровням</button></div></div>`;
  const nx=$('#f-next');if(nx)nx.onclick=()=>startLevel(nxt);
  $('#f-again').onclick=()=>startLevel(id);$('#f-home').onclick=()=>go('levels');
  window.scrollTo(0,0);
}

/* ---------- листы: выход и подсказка ---------- */
function closeSheet(){U.stop();$('#sheet').innerHTML=''}
function sheet(html){$('#sheet').innerHTML=`<div class="scrim" id="scrim"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  $('#scrim').onclick=e=>{if(e.target.id==='scrim')closeSheet()}}
function quitSheet(){
  sheet(`<h2>Выйти из урока?</h2><p class="muted">Ответы этого урока не сохранятся. Звёзды за прошлые уроки останутся.</p>
   <button type="button" class="btn wide" id="q-stay">Продолжить урок</button><button type="button" class="btn wide ghost" id="q-go">Выйти</button>`);
  $('#q-stay').onclick=closeSheet;$('#q-go').onclick=()=>{closeSheet();CUR=null;go('levels')};
}
// Пример всегда на другом времени / числе, чем в задании.
function sameAsTask(ex,it){
  if(ex.time){const t=parseT(ex.time);const a=it.ans||(it.kind==='read'||it.kind==='set'?{h:it.h,m:it.m}:null);if(a&&t.h%12===a.h%12&&t.m===a.m)return true}
  if(ex.key&&it.key&&ex.key===it.key)return true;
  if(it.kind==='num'&&ex.lead.startsWith(it.parts[0]))return true;
  if(it.kind==='cmp'&&ex.lead===it.label)return true;
  if(it.kind==='choice'&&it.label&&ex.lead.includes(it.label))return true;
  return false;
}
let HELP=null;
function openHelp(){
  const id=CUR.id,H=D.help[id];
  let pool=H.examples.filter(e=>!sameAsTask(e,CUR.item));
  if(CUR.item.kind==='read'){const same=pool.filter(e=>!!e.need24===!!CUR.item.need24);if(same.length)pool=same}
  HELP={id,ex:pick(pool.length?pool:H.examples),k:0};
  if(!CUR.checked){CUR.helped=true;clearTimeout(NUDGE);const b=$('#help');if(b)b.classList.remove('nudge')}
  ev('help',id);drawHelp();
}
function exVisual(ex,st){
  if(ex.time){const t=parseT(st&&st.show?st.show:ex.time);return`<div class="dialwrap">${dial({h:t.h,m:t.m,hl:st&&st.hl,arc:st&&st.arc,small:true})}</div>`}
  if(ex.elec)return elec(ex.elec);
  return'';
}
function drawHelp(){
  const H=D.help[HELP.id],ex=HELP.ex,st=ex.steps[HELP.k],last=HELP.k>=ex.steps.length-1;
  sheet(`<div class="sheethead"><h2>Что нужно сделать?</h2><button type="button" class="iconbtn" id="h-x" aria-label="Закрыть">${I.x}</button></div>
   <div class="mascotline">${mascot('happy')}<div class="bubble">${esc(H.say)}</div></div>
   ${U.canSpeak()?`<button type="button" class="btn ghost" id="h-say" style="align-self:flex-start;display:flex;gap:8px;align-items:center;padding:9px 14px;font-size:.85rem"><span style="width:22px;height:22px;display:inline-grid">${I.speaker}</span>Послушать</button>`:''}
   <div class="exbox"><span class="lbl">Пример на другом ${HELP.id[0]==='a'?'времени':'числе'}</span><p class="lead">${ex.icon?`<span class="mini">${ICON[ex.icon]}</span>`:''}${esc(ex.lead)}</p>
    ${exVisual(ex,st)}
    <p class="steptext">${esc(st.text)}</p>
    <div class="row" style="justify-content:space-between"><span class="stepdots">${ex.steps.map((_,i)=>`<i class="${i<=HELP.k?'on':''}"></i>`).join('')}</span>
    <button type="button" class="btn ghost" id="h-step">${last?'Сначала':'Дальше'}</button></div></div>
   <button type="button" class="btn wide" id="h-ok">Понятно, попробую сам</button>`);
  $('#h-x').onclick=closeSheet;$('#h-ok').onclick=closeSheet;
  $('#h-step').onclick=()=>{HELP.k=last?0:HELP.k+1;drawHelp()};
  const sp=$('#h-say');if(sp)sp.onclick=()=>U.speak(H.say+' '+ex.lead+'. '+ex.steps.map(s=>s.text).join(' '));
}

/* ---------- Я ---------- */
function reportText(){
  const nm=U.getName();const L=[`Тренажёр «Часы и время» · 2 класс`];
  if(nm)L.push('Ученик: '+nm);
  D.sections.forEach(sec=>{L.push(sec.name+':');sec.levels.forEach(id=>{const s=lvState(id);L.push(`${lvLabel(id)}. ${D.levels[id].name} — ${s.runs?`лучший результат ${s.best}%, ${'★'.repeat(s.stars)}${s.done?' (пройден)':''}`:'ещё не начат'}`)})});
  L.push(`Звёзды: ${totalStars()} из ${MAXSTARS()} · дней подряд: ${U.streak(TOPIC.id)}`);
  const er=Object.entries(S.errs).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([w,c])=>c>1?`${w} (${c})`:w);
  L.push(er.length?'Ошибки: '+er.join('; '):'Ошибок пока нет.');
  const hn=Object.entries(S.hints).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([w,c])=>c>1?`${w} (${c})`:w);
  if(hn.length)L.push('С подсказкой: '+hn.join('; '));
  return L.join('\n');
}
function renderMe(){
  const all=allLevels(),done=all.filter(id=>lvState(id).done).length;
  const er=Object.entries(S.errs).sort((a,b)=>b[1]-a[1]).slice(0,12),hn=Object.entries(S.hints).sort((a,b)=>b[1]-a[1]).slice(0,12);
  app().innerHTML=`<div class="topbar"><h1>Мой прогресс</h1><div id="name"></div></div>
  <div class="tiles"><div class="tile" style="--tc:var(--fire)"><span class="h">Дней подряд</span><span class="b">${U.streak(TOPIC.id)}</span></div><div class="tile" style="--tc:var(--gold)"><span class="h">Звёзды</span><span class="b">${totalStars()}/${MAXSTARS()}</span></div><div class="tile" style="--tc:var(--accent)"><span class="h">Уровни</span><span class="b">${done}/${all.length}</span></div></div>
  ${D.sections.map(sec=>`<div class="card"><div class="eyebrow">${esc(sec.name)}</div>${sec.levels.map(id=>{const s=lvState(id);return`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span style="min-width:0"><b>${lvLabel(id)}. ${esc(D.levels[id].name)}</b><br><span class="small muted">${s.runs?'Лучший результат: '+s.best+'%':'Ещё не начат'}</span></span>${U.starRow(s.stars,3)}</div>`}).join('')}</div>`).join('')}
  ${er.length?`<div class="card"><div class="eyebrow">Где были ошибки</div><p>${er.map(([w,c])=>esc(w)+(c>1?` <span class="muted small">×${c}</span>`:'')).join('; ')}</p></div>`:''}
  ${hn.length?`<div class="card"><div class="eyebrow">С подсказкой</div><p>${hn.map(([w,c])=>esc(w)+(c>1?` <span class="muted small">×${c}</span>`:'')).join('; ')}</p></div>`:''}
  <div class="card"><div class="eyebrow">Все темы</div><p class="small">Звёзд во всех темах: <b>${U.totalStars()}</b> · дней подряд: <b>${U.streak()}</b></p></div>
  <div class="card"><div class="eyebrow">Для родителей</div><p class="small muted">Прогресс хранится только на этом телефоне. Нажми кнопку и вставь сообщение в WhatsApp учителю.</p>
   <button type="button" class="btn wide" id="rep">Скопировать отчёт</button><div id="rep-box"></div></div>
  ${U.TTS.avail?`<div class="card"><div class="row" style="justify-content:space-between"><b>Озвучка подсказок</b><button type="button" class="btn ghost" id="voice" aria-pressed="${U.voiceOn()}">${U.voiceOn()?'Включена':'Выключена'}</button></div></div>`:''}
  <p style="text-align:center"><a class="linkbtn" href="#teacher">Для учителя</a></p>`;
  U.nameUI($('#name'),renderMe);
  $('#rep').onclick=()=>U.copyOut(reportText(),'#rep-box','Отчёт скопирован. Вставь его в WhatsApp.');
  const v=$('#voice');if(v)v.onclick=()=>{U.setVoice(!U.voiceOn());renderMe()};
}

/* ---------- УЧИТЕЛЬ (#teacher) ---------- */
function sampleText(it){
  if(it.kind==='read')return it.need24?`«Сейчас ${it.part}», часы показывают ${fmt(it.h,it.m)} → ответ «${fmt(it.H,it.m)}»`:`часы показывают ${fmt(it.h,it.m)} → ответ «${fmt(it.h,it.m)}» или «${fmt(it.h===12?0:it.h+12,it.m)}»`;
  if(it.kind==='set')return`поставить стрелки на ${fmt(it.show,it.m)}`;
  if(it.kind==='num')return it.label;
  if(it.kind==='cmp')return`${it.left} * ${it.right} → ${it.sign}`;
  const q=it.q.replace(/<[^>]+>/g,'');const v=it.vis||{};
  return`${v.elec?'[электронные часы '+v.elec+'] ':''}${v.dial?'[часы '+fmt(v.dial.h,v.dial.m)+'] ':''}${q} Варианты: ${it.opts.map(o=>o.ok?'✔ '+o.t:o.t).join(' / ')}`;
}
function renderTeacher(){
  inLesson(false);tab='me';renderTabs();
  app().innerHTML=`<a class="back" href="#" id="t-back">${I.back}К тренажёру</a>
  <header class="hello"><span class="eyebrow">Для учителя · прототип</span><h1>Часы и время</h1></header>
  <div class="card note"><p>${esc(D.teacherNote)}</p></div>
  <div class="card"><p class="small"><b>Сделано по учебнику:</b> ${esc(D.source)}.</p>
   <p class="small">Два раздела, оба открыты сразу. Внутри раздела следующий уровень открывается после 7 верных ответов из 10. В уроке 10 заданий, 5–10 минут; задания каждый раз новые. В каждом задании есть кнопка «Что нужно сделать?»: она объясняет задание простыми словами и показывает пример по шагам на другом времени или числе, но не даёт ответ. Если ребёнок открыл подсказку, ответ не засчитывается и помечается «с подсказкой».</p>
   <p class="small">Время пишется как в учебнике: «4 ч 39 мин». На всех циферблатах, как на часах в учебнике (стр. 104), есть внутренний круг с числами 13–24. В уровнях А1–А3 половина заданий без подсказки о времени суток — там засчитываются оба ответа («4 ч» и «16 ч»), после верного ответа показывается вторая запись; в другой половине написано «Сейчас день / вечер», и нужен ответ в 24-часовом виде (13–22 ч). В А4 половина заданий — время после полудня (например, «поставь 19 ч 20 мин»). Стрелки ребёнку называются так: короткая стрелка показывает часы, длинная — минуты (слов «часовая/минутная» в учебнике нет). Части суток в заданиях: утро 6–10 ч, день 13–16 ч, вечер 18–22 ч, ночь 1–3 ч — границ учебник не задаёт, поэтому спорных часов в заданиях нет. Все числа в пределах 100.</p></div>
  ${D.sections.map(sec=>`<h2>${esc(sec.name)} <span class="small muted">· ${sec.codes.join(', ')}</span></h2>
   ${sec.levels.map(id=>{const L=D.levels[id],H=D.help[id];const sm=GEN[id]().slice(0,4);
   return`<details class="tblock" ${id==='a1'?'open':''}><summary>${lvLabel(id)}. ${esc(L.name)} <span class="small muted">· ${esc(L.code)} · ${esc(L.pages)}</span></summary><div class="in">
    <div class="eyebrow">Примеры заданий</div><ul class="small tlist">${sm.map(it=>`<li>${esc(sampleText(it))}</li>`).join('')}</ul>
    <div class="eyebrow">«Что нужно сделать?»</div><p>${esc(H.say)}</p>
    ${H.examples.map(ex=>`<div class="exbox"><span class="lbl">Пример: ${esc(ex.lead)}</span>${exVisual(ex,ex.steps[ex.steps.length-1])}<ol class="small" style="margin:0;padding-left:20px">${ex.steps.map(s=>`<li>${esc(s.text)}</li>`).join('')}</ol></div>`).join('')}
   </div></details>`}).join('')}`).join('')}
  <div class="card"><b>Посмотреть все уровни</b><p class="small muted">Чтобы проверить уровни, не проходя предыдущие.</p>
   <button type="button" class="btn ghost wide" id="t-unlock">${S.unlockAll?'Вернуть обычный порядок':'Открыть все уровни'}</button>
   <button type="button" class="btn ghost wide" id="t-reset">Сбросить прогресс этой темы</button><p class="small" id="t-msg"></p></div>`;
  $('#t-back').onclick=e=>{e.preventDefault();tab='levels';location.hash=''};
  $('#t-unlock').onclick=()=>{S.unlockAll=!S.unlockAll;save();renderTeacher()};
  let armed=false;$('#t-reset').onclick=()=>{if(!armed){armed=true;$('#t-reset').textContent='Точно сбросить? Нажмите ещё раз';return}
    S=def();save();$('#t-msg').textContent='Прогресс темы сброшен.';$('#t-reset').textContent='Сбросить прогресс этой темы';armed=false};
  window.scrollTo(0,0);
}

/* ---------- запуск ---------- */
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){CUR=null;go(b.dataset.tab)}});
window.addEventListener('hashchange',route);
document.addEventListener('uroki:tts',()=>{if(HELP&&$('#sheet').innerHTML)drawHelp()});
load();U.initGC();
if(/[?&]debug=1/.test(location.search))window.__chasy={cur:()=>CUR,help:()=>HELP,gen:id=>GEN[id](),S:()=>S}; // только для автотестов
fetch('data.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
  D=d;U.setStars(TOPIC.id,totalStars());
  renderTabs();route();ev('open');
}).catch(e=>{app().innerHTML=`<div class="card empty">${mascot('think')}<h2>Не получилось загрузить задания</h2><p class="muted">Проверь интернет и обнови страницу.</p><button type="button" class="btn" onclick="location.reload()">Обновить</button></div>`});
})();
