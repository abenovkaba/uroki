/* Общая оболочка RURU: имя, серия дней, звёзды, метка класса, аналитика, отчёт, озвучка.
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
  arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  // иконки дизайн-системы (общие для всех страниц)
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  calc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M7.5 8.5h3M9 7v3M13.5 8.5h3M7.5 15.5l3-3M10.5 15.5l-3-3M13.5 14h3M13.5 16.5h3"/></svg>',
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5C5.5 4.3 8.8 4.3 12 6.3c3.2-2 6.5-2 9-.8v13c-2.5-1.2-5.8-1.2-9 .8-3.2-2-6.5-2-9-.8z"/><path d="M12 6.3v13"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-6.5 8 6.5"/><path d="M6.5 9.5V19h11V9.5"/></svg>'
};
const starRow=(n,max)=>`<span class="stars" aria-label="${n} из ${max} звёзд">${Array.from({length:max},(_,i)=>I.star(i<n?'var(--gold)':'var(--line)')).join('')}</span>`;
function statsBar(topicId){
  const st=streak(topicId),on=activeToday(topicId),s=topicId?starsOf(topicId):totalStars();
  return`<div class="stats"><span class="stat fire ${on?'':'off'}" title="Дней подряд">${I.fire}${st} <span class="small muted" style="font-weight:700">${plural(st,'день','дня','дней')} подряд</span></span><span class="stat gold" title="Звёзды">${I.star('var(--gold)')}${s}</span></div>`;
}
function plural(n,a,b,c){n=Math.abs(n)%100;const d=n%10;if(n>10&&n<20)return c;if(d>1&&d<5)return b;if(d===1)return a;return c}

/* Строка «Имя» на экране «Я»: только там имя и меняется. Имя общее для всех тем; onChange(имя) — после смены. */
function nameRow(el,onChange){
  if(!el)return;let edit=false;
  function draw(){
    const nm=getName();
    el.innerHTML=`<div class="card namerow">${edit
      ?`<label for="nm-in"><b>Имя</b></label><div class="row" style="flex-wrap:nowrap"><input id="nm-in" class="nmin" maxlength="20" placeholder="Имя" autocomplete="given-name" value="${esc(nm)}"><button type="button" class="btn" id="nm-ok">Готово</button></div>`
      :`<div class="nr-view"><span class="nr-t"><b>Имя</b><span class="nr-v">${nm?esc(nm):'не указано'}</span></span><button type="button" class="btn ghost" id="nm-edit">Изменить</button></div>`}</div>`;
    if(edit){
      const inp=el.querySelector('#nm-in'),done=()=>{const v=inp.value.trim().slice(0,20);edit=false;if(v){setName(v);LS.set('met','1')}draw();if(v&&onChange)onChange(v)};
      el.querySelector('#nm-ok').onclick=done;inp.onkeydown=e=>{if(e.key==='Enter')done();if(e.key==='Escape'){edit=false;draw()}};
      inp.focus();inp.select();
    }else el.querySelector('#nm-edit').onclick=()=>{edit=true;draw()};
  }
  draw();
}
function hello(){const nm=getName();return nm?'Привет, '+esc(nm)+'!':'Привет!'}

/* ---------- Руру v2 (дизайн-система v1, страницы с <html class="ds">) ----------
   ruru({size:'sm'|'md'|'lg', mood, id}) — разметка; ruruMood(el, mood) — плавная смена эмоции;
   ruruLook(el, target) — повернуться к элементу: цель сбоку — поза ¾ (q-left / q-right), иначе прямо (null — прямо).
   Корпус — три позы-картинки (brand/ruru/ruru-*.webp), на корпусе ничего не рисуется.
   Лицо — SVG-линии в координатах экрана 135×100, лежит на стекле по ruru-screen.json:
   прямо — прямоугольник screen_bbox_pct, ¾ — четыре угла screen_corners_pct через matrix3d. */
const SHARED=(()=>{try{return new URL('.',document.currentScript.src).href}catch(e){return''}})();
const FACE={
  idle:'<g class="eye"><line x1="39" y1="31" x2="39" y2="55"/><line x1="96" y1="31" x2="96" y2="55"/></g>',
  happy:'<path d="M25 39 Q39 21 53 39"/><path d="M82 39 Q96 21 110 39"/><path d="M57 58 Q67.5 72 78 58"/>',
  thinking:'<g class="eye"><line x1="52" y1="20" x2="52" y2="33"/><line x1="104" y1="20" x2="104" y2="33"/></g><path d="M60 64 L75 64"/>',
  // «ой»: мягкое удивление — два круглых глаза и маленький круглый рот (как в ref-error), без сердитых «><»
  oops:'<ellipse class="dot" cx="45" cy="38" rx="9" ry="11.5"/><ellipse class="dot" cx="90" cy="38" rx="9" ry="11.5"/><ellipse class="dot" cx="67.5" cy="70" rx="6.5" ry="7.5"/>',
  surprised:'<ellipse cx="39" cy="40" rx="7" ry="12"/><ellipse cx="96" cy="40" rx="7" ry="12"/><ellipse cx="67.5" cy="68" rx="6.5" ry="7.5"/>'
};
const MOODS=Object.keys(FACE);
/* Позы из ruru-screen.json. a — ширина/высота картинки (картинки обрезаны точно по корпусу),
   c — углы стекла tl, tr, br, bl в процентах картинки. Все позы одной высоты и с одним центром, поэтому корпус не прыгает. */
const POSE={
  front:{a:930/969,box:[19.25,28.17,61.72,44.27]},
  'q-left':{a:847/894,c:[[6.85,33],[53.01,35.57],[53.13,76.96],[8.26,73.6]]},
  'q-right':{a:846/906,c:[[48.35,36.64],[93.38,33],[91.49,74.5],[46.45,76.82]]}
};
const RSIZES={sm:'64px',md:'96px',lg:'200px'};
const facesSVG=st=>`<svg class="ruru__face" viewBox="0 0 135 100"${st?` style="${st}"`:''}><g class="fl">${MOODS.map(k=>`<g class="fg f-${k}">${FACE[k]}</g>`).join('')}</g></svg>`;
function poseHTML(name,size,on){
  const P=POSE[name],w=P.a/POSE.front.a*100,src=n=>`${SHARED}brand/ruru/ruru-${name}-${n}.webp`;
  const b=P.box;
  return`<span class="ruru__pose${on?' is-on':''}" data-p="${name}" style="left:${((100-w)/2).toFixed(3)}%;width:${w.toFixed(3)}%">`+
    `<img src="${src(512)}" srcset="${src(512)} 512w, ${src(1024)} 1024w" sizes="${RSIZES[size]}" alt="Руру" decoding="async">`+
    facesSVG(b?`left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`:'')+`</span>`;
}
/* Лучи радости вокруг Руру (итог): штрихи по кругу в координатах корпуса 100×104 (центр 50, 52), как в эталоне */
const RAYS=[[-162,60,71],[-128,60,70],[-52,60,70],[-18,62,73],[18,62,73],[162,62,73],[198,62,73],[52,62,71]];
/* лучи — объёмные «таблетки»: градиент от светло-жёлтого (у Руру) к янтарному, мягкое свечение; мерцают по очереди */
let RAYN=0;
const raysSVG=()=>{const g='rg'+(++RAYN);return`<svg class="ruru__rays" viewBox="0 0 100 104.2" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFE39A"/><stop offset=".55" stop-color="#FFC43D"/><stop offset="1" stop-color="#FDA617"/></linearGradient></defs>${RAYS.map(([a,r0,r1],i)=>{const t=a*Math.PI/180,rm=(r0+r1)/2,cx=(50+rm*Math.cos(t)).toFixed(2),cy=(52.1+rm*Math.sin(t)).toFixed(2),L=r1-r0+4.4;return`<rect class="ray" style="--i:${i}" x="${(-L/2).toFixed(2)}" y="-2.2" width="${L.toFixed(2)}" height="4.4" rx="2.2" fill="url(#${g})" transform="translate(${cx} ${cy}) rotate(${a})"/>`}).join('')}</svg>`};
function ruru(o){
  o=o||{};const size=['sm','md','lg'].includes(o.size)?o.size:'sm',mood=MOODS.includes(o.mood)?o.mood:'idle';
  return`<div class="ruru ruru--${size}" data-mood="${mood}" data-pose="front" data-size="${size}"${o.id?` id="${o.id}"`:''} role="img" aria-label="Руру">`+
    `<span class="ruru__shadow"></span>`+
    `<span class="ruru__float"><span class="ruru__pop"><span class="ruru__body">${poseHTML('front',size,true)}</span></span>${o.rays?raysSVG():''}</span>`+
    `<span class="ruru__crystal"><span class="ruru__glow"></span><img src="${SHARED}brand/ruru/ruru-crystal-512.webp" width="142" height="140" alt="" decoding="async"></span></div>`;
}
const ruruEl=el=>typeof el==='string'?document.querySelector(el):el;
function ruruMood(el,mood){
  el=ruruEl(el);if(!el||!MOODS.includes(mood))return;
  el.dataset.mood=mood;el.classList.remove('is-pop');void el.offsetWidth;el.classList.add('is-pop');
}
/* Проективное преобразование прямоугольника w×h в четырёхугольник q (tl, tr, br, bl) — CSS matrix3d.
   Классическое отображение единичного квадрата в четырёхугольник (Heckbert), затем масштаб 1/w, 1/h. */
function quadMatrix(w,h,q){
  const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q;
  const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,den=dx1*dy2-dx2*dy1;
  const g=(dx3*dy2-dx2*dy3)/den,hh=(dx1*dy3-dx3*dy1)/den;
  const a=x1-x0+g*x1,b=x3-x0+hh*x3,d=y1-y0+g*y1,e=y3-y0+hh*y3;
  const m=[a/w,d/w,0,g/w, b/h,e/h,0,hh/h, 0,0,1,0, x0,y0,0,1];
  return`matrix3d(${m.map(v=>+v.toFixed(6)).join(',')})`;
}
function placeFace(el,layer){
  const P=POSE[layer.dataset.p];if(!P.c)return;
  const fr=el.querySelector('.ruru__pose[data-p="front"]'),W=fr.clientWidth*POSE.front.box[2]/100,H=fr.clientHeight*POSE.front.box[3]/100;
  const lw=layer.clientWidth,lh=layer.clientHeight;if(!W||!lw)return;
  const sv=layer.querySelector('.ruru__face');
  sv.style.cssText=`left:0;top:0;width:${W}px;height:${H}px;transform-origin:0 0;transform:${quadMatrix(W,H,P.c.map(([x,y])=>[x*lw/100,y*lh/100]))}`;
}
const reduced=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
/* Смена позы «поворотом через сжатие»: лицо гаснет (60 мс) → корпус сжимается по ширине до 85 % (70 мс) →
   в самой узкой точке картинка меняется мгновенно → корпус разжимается (90 мс), лицо появляется. Всего ~220 мс.
   prefers-reduced-motion: поза не меняется (см. ruruLook), при прямом вызове — мгновенная смена. */
function ruruPose(el,name){
  el=ruruEl(el);if(!el||!POSE[name])return;
  if(el.dataset.pose===name)return;
  el.dataset.pose=name;
  const body=el.querySelector('.ruru__body'),tok=el.__tok=(el.__tok||0)+1;
  (el.__an||[]).forEach(a=>{try{a.cancel()}catch(e){}});el.__an=[];
  let L=body.querySelector(`.ruru__pose[data-p="${name}"]`);
  if(!L){body.insertAdjacentHTML('beforeend',poseHTML(name,el.dataset.size||'sm',false));L=body.lastElementChild}
  placeFace(el,L);
  const swap=()=>{placeFace(el,L);body.querySelectorAll('.ruru__pose').forEach(x=>x.classList.toggle('is-on',x===L))};
  const img=L.querySelector('img');
  const run=()=>{
    if(el.__tok!==tok)return;
    if(reduced()||!body.animate){swap();return}
    const an=(t,k,o)=>{const a=t.animate(k,o);el.__an.push(a);return a.finished};
    const faces=()=>[...body.querySelectorAll('.ruru__pose.is-on .ruru__face')];
    Promise.all(faces().map(f=>an(f,[{opacity:1},{opacity:0}],{duration:60,easing:'ease-in',fill:'forwards'})))
    .then(()=>an(body,[{transform:'scaleX(1)'},{transform:'scaleX(.85)'}],{duration:70,easing:'cubic-bezier(.5,0,.75,0)',fill:'forwards'}))
    .then(()=>{
      if(el.__tok!==tok)return;
      swap();
      const fs=faces();fs.forEach(f=>an(f,[{opacity:0},{opacity:0,offset:.35},{opacity:1}],{duration:90,easing:'ease-out',fill:'forwards'}));
      return an(body,[{transform:'scaleX(.85)'},{transform:'scaleX(1)'}],{duration:90,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'});
    })
    .then(()=>{if(el.__tok!==tok)return;(el.__an||[]).forEach(a=>{try{a.cancel()}catch(e){}});el.__an=[]})
    .catch(()=>{});
  };
  (img.decode?img.decode():Promise.resolve()).then(run,run);
}
function ruruLook(el,target){
  el=ruruEl(el);if(!el)return;target=ruruEl(target);
  el.style.setProperty('--lx','0');el.style.setProperty('--ly','0');
  if(!target){ruruPose(el,'front');return}
  try{const a=el.getBoundingClientRect(),b=target.getBoundingClientRect();
    const dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height*.4);
    if(Math.abs(dx)>a.width*.35&&!reduced()){ruruPose(el,dx<0?'q-left':'q-right');return}
    ruruPose(el,'front');
    const cl=v=>Math.max(-1,Math.min(1,v));
    el.style.setProperty('--lx',cl(dx/160).toFixed(2));el.style.setProperty('--ly',cl(dy/160).toFixed(2));
  }catch(e){}
}

/* ======================================================================================
   ОБОЛОЧКА ДИЗАЙН-СИСТЕМЫ (страницы с <html class="ds">): одна разметка шапки, приветствия, карточки темы,
   шапки урока и вердикта на всех страницах. Тексты передаёт страница.
   ====================================================================================== */
// фишки «дней подряд» и «звёзды». topicId — серия по теме; stars — число звёзд (по умолчанию: тема или все темы)
function chips(topicId,stars){
  const st=streak(topicId),on=activeToday(topicId),s=stars!=null?stars:topicId?starsOf(topicId):totalStars();
  return`<div class="chips"><span class="chip fire ${on?'':'off'}" title="Дней подряд">${I.fire}${st}<small>${plural(st,'день','дня','дней')}</small></span><span class="chip gold" title="Звёзды">${I.star('var(--gold)')}${s}</span></div>`;
}
// надпись продукта: одна на все страницы (потом здесь её заменит нарисованный знак), ведёт на главную
const ROOT=SHARED?new URL('../',SHARED).href:'./';
const brand=o=>`<a class="logo" href="${esc(link(ROOT))}" aria-label="RURU — на главную">${o&&o.back?I.back:''}<span>RURU</span></a>`;
// верхняя строка: слева «назад» или название, справа фишки
const topbar=(left,right)=>`<div class="topbar">${left||'<span></span>'}${right||''}</div>`;
const backLink=(href,text,id)=>`<a class="back"${id?` id="${id}"`:''} href="${esc(href)}">${I.back}${esc(text)}</a>`;
/* Приветствие: крупный заголовок слева, крупный Руру справа. Без title — «Привет, Имя!» (или «Привет!» и «Как тебя зовут?»). Сменить имя можно только в «Я».
   Ввод имени открывается в #name сразу под приветствием. */
// первый вход (нет имени и знакомства ещё не было): Руру представляется, ввод имени открыт сразу; показывается один раз (uroki:met)
const introNow=()=>!getName()&&!LS.get('met');
const greetHead=()=>{const nm=getName();
  if(!nm&&introNow())return`<h1 class="g-bub" id="g-intro">Привет! Я&nbsp;Руру.<br>Давай учиться вместе!</h1>`;
  return nm?`<h1 class="g-h">Привет, ${esc(nm)}!</h1>`
    :`<h1 class="g-h">Привет!</h1><button type="button" class="g-ask" id="g-edit">Как тебя зовут?</button>`};
const greetTxt=o=>(o.title?`<h1 class="g-h">${o.title}</h1>`:greetHead())+(o.text?`<p class="g-p">${o.text}</p>`:'');
function greet(o){o=o||{};
  return`<div class="greet"><div class="g-txt">${greetTxt(o)}</div>${ruru({size:'lg',mood:o.mood||'happy',id:o.id||'rr'})}</div><div id="name"></div>`}
// o — те же параметры, что у greet (text может быть функцией: текст пересчитывается после ввода имени); onChange — после смены имени
function greetBind(o,onChange){
  o=o||{};const b=$('#g-edit'),intro=$('#g-intro');if(!b&&!intro)return;
  const open=()=>{
    const el=$('#name');if(!el)return;const nm=getName();
    el.innerHTML=`<div class="card namecard"><b>${nm?'Новое имя':intro?'А тебя как зовут?':'Как тебя зовут?'}</b><span class="small muted">Имя видно только на этом телефоне и никуда не отправляется.</span><div class="row" style="flex-wrap:nowrap"><input id="nm-in" class="nmin" maxlength="20" placeholder="Имя" autocomplete="given-name" value="${esc(nm)}"><button class="btn" id="nm-ok" type="button">Готово</button></div></div>`;
    const inp=$('#nm-in'),close=()=>{el.innerHTML=''},done=()=>{const v=inp.value.trim();if(v)setName(v);close();
      const g=$('.greet .g-txt');if(g){const t=typeof o.text==='function'?o.text():o.text;g.innerHTML=greetTxt(Object.assign({},o,{text:t}));greetBind(o,onChange)}onChange&&onChange()};
    $('#nm-ok').onclick=done;inp.onkeydown=e=>{if(e.key==='Enter')done();if(e.key==='Escape')close()};
    if(!intro||matchMedia('(pointer:fine)').matches)inp.focus({preventScroll:!!intro}); // при знакомстве на телефоне клавиатуру сами не открываем
  };
  if(b)b.onclick=open;
  if(intro){LS.set('met','1');open()}
}
/* Карточка темы цвета предмета. o: {subj:'s-ma'|'s-ru', icon, sub, title, meta, art, href, h:'h1'|'h2', attrs, extra} */
function topicCard(o){
  const h=o.h||'h1',tag=o.href?'a':'header';
  return`<${tag} class="topic ${o.subj}"${o.href?` href="${esc(o.href)}"`:''}${o.attrs||''}><span class="t-sub">${o.icon||''}${o.sub}</span><${h} class="t-title">${o.title}</${h}>`+
    `${o.meta?`<span class="t-meta">${o.meta}</span>`:''}${o.art?`<span class="t-art"><img src="${o.art}" width="435" height="512" alt="" decoding="async"></span>`:''}${o.extra||''}</${tag}>`;
}
// шапка урока: «закрыть» слева, предмет по центру, под ним полоса и счётчик
const lessonTop=(subj,i,N,cnt)=>`<div class="ltop"><button type="button" class="iconbtn cbtn" id="quit" aria-label="Выйти из урока">${I.x}</button><span class="lsubj">${esc(subj)}</span><div class="lprog"><div class="pbar"><i style="width:${i/N*100}%"></i></div><span class="cnt">${cnt||`${i+1} из ${N}`}</span></div></div>`;
// вердикт в панели проверки: верно — зелёный значок, ошибка — Руру «ой»
// итог: строка под заголовком (на низких экранах скрывается стилями)
// реплика Руру в подсказке «Что нужно сделать?» — от первого лица
const hintSay=t=>{t=String(t||'');return'Я подскажу: '+(t?t[0].toLowerCase()+t.slice(1):'')};
const proud=()=>{const nm=getName();return`<p class="f-proud">${nm?esc(nm)+', Руру':'Руру'} тобой гордится!</p>`};
const verdict=(ok,text)=>ok?`<div class="verdict"><span class="vbadge">${I.ok}</span><span class="v">${text}</span></div>`:`<div class="verdict is-oops">${ruru({size:'md',mood:'oops'})}<span class="v">${text}</span></div>`;

/* ---------- путь урока (разметка: .trail > карточка темы + .path > .pstep[data-lv] > .pnode + .pcard) ---------- */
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
function pathShapes(root){
  root.querySelectorAll('.pstep.is-current,.pstep.is-done').forEach(b=>{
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
// path — контейнер .path: фигуры рисуются сразу и пересчитываются при изменении ширины
let PATHRO=null;
function pathWatch(path){
  if(PATHRO)PATHRO.disconnect();if(!path)return;pathShapes(path);
  if(window.ResizeObserver){PATHRO=new ResizeObserver(()=>pathShapes(path));PATHRO.observe(path)}
}
/* Нижний «док»: меню вкладок и панель проверки закреплены снизу. Их настоящая высота (вместе с полосой «домой»)
   записывается в --dock на <html>, и контент получает такой же отступ снизу: последний элемент всегда виден над ними,
   а когда их нет (итог, экран без меню) — лишней пустой полосы нет. Высота пересчитывается при любом изменении панели. */
function dock(){
  const bars=[...document.querySelectorAll('nav.tabs,#checkbar')];if(!bars.length)return;
  const set=()=>{let h=0;bars.forEach(b=>{if(!b.hidden&&getComputedStyle(b).display!=='none')h=Math.max(h,b.getBoundingClientRect().height)});
    document.documentElement.style.setProperty('--dock',Math.ceil(h)+'px')};
  set();
  if(window.ResizeObserver){const ro=new ResizeObserver(set);bars.forEach(b=>ro.observe(b))}
  if(window.MutationObserver){const mo=new MutationObserver(set);bars.forEach(b=>mo.observe(b,{attributes:true,attributeFilter:['hidden','class']}))}
  addEventListener('resize',set);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',dock);else dock();

window.U={pathWatch,LS,getJ,setJ,TAG,link,track,ev,initGC,logDay,streak,activeToday,setStars,starsOf,totalStars,getName,setName,
  TTS,voiceOn,autoSpeakOn,setVoice,canSpeak,speak,stop,$,esc,toast,copyOut,mascot,I,starRow,statsBar,plural,nameRow,hello,dayKey,brand,
  ruru,ruruMood,ruruLook,ruruPose,chips,topbar,backLink,greet,greetBind,topicCard,lessonTop,verdict,proud,hintSay};
})();
