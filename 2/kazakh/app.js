/* «Қазақ тілі», 2 класс: «Жаңа сөздер» — новые слова по урокам учебника. Слова и переводы — в data.json, оболочка — /shared/shell.js (объект U).
   Перенос тренажёра ребёнка-тестировщика (исходник: uroki-materials/sources/kazakh-oyyn/): механика та же — новое слово, перевод в обе стороны,
   «Найди пары», «Собери слово», «Напиши по-казахски» с кнопками казахских букв, повторение слабых слов, словарь с поиском.
   Отличия от исходника: путь по урокам учебника (все открыты), Руру вместо своего персонажа, без «сердечек» (ошибки не наказываются),
   без очков опыта и цели дня (звёзды и серия дней — как в других темах), имя ребёнка из общей оболочки. */
(function(){
"use strict";
const TOPIC={grade:'2',id:'kazakh'};
const ev=(name,...rest)=>U.ev(TOPIC,name,...rest);
const {$,esc,I}=U;
const RR='#rr';
const mood=m=>U.ruruMood(RR,m);
const SUBJ='Қазақ тілі';
const KZ_LETTERS='әғқңөұүһі';
const IC={
  repeat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  arr:'<svg class="arr" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14h19M16 7l7 7-7 7"/></svg>',
  fok:'<svg viewBox="0 0 36 36" aria-hidden="true"><defs><linearGradient id="kzok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFCB45"/><stop offset="1" stop-color="#FDA015"/></linearGradient></defs><circle cx="18" cy="18" r="14" fill="url(#kzok)"/><path d="M11 18.5l4.6 4.6L25 13.6" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fstar:'<svg viewBox="0 0 36 36" aria-hidden="true"><defs><linearGradient id="kzst" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFCB45"/><stop offset="1" stop-color="#FDA015"/></linearGradient></defs><path d="M18 3.5l4.4 9 9.9 1.4-7.2 7 1.7 9.8L18 26l-8.8 4.7 1.7-9.8-7.2-7 9.9-1.4z" fill="url(#kzst)" stroke="#F59A0E" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  ffire:'<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M18 3c1.8 6.3 9.6 9.4 9.6 18.6a9.6 9.6 0 0 1-19.2 0c0-4.8 3-8 4.8-9.6 0 3.3 1.7 5 3.2 5C16.4 10.6 14.9 7.4 18 3z" fill="#FDA617"/><path d="M18 19.8c2.4 2.4 4.6 3.9 4.6 7a4.6 4.6 0 0 1-9.2 0c0-2.4 1.5-3.9 4.6-7z" fill="#FFE07A"/></svg>'
};
let D=null,S=null,tab='lessons',L=null,CUR=null,OPEN=null,Q='';
const app=()=>$('#app');

/* ---------- помощники ---------- */
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const variants=kz=>kz.split(' / ').map(s=>s.trim());
// сравнение ответа: регистр, ё, латинская i вместо і, лишние знаки и пробелы не важны
const norm=s=>String(s).toLowerCase().replace(/ё/g,'е').replace(/i/g,'і').replace(/[^a-zа-яәғқңөұүһі\s-]/g,'').replace(/\s+/g,' ').trim();
// «почти»: казахские буквы заменены похожими русскими (ә→а, қ→к…)
const loose=s=>norm(s).replace(/ә/g,'а').replace(/ғ/g,'г').replace(/қ/g,'к').replace(/ң/g,'н').replace(/ө/g,'о').replace(/[ұү]/g,'у').replace(/һ/g,'х').replace(/і/g,'и').replace(/[\s-]/g,'');
const plural=U.plural;

/* ---------- прогресс ---------- */
// w — сила каждого слова (s 0…5, n показов, e ошибок); ls — уроки (runs, best %, stars); last — последний открытый урок
const def=()=>({v:1,w:{},ls:{},last:null});
function load(){S=Object.assign(def(),U.getJ('t:'+TOPIC.id,{}));['w','ls'].forEach(k=>{S[k]=S[k]||{}})}
function save(){U.setJ('t:'+TOPIC.id,S);U.setStars(TOPIC.id,totalStars())}
const ws=kz=>S.w[kz]||(S.w[kz]={s:0,n:0,e:0});
const wsOf=kz=>S.w[kz]||{s:0,n:0,e:0};
const lsOf=id=>S.ls[id]||{runs:0,best:0,stars:0};
const totalStars=()=>Object.values(S.ls).reduce((a,x)=>a+(x.stars||0),0);
const allLessons=()=>D.sections.flatMap(s=>s.lessons.map(l=>Object.assign({sec:s},l)));
const lessonById=id=>allLessons().find(l=>l.id===id)||null;
const allWords=()=>Object.keys(D.words);
const pathWords=()=>{const o=new Set(D.dictOnly||[]);return allWords().filter(k=>!o.has(k))}; // слова на пути (без «только в словаре»)
const ru=kz=>D.words[kz].ru;
const learned=kz=>wsOf(kz).s>=3;
const lnTitle=l=>`${l.n}-сабақ`;

/* ---------- вкладки ---------- */
const TABS=[['lessons','Уроки',I.path],['review','Повторить',IC.repeat],['dict','Словарь',I.book],['me','Я',I.me]];
function renderTabs(){$('#tabs').innerHTML=TABS.map(([k,l,ic])=>`<button type="button" data-tab="${k}" ${tab===k?'aria-current="page"':''}>${ic}<span>${l}</span></button>`).join('')}
function inLesson(on){document.body.classList.toggle('inlesson',on);$('#nav').hidden=on;if(!on)$('#checkbar').hidden=true}
function go(t){tab=t;L=null;CUR=null;inLesson(false);renderTabs();({lessons:renderPath,review:renderReview,dict:renderDict,me:renderMe})[t]();window.scrollTo(0,0)}

/* ---------- УРОКИ ---------- */
function greetText(){
  const st=U.streak(TOPIC.id);
  if(!S.last)return'Новые слова по урокам учебника. Выбери урок — повторим его слова.';
  if(st>1)return`Ты занимаешься ${st} ${plural(st,'день','дня','дней')} подряд. Продолжим?`;
  return'Продолжим?';
}
const wordsMeta=l=>{const n=l.words.length,k=l.words.filter(learned).length;return n?`${l.review?'Повторение раздела · ':''}${n} ${plural(n,'слово','слова','слов')}${k?` · выучено ${k}`:''}`:''};
function lessonRow(l,cur){
  if(!l.words.length)return`<div class="kz-l is-soon"><span class="kz-ln">${esc(lnTitle(l))}</span><span class="kz-name">${esc(l.name)}</span><span class="kz-meta">скоро</span></div>`;
  const s=lsOf(l.id);
  return`<button type="button" class="kz-l${cur?' is-cur':''}" data-l="${esc(l.id)}"><span class="kz-ln">${esc(lnTitle(l))}</span><span class="kz-name">${esc(l.name)}</span><span class="kz-meta">${wordsMeta(l)}${s.stars?U.starRow(s.stars,3):''}</span></button>`;
}
function secBlock(key,num,name,lessons){
  const open=OPEN.has(key),n=lessons.filter(l=>l.words.length&&lsOf(l.id).runs).length,m=lessons.filter(l=>l.words.length).length;
  return`<section class="kz-sec${open?' is-open':''}"><button type="button" class="kz-sh" data-sec="${key}" aria-expanded="${open}"><span class="kz-num">${num}</span><span class="kz-sn">${esc(name)}</span><span class="kz-sc">${n}/${m}</span>${IC.chev}</button>
   ${open?`<div class="kz-ls">${lessons.map(l=>lessonRow(l,l.id===S.last)).join('')}</div>`:''}</section>`;
}
function renderPath(){
  const last=S.last&&lessonById(S.last);
  if(!OPEN){OPEN=new Set();if(last)OPEN.add(String(last.sec.n))}
  const W=pathWords(),k=W.filter(learned).length;
  app().innerHTML=`${U.topbar(U.backLink(U.link('../'),'2 класс','back'),U.chips(TOPIC.id,totalStars()))}
  ${U.greet({text:greetText()})}
  ${U.topicCard({subj:'s-kz',icon:I.book,sub:'Қазақ тілі · 2 класс',title:'Жаңа сөздер',meta:k?`Выучено ${k} из ${W.length} слов`:`${W.length} слов по урокам учебника`})}
  ${last&&last.words.length?`<div class="card kz-today"><span class="kz-tl"><b>${esc(lnTitle(last))}</b> ${esc(last.name)}</span><span class="kz-meta">${last.sec.n}. ${esc(last.sec.name)} · ${wordsMeta(last)}</span><button type="button" class="btn wide" data-start="${esc(last.id)}">Повторить слова урока</button></div>`:''}
  <h2 class="kz-h">${last?'Все уроки':'Какой урок у тебя сегодня?'}</h2>
  ${!last?'<p class="muted kz-hint">Найди раздел и урок, как в учебнике. Все уроки открыты.</p>':''}
  <div class="kz-secs">${D.sections.map(s=>`${secBlock(String(s.n),s.n,s.name,s.lessons)}`).join('')}</div>`;
  U.greetBind({text:greetText},renderPath);
}
function onApp(e){
  const sh=e.target.closest('[data-sec]');if(sh){const k=sh.dataset.sec;OPEN.has(k)?OPEN.delete(k):OPEN.add(k);renderPath();const b=$(`[data-sec="${k}"]`);if(b)b.focus({preventScroll:true});return}
  const l=e.target.closest('[data-l],[data-start]');if(l){startLesson(l.dataset.l||l.dataset.start);return}
  const m=e.target.closest('[data-mode]');if(m){startLesson(m.dataset.mode);return}
}

/* ---------- ПОВТОРИТЬ ---------- */
const seenWords=()=>allWords().filter(k=>wsOf(k).n>0);
function renderReview(){
  const seen=seenWords(),weak=seen.filter(k=>wsOf(k).e>0||wsOf(k).s<3).sort((a,b)=>wsOf(a).s-wsOf(b).s).slice(0,12);
  app().innerHTML=`${U.topbar('<span class="brand">Повторить</span>',U.chips(TOPIC.id,totalStars()))}
  <div class="card kz-rev"><div class="mascotline">${U.ruru({size:'md',mood:seen.length?'happy':'surprised',id:'rr'})}<div class="bubble">${seen.length?`Знакомых слов: ${seen.length} из ${pathWords().length}. Сначала повторим те, где были ошибки.`:'Пока нечего повторять. Пройди урок, и здесь появятся слова.'}</div></div>
   ${seen.length?`<h2>Слабые слова</h2>${weak.length?`<div class="kz-weak">${weak.map(k=>`<span>${esc(k)}</span>`).join('')}</div>`:'<p class="muted">Слабых слов нет — все выучены.</p>'}
   <button type="button" class="btn wide" data-mode="review">Повторить слабые слова</button>`:`<button type="button" class="btn wide" id="go-l">К урокам</button>`}</div>
  <div class="card kz-rev"><h2>Вперемешку</h2><p class="muted">Слова из разных уроков вперемешку.</p><button type="button" class="btn wide ghost" data-mode="mix">Играть</button></div>`;
  const g=$('#go-l');if(g)g.onclick=()=>go('lessons');
}

/* ---------- Я ---------- */
function renderMe(){
  const done=allLessons().filter(l=>l.words.length&&lsOf(l.id).runs),st=U.streak(TOPIC.id);
  app().innerHTML=`<div class="topbar"><h1>Мой прогресс</h1></div>
  <div id="name"></div>
  <div class="tiles"><div class="tile" style="--tc:var(--fire)"><span class="h">Дней подряд</span><span class="b">${st}</span></div><div class="tile" style="--tc:var(--gold)"><span class="h">Звёзды</span><span class="b">${totalStars()}</span></div><div class="tile" style="--tc:var(--accent)"><span class="h">Уроков</span><span class="b">${done.length}</span></div></div>
  <div class="card"><div class="eyebrow">Звёзды по урокам</div>${done.length?done.map(l=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span style="min-width:0"><b>${l.sec.n}.${l.n} · ${esc(l.name)}</b><br><span class="small muted">Лучший результат: ${lsOf(l.id).best}%</span></span>${U.starRow(lsOf(l.id).stars,3)}</div>`).join(''):'<p class="muted">Пройди урок — и здесь появятся его звёзды.</p>'}</div>
  <div class="card"><div class="eyebrow">Все темы</div><p class="small">Звёзд во всех темах: <b>${U.totalStars()}</b> · дней подряд: <b>${U.streak()}</b></p></div>`;
  U.nameRow($('#name'));
}

/* ---------- СЛОВАРЬ ---------- */
const dots=kz=>{const s=wsOf(kz).s;return`<span class="kz-dots" aria-label="Выучено на ${s} из 5">${[1,2,3,4,5].map(i=>`<i class="${s>=i?'f':''}"></i>`).join('')}</span>`};
function renderDict(){
  const W=allWords();
  app().innerHTML=`${U.topbar(`<span class="brand">Словарь</span>`,`<span class="kz-cnt">${W.length} ${plural(W.length,'слово','слова','слов')}</span>`)}
  <label class="kz-search">${IC.search}<input id="q" type="search" placeholder="Найти слово…" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(Q)}" aria-label="Найти слово по-казахски или по-русски"></label>
  <div id="dlist"></div>`;
  const q=$('#q');q.addEventListener('input',()=>{Q=q.value;drawDict()});drawDict();
}
const dictGroup=(title,rows)=>`<div class="kz-dl"><h3>${title}</h3>${rows.map(k=>`<div class="kz-dr"><span class="kz" lang="kk">${esc(k)}</span><span class="ru">${esc(ru(k))}</span>${dots(k)}</div>`).join('')}</div>`;
function drawDict(){
  const q=norm(Q),lq=loose(Q),hit=k=>!q||norm(k).includes(q)||norm(ru(k)).includes(q)||(lq&&loose(k).includes(lq));
  let h='';const seen=new Set();
  allLessons().forEach(l=>{
    const rows=l.words.filter(k=>hit(k)&&!seen.has(k));if(!rows.length)return;rows.forEach(k=>seen.add(k));
    h+=dictGroup(`${l.sec.n}.${l.n} · ${esc(l.name)}`,rows);
  });
  // слова тетради, которые не подошли ни к одному уроку: только в словаре
  const extra=(D.dictOnly||[]).filter(k=>hit(k)&&!seen.has(k));if(extra.length)h+=dictGroup('Другие слова',extra);
  $('#dlist').innerHTML=h||'<p class="muted kz-hint">Ничего не найдено.</p>';
}

/* ---------- урок: из чего собирается ---------- */
// «Собери слово»: одно слово без пробелов, 2–10 букв
const canBuild=kz=>{const v=variants(kz);return v.length===1&&!/[\s-]/.test(v[0])&&v[0].length>=2&&v[0].length<=10};
function exFor(kz){
  const s=wsOf(kz).s;
  if(s<=1)return pick(['kz2ru','kz2ru','ru2kz']);
  if(s===2)return pick(['ru2kz','kz2ru',canBuild(kz)?'build':'ru2kz']);
  return pick([canBuild(kz)?'build':'type','type','ru2kz']);
}
function startLesson(mode){
  let pool,lesson=null;
  if(mode==='review'){pool=seenWords().sort((a,b)=>(wsOf(a).s-wsOf(a).e*.5)-(wsOf(b).s-wsOf(b).e*.5)+Math.random()*.6-.3).slice(0,8)}
  else if(mode==='mix'){const seen=seenWords();pool=shuffle(seen.length>=6?seen:pathWords()).slice(0,8)}
  else{lesson=lessonById(mode);if(!lesson||!lesson.words.length)return;pool=lesson.words.length>8?lesson.words.map(k=>({k,r:wsOf(k).s+Math.random()*1.5})).sort((a,b)=>a.r-b.r).slice(0,8).map(x=>x.k):lesson.words.slice();S.last=lesson.id;save()} // в повторении раздела — 8 слов, сначала слабые
  if(!pool.length)return;
  const groups=[];let intros=0;
  pool.forEach(kz=>{
    if(wsOf(kz).n===0&&intros<5){intros++;groups.push([{t:'intro',kz},{t:'kz2ru',kz}])}
    else groups.push([{t:exFor(kz),kz}]);
  });
  const half=Math.ceil(groups.length/2);
  let seq=shuffle(groups.slice(0,half)).flat();
  if(pool.length>=3)seq.push({t:'match',ws:shuffle(pool).slice(0,Math.min(5,pool.length))});
  seq=seq.concat(shuffle(groups.slice(half)).flat());
  shuffle(pool).slice(0,3).forEach(kz=>seq.push({t:wsOf(kz).n===0?'ru2kz':(canBuild(kz)?'build':'type'),kz}));
  L={mode,lesson,queue:seq,done:0,right:0,total:0,combo:0,missed:new Set()};
  ev('start',lesson?lesson.id:mode);
  next();
}
function next(){
  if(!L.queue.length){finish();return}
  CUR=L.queue.shift();CUR.ans=null;CUR.checked=false;
  renderLesson();
}

/* ---------- экран задания ---------- */
const KIND={intro:'Новое слово',kz2ru:'Выбери перевод',ru2kz:'Как сказать по-казахски?',match:'Найди пары',build:'Собери слово',type:'Напиши по-казахски'};
function renderLesson(){
  inLesson(true);
  const N=L.done+L.queue.length+1,t=CUR.t;
  const prompt=t==='kz2ru'?CUR.kz:(t==='ru2kz'||t==='build'||t==='type')?ru(CUR.kz):null;
  app().innerHTML=`${U.lessonTop(SUBJ,L.done,N)}
  <div class="buddy">${U.ruru({size:'sm',id:'rr',mood:t==='intro'?'surprised':'idle'})}<div class="qhead"><h2 class="qtitle">${KIND[t]}</h2></div></div>
  ${prompt!=null?`<div class="kz-say${t==='kz2ru'?' is-kz':''}">${esc(prompt)}</div>`:''}
  <div class="board kz-board" id="board"></div>`;
  $('#quit').onclick=()=>go('lessons');
  ({intro:drawIntro,kz2ru:drawChoice,ru2kz:drawChoice,match:drawMatch,build:drawBuild,type:drawType})[t]();
  drawCheck();window.scrollTo(0,0);
}
function drawCheck(){
  const cb=$('#checkbar');
  if(CUR.t==='match'){cb.hidden=true;return}
  cb.hidden=false;cb.className='checkbar';
  const intro=CUR.t==='intro';
  $('#checkin').innerHTML=`<button type="button" class="btn wide okb" id="check" ${intro||CUR.ans?'':'disabled'}>${intro?'Понятно':'Проверить'}</button>`;
  $('#check').onclick=intro?()=>{L.done++;next()}:check;
}
const setAns=v=>{CUR.ans=v;const b=$('#check');if(b)b.disabled=!v};
function drawIntro(){
  const kz=CUR.kz;
  $('#board').innerHTML=`<div class="kz-intro"><div class="kz-big" lang="kk">${esc(kz)}</div><button type="button" class="btn ghost" id="flip">Показать перевод</button></div>`;
  $('#flip').onclick=()=>{$('#flip').outerHTML=`<div class="kz-tr">${esc(ru(kz))}</div>`};
  const st=ws(kz);st.n++;save();
}
// неверные варианты: сначала из того же урока, потом из остальных
function distract(kz,toRu,n){
  const val=k=>toRu?ru(k):k,mine=val(kz);
  const same=L.lesson?L.lesson.words:[];
  const pool=shuffle(same.filter(k=>k!==kz)).concat(shuffle(allWords().filter(k=>k!==kz&&!same.includes(k))));
  const out=[];for(const k of pool){if(out.length>=n)break;if(val(k)!==mine&&!out.some(o=>val(o)===val(k)))out.push(k)}
  return out;
}
function drawChoice(){
  const kz=CUR.kz,toRu=CUR.t==='kz2ru';
  if(!CUR.opts)CUR.opts=shuffle([kz,...distract(kz,toRu,3)]);
  $('#board').innerHTML=`<div class="kz-opts">${CUR.opts.map((o,i)=>`<button type="button" class="opt" data-o="${i}" aria-pressed="false"${toRu?'':' lang="kk"'}>${esc(toRu?ru(o):o)}</button>`).join('')}</div>`;
  $('#board').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{
    if(CUR.checked)return;$('#board').querySelectorAll('[data-o]').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');setAns(String(b.dataset.o))});
}
function drawMatch(){
  const set=CUR.ws,A=shuffle(set),B=shuffle(set);let sa=null,sb=null,left=set.length,errs=0;
  $('#board').innerHTML=`<p class="muted kz-hint">Нажми слово, потом его перевод.</p><div class="kz-match"><div class="col">${A.map(k=>`<button type="button" class="opt" data-s="a" data-k="${esc(k)}" lang="kk">${esc(k)}</button>`).join('')}</div>
   <div class="col">${B.map(k=>`<button type="button" class="opt" data-s="b" data-k="${esc(k)}">${esc(ru(k))}</button>`).join('')}</div></div>`;
  const pair=()=>{
    if(!sa||!sb)return;const a=sa,b=sb;sa=sb=null;
    if(a.dataset.k===b.dataset.k){[a,b].forEach(x=>{x.setAttribute('aria-pressed','false');x.classList.add('ok');x.disabled=true;setTimeout(()=>x.classList.add('gone'),350)});ws(a.dataset.k).n++;
      if(--left===0){L.done++;L.total++;L.right++;CUR.checked=true;U.logDay(TOPIC.id);save();verdictBar(true,errs?`Все пары собраны. Ошибок по пути: ${errs}.`:'Все пары с первого раза!')}}
    else{errs++;const k=a.dataset.k;ws(k).e++;L.missed.add(k);save();mood('oops');
      [a,b].forEach(x=>{x.setAttribute('aria-pressed','false');x.classList.add('bad','shake');setTimeout(()=>x.classList.remove('bad','shake'),500)})}
  };
  $('#board').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{
    if(b.disabled)return;
    if(b.dataset.s==='a'){if(sa)sa.setAttribute('aria-pressed','false');sa=b}else{if(sb)sb.setAttribute('aria-pressed','false');sb=b}
    b.setAttribute('aria-pressed','true');pair()});
}
function drawBuild(){
  const word=variants(CUR.kz)[0];
  if(!CUR.letters){const extra=shuffle('әіңғүұқөаеы'.split('').filter(c=>!word.includes(c))).slice(0,2);CUR.letters=shuffle(word.split('').concat(extra)).map((c,i)=>({c,i}));CUR.built=[]}
  const draw=()=>{
    $('#board').innerHTML=`<div class="kz-built" aria-live="polite">${CUR.built.length?CUR.built.map((l,k)=>`<button type="button" class="kz-tile" data-k="${k}" aria-label="Убрать букву ${esc(l.c)}">${esc(l.c)}</button>`).join(''):'<span class="kz-ph">Нажимай буквы по порядку</span>'}</div>
     <div class="kz-tiles">${CUR.letters.map(l=>{const used=CUR.built.some(b=>b.i===l.i);return`<button type="button" class="kz-tile${used?' used':''}" data-i="${l.i}" ${used?'disabled aria-hidden="true"':''}>${esc(l.c)}</button>`}).join('')}</div>`;
    $('#board').querySelectorAll('[data-i]').forEach(t=>t.onclick=()=>{if(CUR.checked)return;CUR.built.push(CUR.letters.find(l=>l.i===+t.dataset.i));draw()});
    $('#board').querySelectorAll('[data-k]').forEach(t=>t.onclick=()=>{if(CUR.checked)return;CUR.built.splice(+t.dataset.k,1);draw()});
    setAns(CUR.built.map(l=>l.c).join(''));
  };
  draw();
}
function drawType(){
  $('#board').innerHTML=`<input class="kz-inp" id="tin" lang="kk" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Пиши здесь…" aria-label="Слово по-казахски" value="${esc(CUR.ans||'')}">
   <div class="kz-keys" aria-label="Казахские буквы">${KZ_LETTERS.split('').map(c=>`<button type="button" data-c="${c}">${c}</button>`).join('')}</div>
   <p class="muted kz-hint">Казахские буквы — на кнопках.</p>`;
  const tin=$('#tin');
  tin.oninput=()=>setAns(norm(tin.value)?tin.value:null);
  tin.onkeydown=e=>{if(e.key==='Enter'&&CUR.ans){e.preventDefault();check()}};
  $('#board').querySelectorAll('[data-c]').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{if(CUR.checked)return;
    const p=tin.selectionStart??tin.value.length,q=tin.selectionEnd??p;tin.value=tin.value.slice(0,p)+b.dataset.c+tin.value.slice(q);tin.focus({preventScroll:true});tin.setSelectionRange(p+1,p+1);tin.oninput()}});
  if(matchMedia('(pointer:fine)').matches)setTimeout(()=>tin.focus({preventScroll:true}),50); // на телефоне клавиатуру не открываем сами
}

/* ---------- проверка ---------- */
const PRAISE=['Керемет!','Жарайсың!','Тамаша!','Отлично!','Молодец!'];
function check(){
  if(CUR.checked||!CUR.ans)return;
  const kz=CUR.kz,t=CUR.t;let ok=false,note='',your='';
  if(t==='kz2ru'||t==='ru2kz'){const o=CUR.opts[+CUR.ans];ok=o===kz;your=t==='kz2ru'?ru(o):o;
    $('#board').querySelectorAll('[data-o]').forEach((b,i)=>{b.disabled=true;if(CUR.opts[i]===kz)b.classList.add('ok');else if(String(i)===CUR.ans)b.classList.add('bad')})}
  else if(t==='build'){ok=norm(CUR.ans)===norm(variants(kz)[0]);your=CUR.ans}
  else if(t==='type'){const v=variants(kz);your=CUR.ans.trim();
    if(v.some(x=>norm(x)===norm(CUR.ans)))ok=true;
    else if(v.some(x=>loose(x)===loose(CUR.ans))){ok=true;note=`Почти! Правильно пишется: ${kz}`}
    $('#tin').disabled=true;$('#board').querySelectorAll('[data-c]').forEach(b=>b.disabled=true)}
  CUR.checked=true;L.done++;L.total++;
  const st=ws(kz);st.n++;
  if(ok){L.right++;L.combo++;st.s=Math.min(5,st.s+1)}
  else{L.combo=0;st.s=Math.max(0,st.s-1);st.e++;L.missed.add(kz);L.queue.push({t:pick(['kz2ru','ru2kz']),kz})} // слово вернётся в этом же уроке
  U.logDay(TOPIC.id);save();
  if(ok)verdictBar(true,note||(t==='kz2ru'?`${kz} — ${ru(kz)}`:''),L.combo>=3?`${L.combo} подряд!`:pick(PRAISE));
  else verdictBar(false,'',null,your);
}
function verdictBar(ok,text,head,your){
  const cb=$('#checkbar');cb.hidden=false;cb.className='checkbar '+(ok?'ok':'bad');mood(ok?'happy':'oops');
  const kz=CUR.kz;
  $('#checkin').innerHTML=`${U.verdict(ok,esc(ok?(head||pick(PRAISE)):'Давай посмотрим вместе'))}
   ${ok&&text?`<p class="why">${esc(text)}</p>`:''}
   ${ok?'':`<div class="kz-ans">${your?`<p class="ansy">Твой ответ: ${esc(your)}</p>`:''}<p class="anst"><span>Правильно:</span><b lang="kk">${esc(kz)}</b> — ${esc(ru(kz))}</p></div><p class="why">Это слово ещё встретится в конце урока.</p>`}
   <button type="button" class="btn wide" id="next">${L.queue.length?'Дальше':'Закончить'}</button>`;
  $('#next').onclick=next;
}

/* ---------- итог ---------- */
function finish(){
  inLesson(false);$('#nav').hidden=true;
  const acc=L.total?Math.round(L.right/L.total*100):100,stars=acc>=90?3:acc>=70?2:1,id=L.lesson?L.lesson.id:null;
  if(id){const s=Object.assign({runs:0,best:0,stars:0},S.ls[id]);s.runs++;s.best=Math.max(s.best,acc);s.stars=Math.max(s.stars,stars);S.ls[id]=s}
  save();ev('finish',id||L.mode);
  const missed=[...L.missed],st=U.streak(TOPIC.id);
  const all=allLessons().filter(l=>l.words.length),nx=id?all[all.findIndex(l=>l.id===id)+1]:null;
  app().innerHTML=`<div class="finish">${U.ruru({size:'lg',mood:'happy',id:'rr',rays:'around'})}
   <h1>${acc===100?'Без единой ошибки!':id?'Урок пройден!':'Хорошая тренировка!'}</h1>
   ${U.proud()}
   ${id?U.starRow(stars,3):''}
   <div class="tiles"><div class="tile">${IC.fok}<span class="b">${L.right}/${L.total}</span><span class="h">верно</span></div>${id?`<div class="tile">${IC.fstar}<span class="b">${stars}</span><span class="h">${plural(stars,'звезда','звезды','звёзд')}</span></div>`:''}<div class="tile">${IC.ffire}<span class="b">${st}</span><span class="h">${plural(st,'день','дня','дней')} подряд</span></div></div>
   ${missed.length?`<p class="small muted">Повтори эти слова:</p><div class="kz-weak">${missed.map(k=>`<span><b lang="kk">${esc(k)}</b> — ${esc(ru(k))}</span>`).join('')}</div>`:''}
   <div class="f-acts">
    ${nx?`<button type="button" class="btn wide" id="f-next">Дальше: ${esc(lnTitle(nx))} ${esc(nx.name)}${IC.arr}</button>`:''}
    <button type="button" class="btn wide${nx?' ghost':''}" id="f-home">К урокам</button>
    <button type="button" class="linkbtn f-again" id="f-again">Ещё раз</button></div></div>`;
  requestAnimationFrame(()=>mood('happy'));
  const mode=L.mode;
  const fn=$('#f-next');if(fn)fn.onclick=()=>{OPEN=null;startLesson(nx.id)};
  $('#f-again').onclick=()=>startLesson(mode);
  $('#f-home').onclick=()=>{OPEN=null;go('lessons')};
  window.scrollTo(0,0);
}

/* ---------- запуск ---------- */
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)go(b.dataset.tab)});
app().addEventListener('click',onApp);
document.addEventListener('keydown',e=>{
  if(!CUR||CUR.checked||!document.body.classList.contains('inlesson'))return;
  if(/^[1-4]$/.test(e.key)&&(CUR.t==='kz2ru'||CUR.t==='ru2kz')&&document.activeElement.id!=='tin'){const b=$('#board').querySelectorAll('[data-o]')[+e.key-1];if(b)b.click()}
});
load();U.initGC();
if(/[?&]debug=1/.test(location.search))window.__kz={S:()=>S,L:()=>L,cur:()=>CUR,start:startLesson,next:()=>next(),check:()=>check(),go}; // только для автотестов
fetch('data.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
  D=d;U.setStars(TOPIC.id,totalStars());renderTabs();ev('open');
  // ?u=3.5 — урок из ссылки учителя: открывается сразу; метка убирается из адреса, чтобы обновление страницы не начинало урок заново
  const m=location.search.match(/[?&]u=(\d+\.\d+)/),l=m&&lessonById(m[1]);
  if(m){const p=new URLSearchParams(location.search);p.delete('u');history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:'')+location.hash)}
  if(l){S.last=l.id;save();OPEN=null;if(l.words.length){startLesson(l.id);return}}
  go('lessons');
}).catch(e=>{app().innerHTML=`<div class="card empty">${U.ruru({size:'md',mood:'oops'})}<h2>Не получилось загрузить слова</h2><p class="muted">Проверь интернет и обнови страницу.</p><button type="button" class="btn" onclick="location.reload()">Обновить</button></div>`});
})();
