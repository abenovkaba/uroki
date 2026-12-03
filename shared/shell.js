/* Общая оболочка «Уроки»: имя, серия дней, звёзды, метка класса, аналитика, отчёт, озвучка.
   Подключается на каждой странице после config.js. Всё хранится только в этом браузере.
   Ключи localStorage начинаются с «uroki:», чтобы не пересекаться с modo4 (тот же адрес abenovkaba.github.io). */
(function(){
"use strict";

/* ---------- хранилище: всегда через try/catch, при недоступности — в памяти ---------- */
const MEM={},P='uroki:';
const LS={
  get(k){try{const v=localStorage.getItem(P+k);if(v!==null)return v}catch(e){}return Object.prototype.hasOwnProperty.call(MEM,k)?MEM[k]:null},
  set(k,v){MEM[k]=v;try{localStorage.setItem(P+k,v)}catch(e){}},
  del(k){delete MEM[k];try{localStorage.removeItem(P+k)}catch(e){}}
};
function getJ(k,d){try{const v=LS.get(k);return v?JSON.parse(v):d}catch(e){return d}}
function setJ(k,v){try{LS.set(k,JSON.stringify(v))}catch(e){}}

/* ---------- метка класса: ?c=XXX (латиница и цифры, до 10 символов) ---------- */
const TAG_RE=/^[A-Za-z0-9]{1,10}$/;
function readTag(){
  let t=null;
  try{const q=new URLSearchParams(location.search).get('c');if(q&&TAG_RE.test(q)){t=q;LS.set('tag',q)}}catch(e){}
  if(!t){const s=LS.get('tag');if(s&&TAG_RE.test(s))t=s}
  return t||'none';
}
const TAG=readTag();
// Ссылки внутри сайта несут метку дальше: если хранилище недоступно, она не потеряется при переходе.
function link(href){if(TAG==='none')return href;return href+(href.indexOf('?')<0?'?':'&')+'c='+encodeURIComponent(TAG)}

/* ---------- аналитика: GoatCounter, только события, без данных ребёнка ---------- */
const GC={q:[],ready:false,init:false,dead:false};
function gcSend(p){try{window.goatcounter.count({path:p,event:true})}catch(e){}}
function initGC(){
  try{
    const code=window.UROKI_GC;if(!code||GC.init)return;GC.init=true;
    const sc=document.createElement('script');sc.async=true;
    sc.dataset.goatcounter='https://'+code+'.goatcounter.com/count';
    sc.dataset.goatcounterSettings=JSON.stringify({allow_local:false});
    sc.src='https://gc.zgo.at/count.js';
    sc.onload=()=>{try{GC.ready=true;GC.q.splice(0).forEach(gcSend)}catch(e){}};
    sc.onerror=()=>{GC.dead=true;GC.q.length=0};
    document.head.appendChild(sc);
  }catch(e){}
}
// Единственная точка отправки. path без ведущего «/», например «2/sostav-slova/open/g».
function track(path){
  try{
    window.__urokiTrack&&window.__urokiTrack.push(path); // для проверки в тестах
    if(!window.UROKI_GC||GC.dead)return;
    if(GC.ready&&window.goatcounter&&window.goatcounter.count)gcSend(path);
    else if(GC.q.length<50)GC.q.push(path);
  }catch(e){}
}
// Событие темы: {класс}/{тема}/{событие}/...{метка}
function ev(topic,name,...rest){track([topic.grade,topic.id,name,...rest,TAG].join('/'))}

/* ---------- дни занятий и серия: по теме и общая ---------- */
const pad=n=>String(n).padStart(2,'0');
const dayKey=off=>{const d=new Date(Date.now()-off*864e5);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
function logDay(topicId){const d=getJ('days',{}),k=dayKey(0);d[k]=d[k]||{};d[k][topicId]=(d[k][topicId]||0)+1;setJ('days',d)}
function streak(topicId){
  const d=getJ('days',{});
  const has=k=>!!(d[k]&&(topicId?d[k][topicId]:Object.keys(d[k]).length));
  let n=0,off=has(dayKey(0))?0:1;while(has(dayKey(off))){n++;off++}return n;
}
function activeToday(topicId){const d=getJ('days',{})[dayKey(0)];return !!(d&&(topicId?d[topicId]:Object.keys(d).length))}

/* ---------- звёзды: каждая тема сообщает свою сумму ---------- */
function setStars(topicId,n){const s=getJ('stars',{});s[topicId]=n;setJ('stars',s)}
function starsOf(topicId){return getJ('stars',{})[topicId]||0}
function totalStars(){const s=getJ('stars',{});return Object.values(s).reduce((a,b)=>a+(+b||0),0)}

/* ---------- имя: одно на все темы, только локально ---------- */
const getName=()=>(LS.get('name')||'').trim();
const setName=v=>{v=String(v||'').trim().slice(0,20);if(v)LS.set('name',v)};

/* ---------- озвучка: встроенный синтез речи, русский ---------- */
const TTS={avail:false,voice:null};
function ttsCheck(){
  try{
    TTS.avail=('speechSynthesis' in window)&&('SpeechSynthesisUtterance' in window);
    if(!TTS.avail)return;
    const v=speechSynthesis.getVoices()||[];
    if(v.length){TTS.voice=v.find(x=>/^ru/i.test(x.lang))||null;if(!TTS.voice)TTS.avail=false}
  }catch(e){TTS.avail=false}
}
ttsCheck();
try{if('speechSynthesis' in window)speechSynthesis.addEventListener('voiceschanged',()=>{ttsCheck();document.dispatchEvent(new Event('uroki:tts'))})}catch(e){}
const voiceOn=()=>getJ('voice',false)===true; // автоозвучка: по умолчанию выключена
const setVoice=on=>{setJ('voice',!!on);if(!on)stop()};
const canSpeak=()=>TTS.avail; // кнопка «Послушать» и ручное чтение: всегда, если есть русский голос
const autoSpeakOn=()=>TTS.avail&&voiceOn(); // чтение вслух без нажатия
function speak(text){try{if(!canSpeak())return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ru-RU';if(TTS.voice)u.voice=TTS.voice;u.rate=.9;speechSynthesis.speak(u)}catch(e){}}
function stop(){try{if('speechSynthesis' in window)speechSynthesis.cancel()}catch(e){}}

/* ---------- мелочи интерфейса ---------- */
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(text,ms){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=text;document.body.appendChild(t);setTimeout(()=>t.remove(),ms||2200)}
async function copyOut(text,box,msg){
  const el=typeof box==='string'?$(box):box;
  try{await navigator.clipboard.writeText(text);el.innerHTML=`<p class="small" style="color:var(--ok);font-weight:800">${esc(msg||'Скопировано.')}</p>`}
  catch(e){el.innerHTML=`<p class="small muted">Не получилось скопировать автоматически. Выдели текст ниже и скопируй:</p><textarea class="ta" readonly></textarea>`;const ta=el.querySelector('textarea');ta.value=text;ta.focus();ta.select()}
}

// Маскот «Жұлдыз» из МОДО-тренажёра.
function mascot(mood){
  let pts='';for(let k=0;k<10;k++){const a=Math.PI/5*k-Math.PI/2,r=k%2?21:44;pts+=(50+r*Math.cos(a)).toFixed(1)+','+(54+r*Math.sin(a)).toFixed(1)+' '}
  const mouth=mood==='wow'?'<ellipse cx="50" cy="65" rx="6" ry="7" fill="#5A3B00"/><ellipse cx="50" cy="68" rx="3.5" ry="3" fill="#FF7FA8"/>':mood==='think'?'<path d="M43 65 Q50 63 57 65" stroke="#5A3B00" stroke-width="3" fill="none" stroke-linecap="round"/>':'<path d="M40 61 Q50 73 60 61 Z" fill="#5A3B00"/><path d="M45 66 Q50 70 55 66 Z" fill="#FF7FA8"/>';
  return`<svg class="mas" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts}" fill="#FFC531" stroke="#F2A900" stroke-width="9" stroke-linejoin="round"/><ellipse cx="41" cy="52" rx="5" ry="6.5" fill="#fff"/><ellipse cx="59" cy="52" rx="5" ry="6.5" fill="#fff"/><circle cx="42" cy="53.5" r="3.2" fill="#2A1B00"/><circle cx="60" cy="53.5" r="3.2" fill="#2A1B00"/><circle cx="33" cy="62" r="4" fill="#FF9F6B" opacity=".6"/><circle cx="67" cy="62" r="4" fill="#FF9F6B" opacity=".6"/>${mouth}</svg>`;
}
const I={
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  fire:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="currentColor"/><path d="M12 13c1.5 1.5 3 2.5 3 4.5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-4.5z" fill="#FFD36B"/></svg>',
  star:c=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  path:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/></svg>',
  speaker:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
};
const starRow=(n,max)=>`<span class="stars" aria-label="${n} из ${max} звёзд">${Array.from({length:max},(_,i)=>I.star(i<n?'var(--gold)':'var(--line)')).join('')}</span>`;
function statsBar(topicId){
  const st=streak(topicId),on=activeToday(topicId),s=topicId?starsOf(topicId):totalStars();
  return`<div class="stats"><span class="stat fire ${on?'':'off'}" title="Дней подряд">${I.fire}${st} <span class="small muted" style="font-weight:700">${plural(st,'день','дня','дней')} подряд</span></span><span class="stat gold" title="Звёзды">${I.star('var(--gold)')}${s}</span></div>`;
}
function plural(n,a,b,c){n=Math.abs(n)%100;const d=n%10;if(n>10&&n<20)return c;if(d>1&&d<5)return b;if(d===1)return a;return c}

/* Блок имени: карточка «Как тебя зовут?» или фишка «Имя ✎». el — контейнер, onChange — что перерисовать. */
function nameUI(el,onChange){
  if(!el)return;let edit=false;
  function draw(){
    const nm=getName();
    el.classList.toggle('namewide',!nm||edit);
    if(!nm||edit){
      el.innerHTML=`<div class="card namecard"><b>${nm?'Новое имя':'Как тебя зовут?'}</b><span class="small muted">Имя видно только на этом телефоне и никуда не отправляется.</span><div class="row" style="flex-wrap:nowrap"><input id="nm-in" class="nmin" maxlength="20" placeholder="Имя" autocomplete="given-name" value="${esc(nm)}"><button class="btn" id="nm-ok" type="button" style="padding:12px 16px">Готово</button></div></div>`;
      const inp=el.querySelector('#nm-in'),ok=el.querySelector('#nm-ok');
      const done=()=>{const v=inp.value.trim();if(!v&&!nm)return;if(v)setName(v);edit=false;draw();onChange&&onChange()};
      ok.onclick=done;inp.onkeydown=e=>{if(e.key==='Enter')done();if(e.key==='Escape'&&nm){edit=false;draw()}};
      if(edit){inp.focus();inp.select()}
    }else{
      el.innerHTML=`<button class="namechip" id="nm-chip" type="button" aria-label="Сменить имя">${esc(nm)} ✎</button>`;
      el.querySelector('#nm-chip').onclick=()=>{edit=true;draw()};
    }
  }
  draw();
}
function hello(){const nm=getName();return nm?'Привет, '+esc(nm)+'!':'Привет!'}

/* ---------- Руру (дизайн-система v1, страницы с <html class="ds">) ----------
   ruru({size:'sm'|'md'|'lg', mood, id}) — разметка; ruruMood(el, mood) — плавная смена эмоции;
   ruruLook(el, target) — наклон и сдвиг лица к элементу (null — смотреть прямо).
   Эмоции: idle, happy, thinking, oops, surprised. Лицо — светящиеся линии в координатах экрана 135×100. */
const SHARED=(()=>{try{return new URL('.',document.currentScript.src).href}catch(e){return''}})();
const FACE={
  idle:'<g class="eye"><line x1="47" y1="37" x2="47" y2="51"/><line x1="88" y1="37" x2="88" y2="51"/></g><path d="M60 67 Q67.5 72 75 67"/>',
  happy:'<path d="M36 50 Q46 34 57 50"/><path d="M78 50 Q89 34 99 50"/><path d="M53 63 Q67.5 78 82 63"/>',
  thinking:'<path d="M38 41 L56 37"/><path d="M80 37 L98 33"/><path d="M59 68 Q66 64 77 67"/><circle class="dot" cx="104" cy="70" r="3.5"/><circle class="dot" cx="113" cy="62" r="2.5"/>',
  oops:'<path d="M38 35 L53 44 L38 53"/><path d="M97 35 L82 44 L97 53"/><path d="M52 69 Q56.5 63 61 69 T70 69 T79 69"/>',
  surprised:'<ellipse cx="47" cy="43" rx="6" ry="10"/><ellipse cx="88" cy="43" rx="6" ry="10"/><ellipse cx="67.5" cy="69" rx="5" ry="6"/>'
};
const MOODS=Object.keys(FACE);
function ruru(o){
  o=o||{};const size=['sm','md','lg'].includes(o.size)?o.size:'sm',mood=MOODS.includes(o.mood)?o.mood:'idle';
  const faces=MOODS.map(k=>`<g class="fg f-${k}">${FACE[k]}</g>`).join('');
  return`<div class="ruru ruru--${size}" data-mood="${mood}"${o.id?` id="${o.id}"`:''} aria-hidden="true">`+
    `<span class="ruru__shadow"></span>`+
    `<span class="ruru__float"><span class="ruru__pop"><span class="ruru__tilt"><img class="ruru__body" src="${SHARED}brand/ruru/ruru-body-512.webp" width="482" height="512" alt="" decoding="async">`+
    `<svg class="ruru__face" viewBox="0 0 135 100"><g class="fl">${faces}</g></svg></span></span></span>`+
    `<span class="ruru__crystal"><span class="ruru__glow"></span><img src="${SHARED}brand/ruru/ruru-crystal-512.webp" width="142" height="140" alt="" decoding="async"></span></div>`;
}
const ruruEl=el=>typeof el==='string'?document.querySelector(el):el;
function ruruMood(el,mood){
  el=ruruEl(el);if(!el||!MOODS.includes(mood))return;
  el.dataset.mood=mood;el.classList.remove('is-pop');void el.offsetWidth;el.classList.add('is-pop');
}
function ruruLook(el,target){
  el=ruruEl(el);if(!el)return;target=ruruEl(target);
  if(!target){el.style.setProperty('--lx','0');el.style.setProperty('--ly','0');return}
  try{const a=el.getBoundingClientRect(),b=target.getBoundingClientRect();
    const dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height*.4);
    const cl=v=>Math.max(-1,Math.min(1,v));
    el.style.setProperty('--lx',cl(dx/160).toFixed(2));el.style.setProperty('--ly',cl(dy/160).toFixed(2));
  }catch(e){}
}

window.U={LS,getJ,setJ,TAG,link,track,ev,initGC,logDay,streak,activeToday,setStars,starsOf,totalStars,getName,setName,
  TTS,voiceOn,autoSpeakOn,setVoice,canSpeak,speak,stop,$,esc,toast,copyOut,mascot,I,starRow,statsBar,plural,nameUI,hello,dayKey,
  ruru,ruruMood,ruruLook};
})();
