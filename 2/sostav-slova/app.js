/* Тема «Состав слова», 2 класс. Данные — в data.json, оболочка — в /shared/shell.js (объект U).
   Обозначения и порядок разбора — как в учебнике «Русский язык 2» (Никитина и др., Атамұра 2022):
   окончание (рамка) → основа (линия снизу) → корень (дуга) → приставка (уголок) → суффикс (крышка). */
(function(){
"use strict";
const TOPIC={grade:'2',id:'sostav-slova'};
const ev=(name,...rest)=>U.ev(TOPIC,name,...rest);
const {$,esc,I,mascot}=U;
let D=null,WORD={},META={},S=null,tab='levels',CUR=null;

/* ---------- прогресс темы ---------- */
const def=()=>({lv:{},errs:{},hints:{},tut4v2:false,unlockAll:false});
function load(){S=Object.assign(def(),U.getJ('t:'+TOPIC.id,{}));S.hints=S.hints||{};S.errs=S.errs||{}}
function save(){U.setJ('t:'+TOPIC.id,S);U.setStars(TOPIC.id,totalStars())}
const lvState=l=>S.lv[l]||{best:0,stars:0,done:false,runs:0};
const totalStars=()=>Object.values(S.lv).reduce((a,x)=>a+(x.stars||0),0);
const unlocked=l=>l===0||S.unlockAll||lvState(l-1).done;
const MAXSTARS=()=>D.levels.length*3;

/* ---------- слова ---------- */
// Нулевое окончание: одна настройка в data.json ("zeroEnding": true/false) включает или убирает все такие слова.
const ZERO=()=>D.zeroEnding!==false;
const allowed=w=>ZERO()||!(META[w]&&META[w].zeroEnding);
function taskWord(l,it){return l===0?it.word:l===1?it.mark:it}
const levelItems=l=>D.levels[l].items.filter(it=>allowed(taskWord(l,it)));
function ranges(w){
  const p=WORD[w];let i=0,zero=false;const list=[];
  p.forEach(x=>{if(!x.text){if(x.type==='ending')zero=true;return}list.push({t:x.type,a:i,b:i+x.text.length-1});i+=x.text.length});
  const e=list.find(x=>x.t==='ending'),n=[...w].length;
  return{list,zero,base:{t:'base',a:0,b:e?e.a-1:n-1}};
}
const hyph=w=>WORD[w].map(p=>p.text||'□').join('-');
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const part=(w,a,b)=>[...w].slice(a,b+1).join('');

/* ---------- рисование: слово в клетках, знаки над буквами и под ними ---------- */
const C=40,PX=6;
const X=i=>PX+i*C;
function mark(t,x0,x1,col,sw){
  const a=x0+5,b=x1-5,m=(a+b)/2,s=`fill="none" stroke="${col}" stroke-width="${sw||3}" stroke-linecap="round" stroke-linejoin="round"`;
  if(t==='root')return`<path d="M${a} 38 C${a} 8 ${b} 8 ${b} 38" ${s}/>`;
  if(t==='prefix')return`<path d="M${a} 16 H${b} V36" ${s}/>`;
  if(t==='suffix')return`<path d="M${a} 37 L${m} 12 L${b} 37" ${s}/>`;
  if(t==='ending')return`<rect x="${x0+3}" y="45" width="${x1-x0-6}" height="52" rx="3" ${s}/>`;
  if(t==='base')return`<path d="M${x0+3} 102 V110 H${x1-3} V102" ${s}/>`;
  return'';
}
/* o: marks [{t,a,b,c}], zero, zeroC, tapL, hl{a,b}, finger{l}, sc */
function wordSVG(w,o){
  o=o||{};const L=[...w],n=L.length,W=(n+1)*C+PX*2,H=116,pen='var(--ink)';
  let g='';
  if(o.hl)g+=`<rect x="${X(o.hl.a)+1}" y="44" width="${(o.hl.b-o.hl.a+1)*C-2}" height="54" rx="8" fill="var(--hl)"/>`;
  L.forEach((ch,i)=>{g+=`<text x="${X(i)+C/2}" y="86" text-anchor="middle">${esc(ch)}</text>`});
  (o.marks||[]).forEach(m=>{g+=mark(m.t,X(m.a),X(m.b+1),m.c||pen)});
  if(o.zero)g+=`<rect x="${X(n)+7}" y="45" width="${C-14}" height="52" rx="3" fill="none" stroke="${o.zeroC||pen}" stroke-width="3"/>`;
  if(o.tapL)L.forEach((ch,i)=>{g+=`<rect data-l="${i}" x="${X(i)}" y="0" width="${C}" height="${H}" fill="transparent"/>`});
  if(o.finger){const fx=X(o.finger.l)+C/2;g+=`<g class="finger" transform="translate(${fx} 106)"><circle r="16" fill="var(--accent)" opacity=".25"/><circle r="6" fill="var(--accent)" opacity=".85"/></g>`}
  return`<svg class="word" viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W*(o.sc||1.25))}px" role="img" aria-label="${esc(o.label||w)}">${g}</svg>`;
}
// Разметка слова. types — какие знаки показать; без types — все части, кроме основы.
function fullMarks(w,types){
  const R=ranges(w),ty=types||['prefix','root','suffix','ending'];
  const marks=R.list.filter(x=>ty.includes(x.t));if(ty.includes('base'))marks.push(R.base);
  return{marks,zero:R.zero&&ty.includes('ending')};
}
// значок для кнопок и уровней
function signSVG(types,col,sw){
  const cells={prefix:[0,1],root:[1,2],suffix:[2,3],ending:[3,4]};
  const top=types.some(t=>t!=='ending'&&t!=='base'),bot=types.includes('ending'),und=types.includes('base');
  const y0=top?4:40,y1=und?114:bot?100:42;
  if(types.length===1){if(types[0]==='base')return`<svg viewBox="2 94 ${C+8} 22" aria-hidden="true">${mark('base',6,C+6,col,sw)}</svg>`;
    return`<svg viewBox="2 ${y0} ${C+8} ${y1-y0}" aria-hidden="true">${mark(types[0],6,C+6,col,sw)}</svg>`}
  let g='';types.forEach(t=>{const[a,b]=cells[t];g+=mark(t,X(a),X(b),col,sw)});
  const xs=types.map(t=>cells[t]),a0=Math.min(...xs.map(x=>x[0])),b0=Math.max(...xs.map(x=>x[1]));
  return`<svg viewBox="${X(a0)-2} ${y0} ${(b0-a0)*C+4} ${y1-y0}" aria-hidden="true">${g}</svg>`;
}

/* ---------- вкладки ---------- */
const TABS=[['levels','Уровни',I.path],['signs','Знаки','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12c0-5 16-5 16 0"/><path d="M3 20h7v-5H3z"/><path d="M13 20l3.5-5 3.5 5"/></svg>'],['me','Я',I.me]];
function renderTabs(){$('#tabs').innerHTML=TABS.map(([k,l,ic])=>`<button type="button" data-tab="${k}" ${tab===k?'aria-current="page"':''}>${ic}<span>${l}</span></button>`).join('')}
function go(t){
  if(location.hash==='#teacher'){tab=t;location.hash='';return}
  tab=t;inLesson(false);renderTabs();({levels:renderLevels,signs:renderSigns,me:renderMe})[t]();window.scrollTo(0,0);
}
const app=()=>$('#app');
function inLesson(on){document.body.classList.toggle('inlesson',on);$('#nav').hidden=on;if(!on)$('#checkbar').hidden=true}
function route(){if(location.hash==='#teacher')renderTeacher();else go(tab)}

/* ---------- УРОВНИ ---------- */
function greetText(){
  const st=U.streak(TOPIC.id),runs=Object.values(S.lv).reduce((a,x)=>a+(x.runs||0),0);
  if(!runs)return U.hello()+' Будем разбирать слова на части. Если задание непонятно, нажимай «Что нужно сделать?».';
  if(st>1)return U.hello()+` Ты занимаешься ${st} ${U.plural(st,'день','дня','дней')} подряд. Продолжим?`;
  return U.hello()+' Продолжим разбирать слова?';
}
function renderLevels(){
  const rec=D.levels.findIndex((_,i)=>unlocked(i)&&!lvState(i).done);
  app().innerHTML=`
  <div class="topbar"><a class="back" id="back" href="${esc(U.link('../'))}">${I.back}2 класс</a><div id="name"></div></div>
  <header class="hello"><span class="eyebrow">Русский язык · 2 класс</span><h1>Состав слова</h1></header>
  ${U.statsBar(TOPIC.id)}
  <div class="mascotline">${mascot('happy')}<div class="bubble">${greetText()}</div></div>
  <div style="display:flex;flex-direction:column;gap:12px">${D.levels.map((L,i)=>{const s=lvState(i),un=unlocked(i);
    return`<button type="button" class="lvl ${un?'':'locked'} ${i===rec?'rec':''} ${s.stars>=3?'done':''}" data-lv="${i}">
      <span class="disc">${un?signSVG(L.sign,'#fff',5):I.lock}</span>
      <span class="tx"><span class="eyebrow">Уровень ${i+1}</span><b>${esc(L.name)}</b>${U.starRow(s.stars,3)}
      <span class="small muted">${un?(s.runs?'Лучший результат: '+s.best+'%':'10 заданий · 5–10 минут'):'Откроется, когда пройдёшь уровень '+i}</span></span>
      <span class="go">${un?I.arrow:''}</span></button>`}).join('')}</div>
  <p class="small muted">Тренажёр объясняет, что нужно сделать. Решаешь ты сам.</p>`;
  U.nameUI($('#name'),()=>{const b=document.querySelector('.bubble');if(b)b.innerHTML=greetText()});
  app().querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{const l=+b.dataset.lv;if(!unlocked(l)){U.toast(`Сначала пройди уровень ${l}: нужно 7 верных ответов из 10.`,2800);return}startLevel(l)});
}

/* ---------- ЗНАКИ ---------- */
function renderSigns(){
  const ex=[['ending','трава','Окончание — рамка','Часть в конце слова, которая меняется: трава — травы — траву.'],
    ...(ZERO()?[['ending','мост','','Если в конце ничего не меняется (мост — моста — мостом), окончание нулевое: рамка пустая.']]:[]),
    ['base','трава','Основа — линия снизу','Слово без окончания: «трав».'],
    ['root','сырный','Корень — дуга','Общая часть однокоренных слов: сыр — сырок — сырный.'],
    ['prefix','заставка','Приставка — уголок','Стоит перед корнем: за-став-к-а.'],
    ['suffix','сырный','Суффикс — крышка','Стоит после корня и помогает сделать новое слово: сыр — сыр-н-ый.']];
  app().innerHTML=`<header class="hello"><span class="eyebrow">Как в учебнике</span><h1>Знаки</h1></header>
  ${ex.map(([t,w,h,tx])=>`<div class="card sign">${h?`<b>${h}</b>`:''}<div class="paper">${wordSVG(w,Object.assign(fullMarks(w,[t]),{sc:1.1}))}</div><p class="small">${tx}</p></div>`).join('')}
  <div class="card sign"><b>Разбор по составу</b><div class="paper">${wordSVG('заморский',Object.assign(fullMarks('заморский',['ending','base','root','prefix','suffix']),{sc:1.1}))}</div><p class="small">Порядок, как в учебнике: окончание, основа, корень, приставка, суффикс. за-мор-ск-ий.</p></div>`;
}

/* ---------- УРОК ---------- */
// Уровни 3 и 4 — пошаговая разметка в порядке учебника.
const STEPS={2:['prefix','suffix'],3:['ending','base','root','prefix','suffix']};
// Подсказка под словом для частей, которые выделяются касанием букв (корень, приставка, суффикс).
const PICK_HINT='Нажми на букву. Если в части несколько букв — нажми ещё и на последнюю.';
const STEP_TEXT={
  ending:'Отметь окончание: нажми на его первую букву.',
  base:'Основа — слово без окончания. Мы её подчеркнули.',
  root:PICK_HINT,
  prefix:PICK_HINT,
  suffix:PICK_HINT};
const STEP_NAME={ending:'Окончание',base:'Основа',root:'Корень',prefix:'Приставка',suffix:'Суффикс'};
function startLevel(l){
  const items=shuffle(levelItems(l).slice()).slice(0,10);
  CUR={l,list:items,i:0,ok:0,wrong:[],hinted:[]};ev('start',l+1);newTask();
  if(l===3&&!S.tut4v2){S.tut4v2=true;save();tutorialSheet()}
}
function newTask(){
  const l=CUR.l,it=CUR.list[CUR.i],w=taskWord(l,it);CUR.item=it;CUR.word=w;CUR.checked=false;CUR.helped=false;
  if(l===0)CUR.st={sel:null};
  else if(l===1)CUR.st={pick:new Set(),a:null,b:null,opts:shuffle(it.options.map(o=>o.w))};
  else{const R=ranges(w);CUR.st={k:0,a:null,b:null,none:false,placed:l===2?R.list.filter(x=>x.t==='root').map(x=>Object.assign({},x,{c:'var(--ink)'})):[],zero:false,mist:0,wait:false}}
  renderLesson();
}
function renderLesson(){
  inLesson(true);const l=CUR.l,L=D.levels[l],N=CUR.list.length;
  app().innerHTML=`<div class="ltop"><button type="button" class="iconbtn" id="quit" aria-label="Выйти из урока">${I.x}</button><div class="pbar"><i style="width:${CUR.i/N*100}%"></i></div><span class="cnt">${CUR.i+1}/${N}</span></div>
  <div class="qhead"><span class="lvtag">Уровень ${l+1} · ${esc(L.name)}</span><h2 class="qtitle">${esc(L.task)}</h2>
  <button type="button" class="helpbtn" id="help"><span class="q">?</span><span>Что нужно сделать?</span></button></div>
  <div class="card board" id="board"></div>`;
  $('#quit').onclick=quitSheet;$('#help').onclick=openHelp;
  $('#board').addEventListener('click',onBoard);
  drawBoard();drawCheck();window.scrollTo(0,0);
  // первое задание первого урока уровня: кнопка подсказки привлекает внимание сразу
  if(CUR.i===0&&!lvState(l).runs)nudge(false);else armNudge();
}
/* Если ребёнок долго ничего не делает, кнопка «Что нужно сделать?» подрагивает и под словом появляется напоминание. */
let NUDGE=null;
function armNudge(){clearTimeout(NUDGE);NUDGE=setTimeout(()=>nudge(true),15000)}
function nudge(withText){const b=$('#help');if(!b||!CUR||CUR.checked||CUR.helped)return;b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge');if(withText)say('Не понятно, что делать? Нажми «Что нужно сделать?» вверху.')}

const KID='var(--accent)';
/* Выбор части касанием букв. Состояние парное: либо a и b оба null (ничего не выбрано), либо оба заданы и a ≤ b.
   Знак на экране и проверка ответа читают одни и те же a и b, поэтому «полувыбранного» состояния нет. */
const range=st=>st.a===null||st.b===null?null:{a:Math.min(st.a,st.b),b:Math.max(st.a,st.b)};
function pickLetter(st,i){
  if(st.a===null)st.a=st.b=i;                                     // первое касание: часть из одной этой буквы
  else if(st.a===st.b)                                            // выбрана ровно одна буква
    if(i===st.a)st.a=st.b=null;                                   //   та же буква: выбор снят
    else{const f=st.a;st.a=Math.min(f,i);st.b=Math.max(f,i)}      //   другая буква: от первой до этой, в любую сторону
  else st.a=st.b=i;                                               // выбран диапазон: касание начинает новый выбор
}
function drawBoard(){
  const l=CUR.l,st=CUR.st,w=CUR.word,it=CUR.item,n=[...w].length;let h='';
  if(l===0){
    h=`<p class="forms"><b>${esc(w)}</b> — ${it.forms.map(esc).join(' — ')}</p>
    <div class="paper">${wordSVG(w,{tapL:!CUR.checked,marks:st.sel!==null&&st.sel!=='z'?[{t:'ending',a:st.sel,b:n-1,c:KID}]:[],zero:st.sel==='z',zeroC:KID})}</div>
    ${ZERO()?`<div class="opts"><button type="button" class="optbtn" data-act="zero" aria-pressed="${st.sel==='z'}">Окончание нулевое</button></div>`:''}
    <p class="msg" id="msg">Нажми на первую букву окончания.</p>`;
  }else if(l===1){
    const good=new Set(it.options.filter(o=>o.ok).map(o=>o.w));
    h=`<p class="forms">Главное слово: <b>${esc(it.base)}</b></p>
    <p class="lead">1. Нажми на однокоренные слова</p>
    <div class="wchips">${st.opts.map(o=>{let cls='';if(CUR.checked){cls=good.has(o)?(st.pick.has(o)?'ok':'miss'):(st.pick.has(o)?'bad':'')}
      return`<button type="button" class="wchip ${cls}" data-opt="${esc(o)}" aria-pressed="${st.pick.has(o)}">${esc(o)}</button>`}).join('')}</div>
    <p class="lead">2. Отметь корень в слове «${esc(w)}»: нажми на первую и последнюю букву общей части</p>
    <div class="paper">${wordSVG(w,{tapL:!CUR.checked,marks:st.a!==null?[Object.assign({t:'root',c:KID},range(st))]:[]})}</div>
    <p class="msg" id="msg">${CUR.checked?'':esc(PICK_HINT)}</p>`;
  }else{
    const steps=STEPS[l],t=steps[st.k],R=ranges(w),r=range(st);
    const marks=st.placed.slice();
    if(!st.wait&&t!=='base'&&r)marks.push(Object.assign({t,c:KID},t==='ending'?{a:r.a,b:n-1}:r));
    if(!st.wait&&t==='base')marks.push(Object.assign({},R.base,{c:KID}));
    const opt=t==='ending'?(ZERO()?['zero','Окончание нулевое']:null):t==='prefix'?['none','Приставки нет']:t==='suffix'?['none','Суффикса нет']:null;
    h=`<div class="steps" aria-label="Шаги разбора">${steps.map((s,i)=>`<span class="stp ${i<st.k?'done':i===st.k?'now':''}">${steps.length>2?(i+1)+'. ':''}${STEP_NAME[s]}</span>`).join('')}</div>
    <div class="paper">${wordSVG(w,{tapL:!CUR.checked&&!st.wait&&t!=='base',marks,zero:st.zero||(st.placedZero),zeroC:st.placedZero?st.placedZeroC:KID})}</div>
    ${!st.wait&&opt?`<div class="opts"><button type="button" class="optbtn" data-act="${opt[0]}" aria-pressed="${opt[0]==='zero'?st.zero:st.none}">${opt[1]}</button></div>`:''}
    <p class="msg" id="msg">${CUR.checked?'':st.wait?'':esc(STEP_TEXT[t])}</p>`;
  }
  $('#board').innerHTML=h;
}
function say(t){const m=$('#msg');if(m)m.textContent=t}
function onBoard(e){
  if(CUR.checked)return;
  const el=e.target.closest('[data-l],[data-opt],[data-act]');if(!el)return;
  const l=CUR.l,st=CUR.st;
  if(l>=2&&st.wait)return;
  if(el.dataset.opt!==undefined){const o=el.dataset.opt;st.pick.has(o)?st.pick.delete(o):st.pick.add(o)}
  else if(el.dataset.act){
    if(l===0)st.sel=st.sel==='z'?null:'z';
    else if(el.dataset.act==='zero'){st.zero=!st.zero;st.a=st.b=null}
    else{st.none=!st.none;st.a=st.b=null}
  }
  else if(el.dataset.l){const i=+el.dataset.l;
    if(l===0)st.sel=i;
    else{
      const t=l>=2?STEPS[l][st.k]:'root';
      if(l>=2){st.zero=false;st.none=false}
      if(t==='ending'){st.a=i;st.b=i}
      else pickLetter(st,i);
    }
  }
  armNudge();drawBoard();
  drawCheck();
}
function canCheck(){
  const l=CUR.l,st=CUR.st;
  if(l===0)return st.sel!==null;
  if(l===1)return st.pick.size>0&&st.a!==null&&st.b!==null;
  const t=STEPS[l][st.k];
  if(t==='base')return true;
  if(t==='ending')return st.zero||st.a!==null;
  return st.none||(st.a!==null&&st.b!==null);
}
function drawCheck(){
  const cb=$('#checkbar');cb.hidden=false;cb.className='checkbar';
  const ok=canCheck(),l=CUR.l,t=l>=2?STEPS[l][CUR.st.k]:null;
  const lab=t==='base'?'Да, это основа':l>=2&&CUR.st.k<STEPS[l].length-1?'Проверить шаг':'Проверить';
  $('#checkin').innerHTML=`<button type="button" class="btn wide okb" id="check" ${ok?'':'disabled'}>${lab}</button>`;
  $('#check').onclick=l>=2?checkStep:check;
}
// Пошаговая проверка уровней 3 и 4: при ошибке показываем верную разметку шага и одну фразу.
function checkStep(){
  if(CUR.checked||!canCheck())return;
  const l=CUR.l,st=CUR.st,w=CUR.word,R=ranges(w),n=[...w].length,t=STEPS[l][st.k],last=st.k===STEPS[l].length-1;
  let ok=true,why='';
  if(t==='base'){st.placed.push(Object.assign({},R.base,{c:KID}))}
  else if(t==='ending'){
    const e=R.list.find(x=>x.t==='ending');
    ok=R.zero?st.zero:(!!e&&st.a===e.a);
    if(R.zero){st.placedZero=true;st.placedZeroC=ok?KID:'var(--ink)'}else st.placed.push(Object.assign({},e,{c:ok?KID:'var(--ink)'}));
    if(!ok)why=R.zero?'Окончание нулевое: в конце слова ничего не меняется.':`Окончание — «${part(w,e.a,e.b)}». Оно меняется, когда говоришь по-другому.`;
  }else{
    const exp=R.list.filter(x=>x.t===t),r=range(st);
    const span=exp.length?{a:exp[0].a,b:exp[exp.length-1].b}:null;
    ok=span?(!!r&&r.a===span.a&&r.b===span.b):st.none;
    exp.forEach(x=>st.placed.push(Object.assign({},x,{c:ok?KID:'var(--ink)'})));
    if(!ok){const nm={root:'Корень',prefix:'Приставка',suffix:'Суффикс'}[t];
      why=span?`${nm} — «${part(w,span.a,span.b)}».`:(t==='prefix'?'Приставки здесь нет: перед корнем ничего не стоит.':'Суффикса здесь нет: после корня сразу окончание.')}
  }
  if(!ok)st.mist++;
  st.a=st.b=null;st.none=false;st.zero=false;
  if(last){finishTask(st.mist===0,'Правильно так: '+hyph(w)+'.',wordSVG(w,fullMarks(w,l===3?['ending','base','root','prefix','suffix']:undefined)));return}
  if(ok){st.k++;armNudge();drawBoard();say((t==='base'?'':'Верно! ')+STEP_TEXT[STEPS[l][st.k]]);drawCheck();return}
  st.wait=true;drawBoard();
  const cb=$('#checkbar');cb.className='checkbar bad';
  $('#checkin').innerHTML=`<div class="verdict">${mascot('think')}<span class="v">Посмотри, как правильно</span></div><p class="why">${esc(why)}</p>
   <button type="button" class="btn wide" id="stepnext">Дальше: ${esc(STEP_NAME[STEPS[l][st.k+1]].toLowerCase())}</button>`;
  $('#stepnext').onclick=()=>{st.wait=false;st.k++;drawBoard();drawCheck();armNudge()};
}
function grade(){
  const l=CUR.l,it=CUR.item,st=CUR.st,w=CUR.word,R=ranges(w),n=[...w].length;
  if(l===0){
    const e=R.list.find(x=>x.t==='ending');const ok=R.zero?st.sel==='z':(!!e&&st.sel===e.a);
    const why=R.zero?`Окончание нулевое: ${w} — ${it.forms[0]}. В слове «${w}» в конце ничего нет.`:`Меняется «${part(w,e.a,e.b)}»: ${w} — ${it.forms.join(' — ')}.`;
    return{ok,why,ans:wordSVG(w,fullMarks(w,['ending']))};
  }
  const good=it.options.filter(o=>o.ok).map(o=>o.w),bad=it.options.filter(o=>!o.ok).map(o=>o.w);
  const pickOk=good.every(x=>st.pick.has(x))&&bad.every(x=>!st.pick.has(x));
  const r=R.list.find(x=>x.t==='root'),rr=range(st),rootOk=rr.a===r.a&&rr.b===r.b;
  let why='';if(!pickOk)why+=`Однокоренные: ${good.join(', ')}. ${bad.map(x=>'«'+x+'»').join(', ')} — похоже, но про другое. `;
  if(!rootOk)why+=`Корень — «${part(w,r.a,r.b)}».`;
  return{ok:pickOk&&rootOk,why:why.trim(),ans:wordSVG(w,fullMarks(w,['root']))};
}
function check(){if(CUR.checked||!canCheck())return;const r=grade();finishTask(r.ok,r.why,r.ans)}
function finishTask(ok,why,ans){
  CUR.checked=true;clearTimeout(NUDGE);
  // ответ после подсказки не засчитывается как правильный, задание помечается «с подсказкой»
  if(CUR.helped){CUR.hinted.push(CUR.word);S.hints[CUR.word]=(S.hints[CUR.word]||0)+1}
  if(ok&&!CUR.helped)CUR.ok++;else if(!ok){CUR.wrong.push(CUR.word);S.errs[CUR.word]=(S.errs[CUR.word]||0)+1}
  U.logDay(TOPIC.id);save();
  if(CUR.l>=2)CUR.st.wait=true;
  drawBoard();
  const last=CUR.i>=CUR.list.length-1,cb=$('#checkbar');cb.className='checkbar '+(ok?'ok':'bad');
  const step=CUR.l>=2;
  $('#checkin').innerHTML=`<div class="verdict">${mascot(ok?'happy':'think')}<span class="v">${ok?(CUR.helped?'Верно, с подсказкой':esc(pick(D.praise))):(step?'Есть ошибки. Посмотри весь разбор':'Посмотри, как правильно')}</span></div>
   ${ok&&CUR.helped?'<p class="why">Задание с подсказкой не идёт в зачёт. Следующее попробуй сам, и оно засчитается.</p>':''}
   ${ok?'':`<div class="answer">${ans}</div><p class="why">${esc(why)}</p>${CUR.helped?'':'<p class="small muted">Если задание непонятно, нажми «Что нужно сделать?».</p>'}`}
   <button type="button" class="btn wide" id="next">${last?'Закончить':'Дальше'}</button>`;
  $('#next').onclick=()=>{CUR.i++;if(CUR.i>=CUR.list.length)finish();else newTask()};
}
function finish(){
  const l=CUR.l,N=CUR.list.length,pct=Math.round(CUR.ok/N*100),stars=pct>=90?3:pct>=70?2:1;
  const s=Object.assign({best:0,stars:0,done:false,runs:0},S.lv[l]);const wasDone=s.done;
  s.best=Math.max(s.best,pct);s.stars=Math.max(s.stars,stars);s.done=s.done||pct>=70;s.runs++;S.lv[l]=s;save();
  ev('finish',l+1);
  inLesson(false);$('#nav').hidden=true;
  const opened=!wasDone&&s.done&&l<D.levels.length-1;
  const wrong=[...new Set(CUR.wrong)],hinted=[...new Set(CUR.hinted)];
  app().innerHTML=`<div class="card finish">${mascot(pct>=70?'wow':'happy')}
   <h1>${pct>=70?'Уровень пройден!':'Хорошая тренировка!'}</h1>
   ${U.starRow(stars,3)}
   <div class="tiles"><div class="tile" style="--tc:var(--ok)"><span class="h">Верно</span><span class="b">${CUR.ok}/${N}</span></div><div class="tile" style="--tc:var(--gold)"><span class="h">Звёзды</span><span class="b">${stars}</span></div><div class="tile" style="--tc:var(--fire)"><span class="h">Дней подряд</span><span class="b">${U.streak(TOPIC.id)}</span></div></div>
   ${opened?`<p><b>Открыт уровень ${l+2}: «${esc(D.levels[l+1].name)}»</b></p>`:''}
   ${pct<70?`<p class="muted">Чтобы открыть следующий уровень, нужно 7 верных ответов из 10 без подсказки. Попробуй ещё раз, у тебя получится.</p>`:''}
   ${hinted.length?`<p class="small muted">С подсказкой (не в зачёт): ${hinted.map(esc).join(', ')}</p>`:''}
   ${wrong.length?`<p class="small muted">Повтори слова: ${wrong.map(esc).join(', ')}</p>`:''}
   <div style="display:flex;flex-direction:column;gap:12px;width:100%">
    ${s.done&&l<D.levels.length-1?`<button type="button" class="btn wide" id="f-next">Уровень ${l+2}</button>`:''}
    <button type="button" class="btn wide ${s.done&&l<D.levels.length-1?'ghost':''}" id="f-again">Ещё раз</button>
    <button type="button" class="btn wide ghost" id="f-home">К уровням</button></div></div>`;
  const nx=$('#f-next');if(nx)nx.onclick=()=>startLevel(l+1);
  $('#f-again').onclick=()=>startLevel(l);$('#f-home').onclick=()=>go('levels');
  window.scrollTo(0,0);
}

/* ---------- листы: выход, подсказка, обучение ---------- */
function closeSheet(){U.stop();clearInterval(TUT);$('#sheet').innerHTML=''}
function sheet(html){$('#sheet').innerHTML=`<div class="scrim" id="scrim"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  $('#scrim').onclick=e=>{if(e.target.id==='scrim')closeSheet()}}
function quitSheet(){
  sheet(`<h2>Выйти из урока?</h2><p class="muted">Ответы этого урока не сохранятся. Звёзды за прошлые уроки останутся.</p>
   <button type="button" class="btn wide" id="q-stay">Продолжить урок</button><button type="button" class="btn wide ghost" id="q-go">Выйти</button>`);
  $('#q-stay').onclick=closeSheet;$('#q-go').onclick=()=>{closeSheet();CUR=null;go('levels')};
}
let HELP=null;
const helpSay=l=>{const H=D.help[l];return H.say+(H.sayZero&&ZERO()?' '+H.sayZero:'')};
function openHelp(){
  const l=CUR.l,H=D.help[l],avoid=new Set([CUR.word,CUR.item&&CUR.item.base].filter(Boolean));
  // пример всегда на другом слове, не на том, что в задании
  const ok=e=>!avoid.has(e.word)&&!(CUR.item.options||[]).some(o=>o.w===e.word)&&allowed(e.word);
  const pool=H.examples.filter(ok);
  HELP={l,ex:pick(pool.length?pool:H.examples.filter(e=>!avoid.has(e.word))),k:0};
  if(!CUR.checked){CUR.helped=true;clearTimeout(NUDGE);const b=$('#help');if(b)b.classList.remove('nudge')}
  ev('help',l+1);drawHelp();
}
function drawHelp(){
  const ex=HELP.ex,st=ex.steps[HELP.k],last=HELP.k>=ex.steps.length-1,say=helpSay(HELP.l);
  sheet(`<div class="sheethead"><h2>Что нужно сделать?</h2><button type="button" class="iconbtn" id="h-x" aria-label="Закрыть">${I.x}</button></div>
   <div class="mascotline">${mascot('happy')}<div class="bubble">${esc(say)}</div></div>
   ${U.canSpeak()?`<button type="button" class="btn ghost" id="h-say" style="align-self:flex-start;display:flex;gap:8px;align-items:center;padding:9px 14px;font-size:.85rem"><span style="width:22px;height:22px;display:inline-grid">${I.speaker}</span>Послушать</button>`:''}
   ${HELP.l===3?tutorialBlock():''}
   <div class="exbox"><span class="lbl">Пример на другом слове</span><p class="lead">${esc(ex.lead)}</p>
    <div class="paper">${wordSVG(ex.word,Object.assign(fullMarks(ex.word,st.show),{sc:.9}))}</div>
    <p class="steptext">${esc(st.text)}</p>
    <div class="row" style="justify-content:space-between"><span class="stepdots">${ex.steps.map((_,i)=>`<i class="${i<=HELP.k?'on':''}"></i>`).join('')}</span>
    <button type="button" class="btn ghost" id="h-step">${last?'Сначала':'Дальше'}</button></div></div>
   <button type="button" class="btn wide" id="h-ok">Понятно, попробую сам</button>`);
  $('#h-x').onclick=closeSheet;$('#h-ok').onclick=closeSheet;
  $('#h-step').onclick=()=>{HELP.k=last?0:HELP.k+1;drawHelp()};
  const sp=$('#h-say');if(sp)sp.onclick=()=>U.speak(say+' '+ex.steps.map(s=>s.text).join(' '));
  if(HELP.l===3)tutorialRun();
}
/* Обучение уровня 4: показ по шагам на слове «заморский» — как отмечать части касанием букв. */
let TUT=null;
const TUT_FRAMES=[
  {cap:'Шаг 1. Окончание: нажми на его первую букву.',f:{l:7}},
  {cap:'Шаг 1. Окончание: нажми на его первую букву.',f:{l:7},m:[['ending',7,8]]},
  {cap:'Шаг 2. Основа подчёркнута. Нажми «Да, это основа».',m:[['ending',7,8],['base',0,6]],btn:'Да, это основа'},
  {cap:'Шаг 3. Корень: нажми на первую букву…',f:{l:2},m:[['ending',7,8],['base',0,6],['root',2,2]]},
  {cap:'…и на последнюю букву корня.',f:{l:4},m:[['ending',7,8],['base',0,6],['root',2,4]]},
  {cap:'Шаг 4. Приставка: так же — первая и последняя буква.',f:{l:1},m:[['ending',7,8],['base',0,6],['root',2,4],['prefix',0,1]]},
  {cap:'Шаг 5. Суффикс. Если части нет, есть кнопка «Суффикса нет».',f:{l:6},m:[['ending',7,8],['base',0,6],['root',2,4],['prefix',0,1],['suffix',5,6]],btn:'Суффикса нет'}
];
function tutorialBlock(){return`<div class="exbox tut"><span class="lbl">Как разбирать по шагам</span><div class="paper" id="tut-w"></div><div class="opts" id="tut-b"></div><p class="steptext" id="tut-c"></p></div>`}
function tutorialRun(){
  let k=0;clearInterval(TUT);
  const draw=()=>{const fr=TUT_FRAMES[k],w=$('#tut-w');if(!w){clearInterval(TUT);return}
    w.innerHTML=wordSVG('заморский',{marks:(fr.m||[]).map(([t,a,b])=>({t,a,b,c:KID})),finger:fr.f,sc:.9});
    $('#tut-b').innerHTML=fr.btn?`<span class="optbtn tap">${fr.btn}</span>`:'';
    $('#tut-c').textContent=fr.cap;k=(k+1)%TUT_FRAMES.length};
  draw();TUT=setInterval(draw,1900);
}
function tutorialSheet(){
  sheet(`<div class="sheethead"><h2>Разбор по составу</h2><button type="button" class="iconbtn" id="t-x" aria-label="Закрыть">${I.x}</button></div>
   <p class="small">Разбираем по шагам, как в учебнике: окончание, основа, корень, приставка, суффикс.</p>
   ${tutorialBlock()}<p class="small muted">Это можно посмотреть ещё раз в «Что нужно сделать?».</p>
   <button type="button" class="btn wide" id="t-ok">Понятно, начнём</button>`);
  $('#t-x').onclick=closeSheet;$('#t-ok').onclick=closeSheet;tutorialRun();
}

/* ---------- Я ---------- */
function reportText(){
  const nm=U.getName();const L=[`Тренажёр «Состав слова» · 2 класс`];
  if(nm)L.push('Ученик: '+nm);
  D.levels.forEach((x,i)=>{const s=lvState(i);L.push(`${i+1}. ${x.name} — ${s.runs?`лучший результат ${s.best}%, ${'★'.repeat(s.stars)}${s.done?' (пройден)':''}`:'ещё не начат'}`)});
  L.push(`Звёзды: ${totalStars()} из ${MAXSTARS()} · дней подряд: ${U.streak(TOPIC.id)}`);
  const er=Object.entries(S.errs).sort((a,b)=>b[1]-a[1]).map(([w,c])=>c>1?`${w} (${c})`:w);
  L.push(er.length?'Слова с ошибками: '+er.join(', '):'Ошибок пока нет.');
  const hn=Object.entries(S.hints).sort((a,b)=>b[1]-a[1]).map(([w,c])=>c>1?`${w} (${c})`:w);
  if(hn.length)L.push('С подсказкой: '+hn.join(', '));
  return L.join('\n');
}
function renderMe(){
  const done=D.levels.filter((_,i)=>lvState(i).done).length;
  const er=Object.entries(S.errs).sort((a,b)=>b[1]-a[1]).slice(0,12),hn=Object.entries(S.hints).sort((a,b)=>b[1]-a[1]).slice(0,12);
  const list=a=>a.map(([w,c])=>esc(w)+(c>1?` <span class="muted small">×${c}</span>`:'')).join(', ');
  app().innerHTML=`<div class="topbar"><h1>Мой прогресс</h1><div id="name"></div></div>
  <div class="tiles"><div class="tile" style="--tc:var(--fire)"><span class="h">Дней подряд</span><span class="b">${U.streak(TOPIC.id)}</span></div><div class="tile" style="--tc:var(--gold)"><span class="h">Звёзды</span><span class="b">${totalStars()}/${MAXSTARS()}</span></div><div class="tile" style="--tc:var(--accent)"><span class="h">Уровни</span><span class="b">${done}/${D.levels.length}</span></div></div>
  <div class="card"><div class="eyebrow">Уровни</div>${D.levels.map((x,i)=>{const s=lvState(i);return`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span style="min-width:0"><b>${i+1}. ${esc(x.name)}</b><br><span class="small muted">${s.runs?'Лучший результат: '+s.best+'%':'Ещё не начат'}</span></span>${U.starRow(s.stars,3)}</div>`}).join('')}</div>
  ${er.length?`<div class="card"><div class="eyebrow">Слова, где были ошибки</div><p>${list(er)}</p></div>`:''}
  ${hn.length?`<div class="card"><div class="eyebrow">С подсказкой</div><p>${list(hn)}</p></div>`:''}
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
function renderTeacher(){
  inLesson(false);tab='me';renderTabs();
  const lvOf={};const add=(w,i)=>{(lvOf[w]=lvOf[w]||new Set()).add(i+1)};
  D.levels.forEach((L,i)=>L.items.forEach(it=>add(taskWord(i,it),i)));
  const ALL=['ending','base','root','prefix','suffix'];
  const row=x=>`<div class="trow"><div class="paper">${wordSVG(x.word,Object.assign(fullMarks(x.word,ALL),{sc:.5}))}</div><div><div class="hy">${esc(hyph(x.word))}</div><div class="lv">уровни ${[...(lvOf[x.word]||[])].sort().join(', ')}</div></div></div>`;
  const zw=D.words.filter(x=>x.zeroEnding),vw=D.words.filter(x=>!x.zeroEnding);
  app().innerHTML=`<a class="back" href="#" id="t-back">${I.back}К тренажёру</a>
  <header class="hello"><span class="eyebrow">Для учителя · прототип</span><h1>Проверка разборов</h1></header>
  <div class="card note"><p>${esc(D.teacherNote)}</p></div>
  <div class="card"><p class="small"><b>Сделано по учебнику:</b> ${esc(D.source)}. Слова, обозначения и порядок разбора — из раздела «Значимые части слова». Упражнения свои.</p>
   <p class="small">4 уровня: окончание, корень и однокоренные слова, приставка и суффикс, разбор по составу. Разбор идёт по шагам, как в учебнике: окончание → основа → корень → приставка → суффикс; части отмечаются касанием букв. В уроке 10 заданий, 5–10 минут. Следующий уровень открывается после 7 верных ответов из 10. Кнопка «Что нужно сделать?» объясняет задание и показывает пример на другом слове; если ребёнок ею воспользовался, задание не идёт в зачёт и в отчёте помечается «с подсказкой».</p></div>
  <details class="tblock" open><summary>Слова с нулевым окончанием (${zw.length}) · вопрос к вам</summary><div class="in">
   <div class="card note" style="gap:6px"><p><b>${esc(D.zeroEndingNote)}</b></p><p class="small">Сейчас эти слова ${ZERO()?'<b>включены</b>':'<b>выключены</b>'} в тренажёре.</p></div>
   ${zw.map(row).join('')}</div></details>
  <details class="tblock" open><summary>Остальные слова и разборы (${vw.length})</summary><div class="in">${vw.map(row).join('')}</div></details>
  <details class="tblock"><summary>Уровень 1: слова и их формы</summary><div class="in tlist">
   ${D.levels[0].items.map(it=>`<div><b>${esc(it.word)}</b> — ${it.forms.map(esc).join(' — ')}${META[it.word]&&META[it.word].zeroEnding?' <span class="muted small">(нулевое окончание)</span>':''}</div>`).join('')}</div></details>
  <details class="tblock"><summary>Уровень 2: однокоренные слова и ловушки</summary><div class="in tlist">
   ${D.levels[1].items.map(it=>`<div><b>${esc(it.base)}</b>: ${it.options.filter(o=>o.ok).map(o=>esc(o.w)).join(', ')} · ловушка: <span class="trap">${it.options.filter(o=>!o.ok).map(o=>esc(o.w)).join(', ')}</span> · корень отмечают в слове «${esc(it.mark)}»</div>`).join('')}</div></details>
  <details class="tblock" open><summary>Объяснения «Что нужно сделать?»</summary><div class="in">
   ${D.help.map((H,i)=>`<div class="card" style="gap:10px"><span class="eyebrow">Уровень ${i+1} · ${esc(D.levels[i].name)}</span><p>${esc(helpSay(i))}</p>
    ${H.examples.map(ex=>`<div class="exbox"><span class="lbl">Пример: ${esc(ex.lead)}${META[ex.word]&&META[ex.word].zeroEnding?' (нулевое окончание)':''}</span><div class="paper">${wordSVG(ex.word,Object.assign(fullMarks(ex.word,ex.steps[ex.steps.length-1].show),{sc:.8}))}</div><ol class="small" style="margin:0;padding-left:20px">${ex.steps.map(s=>`<li>${esc(s.text)}</li>`).join('')}</ol></div>`).join('')}</div>`).join('')}
  </div></details>
  <div class="card"><b>Посмотреть все уровни</b><p class="small muted">Чтобы проверить уровни 2–4, не проходя предыдущие.</p>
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
document.addEventListener('uroki:tts',()=>{if(HELP&&$('#sheet').innerHTML&&$('#h-x'))drawHelp()});
load();U.initGC();
if(/[?&]debug=1/.test(location.search))window.__sostav={cur:()=>CUR,help:()=>HELP,data:()=>D}; // только для автотестов
fetch('data.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
  D=d;[...D.words,...D.examples].forEach(x=>{WORD[x.word]=x.parts;META[x.word]=x});
  if(/[?&]zero=0/.test(location.search))D.zeroEnding=false; // проверка настройки без правки data.json
  U.setStars(TOPIC.id,totalStars());
  renderTabs();route();ev('open');
}).catch(e=>{app().innerHTML=`<div class="card empty">${mascot('think')}<h2>Не получилось загрузить задания</h2><p class="muted">Проверь интернет и обнови страницу.</p><button type="button" class="btn" onclick="location.reload()">Обновить</button></div>`});
})();
