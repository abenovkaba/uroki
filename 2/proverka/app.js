/* «Проверь букву», 2 класс: безударные гласные, парные согласные, словарные слова.
   Слова — data.json, движок и типы заданий — /shared/lesson.js. Правило — как в учебнике (стр. 62 и 124). */
(function(){
"use strict";
const {$,esc,I,mark,plain,shuffle,accent}=U;
const TOPIC={grade:'2',id:'proverka'};
const ev=(...a)=>U.ev(TOPIC,...a);
const app=()=>$('#app');
let D=null,S=null,SEC=null;

const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
const SECS=[
 {key:'vowels',tab:'Гласные',title:'Безударные гласные',meta:'Гласную без ударения проверяем ударением',
  rule:'<dl><dt>Что?</dt><dd>а, о, и, е, я в корне без ударения</dd><dt>Как?</dt><dd>измени слово или подбери проверочное</dd><dt>Чем?</dt><dd>ударением: <b>гроза́</b> — <b>гро́зы</b></dd></dl>',
  levels:[{k:'help',name:'Вместе с Руру',n:8},{k:'self',name:'Вставь букву',n:10}]},
 {key:'consonants',tab:'Согласные',title:'Парные согласные',meta:'После согласной должен стоять гласный',
  rule:'<p>Измени слово так, чтобы после парной согласной стоял гласный: <b>сугро(б/п)</b> — <b>сугро́бы</b>.</p>',
  levels:[{k:'help',name:'Вместе с Руру',n:8},{k:'self',name:'Вставь букву',n:10}]},
 {key:'vocab',tab:'Словарные',title:'Словарные слова',meta:'Их не проверить — запоминаем',
  rule:'<p>Гласную в этих словах ударением не проверить. Такие слова называются <b>словарными</b>: <b>мали́на</b>, <b>столи́ца</b>.</p>',
  levels:[{k:'letter',name:'Выбери букву',n:10},{k:'build',name:'Собери слово',n:8}]}
];

/* ---------- прогресс: S.lv[раздел.уровень]={runs,stars}, S.w[слово]={n,e} ---------- */
function load(){S=Object.assign({lv:{},w:{}},U.getJ('t:'+TOPIC.id,{}))}
const totalStars=()=>Object.values(S.lv).reduce((a,x)=>a+(x.stars||0),0);
function save(){U.setJ('t:'+TOPIC.id,S);U.setStars(TOPIC.id,totalStars())}
const wid=w=>plain(w.w);
// сначала слова с ошибками, затем те, что встречались реже
function pickWords(list,n){
  return shuffle(list).sort((a,b)=>{const x=S.w[wid(a)]||{},y=S.w[wid(b)]||{};return((y.e||0)>0)-((x.e||0)>0)||(x.n||0)-(y.n||0)}).slice(0,n);
}

/* ---------- путь ---------- */
function greetText(){const st=U.streak(TOPIC.id);return Object.keys(S.lv).length?(st>1?`Ты занимаешься ${st} ${U.plural(st,'день','дня','дней')} подряд. Продолжим?`:'Продолжим?'):'Проверим буквы, в которых легко ошибиться.'}
function renderPath(){
  $('#checkbar').hidden=true;document.body.classList.remove('inlesson');
  if(SEC==null)SEC=0;
  const sec=SECS[SEC],id=l=>sec.key+'.'+l.k,cur=sec.levels.find(l=>!(S.lv[id(l)]||{}).runs),N=D[sec.key].length;
  app().innerHTML=`${U.topbar(U.backLink(U.link('../'),'2 класс','back'),U.chips(TOPIC.id,totalStars()))}
  ${U.greet({text:greetText()})}
  <div class="secsw" role="group" aria-label="Разделы">${SECS.map((x,i)=>`<button type="button" class="${i===SEC?'on':''}" data-sec="${i}" aria-pressed="${i===SEC}">${x.tab}</button>`).join('')}</div>
  <div class="trail">
  ${U.topicCard({subj:'s-ru',icon:I.book,sub:'Русский язык · 2 класс',title:sec.title,meta:`${sec.meta} · ${N} ${U.plural(N,'слово','слова','слов')}`})}
  <div class="path">${sec.levels.map((l,i)=>{const s=S.lv[id(l)]||{},c=l===cur?'is-current':s.runs?'is-done':'is-open';
    return`<button type="button" class="pstep ${c}" data-lv="${sec.key}-${l.k}" data-k="${l.k}"><span class="pnode">${l===cur?PLAY:s.runs?I.ok:i+1}</span><span class="pcard"><span class="p-name">${l.name}</span>${s.runs?U.starRow(s.stars,3):''}</span></button>`}).join('')}</div>
  </div>
  <div class="card rule"><h2>Правило</h2>${accent(sec.rule)}</div>`;
  app().querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{SEC=+b.dataset.sec;const y=scrollY;renderPath();scrollTo(0,y)});
  app().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>start(sec,sec.levels.find(l=>l.k===b.dataset.k)));
  U.greetBind({text:greetText},renderPath);
  U.pathWatch($('.path'));
}

/* ---------- урок ---------- */
function start(sec,level){
  const list=pickWords(D[sec.key],level.n),items=list.map((word,i)=>({word,sec:sec.key,
    // в «Вместе с Руру» каждое третье слово «выбирает» сам Руру
    ruru:level.k==='help'&&i%3===1}));
  const name=sec.key+'.'+level.k;
  ev('start',sec.key,level.k);
  U.lesson({root:app(),subj:sec.key==="vocab"?sec.title:sec.tab,items,
    render:{help:stepProof,self:stepSelf,letter:stepVocab,build:stepBuild}[level.k],
    back:renderPath,again:()=>start(sec,level),
    done(res){
      const bad=new Set(res.missed.map(x=>wid(x.word)));
      items.forEach(x=>{const k=wid(x.word),w=S.w[k]||{n:0,e:0};w.n++;w.e=bad.has(k)?w.e+1:0;S.w[k]=w});
      const s=S.lv[name]||{runs:0,stars:0};s.runs++;s.stars=Math.max(s.stars,res.stars);S.lv[name]=s;
      save();U.logDay(TOPIC.id);ev('finish',sec.key,level.k);
    }});
}

/* ---------- слово с пропуском и буквы ---------- */
const gapCard=(w,fill,state)=>`<div class="ls-card">${mark(w.w,{gap:w.i,fill,state,accents:true})}</div>`;
const letters=w=>w.i%2?[w.l,w.x]:[w.x,w.l]; // порядок букв не выдаёт ответ
const full=w=>mark(w.w,{gap:w.i,fill:w.l,state:'ok',accents:true});
// в гласных подсвечиваем ударную, в согласных — букву вместе с гласной после неё
function checkWord(w,sec){
  const t=plain(w.check),at=[...t].findIndex((c,i)=>c===w.l&&/[аеёиоуыэюя]/.test(t[i+1]||''));
  return`<b>${mark(w.check,sec==='consonants'&&at>=0?{hl:[at,at+1],accents:true}:{stress:true,accents:true})}</b>`;
}

/* ---------- шаг «проверочное слово» ---------- */
function options(w){
  const o=[{id:'check',t:w.check}];
  if(w.same)o.push({id:'same',t:w.same});
  if(w.other)o.push({id:'other',t:w.other});
  return shuffle(o);
}
function whyWrong(item,id){
  const w=item.word,t=`«${accent(esc(w[id]))}»`;
  if(item.sec==='consonants'){
    if(id==='same')return w.why?accent(w.why):`${t} — здесь после этой буквы снова не гласный: на слух всё так же непонятно.`;
    return`${t} — похожее, но другое слово. Им проверять нельзя.`;
  }
  if(id==='same')return`${t} — здесь эта гласная опять без ударения. Нужно слово, где она ударная.`;
  return`${t} только звучит похоже. Это слово с другим корнем, им проверять нельзя.`;
}
// после ошибки Руру объясняет, показывает верное слово и ведёт к букве
const wrongPick=(item,id,lead)=>({ok:false,why:`${lead||''}${whyWrong(item,id)}<br>Проверочное слово — ${checkWord(item.word,item.sec)}`,then:stepLetter});
const askText=item=>item.sec==='vowels'?'Какое слово поможет проверить гласную?':'Какое слово поможет проверить согласную?';
const rightText=item=>item.sec==='vowels'?'Здесь гласная под ударением — её слышно.':'Здесь после согласной стоит гласный — её слышно.';
// проверочное слово выбрано: показываем его (ударение подсвечивает букву) и переходим к букве
function proven(item,note){
  const w=item.word;
  return{ok:true,title:'Это проверочное слово!',why:`${checkWord(w,item.sec)}<br>${note||rightText(item)}`,then:stepLetter};
}
function wordStep(item,api,off){
  const w=item.word,opts=options(w);
  api.board.innerHTML=`${gapCard(w)}<p class="ls-q">${askText(item)}</p><div class="pick"></div>`;
  const box=api.board.querySelector('.pick');let sel=null;
  const c=U.choice(box,opts.map(o=>({id:o.id,html:mark(o.t,{accents:true}),off:off.includes(o.id)})),id=>{sel=id;
    api.check(()=>{c.show('check',sel);
      return sel==='check'?proven(item):wrongPick(item,sel)})});
}
// слово «выбирает» Руру, ребёнок соглашается или поправляет
function stepRuru(item,api){
  const w=item.word,ids=options(w).map(o=>o.id),wrong=ids.filter(x=>x!=='check');
  const id=wrong.length&&Math.random()<.7?wrong[Math.floor(Math.random()*wrong.length)]:'check';
  api.board.innerHTML=`${gapCard(w)}<div class="who">${U.ruru({size:'md',mood:'thinking',id:'rr'})}<p class="bubble">Я проверю словом «${mark(w[id],{accents:true})}». Правильно?</p></div>
   <div class="yn"><button type="button" class="btn ghost" data-yes="1">Да, правильно</button><button type="button" class="btn ghost" data-yes="0">Нет, поправлю</button></div>`;
  api.hideCheck();
  api.board.querySelectorAll('[data-yes]').forEach(b=>b.onclick=()=>{
    const yes=b.dataset.yes==='1',right=yes===(id==='check');
    api.board.querySelectorAll('[data-yes]').forEach(x=>x.disabled=true);
    $('#checkbar').hidden=false;
    if(id==='check')api.say(right?proven(item):{ok:false,why:`Это слово подходит. ${checkWord(w,item.sec)}<br>${rightText(item)}`,then:stepLetter});
    else api.say(right?{ok:true,title:'Точно, спасибо!',why:whyWrong(item,id)+' Выбери верное слово.',then:(it,a)=>wordStep(it,a,[id])}:wrongPick(item,id,'Здесь я ошибся. '));
  });
}
function stepProof(item,api){item.ruru&&!item.again?stepRuru(item,api):wordStep(item,api,[])}

/* ---------- шаг «буква» ---------- */
function letterChoice(item,api,after){
  const w=item.word,box=api.board.querySelector('.pick');
  const c=U.choice(box,letters(w).map(l=>({id:l,html:l})),sel=>{
    api.board.querySelector('.ls-card').outerHTML=gapCard(w,sel);
    api.check(()=>{c.show(w.l,sel);api.board.querySelector('.ls-card').outerHTML=gapCard(w,sel,sel===w.l?'ok':'bad');return after(sel===w.l)})},true);
}
// после проверочного слова
function stepLetter(item,api){
  const w=item.word;
  api.board.innerHTML=`${gapCard(w)}<p class="ls-note">Проверочное слово: ${checkWord(w,item.sec)}</p><p class="ls-q">Какую букву вставить?</p><div class="pick"></div>`;
  letterChoice(item,api,ok=>ok?{ok,why:`${full(w)}`}:{ok,why:`Посмотри на проверочное слово: ${checkWord(w,item.sec)}. Пиши так же.`});
}
// «Вставь букву»: сам, с помощью по кнопке
function stepSelf(item,api){
  const w=item.word;
  api.board.innerHTML=`${gapCard(w)}<p class="ls-q">Какую букву вставить?</p><div class="pick"></div>
   <button type="button" class="helpbtn" id="help"><span class="q">?</span><span>Помоги, Руру</span></button>`;
  const help=(it,a)=>wordStep(it,a,[]);
  $('#help').onclick=()=>api.step(help);
  letterChoice(item,api,ok=>ok?{ok,why:`Проверочное слово: ${checkWord(w,item.sec)}`}:{ok,why:'Давай найдём проверочное слово.',then:help});
}

/* ---------- словарные ---------- */
function stepVocab(item,api){
  const w=item.word;
  api.board.innerHTML=`${gapCard(w)}<p class="ls-q">Какую букву вставить?</p><div class="pick"></div>`;
  letterChoice(item,api,ok=>ok?{ok,why:`Запомни: ${full(w)}`}:{ok,why:`Это словарное слово, его запоминают: ${full(w)}`});
}
function stepBuild(item,api){
  const w=item.word;
  api.board.innerHTML=`<p class="ls-q">Посмотри и запомни</p><div class="ls-card">${full(w)}</div>`;
  api.check(null);
  const b=document.createElement('button');b.type='button';b.className='btn ghost';b.textContent='Спрятать и собрать';api.board.appendChild(b);
  b.onclick=()=>{
    api.board.innerHTML='<p class="ls-q">Собери это слово из букв</p><div class="pick"></div>';
    const bl=U.build(api.board.querySelector('.pick'),w.w,s=>api.check(s?()=>{bl.lock();const ok=s===plain(w.w);
      return ok?{ok,why:`${full(w)}`}:{ok,why:`Правильно так: ${full(w)}`}}:null));
  };
}

load();U.initGC();
fetch('data.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{
  D=d;U.setStars(TOPIC.id,totalStars());renderPath();ev('open');
}).catch(()=>{app().innerHTML=`<div class="card empty">${U.ruru({size:'md',mood:'oops'})}<h2>Не получилось загрузить слова</h2><p class="muted">Проверь интернет и обнови страницу.</p><button type="button" class="btn" onclick="location.reload()">Обновить</button></div>`});
})();
