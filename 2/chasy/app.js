/* Тема «Часы и время», 2 класс, математика. Тексты и объяснения — в data.json, оболочка — в /shared/shell.js (объект U).
   Форматы как в учебнике (Оспанов и др., Атамұра 2022, ч. 1, уроки 51–55): «4 ч 39 мин», «4 ч или 16 ч», «20 минут десятого», «без 20 десять»,
   электронные часы со словами «утра / дня / вечера / ночи», единицы ч, мин, сут, нед., мес., год.
   Каждый уровень: «Узнай» (экраны с действием) → «Вместе» (задания по шагам, без звёзд) → «Сам» (звёзды). При ошибке тренажёр определяет тип ошибки (swap, nexthour, digitmin, ampm, units) и объясняет на тех же часах. */
(function(){
"use strict";
const TOPIC={grade:'2',id:'chasy'};
const ev=(name,...rest)=>U.ev(TOPIC,name,...rest);
const {$,esc,I}=U;
/* дизайн-система v1: Руру и значки обратной связи. Руру маленький в заданиях, крупный — только на итоге. */
const RR='#rr';
const mood=m=>U.ruruMood(RR,m);
const look=t=>U.ruruLook(RR,t);
const VI={arr:'<svg class="arr" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h19M16 7l7 7-7 7"/></svg>',
  pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  fok:'<svg viewBox="0 0 36 36" aria-hidden="true"><defs><linearGradient id="fiok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFCB45"/><stop offset="1" stop-color="#FDA015"/></linearGradient></defs><circle cx="18" cy="18" r="14" fill="url(#fiok)"/><path d="M11 18.5l4.6 4.6L25 13.6" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fstar:'<svg viewBox="0 0 36 36" aria-hidden="true"><defs><linearGradient id="fist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFCB45"/><stop offset="1" stop-color="#FDA015"/></linearGradient></defs><path d="M18 3.5l4.4 9 9.9 1.4-7.2 7 1.7 9.8L18 26l-8.8 4.7 1.7-9.8-7.2-7 9.9-1.4z" fill="url(#fist)" stroke="#F59A0E" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  ffire:'<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 3c1.8 6.3 9.6 9.4 9.6 18.6a9.6 9.6 0 0 1-19.2 0c0-4.8 3-8 4.8-9.6 0 3.3 1.7 5 3.2 5C16.4 10.6 14.9 7.4 18 3z" fill="#FDA617"/><path d="M18 19.8c2.4 2.4 4.6 3.9 4.6 7a4.6 4.6 0 0 1-9.2 0c0-2.4 1.5-3.9 4.6-7z" fill="#FFE07A"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  oops:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/></svg>',
  play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
  calc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M7.5 8.5h3M9 7v3M13.5 8.5h3M7.5 15.5l3-3M10.5 15.5l-3-3M13.5 14h3M13.5 16.5h3"/></svg>'};
const verdict=(ok,text)=>ok?`<div class="verdict"><span class="vbadge">${VI.ok}</span><span class="v">${text}</span></div>`:`<div class="verdict is-oops">${U.ruru({size:'md',mood:'oops'})}<span class="v">${text}</span></div>`;
const lessonTop=(i,N)=>`<div class="ltop"><button type="button" class="iconbtn cbtn" id="quit" aria-label="Выйти из урока">${I.x}</button><span class="lsubj">Математика</span><div class="lprog"><div class="pbar"><i style="width:${i/N*100}%"></i></div><span class="cnt">${i+1} из ${N}</span></div></div>`;
let D=null,S=null,tab='levels',CUR=null,LN=null;
const NSELF=7,NEED=5; // «Сам»: 7 заданий, уровень пройден от 5 верных (≥70%)

/* ---------- прогресс ---------- */
const def=()=>({v:2,lv:{},errs:{},hints:{},errT:{},learned:{},unlockAll:false});
function load(){const st=U.getJ('t:'+TOPIC.id,{});S=Object.assign(def(),st);['lv','errs','hints','errT','learned'].forEach(k=>{S[k]=S[k]||{}});
  if(st.v!==2){['a1','a2','a3','a4','a5','a6'].forEach(k=>{delete S.lv[k]});S.v=2}} // уровни А перестроены: старые результаты А1–А6 не подходят
function save(){U.setJ('t:'+TOPIC.id,S);U.setStars(TOPIC.id,totalStars())}
const lvState=id=>S.lv[id]||{best:0,stars:0,done:false,runs:0};
const totalStars=()=>Object.values(S.lv).reduce((a,x)=>a+(x.stars||0),0);
const allLevels=()=>D.sections.flatMap(s=>s.levels);
const secOf=id=>D.sections.find(s=>s.levels.includes(id));
const prevOf=id=>{const L=secOf(id).levels,i=L.indexOf(id);return i>0?L[i-1]:null};
const unlocked=id=>{const p=prevOf(id);return !p||S.unlockAll||lvState(p).done};
const MAXSTARS=()=>allLevels().length*3;
const lvLabel=id=>(id[0]==='a'?'А':'Б')+id.slice(1);
const ERRNAME={swap:'перепутаны стрелки',nexthour:'взят следующий час',digitmin:'минуты прочитаны как цифра',ampm:'утро / вечер',units:'перевод единиц'};

/* ---------- мелочи ---------- */
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const h12=h=>{const x=h%12;return x===0?12:x};
const fmt=(h,m)=>m?`${h} ч ${m} мин`:`${h} ч`;
// неразрывный пробел между числом и единицей: «10 ч», «30 мин» не разрываются переносом
const nb=t=>String(t).replace(/(\d) (?=(ч|мин|сек|сут|дн|дня|дней|нед|мес|год|года|лет|век|века|веков)(?![а-яё]))/gi,'$1\u00A0');
const yrs=n=>n===1?'1 год':n<5?n+' года':n+' лет';
const partWord=h=>{for(const p of D.partsOfDay){if(p.from<=p.to?(h>=p.from&&h<=p.to):(h>=p.from||h<=p.to))return p.word}return ''};
const parseT=s=>{const[a,b]=String(s).split(':').map(Number);return{h:a,m:b||0}};
const pad2=n=>String(n).padStart(2,'0');
const strip=s=>String(s).replace(/<[^>]+>/g,'');
const NAMES=['Дана','Ерлан','Айдар','Мадина','Алия','Тимур'];
const fives=[0,5,10,15,20,25,30,35,40,45,50,55];
const reduceMotion=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};

/* ---------- циферблат (SVG) ---------- */
// o: {h,m, hl:'hour'|'minute'|'both', arc:[m0,m1], id, drag, small, ring, hi24, hit, nums, marks, hit24}
const ang=(h,m)=>({hr:((h%12)*60+m)/720*360,mn:m*6});
function pol(r,deg){const a=(deg-90)*Math.PI/180;return[(100+r*Math.cos(a)).toFixed(2),(100+r*Math.sin(a)).toFixed(2)]}
function handPaths(h,m){const A=ang(h,m);return{hour:`rotate(${A.hr} 100 100)`,minute:`rotate(${A.mn} 100 100)`}}
function arcD(a0,a1){const[x0,y0]=pol(85,a0*6),[x1,y1]=pol(85,Math.min(a1,59.99)*6);return`M${x0} ${y0} A85 85 0 ${(a1-a0)>30?1:0} 1 ${x1} ${y1}`}
let DIALN=0;
// радиус цифр (и точек нажатия на цифры, подсветки цифр) — один на все места
const NR=61;
function dial(o){
  o=o||{};const h=o.h==null?12:o.h,m=o.m||0,T=handPaths(h,m),u='d'+(++DIALN);
  // обод с объёмом (как в эталоне): голубой градиент + светлый кант, лицо — белое с лёгкой тенью к краю
  let g=`<defs><linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9AD6FF"/><stop offset=".45" stop-color="#56B3F7"/><stop offset="1" stop-color="#2D8FE8"/></linearGradient>`+
    `<radialGradient id="${u}f" cx=".5" cy=".42" r=".6"><stop offset=".75" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F1EDEA"/></radialGradient></defs>`+
    `<circle class="rim" cx="100" cy="100" r="98" fill="url(#${u}r)"/><circle cx="100" cy="100" r="96.5" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.5"/>`+
    `<circle class="face" cx="100" cy="100" r="88" fill="url(#${u}f)"/><circle cx="100" cy="100" r="88" fill="none" stroke="rgba(20,60,110,.18)" stroke-width="1.5"/>`;
  if(o.arc&&o.arc[1]>o.arc[0])g+=`<path class="arc" d="${arcD(o.arc[0],o.arc[1])}" fill="none" stroke="var(--gold)" stroke-width="8" stroke-linecap="round" opacity=".8"/>`;
  for(let i=0;i<60;i++){const big=i%5===0,[x0,y0]=pol(big?75:79,i*6),[x1,y1]=pol(83,i*6);g+=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="var(--ink)" stroke-width="${big?3:1.4}" stroke-linecap="round"/>`}
  (o.marks||[]).forEach(k=>{const[x,y]=pol(NR,k*30);g+=`<circle cx="${x}" cy="${y}" r="13" fill="var(--gold)" opacity=".6"/>`});
  for(let k=1;k<=12;k++){const[x,y]=pol(NR,k*30);g+=`<text x="${x}" y="${(+y+7.5).toFixed(2)}" text-anchor="middle" class="num">${k}</text>`}
  if(o.nums)for(let k=1;k<=12;k++){const[x,y]=pol(NR,k*30);g+=`<circle class="numhit" data-num="${k}" cx="${x}" cy="${y}" r="15"/>`}
  // внутренний круг 13–24, как на часах в учебнике (стр. 104): показываем только с уровня А4
  if(o.ring){g+=`<circle cx="100" cy="100" r="51" fill="var(--mabg)" opacity=".9"/>`;
    if(o.hi24){const[x,y]=pol(45,o.hi24*30);g+=`<circle class="hi24" cx="${x}" cy="${y}" r="10.5" fill="var(--gold)" opacity=".85"/>`}
    for(let k=1;k<=12;k++){const[x,y]=pol(45,k*30);g+=`<text x="${x}" y="${(+y+4.5).toFixed(2)}" text-anchor="middle" class="num24">${k+12}</text>`}
    if(o.hit24)for(let k=1;k<=12;k++){const[x,y]=pol(45,k*30);g+=`<circle class="numhit" data-n24="${k+12}" cx="${x}" cy="${y}" r="10"/>`}}
  const glow=(c,cl)=>`stroke="var(--gold)" stroke-width="${c}" opacity=".85" stroke-linecap="round" class="glow ${cl}"`;
  const hh=o.hl==='hour'||o.hl==='both',mh=o.hl==='minute'||o.hl==='both';
  g+=`<g class="hand-h" transform="${T.hour}">${hh?`<line x1="100" y1="108" x2="100" y2="68" ${glow(17,'pulse')}/>`:''}<line x1="100" y1="110" x2="100" y2="68" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/></g>`;
  g+=`<g class="hand-m" transform="${T.minute}">${mh?`<line x1="100" y1="112" x2="100" y2="20" ${glow(13,'pulse')}/>`:''}<line x1="100" y1="114" x2="100" y2="20" stroke="var(--ma)" stroke-width="5" stroke-linecap="round"/>${o.drag?'<circle class="handle" cx="100" cy="15" r="8.5" fill="var(--ma)" fill-opacity=".3" stroke="var(--ma)" stroke-width="2"/>':''}</g>`;
  if(o.drag&&!o.handle)g+=`<g class="hand-h-knob" transform="${T.hour}"><circle cx="100" cy="72" r="9" fill="var(--ink)" fill-opacity=".22"/></g>`;
  if(o.hit)g+=`<line class="hit" data-hand="hour" x1="100" y1="100" x2="100" y2="62" stroke-width="26" transform="${T.hour}"/><line class="hit" data-hand="minute" x1="100" y1="100" x2="100" y2="14" stroke-width="20" transform="${T.minute}"/>`;
  g+=`<circle cx="100" cy="100" r="7" fill="var(--ink)"/><circle cx="100" cy="100" r="2.5" fill="var(--card)"/>`;
  return`<svg class="dial ${o.small?'small':''} ${o.drag?'drag':''}" ${o.id?`id="${o.id}"`:''} viewBox="0 0 200 200" role="img" aria-label="Часы">${g}</svg>`;
}
const elec=s=>`<div class="elec" role="img" aria-label="Электронные часы ${esc(s)}"><span>${esc(s)}</span></div>`;
const ICON={
  sun:'<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="10" fill="#FFC531"/><g stroke="#F2A900" stroke-width="3.5" stroke-linecap="round"><path d="M24 4v6M24 38v6M4 24h6M38 24h6M9.9 9.9l4.2 4.2M33.9 33.9l4.2 4.2M9.9 38.1l4.2-4.2M33.9 14.1l4.2-4.2"/></g></svg>',
  moon:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6z" fill="#7B86C8"/><circle cx="38" cy="10" r="2" fill="#FFC531"/><circle cx="43" cy="20" r="1.5" fill="#FFC531"/></svg>'
};
// картинка к ошибке «в часе 100 минут»: 60 минут — это 12 раз по 5, или клетки для других единиц
function unitPic(big,small,k){
  if(k===60)return dial({h:12,m:0,arc:[0,60],small:true,hl:'minute'})+`<p class="anst">12 · 5 = 60 мин</p>`;
  const cells=Array.from({length:k},(_,i)=>`<i class="${k===24&&(i<6||i>=18)?'night':''}"></i>`).join('');
  return`<div class="cells c${k}">${cells}</div><p class="anst">1 ${big} = ${k} ${small}</p>`;
}

/* ---------- типы заданий, ошибки, генераторы ---------- */
// Все задания — объекты {kind,title,...}. kind: read, find, set, who(=choice), write, choice, num, cmp.
function rndTime(id){
  if(id==='a1')return{h:rnd(1,12),m:pick([0,30])};
  if(id==='a2')return{h:rnd(1,12),m:pick(fives)};
  if(id==='a3'){let m;do{m=rnd(1,59)}while(m%5===0);return{h:rnd(1,12),m}}
  return{h:rnd(1,10),m:pick(fives)};
}
const PARTS=[{p:'день',hs:[1,2,3,4],add:12,icon:'sun'},{p:'вечер',hs:[6,7,8,9,10],add:12,icon:'moon'},{p:'утро',hs:[6,7,8,9,10,11],add:0,icon:'sun'},{p:'ночь',hs:[1,2,3],add:0,icon:'moon'}];
const PW={'день':'дня','вечер':'вечера','утро':'утра','ночь':'ночи'};
function partTime(kind){const P=kind?PARTS.find(x=>x.p===kind):pick([PARTS[0],PARTS[1],PARTS[1],PARTS[0],PARTS[2],PARTS[3]]);
  const h=pick(P.hs),m=pick(fives);return{h,m,part:P.p,H:h+P.add,add:P.add,icon:P.icon}}
const ringOn=id=>id==='a4';
function readItem(id,t){
  const it={kind:'read',lv:id,h:t.h,m:t.m,key:`${t.h}:${t.m}:${t.part||''}`,ring:ringOn(id)};
  if(t.part){Object.assign(it,{need24:true,part:t.part,H:t.H,add:t.add,icon:t.icon});it.title=`Сейчас <b>${t.part}</b>. Который час?`}
  else it.title='Который час? Запиши время';
  return it;
}
function setItem(id,t,opt){
  opt=opt||{};const show=t.H||t.h;
  const it={kind:'set',lv:id,h:t.h,m:t.m,show,key:`set${t.h}:${t.m}:${show}`,ring:ringOn(id),fine:id==='a3'};
  const w=opt.scene?`${opt.scene} <b>${esc(fmt(opt.say?show:t.h,t.m))}</b>. Поставь стрелки.`:null;
  it.title=opt.title||w||`Поставь стрелки: <b>${esc(fmt(show,t.m))}</b>`;
  if(opt.say===false)it.title=`Поставь стрелки: <b>${esc(opt.phrase)}</b>`;
  return it;
}
// три циферблата для задания «Найди часы»; ошибочные — типичные ошибки
function findOpts(h,m,id){
  const used=new Set([h%12+':'+m]),cand=[];
  const dl=Math.round(m/5)||12,sm=(h%12)*5%60;cand.push({h:dl,m:sm,err:'swap'});
  cand.push({h:h%12+1,m,err:'nexthour'});
  cand.push({h:(h+10)%12+1,m,err:null});
  cand.push({h,m:(m+(m<30?15:-15)+60)%60,err:null});
  cand.push({h,m:(m+(m<30?30:-30)+60)%60,err:null});
  const out=[{h,m,ok:true}];
  shuffle(cand).sort((a,b)=>(b.err?1:0)-(a.err?1:0)).forEach(c=>{const k=c.h%12+':'+c.m;if(out.length<3&&!used.has(k)){used.add(k);out.push(Object.assign({ok:false},c))}});
  return shuffle(out);
}
function findItem(id,t,phrase){
  return{kind:'find',lv:id,h:t.h,m:t.m,key:`find${t.h}:${t.m}`,ring:ringOn(id),
    title:`Найди часы: <b>${esc(phrase||fmt(t.h,t.m))}</b>`,opts:findOpts(t.h,t.m,id),label:phrase||fmt(t.h,t.m)};
}
function kids(){const a=shuffle(NAMES.slice());return[a[0],a[1]]}
function whoItem(lv,extra,vis,claims,key,label,hint){
  const [n1,n2]=kids();
  const opts=shuffle([{t:`${n1}: ${claims[0].t}`,ok:true},{t:`${n2}: ${claims[1].t}`,ok:false,err:claims[1].err,why:claims[1].why}]);
  return{kind:'choice',who:true,lv,key:'who'+key,title:`<b>Кто прав?</b> ${extra}`,vis,opts,label,why:hint||'',ans:vis&&vis.dial};
}
// типичная ошибка при чтении часов: готовый неверный ответ + объяснение
function wrongRead(h,m){
  const L=[];const dl=Math.round(m/5)||12,sm=(h%12)*5%60;
  if(dl%12!==h%12||sm!==m)L.push({t:fmt(dl,h%12===0?12:h),err:'swap',why:'Стрелки перепутаны: короткая показывает часы, длинная — минуты.'});
  if(m>=30)L.push({t:fmt(h%12+1,m),err:'nexthour',why:`Короткая стрелка ещё не дошла до ${h%12+1}, значит пока ${h} ч.`});
  if(m>=10&&m%5===0)L.push({t:fmt(h,m/5),err:'digitmin',why:`Каждая цифра — это 5 минут: ${m/5} · 5 = ${m} мин.`});
  if(m%5!==0&&m>=5)L.push({t:fmt(h,Math.floor(m/5)),err:'digitmin',why:`Цифра — это 5 минут. Сначала ${Math.floor(m/5)*5} мин, потом ещё деления: ${m} мин.`});
  return pick(L.length?L:[{t:fmt(h%12+1,m),err:'nexthour',why:`Короткая стрелка показывает ${h} ч.`}]);
}
function whoRead(id,t){
  const w=wrongRead(t.h,t.m);
  return whoItem(id,'Часы показывают так.',{dial:{h:t.h,m:t.m,ring:ringOn(id)}},[{t:fmt(t.h,t.m)},w],`${t.h}:${t.m}`,`часы ${fmt(t.h,t.m)}`);
}
const LIFE12=['Урок начался в','Мама разбудила тебя в','Мультфильм начался в','Перемена началась в','Тренировка началась в'];
function lifeSet(id){const t=rndTime(id);return setItem(id,t,{scene:pick(LIFE12)})}
const LIFE24=[{t:'Мультфильм начался в',hs:[17,18,19,20]},{t:'Ужин был в',hs:[18,19,20]},{t:'Обед был в',hs:[13,14]},{t:'Секция началась в',hs:[15,16,17]},{t:'Ребята легли спать в',hs:[20,21,22]},{t:'Урок начался в',hs:[8,9,10]}];
function lifeWrite(){
  const sc=pick(LIFE24),H=pick(sc.hs),m=pick([0,0,15,30,45]),h=h12(H),w=partWord(H);
  return{kind:'write',lv:'a4',key:'w'+H+':'+m,title:`${sc.t} <b>${esc(fmt(h,m))} ${w}</b>. Запиши так, как на электронных часах.`,
    H,m,h,add:H>12?12:0,part:w,label:`${fmt(h,m)} ${w} = ${fmt(H,m)}`};
}
function genScene(){
  const sc=pick(D.a5scenes),H=pick(sc.hours),m=pick([0,0,30]),h=h12(H);
  const alt=H>=12?H-12:H+12,third=H+1;
  const opts=shuffle([{t:fmt(H,m),ok:true},{t:fmt(alt,m),ok:false,err:'ampm',why:H>=12?`${sc.part[0].toUpperCase()+sc.part.slice(1)} — это после 12 ч. Днём часы считают дальше 12: ${h} + 12 = ${H}.`:`Утром часы показывают до 12 ч, поэтому ${fmt(H,m)}.`},{t:fmt(third,m),ok:false}]);
  const why=H>=12?`${sc.part[0].toUpperCase()+sc.part.slice(1)} — это после 12 ч. Часы считают дальше: ${h} + 12 = ${H}. Ответ: ${fmt(H,m)}.`:`${sc.part==='ночь'?'Ночь — это время до утра, раньше 12 ч':'Утро — это время до 12 ч'}. Ответ: ${fmt(H,m)}.`;
  return{kind:'choice',lv:'a4',key:'s'+H+':'+m,title:`${esc(sc.text)}. Часы показывают так. Сколько времени?`,vis:{dial:{h,m,ring:true},icon:sc.icon},opts,why,label:`${sc.text} — ${fmt(H,m)}`,ans:{h,m},hi24:H>12?h:0};
}
function genElec(){
  const P=pick(D.partsOfDay),H=pick(P.gen),m=rnd(1,59),h=h12(H),w=P.word;
  const opts=[{t:`${fmt(h,m)} ${w}`,ok:true}];
  if(H>12)opts.push({t:`${fmt(H-10,m)} ${w}`,ok:false});
  const others=shuffle(D.partsOfDay.map(p=>p.word).filter(x=>x!==w));
  const opp={'утра':'вечера','вечера':'утра','дня':'ночи','ночи':'дня'}[w];
  [opp,...others.filter(x=>x!==opp)].forEach(x=>{if(opts.length<3)opts.push({t:`${fmt(h,m)} ${x}`,ok:false,err:x===opp?'ampm':null,why:x===opp?`${pad2(H)}:${pad2(m)} — это ${w}. ${H>12?`${H} − 12 = ${h}, и это ${w}`:`Это ${w}`}, а не ${x}.`:''})});
  const part={'утра':'утро','дня':'день','вечера':'вечер','ночи':'ночь'}[w];
  const why=H>12?`${H} ч — это после 12: ${H} − 12 = ${h}. Это ${part}: ${fmt(h,m)} ${w}.`:`${H} ч — это ${part}: ${fmt(h,m)} ${w}.`;
  return{kind:'choice',lv:'a4',key:'e'+H+':'+m,title:'Как назвать время на этих часах? Выбери ответ со словом «утра», «дня», «вечера» или «ночи».',vis:{elec:`${pad2(H)}:${pad2(m)}`},opts:shuffle(opts),why,label:`${pad2(H)}:${pad2(m)}`};
}
function genConv(){
  if(Math.random()<.5){
    const H=rnd(13,22),h=H-12,w=partWord(H);
    const opts=shuffle([{t:`${h} ч ${w}`,ok:true},{t:`${h} ч утра`,ok:false,err:'ampm',why:`${H} ч — это после 12, то есть не утро: ${H} − 12 = ${h}, ${h} ч ${w}.`},{t:`${H-10} ч ${w}`,ok:false}]);
    return{kind:'choice',lv:'a4',key:'c'+H,title:`Как по-другому назвать <b>${H} ч</b>?`,opts,why:`${H} ч — это после 12: ${H} − 12 = ${h}. Получается ${h} ч ${w}.`,label:`${H} ч = ${h} ч ${w}`};
  }
  const H=rnd(13,22),h=H-12,w=partWord(H);
  const opts=shuffle([{t:`${H} ч`,ok:true},{t:`${h} ч`,ok:false,err:'ampm',why:`Днём часы считают дальше 12: ${h} + 12 = ${H}.`},{t:`${h+10} ч`,ok:false}]);
  return{kind:'choice',lv:'a4',key:'d'+H,title:`Как по-другому записать <b>${h} ч ${w}</b>?`,opts,why:`После 12 часы считают дальше: ${h} + 12 = ${H}. ${h} ч ${w} — это ${H} ч.`,label:`${h} ч ${w} = ${H} ч`};
}
function whoAmpm(){
  const t=partTime(pick(['день','вечер','утро'])),good=fmt(t.H,t.m);
  const bad=t.add?{t:fmt(t.h,t.m),err:'ampm',why:`Сейчас ${t.part}, и после 12 ч часы считают дальше: ${t.h} + 12 = ${t.H}.`}:{t:fmt(t.h+12,t.m),err:'ampm',why:`Сейчас ${t.part}: утром часы показывают до 12 ч.`};
  const w=whoItem('a4',`Сейчас <b>${t.part}</b>. Часы показывают так.`,{dial:{h:t.h,m:t.m,ring:true},icon:t.icon},[{t:good},bad],'ap'+t.h+':'+t.m,`сейчас ${t.part}: ${good}`);
  w.hi24=t.add?t.h:0;return w;
}
function spokenOf(h,m){const nx=h%12+1;return m<30?`${m} минут ${D.hourWords.gen[nx]}`:`без ${60-m} ${D.hourWords.nom[nx]}`}
function spokenWhy(h,m){const nx=h%12+1,rec=fmt(h,m);
  return m<30?`«${D.hourWords.gen[nx]}» — ${h} ч прошло, ${nx} ещё нет. Значит, ${rec}.`
             :`До ${nx} ч осталось ${60-m} мин. В часе 60 минут: 60 − ${60-m} = ${m}. Это ${rec}.`}
function spTime(){return{h:rnd(1,12),m:pick([5,10,15,20,25,35,40,45,50,55])}}
function genSpoken(toRecord){
  const {h,m}=spTime(),nx=h%12+1,sp=spokenOf(h,m),rec=fmt(h,m),why=spokenWhy(h,m);
  if(toRecord){
    const tr=m<30?[{t:fmt(nx,m),err:'nexthour',why:`«${D.hourWords.gen[nx]}» — это ещё идёт ${nx}-й час: ${h} ч уже прошло, а ${nx} ещё нет.`},{t:fmt(h,60-m)}]:[{t:fmt(nx,60-m)},{t:fmt(h,60-m)}];
    const opts=shuffle([{t:rec,ok:true},...tr.filter(x=>x.t!==rec).map(x=>Object.assign({ok:false},x))]);
    return{kind:'choice',lv:'a5',key:'r'+h+':'+m,title:`Как записать: <b>«${esc(sp)}»</b>?`,opts,why,label:`${sp} = ${rec}`,ans:{h,m}};
  }
  const nh=D.hourWords.nom[h%12===0?12:h],gh=D.hourWords.gen[h];
  const tr=m<30?[`${m} минут ${gh}`,`без ${m} ${D.hourWords.nom[nx]}`]:[`без ${60-m} ${nh}`,`${60-m} минут ${D.hourWords.gen[nx]}`];
  const opts=shuffle([{t:sp,ok:true},...tr.map(t=>({t,ok:false}))]);
  return{kind:'choice',lv:'a5',key:'s'+h+':'+m,title:`Как говорят: <b>${rec}</b>?`,vis:{dial:{h,m}},opts,why,label:`${rec} = ${sp}`,ans:{h,m}};
}
function whoSpoken(){
  const {h,m}=spTime(),nx=h%12+1,sp=spokenOf(h,m),rec=fmt(h,m);
  const bad=m<30?{t:fmt(nx,m),err:'nexthour',why:`«${D.hourWords.gen[nx]}» — идёт ${nx}-й час, а ${nx} ч ещё не наступило. Верно: ${rec}.`}:{t:fmt(nx,m),err:'nexthour',why:`«без ${60-m} ${D.hourWords.nom[nx]}» — до ${nx} ч ещё ${60-m} мин, значит ${nx} ч ещё нет.`};
  return whoItem('a5',`Дана сказала: <b>«${esc(sp)}»</b>. Как это записать?`,null,[{t:rec},bad],'sp'+h+':'+m,`${sp} = ${rec}`,spokenWhy(h,m));
}
function spokenFind(){const t=spTime();const it=findItem('a5',t,'«'+spokenOf(t.h,t.m)+'»');it.title=`Найди часы: <b>«${esc(spokenOf(t.h,t.m))}»</b>`;return it}
function spokenSet(){const t=spTime();return Object.assign(setItem('a5',t,{title:`Поставь стрелки: <b>«${esc(spokenOf(t.h,t.m))}»</b>`}),{label:spokenOf(t.h,t.m)})}

/* ---------- единицы времени (Б) ---------- */
const CONV=[{big:'сут',small:'ч',k:24,bad:10},{big:'год',small:'мес.',k:12,bad:10},{big:'нед.',small:'сут',k:7,bad:10},{big:'ч',small:'мин',k:60,bad:100}];
// «В 1 году 12 мес.» (предложный падеж только у «год»)
// точка после сокращения («мес.») не удваивается: «12 мес..» → «12 мес.»
const dd=t=>t.replace(/\.\.(?!\.)/g,'.');
const fact=c=>`В 1 ${c.big==='год'?'году':c.big} ${c.k} ${c.small}`;
const bigStr=(c,a)=>c.big==='год'?yrs(a):`${a} ${c.big}`;
const fieldU=c=>c.big==='год'?'год(а)':c.big;
function genConvert(i){
  const c=pick(CONV);let t=pick(['down','up','exact','up','down']);if(t==='exact'&&c.k===60)t='down';
  const F=(u,a)=>({u,a});let a,b,N,fields,parts,why;
  if(t==='exact'){a=c.k===7?rnd(2,9):rnd(2,4);b=0;N=a*c.k;parts=[`${bigStr(c,a)} =`];fields=[F(c.small,N)];why=`1 ${c.big} = ${c.k} ${c.small}. ${a===1?'':Array(Math.min(a,4)).fill(c.k).join(' + ')+(a>4?' …':'')+' = '+N+'. '}Ответ: ${N} ${c.small}.`}
  else if(t==='down'){a=c.k===60?1:rnd(1,c.k===7?4:c.k===12?3:3);b=c.k===60?rnd(1,39):rnd(1,c.k-1);N=a*c.k+b;
    parts=[`${bigStr(c,a)} ${b} ${c.small} =`];fields=[F(c.small,N)];why=`1 ${c.big} = ${c.k} ${c.small}. ${a===1?c.k:Array(a).fill(c.k).join(' + ')} + ${b} = ${N} ${c.small}.`}
  else{do{N=c.k===60?rnd(61,99):c.k===24?rnd(25,99):c.k===12?rnd(13,47):rnd(8,34)}while(N%c.k===0);a=Math.floor(N/c.k);b=N%c.k;
    parts=[`${N} ${c.small} =`];fields=[F(fieldU(c),a),F(c.small,b)];why=`1 ${c.big} = ${c.k} ${c.small}. ${a>1?Array(a).fill(c.k).join(' + ')+' = '+a*c.k+'. ':''}${N} − ${a*c.k} = ${b}. Ответ: ${c.big==='год'?yrs(a):a+' '+c.big} ${b} ${c.small}.`}
  const label=parts[0]+' '+fields.map(f=>f.a+' '+f.u).join(' ');
  return{kind:'num',lv:'b2',key:`${c.big}${t}${N}`,title:'Переведи и запиши ответ',parts,fields,why:dd(why),label,meta:{c,a,b,N,dir:t}};
}
function convText(it){const{c,a,b,N,dir}=it.meta;return dir==='up'?`${c.big==='год'?yrs(a):a+' '+c.big}${b?' '+b+' '+c.small:''}`:`${N} ${c.small}`}
function convWrong(it){ // ответ с ошибкой «ошибся в числе единиц»: считает по неверному правилу
  const{c,a,b,N,dir}=it.meta,kb=c.bad;
  if(dir==='up'){const aa=Math.floor(N/kb),bb=N%kb;return`${bigStr(c,aa)}${bb?' '+bb+' '+c.small:''}`}
  return`${a*kb+b} ${c.small}`;
}
function convClaim(it){ // «Дана: 2 сут = 48 ч» / «Ерлан: 2 сут = 20 ч»
  const{c,a,b,N,dir}=it.meta,left=dir==='up'?`${N} ${c.small}`:`${bigStr(c,a)}${b?' '+b+' '+c.small:''}`;
  return{left,good:dir==='up'?convText(it):`${N} ${c.small}`,bad:convWrong(it)};
}
function whoConv(i){
  const it=genConvert(i),cl=convClaim(it),c=it.meta.c;
  return whoItem('b2',`Сколько будет: <b>${esc(cl.left)}</b>?`,null,[{t:`${cl.left} = ${cl.good}`},{t:`${cl.left} = ${cl.bad}`,err:'units',why:`${fact(c)}, а не ${c.bad}.`,pic:[c.big,c.small,c.k]}],'cv'+it.key,it.label,it.why);
}
function choiceConv(i){
  const it=genConvert(i),cl=convClaim(it),c=it.meta.c;
  const off=it.meta.dir==='up'?`${it.meta.a+1} ${c.big} ${it.meta.b} ${c.small}`:`${it.meta.N+c.k} ${c.small}`;
  const opts=shuffle([{t:cl.good,ok:true},{t:cl.bad,ok:false,err:'units',why:`${fact(c)}, а не ${c.bad}.`,pic:[c.big,c.small,c.k]},{t:off,ok:false}]);
  return{kind:'choice',lv:'b2',key:'cc'+it.key,title:`Выбери верный ответ: <b>${esc(cl.left)}</b> = …`,opts,why:it.why,label:it.label,meta:it.meta};
}
function genCompare(sign){
  const fam=pick(['h','min','mon','day']);
  const mk=(v)=>{ if(fam==='h'){const a=Math.floor(v/24),b=v%24;return a?`${a} сут${b?' '+b+' ч':''}`:`${b} ч`}
    if(fam==='min'){const a=Math.floor(v/60),b=v%60;return a?`${a} ч${b?' '+b+' мин':''}`:`${b} мин`}
    if(fam==='mon'){const a=Math.floor(v/12),b=v%12;return a?`${yrs(a)}${b?' '+b+' мес.':''}`:`${b} мес.`}
    const a=Math.floor(v/7),b=v%7;return a?`${a} нед.${b?' '+b+' сут':''}`:`${b} сут`};
  const unit={h:'ч',min:'мин',mon:'мес.',day:'сут'}[fam],c=CONV[{h:0,min:3,mon:1,day:2}[fam]];
  const big={h:[24,72],min:[60,99],mon:[12,47],day:[7,30]}[fam];
  const lv=rnd(big[0],big[1]),d=rnd(1,Math.min(9,lv-1));
  let rv=sign==='='?lv:sign==='<'?lv+d:lv-d;if(rv>99){rv=lv-d;sign='>'}
  const L=mk(lv),R=`${rv} ${unit}`;if(L===R)return genCompare(sign);
  let left=L,right=R,a=lv,b=rv;if(Math.random()<.4){left=R;right=L;a=rv;b=lv}
  const s=a<b?'<':a>b?'>':'=';
  // знак, который получится, если считать по неверному правилу (например, 1 ч = 100 мин)
  const lbad=Math.floor(lv/c.k)*c.bad+lv%c.k,lb=left===L?lbad:rv,rb=left===L?rv:lbad;
  const badSign=lb<rb?'<':lb>rb?'>':'=';
  // разбор — две короткие фразы: перевод и сравнение в одних единицах (точка после «мес.» не удваивается)
  const dot=x=>x.endsWith('.')?x:x+'.',cv=`${L} = ${lv} ${unit}`,cmp=dot(`${a} ${unit} ${s} ${b} ${unit}`);
  const why=`${dot(cv)} Сравниваем: ${cmp}`;
  return{kind:'cmp',lv:'b3',key:left+'|'+right,title:'Сравни и поставь знак &gt;, &lt; или =',left,right,a,b,sign:s,why,label:`${left} * ${right}`,meta:{fam,c,unit,lv,rv,badSign,lbad,L,R,leftIsL:left===L,cv,cmp}};
}
function whoCmp(){
  let it,g=0;do{it=genCompare(pick(['<','>']))}while((it.sign==='='||it.meta.badSign===it.sign)&&++g<60);
  const bs=it.meta.badSign!==it.sign?it.meta.badSign:(it.sign==='<'?'>':'<'),word=s=>s==='<'?'меньше':s==='>'?'больше':'равно';
  const bad={t:`«${it.left}» ${word(bs)}, чем «${it.right}»`,err:it.meta.badSign===bs?'units':null,why:`Переведи в одни единицы: ${it.meta.cv}. ${it.meta.cmp}`.replace('мес.. ','мес. ')};
  const [n1,n2]=kids(),good={t:`«${it.left}» ${word(it.sign)}, чем «${it.right}»`};
  const opts=shuffle([{t:`${n1}: ${good.t}`,ok:true},{t:`${n2}: ${bad.t}`,ok:false,err:bad.err,why:bad.why}]);
  return{kind:'choice',who:true,lv:'b3',key:'wc'+it.key,title:dd(`<b>Кто прав?</b> Сравни: ${esc(it.left)} и ${esc(it.right)}.`),opts,why:it.why,label:it.label,meta:it.meta};
}
function choiceCmp(){
  let it,g=0;do{it=genCompare(pick(['<','>']))}while((it.sign==='='||it.meta.badSign===it.sign)&&++g<60);
  const bigger=it.sign==='>'?it.left:it.right,small=it.sign==='>'?it.right:it.left;
  const bs=it.meta.badSign,badPick=bs==='>'?it.left:bs==='<'?it.right:null;
  const opts=shuffle([{t:bigger,ok:true},{t:small,ok:false,err:badPick===small?'units':null,why:`Переведи в одни единицы: ${it.meta.cv}. ${it.meta.cmp}`.replace('мес.. ','мес. ')}]);
  return{kind:'choice',lv:'b3',key:'bc'+it.key,title:`Что больше: <b>${esc(it.left)}</b> или <b>${esc(it.right)}</b>?`,opts,why:it.why,label:it.label,meta:it.meta};
}
const B1EQ=()=>D.b1items.filter(x=>/^(.+) = … (.+)$/.test(x.q));
function b1Parse(x){const m=x.q.match(/^(.+) = … (.+)$/);return{left:m[1],unit:m[2],ans:x.a}}
function choiceB1(any){
  const pool=any?D.b1items:B1EQ(),x=pick(pool);
  const opts=shuffle(x.opts.map(o=>({t:o,ok:o===x.a,err:(!(o===x.a)&&o==='100')?'units':null,why:o==='100'?'В часе 60 минут, не 100.':'',pic:o==='100'?['ч','мин',60]:null})));
  return{kind:'choice',lv:'b1',key:x.q,title:esc(x.q),opts,why:D.b1why[x.q]||'',label:x.q,b1:x};
}
function numB1(){
  const x=pick(B1EQ().filter(y=>/^\d+$/.test(y.a))),p=b1Parse(x);
  return{kind:'num',lv:'b1',key:'n'+x.q,title:'Впиши число',parts:[p.left+' ='],fields:[{u:p.unit,a:+p.ans}],why:D.b1why[x.q]||'',label:x.q.replace('…',p.ans),b1:x,
    unitsBad:p.unit==='мин'&&/ч/.test(p.left)&&!/мин/.test(p.left)?100:0};
}
function whoB1(){
  const x=pick(B1EQ().filter(y=>/^\d+$/.test(y.a))),p=b1Parse(x),eq=n=>x.q.replace('…',n);
  const badV=x.opts.includes('100')?'100':pick(x.opts.filter(o=>o!==x.a));
  const wr=badV==='100';
  return whoItem('b1',`Сколько здесь? <b>${esc(x.q)}</b>`,null,[{t:eq(x.a)},{t:eq(badV),err:wr?'units':null,why:wr?'В часе 60 минут, не 100.':(D.b1why[x.q]||''),pic:wr?['ч','мин',60]:null}],'wb'+x.q,x.q,D.b1why[x.q]||'');
}

/* ---------- наборы заданий уровней ---------- */
function build(id,types,gen){const out=[],seen=new Set();let guard=0;let i=0;
  while(out.length<types.length&&guard++<400){const t=types[out.length],it=gen(t,out.length+i);if(!seen.has(it.key)){seen.add(it.key);out.push(it)}else i++}
  return out}
const SELF_TYPES={
  a1:['read','find','set','read','who','life','find'],
  a2:['read','find','set','who','read','life','find'],
  a3:['read','set','find','who','read','life','who'],
  a4:['read','write','elec','who','set','scene','conv'],
  a5:['toRec','toSp','who','find','set','toRec','toSp'],
  b1:['choice','num','who','choice','num','who','choice'],
  b2:['num','who','choice','num','num','who','choice'],
  b3:['cmp','who','cmp','choice','cmp','who','cmp']
};
function selfItem(id,t,i){
  if(id==='a4'){
    if(t==='read')return readItem(id,partTime());
    if(t==='write')return lifeWrite();
    if(t==='elec')return genElec();
    if(t==='who')return Math.random()<.5?whoAmpm():whoRead(id,rndTime(id));
    if(t==='set'){const p=partTime(pick(['день','вечер']));return setItem(id,p)}
    if(t==='scene')return genScene();
    return genConv();
  }
  if(id==='a5'){
    if(t==='toRec')return genSpoken(true);
    if(t==='toSp')return genSpoken(false);
    if(t==='who')return whoSpoken();
    if(t==='find')return spokenFind();
    return spokenSet();
  }
  if(id[0]==='a'){
    const tm=rndTime(id);
    if(t==='read')return readItem(id,tm);
    if(t==='find')return findItem(id,tm);
    if(t==='set')return setItem(id,tm);
    if(t==='who')return whoRead(id,tm);
    return lifeSet(id);
  }
  if(id==='b1')return t==='choice'?choiceB1(true):t==='num'?numB1():whoB1();
  if(id==='b2')return t==='num'?genConvert(i):t==='who'?whoConv(i):choiceConv(i);
  if(t==='cmp'){const signs=['<','>','=','<','>','='];return genCompare(signs[i%6])}
  return t==='who'?whoCmp():choiceCmp();
}
const selfList=id=>build(id,SELF_TYPES[id],(t,i)=>selfItem(id,t,i));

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
let NUDGE=null;
function stopAll(){clearTimeout(NUDGE);clearTimeout(ADV);U.stop()}
let ADV=null;

/* ---------- УРОВНИ ---------- */
function greetText(){
  const st=U.streak(TOPIC.id),runs=Object.values(S.lv).reduce((a,x)=>a+(x.runs||0),0);
  if(!runs)return'Сначала посмотрим часы, потом решим вместе.';
  if(st>1)return`Ты занимаешься ${st} ${U.plural(st,'день','дня','дней')} подряд. Продолжим?`;
  return'Продолжим?';
}
// приветствие: имя прямо в заголовке, ✎ рядом открывает ввод имени; без имени — «Привет!» и ссылка «Как тебя зовут?»
const greetHTML=()=>{const nm=U.getName();
  return nm?`<h1 class="g-h">Привет, ${esc(nm)}!<button type="button" class="g-edit" id="g-edit" aria-label="Сменить имя">${VI.pen}</button></h1><p class="g-p">${greetText()}</p>`
    :`<h1 class="g-h">Привет!</h1><button type="button" class="g-ask" id="g-edit">Как тебя зовут?</button><p class="g-p">${greetText()}</p>`};
function bindGreet(){const b=$('#g-edit');if(b)b.onclick=nameEdit}
function nameEdit(){
  const el=$('#name');if(!el)return;const nm=U.getName();
  el.innerHTML=`<div class="card namecard"><b>${nm?'Новое имя':'Как тебя зовут?'}</b><span class="small muted">Имя видно только на этом телефоне и никуда не отправляется.</span><div class="row" style="flex-wrap:nowrap"><input id="nm-in" class="nmin" maxlength="20" placeholder="Имя" autocomplete="given-name" value="${esc(nm)}"><button class="btn" id="nm-ok" type="button" style="padding:12px 18px;min-height:52px">Готово</button></div></div>`;
  const inp=$('#nm-in'),close=()=>{el.innerHTML=''},done=()=>{const v=inp.value.trim();if(v)U.setName(v);close();const g=$('.greet .g-txt');if(g){g.innerHTML=greetHTML();bindGreet()}};
  $('#nm-ok').onclick=done;inp.onkeydown=e=>{if(e.key==='Enter')done();if(e.key==='Escape')close()};inp.focus();
}
let SEC=null; // выбранный раздел на пути (только на экране, не сохраняется)
const discFor=id=>{
  const L={a1:{h:3,m:0},a2:{h:10,m:10},a3:{h:4,m:39},a4:{h:7,m:20,ring:true},a5:{h:9,m:40}}[id];
  if(L)return dial(Object.assign({small:true},L));
  return`<span class="disctx">${{b1:'24 ч',b2:'ч → мин',b3:'&gt; &lt; ='}[id]}</span>`;
};
/* Фигура текущего уровня: круг и карточка сливаются как две капли — один SVG-путь:
   дуга круга (cx,cy,R) + вогнутые скругления радиуса r + скруглённая «таблетка» x0…x1 высотой 2a.
   Центр скругления — точка на расстоянии R+r от центра круга и a+r от центра левого торца таблетки. */
function blob(cx,cy,R,x0,x1,a,r){
  const px=x0+a,D=(R+r)**2-(a+r)**2,fx=(D-cx*cx+px*px)/(2*(px-cx)),fy=Math.sqrt(Math.max(0,(R+r)**2-(fx-cx)**2));
  const t1x=cx+R*(fx-cx)/(R+r),t1y=R*fy/(R+r),t2x=px+a*(fx-px)/(a+r),t2y=a*fy/(a+r),big=t1x>cx?1:0,n=v=>+v.toFixed(2);
  const body=`A${n(a)} ${n(a)} 0 0 1 ${n(px)} ${n(cy-a)}L${n(x1-a)} ${n(cy-a)}A${n(a)} ${n(a)} 0 0 1 ${n(x1-a)} ${n(cy+a)}L${n(px)} ${n(cy+a)}`+
    `A${n(a)} ${n(a)} 0 0 1 ${n(t2x)} ${n(cy+t2y)}A${r} ${r} 0 0 0 ${n(t1x)} ${n(cy+t1y)}`;
  // fill — замкнутая фигура; line — рамка без дуги круга: начинается и кончается там, где изгибы касаются круга
  return{fill:`M${n(t2x)} ${n(cy-t2y)}${body}A${n(R)} ${n(R)} 0 ${big} 1 ${n(t1x)} ${n(cy-t1y)}A${r} ${r} 0 0 0 ${n(t2x)} ${n(cy-t2y)}Z`,
    line:`M${n(t1x)} ${n(cy-t1y)}A${r} ${r} 0 0 0 ${n(t2x)} ${n(cy-t2y)}${body}`};
}
// пересчёт по ширине строки: текущий — общая голубая заливка и синяя рамка; пройденный — белая таблетка с мягким выступом к кругу
function pathShapes(){
  app().querySelectorAll('.pstep.is-current,.pstep.is-done').forEach(b=>{
    const B=b.getBoundingClientRect(),N=b.querySelector('.pnode').getBoundingClientRect(),C=b.querySelector('.pcard').getBoundingClientRect();
    if(!B.width)return;
    const cur=b.classList.contains('is-current'),cx=N.left-B.left+N.width/2,cy=C.top-B.top+C.height/2,xr=C.right-B.left;
    let d;
    // дуга фигуры идёт по внешнему краю белого зазора (3 px) вокруг круга; круг без обводки, рамка — только у изгибов и карточки
    if(cur){const R=N.width/2+3;d=blob(cx,cy,R,cx+R-8,xr-1,C.height/2-1,16)}
    else{const Rv=5;d=blob(C.left-B.left-1,cy,Rv,C.left-B.left,xr,C.height/2,6)}
    let svg=b.querySelector('.pshape');
    if(!svg){const id='pg-'+b.dataset.lv;
      b.insertAdjacentHTML('afterbegin',`<svg class="pshape" aria-hidden="true" focusable="false">${cur?'<path class="cur"/><path class="curl"/>':`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#F6F0EB"/></linearGradient></defs><path class="done" fill="url(#${id})"/>`}</svg>`);
      svg=b.querySelector('.pshape');b.classList.add('has-shape')}
    svg.setAttribute('width',B.width);svg.setAttribute('height',B.height);svg.setAttribute('viewBox',`0 0 ${B.width} ${B.height}`);svg.querySelector('path').setAttribute('d',d.fill);const l=svg.querySelector('.curl');if(l)l.setAttribute('d',d.line);
  });
}
let PATHRO=null;
function renderLevels(){
  const st=U.streak(TOPIC.id),on=U.activeToday(TOPIC.id),all=allLevels(),nDone=all.filter(id=>lvState(id).done).length;
  // раздел по умолчанию — тот, где есть текущий (открытый, не пройденный) уровень
  if(SEC==null){const k=D.sections.findIndex(sec=>sec.levels.some(id=>unlocked(id)&&!lvState(id).done));SEC=k<0?0:k}
  const sec=D.sections[SEC],rec=sec.levels.find(id=>unlocked(id)&&!lvState(id).done);
  app().innerHTML=`
  <div class="topbar"><a class="back" id="back" href="${esc(U.link('../'))}">${I.back}2 класс</a><div class="chips"><span class="chip fire ${on?'':'off'}" title="Дней подряд">${I.fire}${st}<small>${U.plural(st,'день','дня','дней')}</small></span><span class="chip gold" title="Звёзды">${I.star('var(--gold)')}${totalStars()}</span></div></div>
  <div class="greet"><div class="g-txt">${greetHTML()}</div>${U.ruru({size:'lg',mood:'happy',id:'rr'})}</div>
  <div id="name"></div>
  <div class="secsw" role="group" aria-label="Разделы">${D.sections.map((x,i)=>`<button type="button" class="${i===SEC?'on':''}" data-sec="${i}" aria-pressed="${i===SEC}">${esc(x.name)} <span>${x.levels.length}</span></button>`).join('')}</div>
  <div class="trail">
  <header class="topic s-ma"><span class="t-sub">${VI.calc}Математика · 2 класс</span><h1>Часы и время</h1><span class="t-meta">Пройдено ${nDone} из ${all.length} ${U.plural(all.length,'уровня','уровней','уровней')}</span><span class="t-art"><img src="../../shared/brand/icons/icon-clock-512.webp" width="435" height="512" alt="" decoding="async"></span></header>
  <div class="path">${sec.levels.map(id=>{const L=D.levels[id],s=lvState(id),un=unlocked(id);
      const cls=!un?'is-locked':id===rec?'is-current':s.done?'is-done':'is-open';
      const node=!un?I.lock:id===rec?VI.play:s.done?VI.ok:`<span class="nlbl">${lvLabel(id)}</span>`;
      // на пути — короткое название (L.short), полное — в aria-label
      return`<button type="button" class="pstep ${cls}" data-lv="${id}" aria-label="Уровень ${lvLabel(id)}: ${esc(L.name)}${!un?'. Закрыт':''}"${!un?' aria-disabled="true"':''}>
      <span class="pnode">${node}</span>
      <span class="pcard"><span class="p-name">${esc(L.short||L.name)}</span>${un&&s.runs?U.starRow(s.stars,3):''}</span></button>`}).join('')}</div>
  </div>
  <p class="small muted">Оба раздела можно проходить в любом порядке. Тренажёр объясняет, что нужно сделать. Решаешь ты сам.</p>`;
  bindGreet();
  pathShapes();if(window.ResizeObserver){if(PATHRO)PATHRO.disconnect();PATHRO=new ResizeObserver(()=>pathShapes());PATHRO.observe($('.path'))}
  app().querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{SEC=+b.dataset.sec;renderLevels()});
  let tipT=0;
  const hideTip=()=>{clearTimeout(tipT);app().querySelectorAll('.ptip').forEach(t=>t.remove())};
  app().querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{const id=b.dataset.lv;
    if(!unlocked(id)){const had=b.querySelector('.ptip');hideTip();if(had)return;
      const p=prevOf(id);b.insertAdjacentHTML('beforeend',`<span class="ptip" role="status">Откроется после «${esc(D.levels[p].short||D.levels[p].name)}»: нужно ${NEED} верных из ${NSELF}.</span>`);
      tipT=setTimeout(hideTip,3500);return}
    hideTip();startLevel(id)});
}

/* ---------- ПАМЯТКА ---------- */
function renderMemo(){
  const a4=unlocked('a4');
  app().innerHTML=`<header class="hello"><span class="eyebrow">Как в учебнике</span><h1>Памятка</h1></header>
  <div class="card memo"><div class="dialwrap">${dial({h:4,m:39,hl:'both',ring:a4})}</div><p class="small" style="text-align:center"><b>4 ч 39 мин</b>${a4?' или <b>16 ч 39 мин</b>':''}</p></div>
  ${D.memo.filter(x=>!x.from||unlocked(x.from)).map(x=>`<div class="card memo"><b>${esc(x.h)}</b><p>${esc(x.t)}</p></div>`).join('')}`;
}

/* ---------- этапы урока: Узнай → Вместе → Сам ---------- */
const STAGES=[['learn','Узнай'],['together','Вместе'],['self','Сам']];
function stg(k){const cur=STAGES.findIndex(x=>x[0]===k);return`<div class="stg" aria-label="Этапы урока">${STAGES.map(([x,l],i)=>`<span class="${i<cur?'done':i===cur?'now':''}"${i===cur?' aria-current="step"':''}>${i<cur?VI.ok:''}${l}</span>`).join('')}</div>`}
function startLevel(id){
  stopAll();CUR=null;
  startLearn(id);
}
function quitSheet(){
  sheet(`<h2>Выйти из урока?</h2><p class="muted">Ответы этого урока не сохранятся. Звёзды за прошлые уроки останутся.</p>
   <button type="button" class="btn wide" id="q-stay">Продолжить урок</button><button type="button" class="btn wide ghost" id="q-go">Выйти</button>`);
  $('#q-stay').onclick=closeSheet;$('#q-go').onclick=()=>{closeSheet();stopAll();CUR=null;LN=null;go('levels')};
}
function closeSheet(){U.stop();$('#sheet').innerHTML='';const r=$(RR);if(r&&CUR&&!CUR.checked){look(null);mood('idle')}}
function sheet(html){$('#sheet').innerHTML=`<div class="scrim" id="scrim"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  $('#scrim').onclick=e=>{if(e.target.id==='scrim')closeSheet()}}
function say(t){const m=$('#msg');if(m)m.textContent=nb(t)}

/* ---------- перетаскивание стрелок ---------- */
// st: {t,moved}; step 5 или 1 минута; минутная стрелка тянет за собой часовую
function bindDrag(svg,st,o){
  if(!svg)return;o=o||{};let which=null;const step=o.fine?1:5;
  const pt=e=>{const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*200-100,y=(e.clientY-r.top)/r.height*200-100;let a=Math.atan2(x,-y)*180/Math.PI;if(a<0)a+=360;return{a,d:Math.hypot(x,y)}};
  const angDiff=(a,b)=>{const d=Math.abs(a-b)%360;return d>180?360-d:d};
  const apply=p=>{
    let t=st.t;const m=t%60;
    if(which==='m'){let nm=Math.round(p.a/(step*6))*step%60;let dlt=nm-m;if(dlt>30)dlt-=60;if(dlt<-30)dlt+=60;t=(t+dlt+720)%720}
    else{const h=((Math.round(p.a/30-m/60)%12)+12)%12;t=h*60+m}
    if(t!==st.t||!st.moved){st.t=t;st.moved=true;const T=handPaths(Math.floor(t/60),t%60);
      svg.querySelector('.hand-h').setAttribute('transform',T.hour);svg.querySelector('.hand-m').setAttribute('transform',T.minute);
      const k=svg.querySelector('.hand-h-knob');if(k)k.setAttribute('transform',T.hour);o.onChange&&o.onChange()}
  };
  svg.addEventListener('pointerdown',e=>{
    if(o.locked&&o.locked())return;e.preventDefault();const p=pt(e),A=ang(Math.floor(st.t/60),st.t%60);
    const dh=angDiff(p.a,A.hr),dm=angDiff(p.a,A.mn);
    which=(p.d<62&&dh<45)||(dh<dm&&p.d<75)?'h':'m';
    try{svg.setPointerCapture(e.pointerId)}catch(_){}
    svg.classList.add('grab');clearTimeout(NUDGE);apply(p);
  });
  svg.addEventListener('pointermove',e=>{if(!which)return;e.preventDefault();apply(pt(e))});
  const end=()=>{if(!which)return;which=null;svg.classList.remove('grab');o.onEnd&&o.onEnd()};
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
}
// свободное вращение длинной стрелки: считаем, сколько градусов прокрутил ребёнок
function bindSpin(svg,st,onTurn){
  let last=null;
  const ang0=e=>{const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*200-100,y=(e.clientY-r.top)/r.height*200-100;return Math.atan2(x,-y)*180/Math.PI};
  svg.addEventListener('pointerdown',e=>{e.preventDefault();last=ang0(e);try{svg.setPointerCapture(e.pointerId)}catch(_){}});
  svg.addEventListener('pointermove',e=>{
    if(last===null)return;e.preventDefault();const a=ang0(e);let d=a-last;if(d>180)d-=360;if(d<-180)d+=360;last=a;
    st.turn=(st.turn||0)+d;st.tot=(st.tot||0)+Math.abs(d);
    const T=handPaths(st.h,st.m0+st.turn/6);
    svg.querySelector('.hand-h').setAttribute('transform',T.hour);svg.querySelector('.hand-m').setAttribute('transform',T.minute);
    const k=svg.querySelector('.hand-h-knob');if(k)k.setAttribute('transform',T.hour);onTurn();
  });
  const end=()=>{last=null};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
}

/* ---------- «Как объяснять ребёнку без текста»: палец-подсказка, пульс, голос, радость ---------- */
// Палец показывает жест и повторяет его по кругу, пока ребёнок не коснётся поля. При «уменьшить движение» — неподвижный палец и подсвеченное кольцо.
const FINGER='<svg viewBox="0 0 34 41" aria-hidden="true"><path d="M10.5 4.5a3.5 3.5 0 0 1 7 0V17a3 3 0 0 1 6 0 3 3 0 0 1 5.5 1.5 3 3 0 0 1 4 3V31a9 9 0 0 1-9 9h-4a9 9 0 0 1-7.5-4L3 26.5a3 3 0 0 1 4.8-3.5l2.7 3z" fill="#FFE0BD" stroke="#7A4B1E" stroke-width="1.8" stroke-linejoin="round"/></svg>';
let HINT=null,AC=null;
const brd=()=>$('#board');
function stopHint(){
  if(HINT){try{HINT.anim&&HINT.anim.cancel()}catch(e){}if(HINT.el)HINT.el.remove();HINT=null}
  document.querySelectorAll('#board .hint').forEach(e=>e.classList.remove('hint'));
  document.querySelectorAll('#board .pring').forEach(e=>e.remove());
}
// точка внутри SVG-циферблата (viewBox 200×200) → пиксели внутри поля
function ptIn(svg,x,y){const b=brd().getBoundingClientRect(),r=svg.getBoundingClientRect();return[r.left-b.left+x/200*r.width,r.top-b.top+y/200*r.height]}
function elPt(el){const b=brd().getBoundingClientRect(),r=el.getBoundingClientRect();return[r.left-b.left+r.width/2,r.top-b.top+r.height*.55]}
function ringAt(svg,x,y,r,into){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('class','pring');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',r);(into||svg).appendChild(c)}
// mode: 'tap' — нажатие на месте; 'drag' — палец ведёт по точкам
function finger(pts,mode,dur){
  const b=brd();if(!b||!pts.length)return;
  const el=document.createElement('div');el.className='finger';el.innerHTML=FINGER;b.appendChild(el);HINT=HINT||{};HINT.el=el;
  const T=(p,s)=>`translate(${(p[0]-14).toFixed(1)}px,${(p[1]-2).toFixed(1)}px) scale(${s})`;
  if(reduceMotion()||!el.animate){el.style.transform=T(pts[0],1);return}
  let kf;
  if(mode==='drag'){
    const n=pts.length;kf=[{transform:T(pts[0],1),opacity:0,offset:0},{transform:T(pts[0],.82),opacity:1,offset:.08}];
    pts.forEach((p,i)=>kf.push({transform:T(p,.82),opacity:1,offset:.1+.78*i/(n-1)}));
    kf.push({transform:T(pts[n-1],1),opacity:1,offset:.93},{transform:T(pts[n-1],1),opacity:0,offset:1});
  }else{
    const p=pts[0],q=[p[0]+20,p[1]+28];
    kf=[{transform:T(q,1),opacity:0,offset:0},{transform:T(p,1),opacity:1,offset:.28},{transform:T(p,.78),opacity:1,offset:.42},{transform:T(p,1),opacity:1,offset:.56},{transform:T(p,.78),opacity:1,offset:.68},{transform:T(p,1),opacity:1,offset:.8},{transform:T(p,1),opacity:0,offset:1}];
  }
  HINT.anim=el.animate(kf,{duration:dur||1800,iterations:Infinity,easing:mode==='drag'?'linear':'ease-in-out'});
}
const add=(e)=>{if(e)e.classList.add('hint')};
// палец и пульс для экранов «Узнай»
function startHint(sc){
  stopHint();const st=LN.st,b=brd();if(!b||st.touched||LN.done)return;
  const svg=b.querySelector('svg.dial'),hd=svg&&svg.querySelector('.handle');
  const circ=(a0,span,r,n)=>Array.from({length:n},(_,i)=>{const p=pol(r,a0+span*i/(n-1));return ptIn(svg,+p[0],+p[1])});
  if(sc.act==='tap'){
    const A=ang(sc.h,sc.m),p=sc.target==='hour'?pol(26,A.hr):pol(58,A.mn);finger([ptIn(svg,+p[0],+p[1])],'tap',1800);
  }else if(sc.act==='spin'){
    add(hd);ringAt(svg,100,14,11,svg.querySelector('.hand-m'));finger(circ((sc.m||0)*6,330,80,25),'drag',3800);
  }else if(sc.act==='set'){
    const want=(sc.h%12)*60+sc.m,t=st.t;let dm=((sc.m-t%60)%60+60)%60;if(dm>30)dm-=60;
    const a0=(t%60)*6;
    if(Math.abs(dm)>=5||sc.fine&&dm){add(hd);ringAt(svg,100,14,11,svg.querySelector('.hand-m'));finger(circ(a0,dm*6,80,Math.max(4,Math.abs(dm)+1)),'drag',2600)}
    else{const A=ang(Math.floor(t/60),t%60),B=ang(sc.h,sc.m);let dh=((B.hr-A.hr)%360+360)%360;if(dh>180)dh-=360;
      const k=svg.querySelector('.hand-h-knob circle');if(k)add(k);
      finger(circ(A.hr,dh,36,Math.max(4,Math.round(Math.abs(dh)/15)+1)),'drag',2600)}
  }else if(sc.act==='count'){
    const k=(st.n||0)+1,p=pol(NR,k*30);ringAt(svg,+p[0],+p[1],15);finger([ptIn(svg,+p[0],+p[1])],'tap',1800);
  }else if(sc.act==='ring'){
    const p=pol(45,(sc.tap-12)*30);ringAt(svg,+p[0],+p[1],12);finger([ptIn(svg,+p[0],+p[1])],'tap',1800);
  }else if(sc.act==='plus'||sc.act==='times'){
    const p=$('#plus');add(p);if(p)finger([elPt(p)],'tap',1800);
  }else if(sc.act==='tiles'){
    const all=[...b.querySelectorAll('[data-i]')],tg=sc.upto?all[all.length-1]:all.find(e=>!e.classList.contains('lit'));
    add(tg);if(tg)finger([elPt(tg)],'tap',1800);
  }else if(sc.act==='pick'){b.querySelectorAll('.opt').forEach(add)}
  else if(sc.act==='bars'){b.querySelectorAll('.bar').forEach(add)}
}
// «Вместе»: на первом задании пульс на вариантах / окошках и палец на первом окошке
function tgHint(){
  stopHint();if(!CUR||CUR.stage!=='together'||CUR.i!==0||CUR.touched)return;
  const b=brd();if(!b)return;
  b.querySelectorAll('.opt,.fopt,.sgn').forEach(add);
  const hd=b.querySelector('svg .handle');add(hd);
  const tf=b.querySelector('.tf.act')||b.querySelector('.tf');if(tf){add(tf);finger([elPt(tf)],'tap',1800)}
}
// любое касание поля или кнопок снизу — ребёнок начал, подсказка уходит
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest||!e.target.closest('#board,#checkbar'))return;
  if(LN&&LN.st)LN.st.touched=true;if(CUR)CUR.touched=true;stopHint();
},true);
// озвучка: один раз при появлении экрана (если включена «Озвучка заданий»); без голоса в браузере — тихо пропускаем
function autoSpeak(t){try{if(U.autoSpeakOn())U.speak(strip(t))}catch(e){}}
const sfxOn=()=>U.getJ('sfx',false)===true;
function chime(){
  if(!sfxOn())return;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t0=AC.currentTime;
    [523,659,784].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=t0+i*.09;o.type='sine';o.frequency.value=f;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.32)})}catch(e){}
}
// короткая радость: рамка, звёздочки (не при «уменьшить движение») и звук, если он включён
function joy(){
  const b=brd();if(!b)return;b.classList.add('cheer');chime();
  if(!reduceMotion())for(let i=0;i<8;i++){const a=i/8*Math.PI*2,s=document.createElement('i');s.className='spark';
    s.style.setProperty('--dx',Math.round(Math.cos(a)*110)+'px');s.style.setProperty('--dy',Math.round(Math.sin(a)*90)+'px');b.appendChild(s)}
}

/* ---------- УЗНАЙ ---------- */
function startLearn(id){
  LN={id,i:0,list:D.learn[id],st:{},done:false};renderLearn();
}
const speakBtn=()=>U.canSpeak()?`<button type="button" class="speakbtn" id="say" aria-label="Послушать"><span>${I.speaker}</span>Послушать</button>`:'';
function renderLearn(){
  inLesson(true);const id=LN.id,sc=LN.list[LN.i],N=LN.list.length;
  LN.st={};LN.done=false;
  const again=S.learned[id]||lvState(id).runs>0;
  app().innerHTML=`${lessonTop(LN.i,N)}
  ${stg('learn')}
  <div class="buddy">${U.ruru({size:'sm',id:'rr'})}<div class="qhead"><h2 class="qtitle sm">${esc(sc.say)}</h2>${speakBtn()}</div></div>
  <div class="card board" id="board"></div>
  ${again?'<p class="skiprow"><button type="button" class="linkbtn" id="skip">Я уже знаю — к заданиям</button></p>':''}`;
  $('#quit').onclick=quitSheet;
  const sk=$('#skip');if(sk)sk.onclick=()=>{ev('learnskip',id);U.stop();stopHint();startTogether(id)};
  const sp=$('#say');if(sp)sp.onclick=()=>U.speak(sc.say);
  $('#checkbar').hidden=true;
  drawLearn();window.scrollTo(0,0);autoSpeak(sc.say);
}
const startT=(h,m)=>((h+4)%12)*60+((m+25)%60);
function learnDone(){
  if(LN.done)return;LN.done=true;stopHint();const sc=LN.list[LN.i],last=LN.i>=LN.list.length-1,cb=$('#checkbar');
  cb.hidden=false;cb.className='checkbar ok';
  $('#checkin').innerHTML=`${verdict(true,esc(sc.ok))}<button type="button" class="btn wide nextpulse" id="lnext">${last?'К заданиям':'Дальше'}</button>`;
  joy();mood('happy');
  if(U.autoSpeakOn())U.speak(sc.ok);
  $('#lnext').onclick=()=>{U.stop();LN.i++;if(LN.i>=LN.list.length){S.learned[LN.id]=true;save();ev('learn',LN.id);startTogether(LN.id)}else renderLearn()};
}
const MONTHS=['янв.','февр.','март','апр.','май','июнь','июль','авг.','сент.','окт.','нояб.','дек.'],WEEK=['пн','вт','ср','чт','пт','сб','вс'];
function drawLearn(){
  const sc=LN.list[LN.i],st=LN.st,b=$('#board'),id=LN.id,ring=sc.ring||(id==='a4'&&sc.act==='ring');
  const msg=t=>{const m=$('#msg');if(m)m.textContent=nb(t)};
  const base=h=>h==null?12:h;
  const cheer=LN.done?' cheer':'';
  if(sc.act==='tap'){
    b.innerHTML=`<div class="dialwrap">${dial({h:sc.h,m:sc.m,hit:true,hl:st.ok?sc.target:(st.touched?null:'both')})}</div><p class="msg" id="msg">${st.ok?esc(sc.ok):''}</p>`;
    b.querySelectorAll('[data-hand]').forEach(el=>el.addEventListener('click',()=>{
      if(LN.done)return;if(el.dataset.hand===sc.target){st.ok=true;drawLearn();learnDone()}else msg(sc.no)}));
  }else if(sc.act==='spin'){
    st.h=sc.h;st.m0=sc.m;
    b.innerHTML=`<div class="dialwrap">${dial({h:sc.h,m:sc.m,drag:true,handle:true,id:'dspin'})}</div><p class="msg" id="msg"></p>`;
    bindSpin($('#dspin'),st,()=>{
      if(LN.done)return;
      if(sc.react&&!st.reacted&&st.tot>=sc.react.at){st.reacted=true;msg(sc.react.say);
        const hh=$('#dspin .hand-h');if(hh){hh.insertAdjacentHTML('afterbegin','<line class="glow pulse rx" x1="100" y1="108" x2="100" y2="68" stroke="var(--gold)" stroke-width="17" opacity=".85" stroke-linecap="round"/>');setTimeout(()=>{const g=$('#dspin .rx');if(g)g.remove()},2600)}}
      if(st.tot>=330){msg('');learnDone()}});
  }else if(sc.act==='set'){
    const want=(sc.h%12)*60+sc.m;if(st.t==null){st.t=startT(sc.h,sc.m);if(st.t===want)st.t=(st.t+60)%720}
    b.innerHTML=`<div class="dialwrap">${dial({h:Math.floor(st.t/60),m:st.t%60,drag:true,id:'dset'})}</div><p class="msg" id="msg">${LN.done?esc(sc.ok):''}</p>`;
    bindDrag($('#dset'),st,{fine:sc.fine,locked:()=>LN.done,onChange:()=>{},onEnd:()=>{if(st.t===want){msg(sc.ok);learnDone()}else if(st.t%60===sc.m)msg('Теперь короткую стрелку.');else msg('Пока не так. Подвигай стрелки.')}});
  }else if(sc.act==='count'){
    st.n=st.n||0;const n=st.n,h=base(sc.h);
    b.innerHTML=`<div class="dialwrap">${dial({h,m:n*5%60,arc:[0,n*5],marks:Array.from({length:n},(_,i)=>i+1),nums:!LN.done})}</div>
     <p class="cnttxt">${n?Array.from({length:n},(_,i)=>(i+1)*5).join(', ')+' мин':'&nbsp;'}</p><p class="msg" id="msg">${LN.done?esc(sc.ok):''}</p>`;
    b.querySelectorAll('[data-num]').forEach(el=>el.addEventListener('click',()=>{
      if(LN.done)return;const k=+el.dataset.num;
      if(k===st.n+1){st.n++;drawLearn();if(st.n>=sc.to)learnDone()}else msg(`Нажимай по порядку: сейчас цифра ${st.n+1}.`)}));
  }else if(sc.act==='plus'){
    st.m=st.m==null?sc.from:st.m;const m=st.m;
    b.innerHTML=`<div class="dialwrap">${dial({h:base(sc.h),m,arc:[0,m]})}</div><p class="cnttxt">${esc(sc.from===0&&sc.step===5?Array.from({length:m/5},(_,i)=>(i+1)*5).join(', ')||'0':String(m))} мин</p>
     ${LN.done?'':`<button type="button" class="btn" id="plus">+${sc.step} мин</button>`}<p class="msg" id="msg">${LN.done?esc(sc.ok):''}</p>`;
    const p=$('#plus');if(p)p.onclick=()=>{st.m=Math.min(sc.to,st.m+sc.step);drawLearn();if(st.m>=sc.to)learnDone()};
  }else if(sc.act==='ring'){
    b.innerHTML=`<div class="dialwrap">${dial({h:sc.h,m:sc.m,ring:true,hit24:!LN.done,hi24:st.ok?sc.tap-12:0})}</div><p class="msg" id="msg">${st.ok?esc(sc.ok):''}</p>`;
    b.querySelectorAll('[data-n24]').forEach(el=>el.addEventListener('click',()=>{
      if(LN.done)return;if(+el.dataset.n24===sc.tap){st.ok=true;drawLearn();learnDone()}else msg(sc.no)}));
  }else if(sc.act==='pick'){
    const vis=sc.h!=null?`<div class="dialwrap">${dial({h:sc.h,m:sc.m||0,ring:!!sc.ring,small:true})}</div>`:'';
    b.innerHTML=`${vis}<div class="opts">${sc.opts.map((o,k)=>`<button type="button" class="opt ${st.sel===k?(k===sc.ans?'ok':'bad'):''}" data-o="${k}">${esc(o)}</button>`).join('')}</div><p class="msg" id="msg">${LN.done?esc(sc.ok):''}</p>`;
    b.querySelectorAll('[data-o]').forEach(el=>el.addEventListener('click',()=>{
      if(LN.done)return;const k=+el.dataset.o;st.sel=k;
      if(k===sc.ans){drawLearn();learnDone()}else{drawLearn();msg(sc.no||'Подумай ещё раз.')}}));
  }else if(sc.act==='tiles'){
    const n=sc.n;st.lit=st.lit||Array(n).fill(false);
    const cells=Array.from({length:n},(_,i)=>{const night=sc.kind==='day'&&(i<6||i>=18);
      const t=sc.kind==='month'?MONTHS[i]:sc.kind==='week'?WEEK[i]:i+1;
      return`<button type="button" class="tile2 ${sc.kind} ${night?'night':''} ${st.lit[i]?'lit':''}" data-i="${i}" ${LN.done?'disabled':''}>${t}</button>`}).join('');
    const cnt=st.lit.filter(Boolean).length,unit=sc.kind==='day'?'ч':sc.kind==='month'?'мес.':'сут';
    b.innerHTML=`${sc.kind==='day'?`<div class="legend"><span><i class="ic">${ICON.sun}</i>день</span><span><i class="ic">${ICON.moon}</i>ночь</span></div>`:''}<div class="tgrid ${sc.kind}">${cells}</div>
     <p class="cnttxt">${cnt} ${unit}</p><p class="msg" id="msg">${LN.done?esc(sc.ok):''}</p>`;
    b.querySelectorAll('[data-i]').forEach(el=>el.addEventListener('click',()=>{
      if(LN.done)return;const i=+el.dataset.i;
      if(sc.upto)st.lit=st.lit.map((_,k)=>k<=i);else st.lit[i]=true;
      drawLearn();if(st.lit.every(Boolean))learnDone()}));
  }else if(sc.act==='times'){
    st.n=st.n||0;const n=st.n,k=sc.k;
    const eq=n===0?`0 ${sc.big} = 0 ${sc.small}`:n===1?`1 ${sc.big} = ${k} ${sc.small}`:`${n} ${sc.big} = ${Array(n).fill(k).join(' + ')} = ${n*k} ${sc.small}`;
    b.innerHTML=`<p class="eqbig">${esc(eq)}</p>${LN.done?'':`<button type="button" class="btn" id="plus">+1 ${esc(sc.big)}</button>`}<p class="msg" id="msg">${LN.done?esc(sc.ok):''}</p>`;
    const p=$('#plus');if(p)p.onclick=()=>{st.n++;drawLearn();if(st.n>=sc.max)learnDone()};
  }else if(sc.act==='bars'){
    const mx=Math.max(sc.av,sc.bv),big=sc.av>=sc.bv?'a':'b';
    const bar=(k,t,v)=>`<button type="button" class="bar ${st.sel===k?(k===big?'ok':'bad'):''}" data-b="${k}"><span class="fill" style="width:${v/mx*100}%"></span><span class="lab">${esc(t)}</span></button>`;
    b.innerHTML=`<div class="bars">${bar('a',sc.a,sc.av)}${bar('b',sc.b,sc.bv)}</div><p class="msg" id="msg">${LN.done?esc(sc.ok):''}</p>`;
    b.querySelectorAll('[data-b]').forEach(el=>el.addEventListener('click',()=>{
      if(LN.done)return;st.sel=el.dataset.b;if(st.sel===big){drawLearn();learnDone()}else{drawLearn();msg('Эта полоска короче. Нажми на другую.')}}));
  }
  if(cheer)b.classList.add('cheer');
  if(!LN.done&&!st.touched)startHint(sc);else stopHint();
}

/* ---------- ВМЕСТЕ: задания по шагам ---------- */
const BIGGEN={'сут':'суток','год':'лет','ч':'часов','нед.':'недель'};
const UN={'сут':'сутки','ч':'час','мин':'минута','нед.':'неделя','год':'год','мес.':'месяц'};
// варианты ответа: правильный + типичные ошибки [значение, пояснение, тип ошибки]
function ops(good,bads,f){f=f||(x=>String(x));const o=[{t:f(good),ok:true}],seen=new Set([String(good)]);
  bads.forEach(([v,why,err,pic])=>{if(o.length<3&&v>=0&&!seen.has(String(v))){seen.add(String(v));o.push({t:f(v),ok:false,why,err,pic})}});
  return shuffle(o)}
const ch=v=>v+' ч',mn=v=>v+' мин';
function readSteps(it){
  const {h,m}=it,nx=h%12+1,d=m/5||12,full=it.full,S=[],ring=it.ring,d0=Math.floor(m/5);
  const swapWhy=`Это длинная стрелка. Часы показывает короткая.`;
  if(m===0){
    S.push({q:`Куда показывает <b>короткая</b> стрелка? Столько и часов.`,hl:'hour',sum:`Короткая у ${h}: ${h} ч`,
      opts:ops(h,[[12!==h?12:6,swapWhy,'swap'],[nx,`Короткая стрелка показывает прямо на ${h}.`]],ch)});
  }else if(full){
    S.push({q:`Между какими числами <b>короткая</b> стрелка?`,hl:'hour',sum:`Между ${h} и ${nx}`,
      opts:shuffle([{t:`${h} и ${nx}`,ok:true},{t:`${nx} и ${nx%12+1}`,ok:false,why:`Короткая стрелка ещё не дошла до ${nx}.`},{t:`${(h+10)%12+1} и ${h}`,ok:false,why:`Короткая стрелка уже прошла ${h}.`}])});
    S.push({q:`Значит, сколько часов?`,hl:'hour',sum:`Часов: ${h}`,
      opts:ops(h,[[nx,`Короткая стрелка ещё не дошла до ${nx}: пока ${h} ч.`,m>=30?'nexthour':null],[(h+10)%12+1,`Берём меньшее число: ${h}.`]],ch)});
  }else{
    S.push({q:`Сколько часов показывает <b>короткая</b> стрелка?`,hl:'hour',sum:`Часов: ${h}`,
      opts:ops(h,[[nx,`Короткая стрелка ещё не дошла до ${nx}: пока ${h} ч.`,m>=30?'nexthour':null],[d,swapWhy,'swap']],ch)});
  }
  if(m%5===0){
    if(full&&m!==0){
      S.push({q:`На какой цифре <b>длинная</b> стрелка?`,hl:'minute',sum:`Длинная на ${d}`,
        opts:ops(d,[[h,`Это цифра короткой стрелки. Нужна цифра длинной.`,'swap'],[d%12+1,`Длинная стрелка стоит на ${d}.`]])});
    }
    if(full)S.push({q:`Сколько это минут? Каждая цифра — 5 минут.`,hl:'minute',arc:[0,m],sum:`Минут: ${m}`,
      opts:ops(m,[[d,`${d} — это цифра, а не минуты: ${m?d+' · 5 = '+m:'на цифре 12 минут ещё нет: 0 мин'}.`,'digitmin'],[m?m+5:60,`Посчитай пятёрками: ${m?Array.from({length:d},(_,i)=>(i+1)*5).join(', '):'0'}.`]],mn)});
    else S.push({q:`Сколько минут показывает <b>длинная</b> стрелка?`,hl:'minute',arc:[0,m],sum:`Минут: ${m}`,
      opts:ops(m,[[d,`${d} — это цифра. Каждая цифра — 5 минут: ${d} · 5 = ${m}.`,'digitmin'],[m?m+5:60,`Считай пятёрками.`]],mn)});
  }else{
    if(full&&d0>0){
      S.push({q:`Длинная стрелка прошла цифру ${d0}. Сколько это минут?`,hl:'minute',arc:[0,d0*5],sum:`До цифры ${d0}: ${d0*5} мин`,
        opts:ops(d0*5,[[d0,`Цифра ${d0} — это ${d0*5} мин: ${d0} · 5.`,'digitmin'],[d0*5+5,`Длинная стрелка ещё не дошла до цифры ${d0+1}.`]],mn)});
      S.push({q:`Сколько ещё маленьких делений после цифры ${d0}?`,hl:'minute',arc:[0,m],sum:`Минут: ${d0*5} + ${m-d0*5} = ${m}`,
        opts:ops(m-d0*5,[[m-d0*5+1,`Посчитай деления внимательно.`],[Math.max(0,m-d0*5-1),`Посчитай деления внимательно.`]],x=>x+' '+U.plural(x,'деление','деления','делений'))});
    }else if(full){
      S.push({q:`Сколько маленьких делений прошла длинная стрелка после 12?`,hl:'minute',arc:[0,m],sum:`Минут: ${m}`,
        opts:ops(m,[[m+1,`Посчитай деления внимательно.`],[Math.max(0,m-1),`Посчитай деления внимательно.`]],x=>x+' '+U.plural(x,'деление','деления','делений'))});
    }else S.push({q:`Сколько минут показывает <b>длинная</b> стрелка?`,hl:'minute',arc:[0,m],sum:`Минут: ${m}`,
      opts:ops(m,[[d0,`Цифра — это 5 минут. Сначала ${d0*5} мин, потом ещё деления.`,'digitmin'],[d0*5,`Это только до цифры ${d0}. Добавь маленькие деления.`]],mn)});
  }
  if(it.need24){
    const hi=it.add?h:0;
    if(it.add)S.push({q:`Сейчас <b>${it.part}</b>. Какое число во внутреннем круге рядом с ${h}?`,hl:'hour',hi24:h,sum:`Сейчас ${it.part}: ${h} + 12 = ${it.H}`,
      opts:ops(it.H,[[h,`Это число снаружи. Днём часы считают дальше 12: ${h} + 12 = ${it.H}.`,'ampm'],[it.H+2,`Посмотри на внутренний круг рядом с ${h}.`]],ch)});
    else S.push({q:`Сейчас <b>${it.part}</b>. Нужно прибавлять 12?`,hl:'hour',sum:`Сейчас ${it.part}: часы до 12 ч`,
      opts:shuffle([{t:'Нет',ok:true},{t:'Да, прибавить 12',ok:false,err:'ampm',why:`Утром и ночью часы показывают до 12 ч. Прибавлять 12 не нужно.`}])});
  }
  return S;
}
function tgRead(id){
  const out=[],seen=new Set();let g=0;
  while(out.length<4&&g++<200){
    const i=out.length;let t;
    if(id==='a4')t=partTime(['вечер','день','утро','вечер'][i]);
    else{t=rndTime(id);if(id==='a1')t.m=[0,30,30,0][i]}
    const it=readItem(id,t);if(seen.has(it.key))continue;seen.add(it.key);
    it.full=i<2;it.steps=readSteps(it);out.push(it);
  }
  return out;
}
function tgSpoken(){
  const out=[],seen=new Set();let g=0;
  while(out.length<4&&g++<200){
    const i=out.length,t=spTime();if(i%2===0?t.m>=30:t.m<30)continue;
    const it=genSpoken(false);Object.assign(it,{h:t.h,m:t.m});
    // подгоняем задание под выбранное время
    const sp=spokenOf(t.h,t.m),rec=fmt(t.h,t.m),nx=t.h%12+1,nh=D.hourWords.nom[t.h],gh=D.hourWords.gen[t.h];
    const tr=t.m<30?[`${t.m} минут ${gh}`,`без ${t.m} ${D.hourWords.nom[nx]}`]:[`без ${60-t.m} ${nh}`,`${60-t.m} минут ${D.hourWords.gen[nx]}`];
    it.opts=shuffle([{t:sp,ok:true},...tr.map(x=>({t:x,ok:false}))]);it.title=`Как говорят: <b>${rec}</b>?`;it.vis={dial:{h:t.h,m:t.m}};it.why=spokenWhy(t.h,t.m);it.label=`${rec} = ${sp}`;it.ans={h:t.h,m:t.m};it.key='tp'+t.h+':'+t.m;
    if(seen.has(it.key))continue;seen.add(it.key);
    const d0=Math.floor(t.m/5),late=t.m>=30,full=i<2;
    it.steps=[{q:`Сколько минут показывает <b>длинная</b> стрелка?`,hl:'minute',arc:[0,t.m],sum:`Минут: ${t.m}`,opts:ops(t.m,[[d0,`Цифра — это 5 минут: ${d0} · 5 = ${t.m}.`,'digitmin'],[t.m+5,`Считай пятёрками.`]],mn)}];
    if(full)it.steps.push({q:`Прошло меньше или больше 30 минут?`,hl:'minute',arc:[0,t.m],sum:late?`Больше 30: говорим «без …». До ${nx} ч осталось ${60-t.m} мин`:`Меньше 30: говорим «… минут ${D.hourWords.gen[nx]}»`,
      opts:shuffle([{t:'Меньше 30',ok:!late,why:'Длинная стрелка уже за цифрой 6: прошло больше 30 минут.'},{t:'Больше 30',ok:late,why:'Длинная стрелка ещё до цифры 6: прошло меньше 30 минут.'}])});
    out.push(it);
  }
  return out;
}
function tgB1(){
  const out=[],seen=new Set();let g=0;
  while(out.length<4&&g++<100){
    const x=pick(B1EQ()),p=b1Parse(x);const it=choiceB1(false);
    it.b1=x;it.title=esc(x.q);it.opts=shuffle(x.opts.map(o=>({t:o,ok:o===x.a,err:o==='100'&&o!==x.a?'units':null,why:o==='100'?'В часе 60 минут, не 100.':'',pic:o==='100'?['ч','мин',60]:null})));it.why=D.b1why[x.q]||'';it.key='tb'+x.q;it.label=x.q;
    if(seen.has(it.key))continue;seen.add(it.key);
    const left=x.q.split(' = ')[0].replace(/^\d+\s*/,''),u=p.unit,pairs=[['сут','ч'],['ч','мин'],['год','мес.'],['нед.','сут']];
    const pr=pairs.find(q=>q.includes(left)&&q.includes(u));
    if(out.length<2&&pr)it.steps=[{q:`Что больше: <b>${UN[pr[0]]}</b> или <b>${UN[pr[1]]}</b>?`,sum:`${UN[pr[0]][0].toUpperCase()+UN[pr[0]].slice(1)} больше, чем ${UN[pr[1]]}`,
      opts:shuffle([{t:UN[pr[0]],ok:true},{t:UN[pr[1]],ok:false,why:`${UN[pr[1]][0].toUpperCase()+UN[pr[1]].slice(1)} — маленькая единица. Больше: ${UN[pr[0]]}.`}]),text:x.q}];
    else it.steps=[];
    out.push(it);
  }
  return out;
}
function tgB2(){
  const out=[],seen=new Set();let g=0;
  while(out.length<4&&g++<200){
    const i=out.length,it=genConvert(g);if(seen.has(it.key))continue;seen.add(it.key);
    const{c,a,b,N,dir}=it.meta,S=[];it.stepText=it.label;
    if(i<2)S.push({q:`Сколько ${c.small} в 1 ${c.big}?`,text:it.parts[0],sum:`1 ${c.big} = ${c.k} ${c.small}`,
      opts:ops(c.k,[[c.bad,`${fact(c)}, а не ${c.bad}.`,'units',[c.big,c.small,c.k]],[c.k===24?12:c.k+(c.k===60?10:1),`Вспомни: 1 ${c.big} = ${c.k} ${c.small}`.replace(/([^.])$/,'$1.')]])});
    if(dir!=='up'&&a>1)S.push({q:`Сколько ${c.small} в ${bigStr(c,a)}?`,text:it.parts[0],sum:`${bigStr(c,a)} = ${a*c.k} ${c.small}`,
      opts:ops(a*c.k,[[a*c.bad,`${fact(c)}, а не ${c.bad}.`,'units',[c.big,c.small,c.k]],[a*c.k+c.k,`Посчитай: ${Array(Math.min(a,4)).fill(c.k).join(' + ')}${a>4?' …':''}.`]])});
    if(dir==='up')S.push({q:`Сколько целых ${BIGGEN[c.big]||c.big} поместится в ${N} ${c.small}? ${dd(fact(c)+'.')}`,text:it.parts[0],sum:`Целых: ${a}`,
      opts:ops(a,[[a+1,`${a+1} · ${c.k} = ${(a+1)*c.k}, а это больше, чем ${N}.`],[Math.max(0,a-1),`Можно взять больше: ${a} · ${c.k} = ${a*c.k}, и это не больше ${N}.`]])});
    it.steps=S;out.push(it);
  }
  return out;
}
function tgB3(){
  const out=[],seen=new Set();let g=0;
  while(out.length<4&&g++<200){
    const i=out.length,it=genCompare(['<','>','=','<'][i]);if(seen.has(it.key))continue;seen.add(it.key);
    const m=it.meta,c=m.c,S=[];it.stepText=`${it.left} ? ${it.right}`;
    if(i<2)S.push({q:`Сколько ${c.small} в 1 ${c.big}?`,text:it.stepText,sum:`1 ${c.big} = ${c.k} ${c.small}`,
      opts:ops(c.k,[[c.bad,`${fact(c)}, а не ${c.bad}.`,'units',[c.big,c.small,c.k]],[c.k===24?12:c.k+(c.k===60?10:1),`Вспомни: 1 ${c.big} = ${c.k} ${c.small}`.replace(/([^.])$/,'$1.')]])});
    S.push({q:`Сколько всего ${m.unit} в «${m.L}»?`,text:it.stepText,sum:`${m.L} = ${m.lv} ${m.unit}`,
      opts:ops(m.lv,[[m.lbad,`${fact(c)}, а не ${c.bad}.`,'units',[c.big,c.small,c.k]],[m.lv+c.k,`Посчитай внимательно.`]])});
    it.steps=S;out.push(it);
  }
  return out;
}
const TG={a1:()=>tgRead('a1'),a2:()=>tgRead('a2'),a3:()=>tgRead('a3'),a4:()=>tgRead('a4'),a5:tgSpoken,b1:tgB1,b2:tgB2,b3:tgB3};

/* ---------- запуск этапов ---------- */
function startTogether(id){stopAll();$('#sheet').innerHTML='';CUR={id,stage:'together',list:TG[id](),i:0,ok:0,wrong:[],hinted:[],tries:0};LN=null;newTask()}
function startSelf(id){stopAll();CUR={id,stage:'self',list:selfList(id),i:0,ok:0,wrong:[],hinted:[]};ev('start',id);newTask()}
function newTask(){
  const it=CUR.list[CUR.i];CUR.item=it;CUR.checked=false;CUR.helped=false;CUR.tries=0;CUR.sub=0;CUR.notes=[];CUR.qok=false;
  if(it.kind==='read'||it.kind==='write')CUR.st={f:['',''],act:0};
  else if(it.kind==='num')CUR.st={f:it.fields.map(()=>''),act:0};
  else if(it.kind==='set')CUR.st={t:startT(it.h,it.m)===((it.h%12)*60+it.m)?(((it.h+5)%12)*60+it.m):startT(it.h,it.m),moved:false};
  else CUR.st={sel:null};
  renderLesson();
}
const inFinal=()=>CUR.stage==='self'||CUR.sub>=(CUR.item.steps||[]).length;
const curQ=()=>CUR.item.steps[CUR.sub];
function taskTitle(){return inFinal()?CUR.item.title:curQ().q}
function renderLesson(){
  inLesson(true);const id=CUR.id,N=CUR.list.length,tg=CUR.stage==='together';
  app().innerHTML=`${lessonTop(CUR.i,N)}
  ${stg(CUR.stage)}
  <div class="buddy">${U.ruru({size:'sm',id:'rr'})}<button type="button" class="helpbtn" id="help"><span class="q"><span>?</span></span><span>Что нужно сделать?</span></button></div>
  <div class="qhead"><h2 class="qtitle">${taskTitle()}</h2>
  ${tg?speakBtn():''}</div>
  <div class="card board" id="board"></div>`;
  $('#quit').onclick=quitSheet;$('#help').onclick=openHelp;
  const sp=$('#say');if(sp)sp.onclick=()=>U.speak(strip(taskTitle()));
  $('#board').addEventListener('click',onBoard);
  drawBoard();drawCheck();window.scrollTo(0,0);
  if(tg){const key=CUR.i+':'+CUR.sub;if(CUR.spk!==key){CUR.spk=key;autoSpeak(taskTitle())}}
  if(CUR.stage==='self'&&CUR.i===0&&!lvState(id).runs)nudge(false);else armNudge();
}
function armNudge(){clearTimeout(NUDGE);NUDGE=setTimeout(()=>nudge(true),15000)}
function nudge(withText){const b=$('#help');if(!b||!CUR||CUR.checked||CUR.helped)return;if(withText){say('Не понятно, что делать? Нажми «Что нужно сделать?» вверху.');return}b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge');setTimeout(()=>b.classList.remove('nudge'),2600)}

function fieldsHTML(units,vals,act,locked){
  return`<div class="tfields">${units.map((u,k)=>`<button type="button" class="tf ${k===act&&!locked?'act':''}" data-f="${k}" aria-label="Окошко ${esc(u)}"><span class="v">${esc(vals[k])||'&nbsp;'}</span></button><span class="u">${esc(u)}</span>`).join('')}</div>`;
}
const dialOf=(it,extra)=>dial(Object.assign({h:it.h,m:it.m,ring:it.ring},extra||{}));
function drawBoard(){
  const it=CUR.item,st=CUR.st;let h='';
  if(CUR.stage==='together'&&!inFinal()){drawSub();return}
  const notes=CUR.stage==='together'&&CUR.notes.length?`<div class="notes">${CUR.notes.map(n=>`<span>${esc(n)}</span>`).join('')}</div>`:'';
  if(it.kind==='read'){
    h=`${it.need24?`<div class="scene">${ICON[it.icon]}</div>`:''}<div class="dialwrap">${dialOf(it)}</div>${notes}${fieldsHTML(['ч','мин'],st.f,st.act,CUR.checked)}<p class="msg" id="msg">${CUR.checked?'':'Набери ответ на цифрах внизу.'}</p>`;
  }else if(it.kind==='write'){
    h=`<div class="scene">${ICON[it.part==='утра'||it.part==='дня'?'sun':'moon']}</div>${fieldsHTML(['ч','мин'],st.f,st.act,CUR.checked)}<p class="msg" id="msg">${CUR.checked?'':'Набери ответ на цифрах внизу.'}</p>`;
  }else if(it.kind==='set'){
    const t=st.t;h=`<div class="dialwrap">${dial({h:Math.floor(t/60),m:t%60,drag:!CUR.checked,id:'dset',ring:it.ring})}</div><p class="msg" id="msg">${CUR.checked?'':st.moved?'Когда стрелки на месте, нажми «Проверить».':'Тяни длинную стрелку пальцем, потом короткую.'}</p>`;
  }else if(it.kind==='find'){
    h=`<div class="finds">${it.opts.map((o,k)=>{let cls='';if(CUR.checked)cls=o.ok?'ok':(st.sel===k?'bad':'');return`<button type="button" class="fopt ${cls}" data-o="${k}" aria-pressed="${st.sel===k}" aria-label="Часы ${esc(fmt(o.h,o.m))}">${dial({h:o.h,m:o.m,small:true,ring:it.ring})}</button>`}).join('')}</div><p class="msg" id="msg"></p>`;
  }else if(it.kind==='num'){
    const units=it.fields.map(f=>f.u);
    h=`${notes}<div class="eq"><span class="eqq">${esc(it.parts[0])}</span>${fieldsHTML(units,st.f,st.act,CUR.checked)}</div><p class="msg" id="msg"></p>`;
  }else if(it.kind==='cmp'){
    h=`${notes}<div class="cmp"><span class="cv">${esc(it.left)}</span><span class="cslot ${st.sel?'on':''}">${st.sel?esc(st.sel):'?'}</span><span class="cv">${esc(it.right)}</span></div>
    <div class="signs">${['<','=','>'].map(s=>{let cls='';if(CUR.checked){cls=s===it.sign?'ok':(s===st.sel?'bad':'')}return`<button type="button" class="sgn ${cls}" data-s="${s}" aria-pressed="${st.sel===s}">${s==='<'?'&lt;':s==='>'?'&gt;':'='}</button>`}).join('')}</div><p class="msg" id="msg"></p>`;
  }else{
    const v=it.vis||{};
    h=`${v.icon?`<div class="scene">${ICON[v.icon]}</div>`:''}${v.dial?`<div class="dialwrap">${dial(Object.assign({small:true},v.dial))}</div>`:''}${v.elec?elec(v.elec):''}${notes}
    <div class="opts ${it.who?'who':''}">${it.opts.map((o,k)=>{let cls='';if(CUR.checked){cls=o.ok?'ok':(st.sel===k?'bad':'')}return`<button type="button" class="opt ${cls}" data-o="${k}" aria-pressed="${st.sel===k}">${esc(o.t)}</button>`}).join('')}</div><p class="msg" id="msg"></p>`;
  }
  $('#board').innerHTML=h;
  if(it.kind==='set'&&!CUR.checked)bindDrag($('#dset'),st,{fine:it.fine,onChange:drawCheck,onEnd:()=>{armNudge();say('Когда стрелки на месте, нажми «Проверить».')}});
  if(!CUR.checked)tgHint();
}
// шаг «Вместе»: вопрос с 2–3 вариантами на тех же часах
function drawSub(){
  const it=CUR.item,Q=curQ(),k=CUR.sub;
  const notes=CUR.notes.length?`<div class="notes">${CUR.notes.map(n=>`<span>${esc(n)}</span>`).join('')}</div>`:'';
  const extra=CUR.qok?Object.assign({},Q,Q.after||{}):Q;
  const vis=(it.kind==='read'||(it.vis&&it.vis.dial))?`<div class="dialwrap">${dial(Object.assign({h:it.h,m:it.m,ring:it.ring},it.vis&&it.vis.dial||{},{hl:extra.hl,arc:extra.arc,hi24:CUR.qok?extra.hi24:0}))}</div>`
    :`<p class="eqq big">${esc(Q.text||it.label||'')}</p>`;
  const ic=it.icon?`<div class="scene">${ICON[it.icon]}</div>`:'';
  $('#board').innerHTML=`${ic}${vis}${notes}<div class="opts row">${Q.opts.map((o,i)=>`<button type="button" class="opt ${o.done?'ok':o.bad?'bad':''}" data-q="${i}" ${o.bad||CUR.qok?'disabled':''}>${esc(o.t)}</button>`).join('')}</div><p class="msg why" id="msg">${CUR.sayMsg?nb(esc(CUR.sayMsg)):''}</p>${CUR.qpic||''}`;
  $('#checkbar').hidden=true;tgHint();
}
function onBoard(e){
  if(CUR.checked)return;
  const q=e.target.closest('[data-q]');
  if(q&&CUR.stage==='together'&&!inFinal()){subAnswer(+q.dataset.q);return}
  const el=e.target.closest('[data-f],[data-o],[data-s]');if(!el)return;
  const st=CUR.st;
  if(el.dataset.f!==undefined)st.act=+el.dataset.f;
  else if(el.dataset.o!==undefined)st.sel=+el.dataset.o;
  else if(el.dataset.s)st.sel=el.dataset.s;
  armNudge();drawBoard();drawCheck();
}
function subAnswer(i){
  if(CUR.qok)return;const Q=curQ(),o=Q.opts[i];
  if(o.ok){o.done=true;CUR.qok=true;CUR.sayMsg='Верно!';CUR.notes.push(Q.sum);CUR.qpic='';drawSub();chime();mood('happy');
    ADV=setTimeout(()=>{CUR.sub++;CUR.qok=false;CUR.sayMsg='';CUR.qpic='';renderLesson()},reduceMotion()?500:850)}
  else{o.bad=true;if(o.err){ev('err',o.err,CUR.id);S.errT[o.err]=(S.errT[o.err]||0)+1;save()}
    CUR.sayMsg=o.why||'Не совсем. Посмотри на часы и выбери другой ответ.';CUR.qpic=o.pic?`<div class="answer">${unitPic(...o.pic)}</div>`:'';drawSub();mood('oops');}
}
function canCheck(){
  const it=CUR.item,st=CUR.st;
  if(it.kind==='read'||it.kind==='write')return st.f[0]!=='';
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
  else{if(st.f[st.act].length>=(CUR.item.kind==='num'?3:2))return;st.f[st.act]+=k;
    const it=CUR.item,one=(it.kind==='read'||it.kind==='write')?(st.act===0&&+st.f[0]>=3):(it.kind==='num'&&['сут','нед.','год(а)'].includes(it.fields[st.act].u)&&it.fields.length>1);
    if(((st.f[st.act].length>=2&&CUR.item.kind!=='num')||one)&&st.act<n-1)st.act++}
  armNudge();drawBoard();drawCheck();
}
function drawCheck(){
  if(CUR.stage==='together'&&!inFinal())return;
  const cb=$('#checkbar');cb.hidden=false;cb.className='checkbar';
  const it=CUR.item,ok=canCheck(),kp=['read','write','num'].includes(it.kind);
  $('#checkin').innerHTML=`${kp?keypad():''}<button type="button" class="btn wide okb" id="check" ${ok?'':'disabled'}>Проверить</button>`;
  $('#check').onclick=check;
  if(kp)$('#checkin').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>onKey(b.dataset.k));
}

/* ---------- проверка и разбор ошибок ---------- */
const digitsTo=m=>Array.from({length:Math.floor(m/5)},(_,i)=>(i+1)*5);
function gradeRead(it,st){
  const H=+st.f[0],M=st.f[1]===''?0:+st.f[1],h=it.h,m=it.m,hh=h%12,nx=h%12+1,dls=[Math.floor(m/5)||12,Math.round(m/5)||12],dl=Math.round(m/5)||12;
  const okM=M===m,ok=it.need24?(okM&&H===it.H):(okM&&H>=0&&H<=23&&H%12===hh);
  const R={ok,ans:dial({h,m,small:true,ring:it.ring,hl:'both'}),ansText:it.need24?fmt(it.H,m):fmt(h,m),your:st.f[0]===''?'':fmt(H,M)};
  if(ok)return R;
  if(H%12!==hh&&dls.some(x=>x%12===H%12)&&(M===h||M===h*5%60)){
    R.err='swap';R.why=`Стрелки перепутаны. Короткая показывает часы: она у ${h}, это ${h} ч. Длинная показывает минуты: она на ${dl}, это ${m} мин.`;return R}
  if(it.need24&&okM&&H%12===hh&&H!==it.H){
    R.err='ampm';
    if(it.add){R.why=`${it.part==='вечер'?'Вечером':'Днём'} часы считают дальше 12: ${h} + 12 = ${it.H}. Это число во внутреннем круге рядом с ${h}.`;R.ans=dial({h,m,small:true,ring:true,hi24:h,hl:'hour'})}
    else R.why=`Сейчас ${it.part}. Утром и ночью часы показывают до 12 ч, поэтому ${h} ч.`;
    return R}
  if(okM&&H%12===nx%12&&m>=30){R.err='nexthour';R.why=`Короткая стрелка ещё не дошла до ${nx}, значит пока ${h} ч.`;R.ans=dial({h,m,small:true,ring:it.ring,hl:'hour'});return R}
  if(H%12===hh&&M!==m&&m>=5&&(M===Math.round(m/5)||M===Math.floor(m/5))){
    R.err='digitmin';const d=Math.floor(m/5);
    R.why=m%5===0?`Каждая цифра — это 5 минут. Посчитаем: ${digitsTo(m).join(', ')}. Это ${m} мин.`:`Каждая цифра — это 5 минут. Посчитаем: ${digitsTo(m).join(', ')}, а потом ещё ${m-d*5} ${U.plural(m-d*5,'деление','деления','делений')}: ${m} мин.`;
    R.ans=dial({h,m,small:true,ring:it.ring,hl:'minute',arc:[0,m]});R.anim={count:m};return R}
  R.why=H%12!==hh?`Короткая стрелка у ${h} — значит, ${h} ч. Посмотри на часы: вот правильный ответ.`:readWhy(it,M);
  return R;
}
function readWhy(it,M){const m=it.m,h=it.h,num=m===0?12:m/5;
  if(m%5===0)return`Длинная стрелка на ${num}: ${m===0?'это 0 мин, ровно '+h+' ч':num+' раз по 5 = '+m+' мин'}.`;
  const b=Math.floor(m/5),base=b*5;return`Длинная стрелка прошла ${b===0?12:b}: это ${base} мин и ещё ${m-base} ${U.plural(m-base,'деление','деления','делений')} — ${m} мин.`}
function gradeSet(it,st){
  const t=st.t,H=Math.floor(t/60),M=t%60,h=it.h,m=it.m,want=(h%12)*60+m,ok=t===want,nx=h%12+1,dl=Math.round(m/5)||12;
  const R={ok,ans:dial({h,m,small:true,ring:it.ring,hl:'both'}),ansText:fmt(it.show,m),your:fmt(H||12,M)};
  if(ok)return R;
  if(H===dl%12&&M===(h*5)%60&&!(H===h%12&&M===m)){R.err='swap';R.why=`Стрелки перепутаны. Короткая показывает часы: её место у ${h}. Длинная показывает минуты: её место на ${dl} (${m} мин).`;return R}
  if(M===m&&H===nx%12&&m>=30){R.err='nexthour';R.why=`Короткая стрелка стоит у ${nx}, а в ${fmt(h,m)} она ещё не дошла до ${nx}: она между ${h} и ${nx}, ближе к ${nx}.`;R.ans=dial({h,m,small:true,ring:it.ring,hl:'hour'});return R}
  R.why=M!==m?`Длинная стрелка должна стоять на ${m===0?12:Math.floor(m/5)}${m%5?' и ещё '+m%5+' '+U.plural(m%5,'деление','деления','делений'):''}: ${m} мин.`:`Короткая стрелка показывает часы: её место у ${h}.`;
  if(it.show!==h)R.why+=` ${it.show} ч — это ${h} ч дня.`;
  return R;
}
function gradeWrite(it,st){
  const H=+st.f[0],M=st.f[1]===''?0:+st.f[1],ok=H===it.H&&M===it.m;
  const R={ok,ansText:fmt(it.H,it.m),your:st.f[0]===''?'':fmt(H,M),ans:dial({h:it.h,m:it.m,small:true,ring:true,hi24:it.add?it.h:0,hl:'hour'})};
  if(ok)return R;
  if(M===it.m&&H===it.h&&it.add){R.err='ampm';R.why=`Днём часы считают дальше 12: ${it.h} + 12 = ${it.H}. Это число во внутреннем круге рядом с ${it.h}.`;return R}
  R.why=it.add?`${it.h} ч ${it.part}: ${it.h} + 12 = ${it.H}.`:`Утром часы показывают до 12 ч, поэтому ${it.h} ч.`;
  return R;
}
function gradeFind(it,st){
  const o=it.opts[st.sel],good=it.opts.find(x=>x.ok),R={ok:o.ok,ans:dial({h:good.h,m:good.m,small:true,ring:it.ring,hl:'both'}),ansText:`${it.label} — ${fmt(good.h,good.m)}`};
  if(o.ok)return R;
  const h=it.h,m=it.m,nx=h%12+1;
  if(o.err==='swap'){R.err='swap';R.why=`Стрелки перепутаны: тут ${fmt(o.h,o.m)}. Короткая — часы, длинная — минуты.`}
  else if(o.err==='nexthour'){R.err='nexthour';R.why=`Тут ${fmt(o.h,o.m)}, а нужно ${fmt(h,m)}. Короткая стрелка ещё не дошла до ${nx}.`;R.ans=dial({h,m,small:true,hl:'hour'})}
  else R.why=`Тут ${fmt(o.h,o.m)}, а нужно ${fmt(good.h,good.m)}. Посмотри на обе стрелки.`;
  return R;
}
function gradeChoice(it,st){
  const o=it.opts[st.sel],good=it.opts.find(x=>x.ok);let ansHtml='';
  const dv=it.vis&&it.vis.dial?it.vis.dial:it.ans?{h:it.ans.h,m:it.ans.m}:null;
  if(dv)ansHtml=dial(Object.assign({small:true,hl:'both'},dv,{hi24:o.err==='ampm'?it.hi24:0}));
  const R={ok:o.ok,ans:ansHtml,ansText:good.t,your:o.t};
  if(o.ok)return R;
  if(o.err){R.err=o.err;R.why=o.why||it.why;
    if(o.err==='nexthour'&&dv)R.ans=dial(Object.assign({small:true,hl:'hour'},dv));
    if(o.err==='swap'&&dv)R.ans=dial(Object.assign({small:true,hl:'both'},dv));
    if(o.err==='digitmin'&&dv&&dv.m){R.ans=dial(Object.assign({small:true,hl:'minute',arc:[0,dv.m]},dv));R.anim={count:dv.m}}
    if(o.pic)R.ans=unitPic(...o.pic)}
  else R.why=it.why||'Посмотри ещё раз и сравни с правильным ответом.';
  return R;
}
function gradeNum(it,st){
  const ok=it.fields.every((f,k)=>+st.f[k]===f.a),R={ok,why:it.why,ansText:it.parts[0]+' '+it.fields.map(f=>f.a+' '+f.u).join(' '),your:it.parts[0]+' '+it.fields.map((f,k)=>(st.f[k]===''?'?':+st.f[k])+' '+f.u).join(' ')};
  if(ok)return R;
  const m=it.meta;let pic=null,units=false;
  if(m){const{c,a,b,N,dir}=m;units=dir==='up'?(+st.f[0]===Math.floor(N/c.bad)&&+st.f[1]===N%c.bad):(+st.f[0]===a*c.bad+b);if(units)pic=[c.big,c.small,c.k],R.why=`${fact(c)}, а не ${c.bad}. ${it.why}`}
  if(it.unitsBad&&+st.f[0]===it.unitsBad){units=true;pic=['ч','мин',60];R.why='В часе 60 минут, не 100.'}
  if(units){R.err='units';R.ans=unitPic(...pic)}
  return R;
}
function gradeCmp(it,st){
  const ok=st.sel===it.sign,R={ok,why:it.why,ansText:`${it.left} ${it.sign} ${it.right}`,your:st.sel?`${it.left} ${st.sel} ${it.right}`:''};
  if(!ok&&st.sel===it.meta.badSign){const c=it.meta.c;R.err='units';R.why=`${fact(c)}, а не ${c.bad}: ${it.meta.cv}. ${it.meta.cmp}`.replace('мес.. ','мес. ');R.ans=unitPic(c.big,c.small,c.k)}
  return R;
}
function grade(){
  const it=CUR.item,st=CUR.st;
  return({read:gradeRead,set:gradeSet,write:gradeWrite,find:gradeFind,num:gradeNum,cmp:gradeCmp,choice:gradeChoice}[it.kind])(it,st);
}
function animCount(m){
  const sv=document.querySelector('#checkin .answer svg.dial'),tx=$('#cnt');if(!sv||!tx)return;
  const seq=digitsTo(m),rest=m-(seq[seq.length-1]||0);
  const ns='http://www.w3.org/2000/svg';let p=sv.querySelector('.arc');
  if(!p){p=document.createElementNS(ns,'path');p.setAttribute('class','arc');p.setAttribute('fill','none');p.setAttribute('stroke','var(--gold)');p.setAttribute('stroke-width','10');p.setAttribute('stroke-linecap','round');p.setAttribute('opacity','.75');sv.insertBefore(p,sv.querySelector('.hand-h'))}
  const full=seq.join(', ')+(rest?`, +${rest}`:'');
  if(reduceMotion()){tx.textContent=full;return}
  let k=0;p.setAttribute('d','');tx.textContent='';
  const t=setInterval(()=>{k++;if(!document.body.contains(p)){clearInterval(t);return}
    const val=k<=seq.length?k*5:m;p.setAttribute('d',arcD(0,val));
    tx.textContent=(k<=seq.length?seq.slice(0,k).join(', '):full);
    if(k>seq.length||(k===seq.length&&!rest)){clearInterval(t);tx.textContent=full}},450);
}
function check(){
  if(CUR.checked||!canCheck())return;
  const r=grade();CUR.checked=true;clearTimeout(NUDGE);
  if(r.err){ev('err',r.err,CUR.id);S.errT[r.err]=(S.errT[r.err]||0)+1}
  const it=CUR.item,tg=CUR.stage==='together';
  const lab=it.label||fmt(it.show||it.H||it.h,it.m);
  if(!tg){
    // ответ после подсказки не засчитывается как правильный, задание помечается «с подсказкой»
    if(CUR.helped){CUR.hinted.push(lab);S.hints[lab]=(S.hints[lab]||0)+1}
    if(r.ok&&!CUR.helped)CUR.ok++;else if(!r.ok){CUR.wrong.push(lab);S.errs[lab]=(S.errs[lab]||0)+1}
    U.logDay(TOPIC.id);
  }
  save();drawBoard();
  const last=CUR.i>=CUR.list.length-1,cb=$('#checkbar');cb.className='checkbar '+(r.ok?'ok':'bad');
  const reveal=tg&&!r.ok&&CUR.tries>=1;if(tg&&!r.ok)CUR.tries++;
  const again=tg&&!r.ok&&!reveal;
  look(null);mood(r.ok?'happy':'oops');{const hb=$('#help');if(hb)hb.classList.remove('nudge')}
  $('#checkin').innerHTML=`${verdict(r.ok,r.ok?(!tg&&CUR.helped?'Верно, с подсказкой':esc(pick(D.praise))):again?'Почти. Давай разберём':'Посмотри, как правильно')}
   ${r.ok&&r.note?`<p class="why">${nb(esc(r.note))}</p>`:''}
   ${!tg&&r.ok&&CUR.helped?'<p class="why">Задание с подсказкой не идёт в зачёт. Следующее попробуй сам, и оно засчитается.</p>':''}
   ${r.ok?'':`<div class="answer">${again?(r.ans||''):(r.ans||'')}${again?'':`<div class="anwrap">${r.your?`<p class="ansy">Твой ответ: ${nb(esc(r.your))}</p>`:''}<p class="anst"><span>Правильно:</span>${nb(esc(r.ansText))}</p></div>`}${r.anim?'<p class="cnttxt" id="cnt"></p>':''}</div><p class="why">${nb(esc(again||!r.ansText?(r.why||'Посмотри на часы: вот правильный ответ.'):(r.why||'').replace(/\s*Посмотри на часы: вот правильный ответ\.?$/,'')))}</p>`}
   <button type="button" class="btn wide" id="next">${again?'Попробовать ещё раз':last?(tg?'К заданиям «Сам»':'Закончить'):'Дальше'}</button>`;
  if(r.anim)animCount(r.anim.count);
  $('#next').onclick=()=>{
    if(again){const it2=CUR.item;if(it2.kind==='read'||it2.kind==='write')CUR.st={f:['',''],act:0};else if(it2.kind==='num')CUR.st={f:it2.fields.map(()=>''),act:0};else if(it2.kind==='set')CUR.st.moved=false;else CUR.st={sel:null};CUR.checked=false;renderLesson();return}
    CUR.i++;
    if(CUR.i>=CUR.list.length){if(tg)startSelf(CUR.id);else finish()}else newTask();
  };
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
  const nx=s.done&&nxt?D.levels[nxt]:null;
  app().innerHTML=`<div class="finish">${U.ruru({size:'lg',mood:'happy',id:'rr',rays:'around'})}
   <h1>${pct>=70?'Уровень пройден!':'Хорошая тренировка!'}</h1>
   ${U.starRow(stars,3)}
   <div class="tiles"><div class="tile">${VI.fok}<span class="b">${CUR.ok}/${N}</span><span class="h">верно</span></div><div class="tile">${VI.fstar}<span class="b">${stars}</span><span class="h">${U.plural(stars,'звезда','звезды','звёзд')}</span></div><div class="tile">${VI.ffire}<span class="b">${U.streak(TOPIC.id)}</span><span class="h">${U.plural(U.streak(TOPIC.id),'день','дня','дней')} подряд</span></div></div>
   ${opened?`<p class="f-open"><b>Открыт уровень ${lvLabel(nxt)}: «${esc(D.levels[nxt].short||D.levels[nxt].name)}»</b></p>`:''}
   ${pct<70?`<p class="muted">Чтобы открыть следующий уровень, нужно ${NEED} верных ответов из ${NSELF}. Попробуй ещё раз, у тебя получится.</p>`:''}
   ${hinted.length?`<p class="small muted">С подсказкой (не в зачёт): ${hinted.map(esc).join('; ')}</p>`:''}
   ${wrong.length?`<p class="small muted">Повтори: ${wrong.map(esc).join('; ')}</p>`:''}
   <div class="f-acts">
    ${nx?`<button type="button" class="btn wide" id="f-next">Дальше: ${esc(nx.short||nx.name)}${VI.arr}</button>`:!s.done?`<button type="button" class="btn wide" id="f-again">Ещё раз</button>`:`<button type="button" class="btn wide" id="f-home">К уровням</button>`}
    ${s.done?(nx?`<button type="button" class="btn wide ghost" id="f-home">К уровням</button>`:''):`<button type="button" class="btn wide ghost" id="f-home">К уровням</button>`}
    ${s.done?`<button type="button" class="linkbtn f-again" id="f-again">Ещё раз</button>`:''}</div></div>`;
  requestAnimationFrame(()=>mood('happy'));
  const fn=$('#f-next');if(fn)fn.onclick=()=>startLevel(nxt);
  const fa=$('#f-again');if(fa)fa.onclick=()=>startLevel(id);
  const fh=$('#f-home');if(fh)fh.onclick=()=>go('levels');
  window.scrollTo(0,0);
}

/* ---------- подсказка «Что нужно сделать?» ---------- */
// Пример всегда на другом времени / числе, чем в задании.
function sameAsTask(ex,it){
  if(ex.time){const t=parseT(ex.time);const a=it.ans||(['read','set','find','write'].includes(it.kind)?{h:it.h,m:it.m}:null);if(a&&t.h%12===a.h%12&&t.m===a.m)return true}
  if(ex.key&&it.key&&ex.key===it.key)return true;
  if(it.kind==='num'&&ex.lead.startsWith(it.parts[0]))return true;
  if(it.kind==='cmp'&&ex.lead===it.label)return true;
  if(it.kind==='choice'&&it.label&&ex.lead.includes(it.label))return true;
  return false;
}
let HELP=null;
function helpFor(it,id){
  const K=D.helpKind||{},H=D.help[id];
  if(it.who)return{say:K.who.say+(id[0]==='b'?' '+H.say:''),examples:H.examples};
  if(id[0]!=='a')return H;
  if(it.kind==='set')return it.ring&&it.show>12?K.set24:K.set;
  if(it.kind==='write')return K.write;
  if(it.kind==='find')return{say:K.find.say,examples:H.examples};
  return H;
}
function openHelp(){
  const id=CUR.id,it=CUR.item,H=helpFor(it,id);
  let pool=H.examples.filter(e=>!sameAsTask(e,it));
  if(it.kind==='read'){const same=pool.filter(e=>!!e.need24===!!it.need24);if(same.length)pool=same}
  HELP={id,say:H.say,ex:pick(pool.length?pool:H.examples),k:0,ring:ringOn(id)};
  if(!CUR.checked){CUR.helped=true;clearTimeout(NUDGE);const b=$('#help');if(b)b.classList.remove('nudge')}
  ev('help',id);drawHelp();
  mood('thinking');look('.sheet .exbox');
}
function exVisual(ex,st,ring){
  if(ex.time){const t=parseT(st&&st.show?st.show:ex.time);return`<div class="dialwrap">${dial({h:t.h,m:t.m,hl:st&&st.hl,arc:st&&st.arc,small:true,ring:!!ring})}</div>`}
  if(ex.elec)return elec(ex.elec);
  return'';
}
function drawHelp(){
  const ex=HELP.ex,st=ex.steps[HELP.k],last=HELP.k>=ex.steps.length-1;
  sheet(`<div class="sheethead"><h2>Что нужно сделать?</h2><button type="button" class="iconbtn" id="h-x" aria-label="Закрыть">${I.x}</button></div>
   <div class="mascotline">${U.ruru({size:'sm',mood:'thinking',id:'rrh'})}<div class="bubble">${esc(HELP.say)}</div></div>
   ${U.canSpeak()?`<button type="button" class="btn ghost" id="h-say" style="align-self:flex-start;display:flex;gap:8px;align-items:center;padding:9px 14px;font-size:.85rem"><span style="width:22px;height:22px;display:inline-grid">${I.speaker}</span>Послушать</button>`:''}
   <div class="exbox"><span class="lbl">Пример на другом ${HELP.id[0]==='a'?'времени':'числе'}</span><p class="lead">${ex.icon?`<span class="mini">${ICON[ex.icon]}</span>`:''}${esc(ex.lead)}</p>
    ${exVisual(ex,st,HELP.ring)}
    <p class="steptext">${esc(st.text)}</p>
    <div class="row" style="justify-content:space-between"><span class="stepdots">${ex.steps.map((_,i)=>`<i class="${i<=HELP.k?'on':''}"></i>`).join('')}</span>
    <button type="button" class="btn ghost" id="h-step">${last?'Сначала':'Дальше'}</button></div></div>
   <button type="button" class="btn wide" id="h-ok">Понятно, попробую сам</button>`);
  $('#h-x').onclick=closeSheet;$('#h-ok').onclick=closeSheet;U.ruruLook('#rrh','.sheet .exbox');
  $('#h-step').onclick=()=>{HELP.k=last?0:HELP.k+1;drawHelp()};
  const sp=$('#h-say');if(sp)sp.onclick=()=>U.speak(HELP.say+' '+ex.lead+'. '+ex.steps.map(s=>s.text).join(' '));
}

/* ---------- Я ---------- */
const errLine=()=>Object.entries(S.errT).filter(([,c])=>c>0).sort((a,b)=>b[1]-a[1]).map(([k,c])=>`${ERRNAME[k]||k}${c>1?' ×'+c:''}`).join('; ');
function reportText(){
  const nm=U.getName();const L=[`Тренажёр «Часы и время» · 2 класс`];
  if(nm)L.push('Ученик: '+nm);
  D.sections.forEach(sec=>{L.push(sec.name+':');sec.levels.forEach(id=>{const s=lvState(id);L.push(`${lvLabel(id)}. ${D.levels[id].name} — ${s.runs?`лучший результат ${s.best}%, ${'★'.repeat(s.stars)}${s.done?' (пройден)':''}`:'ещё не начат'}`)})});
  L.push(`Звёзды: ${totalStars()} из ${MAXSTARS()} · дней подряд: ${U.streak(TOPIC.id)}`);
  const er=Object.entries(S.errs).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([w,c])=>c>1?`${w} (${c})`:w);
  L.push(er.length?'Ошибки: '+er.join('; '):'Ошибок пока нет.');
  const et=errLine();if(et)L.push('Типичные ошибки: '+et);
  const hn=Object.entries(S.hints).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([w,c])=>c>1?`${w} (${c})`:w);
  if(hn.length)L.push('С подсказкой: '+hn.join('; '));
  return L.join('\n');
}
function renderMe(){
  const all=allLevels(),done=all.filter(id=>lvState(id).done).length;
  const er=Object.entries(S.errs).sort((a,b)=>b[1]-a[1]).slice(0,12),hn=Object.entries(S.hints).sort((a,b)=>b[1]-a[1]).slice(0,12),et=errLine();
  app().innerHTML=`<div class="topbar"><h1>Мой прогресс</h1><div id="name"></div></div>
  <div class="tiles"><div class="tile" style="--tc:var(--fire)"><span class="h">Дней подряд</span><span class="b">${U.streak(TOPIC.id)}</span></div><div class="tile" style="--tc:var(--gold)"><span class="h">Звёзды</span><span class="b">${totalStars()}/${MAXSTARS()}</span></div><div class="tile" style="--tc:var(--accent)"><span class="h">Уровни</span><span class="b">${done}/${all.length}</span></div></div>
  ${D.sections.map(sec=>`<div class="card"><div class="eyebrow">${esc(sec.name)}</div>${sec.levels.map(id=>{const s=lvState(id);return`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span style="min-width:0"><b>${lvLabel(id)}. ${esc(D.levels[id].name)}</b><br><span class="small muted">${s.runs?'Лучший результат: '+s.best+'%':'Ещё не начат'}</span></span>${U.starRow(s.stars,3)}</div>`}).join('')}</div>`).join('')}
  ${er.length?`<div class="card"><div class="eyebrow">Где были ошибки</div><p>${er.map(([w,c])=>esc(w)+(c>1?` <span class="muted small">×${c}</span>`:'')).join('; ')}</p></div>`:''}
  ${et?`<div class="card"><div class="eyebrow">Что чаще путается</div><p>${esc(et)}</p></div>`:''}
  ${hn.length?`<div class="card"><div class="eyebrow">С подсказкой</div><p>${hn.map(([w,c])=>esc(w)+(c>1?` <span class="muted small">×${c}</span>`:'')).join('; ')}</p></div>`:''}
  <div class="card"><div class="eyebrow">Все темы</div><p class="small">Звёзд во всех темах: <b>${U.totalStars()}</b> · дней подряд: <b>${U.streak()}</b></p></div>
  <div class="card"><div class="eyebrow">Для родителей</div><p class="small muted">Прогресс хранится только на этом телефоне. Нажми кнопку и вставь сообщение в WhatsApp учителю.</p>
   <button type="button" class="btn wide" id="rep">Скопировать отчёт</button><div id="rep-box"></div></div>
  ${U.TTS.avail?`<div class="card"><div class="row" style="justify-content:space-between"><b>Автоозвучка заданий</b><button type="button" class="btn ghost" id="voice" aria-pressed="${U.voiceOn()}">${U.voiceOn()?'Включена':'Выключена'}</button></div></div>`:''}
  <div class="card"><div class="row" style="justify-content:space-between"><b>Звуки</b><button type="button" class="btn ghost" id="sfx" aria-pressed="${sfxOn()}">${sfxOn()?'Включены':'Выключены'}</button></div></div>
  <p style="text-align:center"><a class="linkbtn" href="#teacher">Для учителя</a></p>`;
  U.nameUI($('#name'),renderMe);
  $('#rep').onclick=()=>U.copyOut(reportText(),'#rep-box','Отчёт скопирован. Вставь его в WhatsApp.');
  const v=$('#voice');if(v)v.onclick=()=>{U.setVoice(!U.voiceOn());renderMe()};
  $('#sfx').onclick=()=>{U.setJ('sfx',!sfxOn());renderMe();chime()};
}

/* ---------- УЧИТЕЛЬ (#teacher) ---------- */
function sampleText(it){
  const t=strip(it.title||'');
  if(it.kind==='read')return it.need24?`«Сейчас ${it.part}», часы показывают ${fmt(it.h,it.m)} → ответ «${fmt(it.H,it.m)}»`:`часы показывают ${fmt(it.h,it.m)} → ответ «${fmt(it.h,it.m)}» (или «${fmt(it.h===12?0:it.h+12,it.m)}», засчитывается)`;
  if(it.kind==='set'||it.kind==='write')return `${t} → ${it.kind==='write'?fmt(it.H,it.m):'поставить стрелки на '+fmt(it.show,it.m)}`;
  if(it.kind==='find')return`${t} (три циферблата, два — с типичными ошибками)`;
  if(it.kind==='num')return it.label;
  if(it.kind==='cmp')return`${it.left} * ${it.right} → ${it.sign}`;
  const v=it.vis||{};
  return`${it.who?'[Кто прав?] ':''}${v.elec?'[электронные часы '+v.elec+'] ':''}${v.dial?'[часы '+fmt(v.dial.h,v.dial.m)+'] ':''}${t} Варианты: ${it.opts.map(o=>o.ok?'✔ '+o.t:o.t).join(' / ')}`;
}
function renderTeacher(){
  inLesson(false);tab='me';renderTabs();
  app().innerHTML=`<a class="back" href="#" id="t-back">${I.back}К тренажёру</a>
  <header class="hello"><span class="eyebrow">Для учителя · прототип</span><h1>Часы и время</h1></header>
  <div class="card note"><p>${esc(D.teacherNote)}</p></div>
  <div class="card"><p class="small"><b>Схема урока: Узнай → Вместе → Сам.</b> «Узнай» — 3–4 коротких экрана с одним действием (нажать, перетащить, посчитать), без оценок. «Вместе» — 4 задания по шагам без звёзд: ошибка на шаге исправляется сразу на тех же часах, к последним заданиям поддержка уменьшается. «Сам» — 7 заданий разных типов, за них звёзды; уровень пройден от 5 верных из 7 (70%).</p>
   <p class="small"><b>Типы заданий в «Сам»:</b> прочитай часы, найди часы (три циферблата), поставь стрелки пальцем, «Кто прав?», из жизни (сцена). Больше трёх разных типов за урок. Если открыта кнопка «Что нужно сделать?», ответ не засчитывается и в отчёте помечается «с подсказкой».</p>
   <p class="small"><b>Типичные ошибки, которые распознаёт тренажёр</b> (и объясняет на тех же часах): 1) перепутаны стрелки (2 ч записано как 12 ч 2 мин); 2) взят следующий час при длинной стрелке за половиной (2 ч 50 мин записано как 3 ч 50 мин); 3) минуты прочитаны как цифра на циферблате (длинная на 4 записана как 4 мин); 4) утро / вечер (вместо 16 ч записано 4 ч); 5) ошибка перевода единиц (1 ч = 100 мин). Если ошибка не распознана, показывается правильный ответ на часах и общая фраза.</p>
   <p class="small"><b>Внутренний круг 13–24 показываем только с уровня А4.</b> В А1–А3 его на циферблате нет, и в подсказках про 13–24 ничего нет. Если в классе иначе, напишите.</p>
   <p class="small"><b>Сделано по учебнику:</b> ${esc(D.source)}.</p>
   <p class="small">Два раздела, оба открыты сразу. Внутри раздела следующий уровень открывается после прохождения предыдущего. Весь уровень занимает не больше 10 минут; задания каждый раз новые. Время пишется как в учебнике: «4 ч 39 мин». В А1–А3 засчитываются оба ответа («4 ч» и «16 ч»), хотя второй не показывается. Стрелки называются так: короткая стрелка показывает часы, длинная — минуты (слов «часовая/минутная» в учебнике нет). Части суток: утро 6–11 ч, день 13–16 ч, вечер 18–22 ч, ночь 1–3 ч — границ учебник не задаёт, поэтому спорных часов в заданиях нет. Все числа в пределах 100.</p></div>
  ${D.sections.map(sec=>`<h2>${esc(sec.name)} <span class="small muted">· ${sec.codes.join(', ')}</span></h2>
   ${sec.levels.map(id=>{const L=D.levels[id],H=D.help[id];const sm=selfList(id).slice(0,5);
   return`<details class="tblock" ${id==='a1'?'open':''}><summary>${lvLabel(id)}. ${esc(L.name)} <span class="small muted">· ${esc(L.code)} · ${esc(L.pages)}</span></summary><div class="in">
    <div class="eyebrow">Узнай</div><ol class="small tlist">${D.learn[id].map(s=>`<li>${esc(s.say)}</li>`).join('')}</ol>
    <div class="eyebrow">Примеры заданий «Сам»</div><ul class="small tlist">${sm.map(it=>`<li>${esc(sampleText(it))}</li>`).join('')}</ul>
    <div class="eyebrow">«Что нужно сделать?»</div><p>${esc(H.say)}</p>
    ${H.examples.map(ex=>`<div class="exbox"><span class="lbl">Пример: ${esc(ex.lead)}</span>${exVisual(ex,ex.steps[ex.steps.length-1],ringOn(id))}<ol class="small" style="margin:0;padding-left:20px">${ex.steps.map(s=>`<li>${esc(s.text)}</li>`).join('')}</ol></div>`).join('')}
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
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){stopAll();CUR=null;LN=null;go(b.dataset.tab)}});
window.addEventListener('hashchange',route);
document.addEventListener('uroki:tts',()=>{if(HELP&&$('#sheet').innerHTML)drawHelp()});
load();U.initGC();
if(/[?&]debug=1/.test(location.search))window.__chasy={cur:()=>CUR,ln:()=>LN,help:()=>HELP,S:()=>S,selfList:id=>selfList(id),tg:id=>TG[id](),startSelf:id=>startSelf(id),grade:()=>grade(),learnDone:()=>learnDone(),setT:t=>{CUR.st.t=t;CUR.st.moved=true;drawBoard();drawCheck()},mk:{readItem,setItem,findItem,whoRead,genConvert,genCompare,partTime,numB1,choiceB1,whoConv,whoB1,whoCmp,choiceConv,lifeWrite,genScene,genElec,genConv,whoAmpm,newTask,renderLesson}}; // только для автотестов
fetch('data.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
  D=d;U.setStars(TOPIC.id,totalStars());
  renderTabs();route();ev('open');
}).catch(e=>{app().innerHTML=`<div class="card empty">${U.ruru({size:'md',mood:'oops'})}<h2>Не получилось загрузить задания</h2><p class="muted">Проверь интернет и обнови страницу.</p><button type="button" class="btn" onclick="location.reload()">Обновить</button></div>`});
})();
