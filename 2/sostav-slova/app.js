/* Тема «Состав слова», 2 класс. Данные — в data.json, оболочка — в /shared/shell.js (объект U). */
(function(){
"use strict";
const TOPIC={grade:'2',id:'sostav-slova'};
const ev=(name,...rest)=>U.ev(TOPIC,name,...rest);
const {$,esc,I,mascot}=U;
let D=null,WORD={},S=null,tab='levels',CUR=null;

/* ---------- прогресс темы ---------- */
const def=()=>({lv:{},errs:{},hints:{},tut4:false,unlockAll:false});
function load(){S=Object.assign(def(),U.getJ('t:'+TOPIC.id,{}));S.hints=S.hints||{}}
function save(){U.setJ('t:'+TOPIC.id,S);U.setStars(TOPIC.id,totalStars())}
const lvState=l=>S.lv[l]||{best:0,stars:0,done:false,runs:0};
const totalStars=()=>Object.values(S.lv).reduce((a,x)=>a+(x.stars||0),0);
const unlocked=l=>l===0||S.unlockAll||lvState(l-1).done;
const MAXSTARS=()=>D.levels.length*3;

/* ---------- слова ---------- */
function ranges(w){
  const p=WORD[w];let i=0,zero=false;const list=[];
  p.forEach(x=>{if(!x.text){if(x.type==='ending')zero=true;return}list.push({t:x.type,a:i,b:i+x.text.length-1});i+=x.text.length});
  return{list,zero};
}
const hyph=w=>WORD[w].map(p=>p.text||'□').join('-');
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function segs(n,cuts){const c=[...cuts].sort((x,y)=>x-y),out=[];let a=0;c.forEach(x=>{out.push([a,x-1]);a=x});out.push([a,n-1]);return out}

/* ---------- рисование: слово в клетках, знаки над буквами ---------- */
const C=40,PX=6;
const X=i=>PX+i*C;
function mark(t,x0,x1,col,sw){
  const a=x0+5,b=x1-5,m=(a+b)/2,s=`fill="none" stroke="${col}" stroke-width="${sw||3}" stroke-linecap="round" stroke-linejoin="round"`;
  if(t==='root')return`<path d="M${a} 38 C${a} 8 ${b} 8 ${b} 38" ${s}/>`;
  if(t==='prefix')return`<path d="M${a} 16 H${b} V36" ${s}/>`;
  if(t==='suffix')return`<path d="M${a} 37 L${m} 12 L${b} 37" ${s}/>`;
  if(t==='ending')return`<rect x="${x0+3}" y="45" width="${x1-x0-6}" height="52" rx="3" ${s}/>`;
  return'';
}
/* o: marks [{t,a,b,c}], zero, zeroC, boxHint, tapL, tapBox, cut, cuts(Set), locked(Set), hl{a,b}, sc */
function wordSVG(w,o){
  o=o||{};const L=[...w],n=L.length,W=(n+1)*C+PX*2,H=o.cut?146:102,pen='var(--ink)';
  let g='';
  if(o.hl)g+=`<rect x="${X(o.hl.a)+1}" y="44" width="${(o.hl.b-o.hl.a+1)*C-2}" height="54" rx="8" fill="var(--hl)"/>`;
  if(o.cut)o.cuts.forEach(gi=>{const x=X(gi),lk=o.locked&&o.locked.has(gi);g+=`<line x1="${x}" x2="${x}" y1="44" y2="102" stroke="${lk?'var(--muted)':'var(--accent)'}" stroke-width="2.5" ${lk?'':'stroke-dasharray="6 4"'}/>`});
  L.forEach((ch,i)=>{g+=`<text x="${X(i)+C/2}" y="86" text-anchor="middle">${esc(ch)}</text>`});
  if(o.boxHint&&!o.zero)g+=`<rect x="${X(n)+7}" y="45" width="${C-14}" height="52" rx="3" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 4" opacity=".7"/>`;
  (o.marks||[]).forEach(m=>{g+=mark(m.t,X(m.a),X(m.b+1),m.c||pen)});
  if(o.zero)g+=`<rect x="${X(n)+7}" y="45" width="${C-14}" height="52" rx="3" fill="none" stroke="${o.zeroC||pen}" stroke-width="3"/>`;
  if(o.cut){for(let gi=1;gi<n;gi++){const x=X(gi),on=o.cuts.has(gi),lk=o.locked&&o.locked.has(gi);
    const col=lk?'var(--muted)':'var(--accent)';
    g+=`<circle cx="${x}" cy="124" r="${on?10:7}" fill="${on?col:'var(--card)'}" stroke="${col}" stroke-width="2.5"/>`;
    if(!lk)g+=`<rect data-g="${gi}" x="${x-C/2}" y="102" width="${C}" height="44" fill="transparent"><title>Разрезать здесь</title></rect>`}}
  if(o.tapL)L.forEach((ch,i)=>{g+=`<rect data-l="${i}" x="${X(i)}" y="0" width="${C}" height="102" fill="transparent"/>`});
  if(o.tapBox)g+=`<rect data-box="1" x="${X(n)}" y="0" width="${C}" height="102" fill="transparent"/>`;
  if(o.finger){const f=o.finger,fx=f.g!=null?X(f.g):f.box?X(n)+C/2:X(f.l)+C/2,fy=f.g!=null?124:72;g+=`<g class="finger" transform="translate(${fx} ${fy})"><circle r="20" fill="var(--accent)" opacity=".22"/><circle r="8" fill="var(--accent)"/></g>`}
  const label=o.label||w;
  return`<svg class="word" viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W*(o.sc||1.25))}px" role="img" aria-label="${esc(label)}">${g}</svg>`;
}
function fullMarks(w,types){const R=ranges(w);return{marks:R.list.filter(x=>!types||types.includes(x.t)),zero:R.zero&&(!types||types.includes('ending'))}}
// значок для кнопок и уровней: пустые клетки со знаками
function signSVG(types,col,sw){
  const cells={prefix:[0,1],root:[1,2],suffix:[2,3],ending:[3,4]};
  const top=types.some(t=>t!=='ending'),bot=types.includes('ending');
  const y0=top?4:40,y1=bot?100:42;
  if(types.length===1)return`<svg viewBox="2 ${y0} ${C+8} ${y1-y0}" aria-hidden="true">${mark(types[0],6,C+6,col,sw)}</svg>`;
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
  let rec=D.levels.findIndex((_,i)=>unlocked(i)&&!lvState(i).done);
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
  const ex=[['ending','мост','Окончание — рамка','Часть в конце слова, которая меняется: мост — моста — мостом. Если ничего не меняется, рамка пустая.'],
    ['ending','трава','','трава — травы — траву: меняется «а».'],
    ['root','сырок','Корень — дуга','Общая часть слов-родственников: сыр — сырок — сырный.'],
    ['prefix','подлесок','Приставка — уголок','Стоит перед корнем: под-лес-ок.'],
    ['suffix','сырок','Суффикс — домик','Стоит после корня и помогает сделать новое слово: сыр — сыр-ок.']];
  app().innerHTML=`<header class="hello"><span class="eyebrow">Как в учебнике</span><h1>Знаки</h1></header>
  ${ex.map(([t,w,h,tx])=>`<div class="card sign">${h?`<b>${h}</b>`:''}<div class="paper">${wordSVG(w,Object.assign(fullMarks(w,[t]),{sc:1.1}))}</div><p class="small">${tx}</p></div>`).join('')}
  <div class="card sign"><b>Всё слово целиком</b><div class="paper">${wordSVG('заморский',Object.assign(fullMarks('заморский'),{sc:1.1}))}</div><p class="small">за-мор-ск-ий: приставка, корень, суффикс, окончание.</p></div>`;
}

/* ---------- УРОК ---------- */
function startLevel(l){
  const items=shuffle(D.levels[l].items.slice()).slice(0,10);
  CUR={l,list:items,i:0,ok:0,wrong:[],hinted:[]};ev('start',l+1);newTask();
  if(l===3&&!S.tut4){S.tut4=true;save();tutorialSheet()}
}
function taskWord(l,it){return l===0?it.word:l===1?it.mark:it}
function newTask(){
  const l=CUR.l,it=CUR.list[CUR.i],w=taskWord(l,it),n=[...w].length;CUR.item=it;CUR.word=w;CUR.checked=false;CUR.helped=false;
  if(l===0)CUR.st={sel:null};
  else if(l===1)CUR.st={pick:new Set(),a:null,b:null,opts:shuffle(it.options.map(o=>o.w))};
  else if(l===2){const r=ranges(w).list.find(x=>x.t==='root');const locked=new Set([r.a,r.b+1].filter(g=>g>0&&g<n));
    CUR.st={cuts:new Set(locked),locked,types:{[r.a+'-'+r.b]:'root'},rootKey:r.a+'-'+r.b,tool:'prefix',zero:false}}
  else CUR.st={cuts:new Set(),locked:new Set(),types:{},tool:'ending',zero:false};
  renderLesson();
}
function renderLesson(){
  inLesson(true);const l=CUR.l,L=D.levels[l],N=CUR.list.length;
  app().innerHTML=`<div class="ltop"><button type="button" class="iconbtn" id="quit" aria-label="Выйти из урока">${I.x}</button><div class="pbar"><i style="width:${CUR.i/N*100}%"></i></div><span class="cnt">${CUR.i+1}/${N}</span></div>
  <div class="hello"><span class="eyebrow">Уровень ${l+1} · ${esc(L.name)}</span><h2>${esc(L.task)}</h2></div>
  <button type="button" class="helpbtn" id="help"><span class="q">?</span><span>Что нужно сделать?</span></button>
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
function drawBoard(){
  const l=CUR.l,st=CUR.st,w=CUR.word,it=CUR.item,n=[...w].length;let h='';
  if(l===0){
    h=`<p class="forms"><b>${esc(w)}</b> — ${it.forms.map(esc).join(' — ')}</p>
    <div class="paper">${wordSVG(w,{tapL:!CUR.checked,tapBox:!CUR.checked,boxHint:true,marks:st.sel!==null&&st.sel!=='z'?[{t:'ending',a:st.sel,b:n-1,c:KID}]:[],zero:st.sel==='z',zeroC:KID})}</div>
    <p class="msg" id="msg">Нажми на первую букву окончания или на пустой квадратик.</p>`;
  }else if(l===1){
    const good=new Set(it.options.filter(o=>o.ok).map(o=>o.w));
    h=`<p class="forms">Главное слово: <b>${esc(it.base)}</b></p>
    <p class="lead">1. Нажми на слова-родственники</p>
    <div class="wchips">${st.opts.map(o=>{let cls='';if(CUR.checked){cls=good.has(o)?(st.pick.has(o)?'ok':'miss'):(st.pick.has(o)?'bad':'')}
      return`<button type="button" class="wchip ${cls}" data-opt="${esc(o)}" aria-pressed="${st.pick.has(o)}">${esc(o)}</button>`}).join('')}</div>
    <p class="lead">2. Отметь корень: нажми на первую и последнюю букву общей части</p>
    <div class="paper">${wordSVG(w,{tapL:!CUR.checked,hl:st.a!==null&&st.b===null?{a:st.a,b:st.a}:null,marks:st.a!==null&&st.b!==null?[{t:'root',a:Math.min(st.a,st.b),b:Math.max(st.a,st.b),c:KID}]:[]})}</div>
    <p class="msg" id="msg"></p>`;
  }else{
    const marks=[];segs(n,st.cuts).forEach(([a,b])=>{const t=st.types[a+'-'+b];if(t)marks.push({t,a,b,c:(l===2&&t==='root')?'var(--ink)':KID})});
    const tools=l===2?[['prefix','Приставка'],['suffix','Суффикс'],['erase','Стереть']]:[['ending','Окончание'],['root','Корень'],['prefix','Приставка'],['suffix','Суффикс'],['erase','Стереть']];
    h=`<div class="paper">${wordSVG(w,{cut:true,cuts:st.cuts,locked:st.locked,tapL:!CUR.checked,tapBox:!CUR.checked&&l===3,boxHint:l===3,marks,zero:st.zero,zeroC:KID})}</div>
    <p class="msg" id="msg">${l===2?'Кружки внизу режут слово. Выбери знак и нажми на кусочек.':'Нажимай на кружки между буквами, чтобы разрезать слово.'}</p>
    <div class="tools" role="group" aria-label="Знаки">${tools.map(([k,lab])=>`<button type="button" class="tool" data-tool="${k}" aria-pressed="${st.tool===k}">${k==='erase'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>':signSVG([k],'currentColor',5)}<span>${lab}</span></button>`).join('')}</div>`;
  }
  $('#board').innerHTML=h;
}
function say(t){const m=$('#msg');if(m)m.textContent=t}
function onBoard(e){
  if(CUR.checked)return;
  const el=e.target.closest('[data-l],[data-g],[data-box],[data-opt],[data-tool]');if(!el)return;
  const l=CUR.l,st=CUR.st,n=[...CUR.word].length;let note='';
  if(el.dataset.tool){st.tool=el.dataset.tool;drawBoard();return}
  if(el.dataset.opt!==undefined){const o=el.dataset.opt;st.pick.has(o)?st.pick.delete(o):st.pick.add(o)}
  else if(el.dataset.box){
    if(l===0)st.sel='z';
    else if(l===3){if(st.tool==='ending')st.zero=!st.zero;else if(st.tool==='erase')st.zero=false;else note='Пустой квадратик — место для окончания. Выбери знак «Окончание».'}
  }
  else if(el.dataset.g){const g=+el.dataset.g;if(st.locked.has(g))return;st.cuts.has(g)?st.cuts.delete(g):st.cuts.add(g);
    const keep=new Set(segs(n,st.cuts).map(([a,b])=>a+'-'+b));Object.keys(st.types).forEach(k=>{if(!keep.has(k))delete st.types[k]})}
  else if(el.dataset.l){const i=+el.dataset.l;
    if(l===0)st.sel=i;
    else if(l===1){if(st.a===null||st.b!==null){st.a=i;st.b=null}else st.b=i}
    else{const sg=segs(n,st.cuts).find(([a,b])=>i>=a&&i<=b),key=sg[0]+'-'+sg[1];
      if(l===2&&key===st.rootKey)note='Корень уже отмечен. Ищи кусочки до него и после него.';
      else if(st.tool==='erase')delete st.types[key];
      else st.types[key]=st.tool;
      if(l===3&&sg[0]===0&&sg[1]===n-1&&st.tool!=='erase'&&!note)note='Сначала разрежь слово: нажми на кружок между буквами.';
    }
  }
  armNudge();drawBoard();if(note)say(note);else if(l===1&&st.a!==null&&st.b===null)say('Теперь нажми на последнюю букву корня.');
  drawCheck();
}
function canCheck(){
  const l=CUR.l,st=CUR.st,n=[...CUR.word].length;
  if(l===0)return st.sel!==null;
  if(l===1)return st.pick.size>0&&st.a!==null&&st.b!==null;
  if(l===2)return Object.values(st.types).some(t=>t==='prefix'||t==='suffix');
  return segs(n,st.cuts).every(([a,b])=>st.types[a+'-'+b]);
}
function drawCheck(){
  const cb=$('#checkbar');cb.hidden=false;cb.className='checkbar';
  const ok=canCheck();
  $('#checkin').innerHTML=`${!ok&&CUR.l===3?'<p class="small muted">Отметь знаком каждую часть слова.</p>':''}<button type="button" class="btn wide okb" id="check" ${ok?'':'disabled'}>Проверить</button>`;
  $('#check').onclick=check;
}
function grade(){
  const l=CUR.l,it=CUR.item,st=CUR.st,w=CUR.word,R=ranges(w),n=[...w].length,part=(a,b)=>[...w].slice(a,b+1).join('');
  if(l===0){
    const e=R.list.find(x=>x.t==='ending');const ok=R.zero?st.sel==='z':(!!e&&st.sel===e.a);
    const why=R.zero?`Окончание пустое: ${w} — ${it.forms[0]}. В слове «${w}» в конце ничего нет.`:`Меняется «${part(e.a,e.b)}»: ${w} — ${it.forms.join(' — ')}.`;
    return{ok,why,ans:wordSVG(w,fullMarks(w,['ending']))};
  }
  if(l===1){
    const good=it.options.filter(o=>o.ok).map(o=>o.w),bad=it.options.filter(o=>!o.ok).map(o=>o.w);
    const pickOk=good.every(x=>st.pick.has(x))&&bad.every(x=>!st.pick.has(x));
    const r=R.list.find(x=>x.t==='root'),a=Math.min(st.a,st.b),b=Math.max(st.a,st.b),rootOk=a===r.a&&b===r.b;
    let why='';if(!pickOk)why+=`Родственники: ${good.join(', ')}. ${bad.map(x=>'«'+x+'»').join(', ')} — про другое. `;
    if(!rootOk)why+=`Корень — «${part(r.a,r.b)}».`;
    return{ok:pickOk&&rootOk,why:why.trim(),ans:wordSVG(w,fullMarks(w,['root']))};
  }
  if(l===2){
    const exp=Array(n).fill(''),kid=Array(n).fill('');
    R.list.forEach(x=>{if(x.t==='prefix'||x.t==='suffix')for(let i=x.a;i<=x.b;i++)exp[i]=x.t});
    segs(n,st.cuts).forEach(([a,b])=>{const t=st.types[a+'-'+b];if(t==='prefix'||t==='suffix')for(let i=a;i<=b;i++)kid[i]=t});
    const ok=exp.every((v,i)=>v===kid[i]);
    const P=R.list.filter(x=>x.t==='prefix').map(x=>part(x.a,x.b)),Sf=R.list.filter(x=>x.t==='suffix').map(x=>part(x.a,x.b));
    const why=(P.length?`Приставка «${P.join('')}»`:'Приставки нет')+', '+(Sf.length>1?`суффиксы «${Sf.join('», «')}»`:Sf.length?`суффикс «${Sf[0]}»`:'суффикса нет')+'.';
    return{ok,why,ans:wordSVG(w,fullMarks(w))};
  }
  const ks=segs(n,st.cuts).map(([a,b])=>({a,b,t:st.types[a+'-'+b]||''}));
  const ok=ks.length===R.list.length&&ks.every((s,i)=>s.a===R.list[i].a&&s.b===R.list[i].b&&s.t===R.list[i].t)&&st.zero===R.zero;
  return{ok,why:`Правильно так: ${hyph(w)}.`,ans:wordSVG(w,fullMarks(w))};
}
function check(){
  if(CUR.checked||!canCheck())return;
  const r=grade();CUR.checked=true;clearTimeout(NUDGE);
  // ответ после подсказки не засчитывается как правильный, задание помечается «с подсказкой»
  if(CUR.helped){CUR.hinted.push(CUR.word);S.hints[CUR.word]=(S.hints[CUR.word]||0)+1}
  if(r.ok&&!CUR.helped)CUR.ok++;else if(!r.ok){CUR.wrong.push(CUR.word);S.errs[CUR.word]=(S.errs[CUR.word]||0)+1}
  U.logDay(TOPIC.id);save();
  drawBoard();
  const last=CUR.i>=CUR.list.length-1,cb=$('#checkbar');cb.className='checkbar '+(r.ok?'ok':'bad');
  $('#checkin').innerHTML=`<div class="verdict">${mascot(r.ok?'happy':'think')}<span class="v">${r.ok?(CUR.helped?'Верно, с подсказкой':esc(pick(D.praise))):'Посмотри, как правильно'}</span></div>
   ${r.ok&&CUR.helped?'<p class="why">Задание с подсказкой не идёт в зачёт. Следующее попробуй сам, и оно засчитается.</p>':''}
   ${r.ok?'':`<div class="answer">${r.ans}</div><p class="why">${esc(r.why)}</p>${CUR.helped?'':'<p class="small muted">Если задание непонятно, нажми «Что нужно сделать?».</p>'}`}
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
   ${pct<70?`<p class="muted">Чтобы открыть следующий уровень, нужно 7 верных ответов из 10. Попробуй ещё раз, у тебя получится.</p>`:''}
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

/* ---------- листы: выход и подсказка ---------- */
function closeSheet(){U.stop();clearInterval(TUT);$('#sheet').innerHTML=''}
function sheet(html){$('#sheet').innerHTML=`<div class="scrim" id="scrim"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  $('#scrim').onclick=e=>{if(e.target.id==='scrim')closeSheet()}}
function quitSheet(){
  sheet(`<h2>Выйти из урока?</h2><p class="muted">Ответы этого урока не сохранятся. Звёзды за прошлые уроки останутся.</p>
   <button type="button" class="btn wide" id="q-stay">Продолжить урок</button><button type="button" class="btn wide ghost" id="q-go">Выйти</button>`);
  $('#q-stay').onclick=closeSheet;$('#q-go').onclick=()=>{closeSheet();CUR=null;go('levels')};
}
let HELP=null;
function openHelp(){
  const l=CUR.l,H=D.help[l],avoid=new Set([CUR.word,CUR.item&&CUR.item.base].filter(Boolean));
  // пример всегда на другом слове, не на том, что в задании
  const pool=H.examples.filter(e=>!avoid.has(e.word)&&!(CUR.item.options||[]).some(o=>o.w===e.word));
  HELP={l,ex:pick(pool.length?pool:H.examples.filter(e=>!avoid.has(e.word))),k:0};
  if(!CUR.checked){CUR.helped=true;clearTimeout(NUDGE);const b=$('#help');if(b)b.classList.remove('nudge')}
  ev('help',l+1);drawHelp();
}
function drawHelp(){
  const H=D.help[HELP.l],ex=HELP.ex,st=ex.steps[HELP.k],last=HELP.k>=ex.steps.length-1;
  sheet(`<div class="sheethead"><h2>Что нужно сделать?</h2><button type="button" class="iconbtn" id="h-x" aria-label="Закрыть">${I.x}</button></div>
   <div class="mascotline">${mascot('happy')}<div class="bubble">${esc(H.say)}</div></div>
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
  const sp=$('#h-say');if(sp)sp.onclick=()=>U.speak(H.say+' '+ex.steps.map(s=>s.text).join(' '));
  if(HELP.l===3)tutorialRun();
}

/* ---------- обучение уровня 4: как делить слово и ставить знаки (анимация на слове «грибок») ---------- */
let TUT=null;
const TUT_FRAMES=[
  {cap:'1. Коснись кружка между буквами — слово разделится.',cuts:[],f:{g:4}},
  {cap:'1. Коснись кружка между буквами — слово разделится.',cuts:[4],f:{g:4}},
  {cap:'2. Выбери знак внизу.',cuts:[4],tool:'root',ft:true},
  {cap:'3. Нажми на часть — знак нарисуется сам.',cuts:[4],tool:'root',f:{l:1},m:[['root',0,3]]},
  {cap:'Выбери другой знак…',cuts:[4],tool:'suffix',ft:true,m:[['root',0,3]]},
  {cap:'…и нажми на другую часть.',cuts:[4],tool:'suffix',f:{l:4},m:[['root',0,3],['suffix',4,5]]},
  {cap:'Пустое окончание: выбери «Окончание»…',cuts:[4],tool:'ending',ft:true,m:[['root',0,3],['suffix',4,5]]},
  {cap:'…и нажми на квадратик после слова.',cuts:[4],tool:'ending',f:{box:1},z:true,m:[['root',0,3],['suffix',4,5]]}
];
function tutorialBlock(){return`<div class="exbox tut"><span class="lbl">Как разбирать слово</span><div class="paper" id="tut-w"></div><div class="tools tut-tools" id="tut-t"></div><p class="steptext" id="tut-c"></p></div>`}
function tutorialRun(){
  let k=0;clearInterval(TUT);
  const tools=[['ending','Окончание'],['root','Корень'],['prefix','Приставка'],['suffix','Суффикс']];
  const draw=()=>{const fr=TUT_FRAMES[k],w=$('#tut-w');if(!w){clearInterval(TUT);return}
    w.innerHTML=wordSVG('грибок',{cut:true,cuts:new Set(fr.cuts),boxHint:true,zero:!!fr.z,zeroC:KID,marks:(fr.m||[]).map(([t,a,b])=>({t,a,b,c:KID})),finger:fr.f,sc:.9});
    $('#tut-t').innerHTML=tools.map(([t,lab])=>`<span class="tool ${fr.ft&&fr.tool===t?'tap':''}" aria-pressed="${fr.tool===t}">${signSVG([t],'currentColor',5)}<span>${lab}</span></span>`).join('');
    $('#tut-c').textContent=fr.cap;k=(k+1)%TUT_FRAMES.length};
  draw();TUT=setInterval(draw,1700);
}
function tutorialSheet(){
  sheet(`<div class="sheethead"><h2>Как разбирать слово</h2><button type="button" class="iconbtn" id="t-x" aria-label="Закрыть">${I.x}</button></div>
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
  const nm=U.getName(),done=D.levels.filter((_,i)=>lvState(i).done).length;
  const er=Object.entries(S.errs).sort((a,b)=>b[1]-a[1]).slice(0,12),hn=Object.entries(S.hints).sort((a,b)=>b[1]-a[1]).slice(0,12);
  app().innerHTML=`<div class="topbar"><h1>Мой прогресс</h1><div id="name"></div></div>
  <div class="tiles"><div class="tile" style="--tc:var(--fire)"><span class="h">Дней подряд</span><span class="b">${U.streak(TOPIC.id)}</span></div><div class="tile" style="--tc:var(--gold)"><span class="h">Звёзды</span><span class="b">${totalStars()}/${MAXSTARS()}</span></div><div class="tile" style="--tc:var(--accent)"><span class="h">Уровни</span><span class="b">${done}/${D.levels.length}</span></div></div>
  <div class="card"><div class="eyebrow">Уровни</div>${D.levels.map((x,i)=>{const s=lvState(i);return`<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span style="min-width:0"><b>${i+1}. ${esc(x.name)}</b><br><span class="small muted">${s.runs?'Лучший результат: '+s.best+'%':'Ещё не начат'}</span></span>${U.starRow(s.stars,3)}</div>`}).join('')}</div>
  ${er.length?`<div class="card"><div class="eyebrow">Слова, где были ошибки</div><p>${er.map(([w,c])=>esc(w)+(c>1?` <span class="muted small">×${c}</span>`:'')).join(', ')}</p></div>`:''}
  ${hn.length?`<div class="card"><div class="eyebrow">С подсказкой</div><p>${hn.map(([w,c])=>esc(w)+(c>1?` <span class="muted small">×${c}</span>`:'')).join(', ')}</p></div>`:''}
  <div class="card"><div class="eyebrow">Все темы</div><p class="small">Звёзд во всех темах: <b>${U.totalStars()}</b> · дней подряд: <b>${U.streak()}</b></p></div>
  <div class="card"><div class="eyebrow">Для родителей</div><p class="small muted">Прогресс хранится только на этом телефоне. Нажми кнопку и вставь сообщение в WhatsApp учителю.</p>
   <button type="button" class="btn wide" id="rep">Скопировать отчёт</button><div id="rep-box"></div></div>
  ${U.TTS.avail?`<div class="card"><div class="row" style="justify-content:space-between"><b>Озвучка подсказок</b><button type="button" class="btn ghost" id="voice" aria-pressed="${U.voiceOn()}">${U.voiceOn()?'Включена':'Выключена'}</button></div></div>`:''}
  <p style="text-align:center"><a class="linkbtn" href="#teacher">Для учителя</a></p>`;
  U.nameUI($('#name'),renderMe);if(nm){/* фишка с карандашом рядом с заголовком */}
  $('#rep').onclick=()=>U.copyOut(reportText(),'#rep-box','Отчёт скопирован. Вставь его в WhatsApp.');
  const v=$('#voice');if(v)v.onclick=()=>{U.setVoice(!U.voiceOn());renderMe()};
}

/* ---------- УЧИТЕЛЬ (#teacher) ---------- */
function renderTeacher(){
  inLesson(false);tab='me';renderTabs();
  const lvOf={};const add=(w,i)=>{(lvOf[w]=lvOf[w]||new Set()).add(i+1)};
  D.levels.forEach((L,i)=>L.items.forEach(it=>add(taskWord(i,it),i)));
  app().innerHTML=`<a class="back" href="#" id="t-back">${I.back}К тренажёру</a>
  <header class="hello"><span class="eyebrow">Для учителя · прототип</span><h1>Проверка разборов</h1></header>
  <div class="card note"><p>${esc(D.teacherNote)}</p></div>
  <div class="card"><p class="small">4 уровня: окончание, корень, приставка и суффикс, полный разбор. В уроке 10 заданий, 5–10 минут. Следующий уровень открывается после 7 верных ответов из 10. В каждом задании есть кнопка «Что нужно сделать?»: она объясняет задание простыми словами и показывает пример по шагам на другом слове, но не даёт ответ.</p></div>
  <details class="tblock" open><summary>Все слова и разборы (${D.words.length})</summary><div class="in">
   ${D.words.map(x=>`<div class="trow"><div class="paper">${wordSVG(x.word,Object.assign(fullMarks(x.word),{sc:.5}))}</div><div><div class="hy">${esc(hyph(x.word))}</div><div class="lv">уровни ${[...(lvOf[x.word]||[])].sort().join(', ')}</div></div></div>`).join('')}
  </div></details>
  <details class="tblock"><summary>Уровень 1: слова и их формы</summary><div class="in tlist">
   ${D.levels[0].items.map(it=>`<div><b>${esc(it.word)}</b> — ${it.forms.map(esc).join(' — ')}</div>`).join('')}</div></details>
  <details class="tblock"><summary>Уровень 2: родственники и ловушки</summary><div class="in tlist">
   ${D.levels[1].items.map(it=>`<div><b>${esc(it.base)}</b>: ${it.options.filter(o=>o.ok).map(o=>esc(o.w)).join(', ')} · ловушка: <span class="trap">${it.options.filter(o=>!o.ok).map(o=>esc(o.w)).join(', ')}</span> · корень отмечают в слове «${esc(it.mark)}»</div>`).join('')}</div></details>
  <details class="tblock" open><summary>Объяснения «Что нужно сделать?»</summary><div class="in">
   ${D.help.map((H,i)=>`<div class="card" style="gap:10px"><span class="eyebrow">Уровень ${i+1} · ${esc(D.levels[i].name)}</span><p>${esc(H.say)}</p>
    ${H.examples.map(ex=>`<div class="exbox"><span class="lbl">Пример: ${esc(ex.lead)}</span><div class="paper">${wordSVG(ex.word,Object.assign(fullMarks(ex.word,ex.steps[ex.steps.length-1].show),{sc:.8}))}</div><ol class="small" style="margin:0;padding-left:20px">${ex.steps.map(s=>`<li>${esc(s.text)}</li>`).join('')}</ol></div>`).join('')}</div>`).join('')}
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
document.addEventListener('uroki:tts',()=>{if(HELP&&$('#sheet').innerHTML)drawHelp()});
load();U.initGC();
if(/[?&]debug=1/.test(location.search))window.__sostav={cur:()=>CUR,help:()=>HELP}; // только для автотестов
fetch('data.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
  D=d;[...D.words,...D.examples].forEach(x=>{WORD[x.word]=x.parts});
  U.setStars(TOPIC.id,totalStars());
  renderTabs();route();ev('open');
}).catch(e=>{app().innerHTML=`<div class="card empty">${mascot('think')}<h2>Не получилось загрузить задания</h2><p class="muted">Проверь интернет и обнови страницу.</p><button type="button" class="btn" onclick="location.reload()">Обновить</button></div>`});
})();
