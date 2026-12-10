/* Общий движок урока и типы заданий. Подключается после shell.js; всё лежит в U.
   U.lesson(o)   — очередь заданий, кнопка «Проверить», вердикт, повтор ошибок в конце, итог;
   U.choice(…)   — выбор одного варианта;
   U.mark(…)     — разметка слова: пропуск, вставленная буква, ударная гласная;
   U.build(…)    — сборка слова из букв. */
(function(){
"use strict";
const {$,esc,I}=U;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- разметка слова ---------- */
const ACC='́';
const plain=s=>s.split(ACC).join('');
/* ударение не выводим комбинируемым знаком (в Montserrat он съезжает): ударная буква — в span.st, знак рисует CSS */
const accent=s=>s.replace(/(.)\u0301/g,'<span class="st">$1</span>');
/* word — слово со знаками ударения (´ после ударной гласной); o.gap — позиция пропуска в строке word (как i в data.json, знаки ударения считаются),
   o.fill — буква в пропуске, o.state — '' | 'ok' | 'bad'; o.stress — подсветить ударную гласную
   (в слове из одного слога — единственную), o.hl — номера букв, которые подсветить вместо ударной */
function mark(word,o){
  o=o||{};let n=0,h='';
  const only=o.stress&&!word.includes(ACC)&&!word.includes('ё')&&(word.match(/[аеёиоуыэюя]/gi)||[]).length===1;
  for(let i=0;i<word.length;i++){
    const ch=word[i];if(ch===ACC)continue;
    const one=only&&/[аеиоуыэюя]/i.test(ch),st=word[i+1]===ACC||ch==='ё'||one;
    const acc=st&&ch!=='ё'&&(o.accents||o.stress);
    const hl=o.hl?o.hl.includes(n):o.stress&&st;
    const cls=[hl?'m-stress':'',acc?'st':''].join(' ').trim();
    if(o.gap===i)h+=`<span class="m-gap ${o.fill?'is-filled':''} ${o.state||''}">${o.fill?esc(o.fill):'<span class="sr">пропуск</span>'}</span>`;
    else if(cls)h+=`<span class="${cls}">${esc(ch)}</span>`;
    else h+=esc(ch);
    n++;
  }
  return`<span class="m-word">${h}</span>`;
}

/* ---------- выбор ---------- */
/* el — контейнер; opts: [{id,html,off}]; onPick(id). row — варианты в ряд (буквы) */
function choice(el,opts,onPick,row){
  el.innerHTML=`<div class="ch ${row?'ch-row':''}" role="group">${opts.map(o=>`<button type="button" class="opt" data-id="${esc(o.id)}" aria-pressed="false"${o.off?' disabled':''}>${o.html}</button>`).join('')}</div>`;
  const all=[...el.querySelectorAll('.opt')];
  all.forEach(b=>b.onclick=()=>{all.forEach(x=>x.setAttribute('aria-pressed',x===b));onPick(b.dataset.id)});
  return{show(right,picked){all.forEach(b=>{b.disabled=true;b.removeAttribute('aria-pressed');
    if(b.dataset.id===picked)b.classList.add(picked===right?'ok':'bad')});}};
}

/* ---------- сборка из букв ---------- */
/* onChange(строка или null, пока не все буквы поставлены) */
function build(el,word,onChange){
  const letters=[...plain(word)];let order;
  do{order=shuffle(letters.map((l,i)=>({l,i})))}while(letters.length>2&&order.map(x=>x.l).join('')===letters.join(''));
  const got=[];
  const draw=()=>{
    el.innerHTML=`<div class="bl-slots" aria-label="Собранное слово">${letters.map((_,k)=>got[k]?`<button type="button" class="bl-slot is-full" data-back="${k}" aria-label="Убрать букву ${esc(got[k].l)}">${esc(got[k].l)}</button>`:'<span class="bl-slot"></span>').join('')}</div>
    <div class="bl-keys">${order.map(x=>`<button type="button" class="bl-key" data-k="${x.i}"${got.includes(x)?' disabled':''}>${esc(x.l)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{got.push(order.find(x=>x.i===+b.dataset.k));draw()});
    el.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{got.splice(+b.dataset.back,1);draw()});
    onChange(got.length===letters.length?got.map(x=>x.l).join(''):null);
  };
  draw();
  return{lock(){el.querySelectorAll('button').forEach(b=>b.disabled=true)}};
}

/* ---------- урок ---------- */
const PRAISE=['Верно!','Отлично!','Точно!','Так держать!','Молодец!'];
/* o: {root, subj, items, render(item, api), back(), done(res) → {stars}, again()}
   api.board — контейнер задания; api.check(fn|null) — включить «Проверить», fn() → {ok, why, then};
   api.say(result) — показать вердикт сразу, без кнопки. result.then — продолжить то же задание следующим шагом. */
function lesson(o){
  const queue=o.items.slice(),total=queue.length,missed=new Set();let done=0;
  const root=o.root,bar=$('#checkbar'),inBar=$('#checkin');
  const close=()=>{bar.hidden=true;inBar.innerHTML='';document.body.classList.remove('inlesson');o.back()};
  const askQuit=()=>{
    const s=$('#sheet');s.innerHTML=`<div class="scrim"><div class="sheet" role="dialog" aria-modal="true"><h2>Выйти из урока?</h2><p class="muted">Ответы этого урока не сохранятся.</p>
      <button type="button" class="btn wide" id="q-stay">Продолжить урок</button><button type="button" class="btn wide ghost" id="q-go">Выйти</button></div></div>`;
    $('#q-stay').onclick=()=>{s.innerHTML=''};$('#q-go').onclick=()=>{s.innerHTML='';close()};
  };
  function next(){
    if(!queue.length)return finish();
    const item=queue[0];
    document.body.classList.add('inlesson');
    root.innerHTML=U.lessonTop(o.subj,done,total,`${Math.min(done+1,total)} из ${total}`)+'<div class="ls-board"></div>';
    $('#quit').onclick=askQuit;
    step(item,o.render);window.scrollTo(0,0);
  }
  function step(item,render){
    const board=root.querySelector('.ls-board');board.innerHTML='';
    bar.hidden=false;bar.className='checkbar';
    inBar.innerHTML='<button type="button" class="btn wide" id="ls-check" disabled>Проверить</button>';
    let fn=null;
    $('#ls-check').onclick=()=>{if(fn)say(fn())};
    function say(r){
      if(!r.ok)missed.add(item);
      bar.className='checkbar '+(r.ok?'ok':'bad');
      inBar.innerHTML=`${U.verdict(r.ok,r.title||(r.ok?PRAISE[Math.floor(Math.random()*PRAISE.length)]:'Давай посмотрим вместе'))}${r.why?`<p class="why">${r.why}</p>`:''}<button type="button" class="btn wide" id="ls-next">Дальше</button>`;
      const b=$('#ls-next');b.focus({preventScroll:true});
      b.onclick=()=>{
        if(r.then)return step(item,r.then);
        queue.shift();
        if(!r.ok||(missed.has(item)&&!item.again)){item.again=true;queue.push(item)}else done++;
        next();
      };
    }
    render(item,{board,say,check(f){fn=f;const b=$('#ls-check');if(b)b.disabled=!f},hideCheck(){bar.hidden=true},step:r=>step(item,r)});
  }
  function finish(){
    bar.hidden=true;inBar.innerHTML='';document.body.classList.remove('inlesson');
    const right=total-missed.size,pct=Math.round(right/total*100),res={right,total,pct,stars:pct>=90?3:pct>=70?2:1,missed:[...missed]};
    o.done(res);
    root.innerHTML=`<div class="finish">${U.ruru({size:'lg',mood:'happy',id:'rr',rays:'around'})}
      <h1>${pct===100?'Без единой ошибки!':'Урок пройден!'}</h1>${U.proud()}
      <div class="tiles"><div class="tile"><span class="t-ok">${I.ok}</span><span class="b">${right}/${total}</span><span class="h">с первого раза</span></div><div class="tile">${I.star('var(--gold)')}<span class="b">${res.stars}</span><span class="h">${U.plural(res.stars,'звезда','звезды','звёзд')}</span></div></div>
      <div class="f-acts"><button type="button" class="btn" id="f-go">Продолжить</button><button type="button" class="btn ghost" id="f-again">Ещё раз</button></div></div>`;
    $('#f-go').onclick=()=>o.back();$('#f-again').onclick=()=>o.again();window.scrollTo(0,0);
  }
  next();
}
Object.assign(U,{lesson,choice,mark,build,shuffle,plain,accent});
})();
