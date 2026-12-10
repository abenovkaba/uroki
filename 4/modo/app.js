/* МОДО-тренажёр, 4 класс. Перенесён из abenovkaba/modo4 (2026-12-09): логика, задания, подсказки со столбиками, отчёт и счётчик — как были.
   Общая оболочка (/shared/shell.js, объект window.U → здесь SH): шапка, приветствие с Руру, карточка темы, шапка урока, вердикт, итог, нижнее меню.
   Свой объект U (единицы измерения) у МОДО остаётся — поэтому оболочка здесь называется SH. */
(function(){
"use strict";
const SH=window.U;
const SUBJ={read:{name:'Чтение',full:'Читательская грамотность',n:10},math:{name:'Математика',full:'Математическая грамотность',n:20},sci:{name:'Естествознание',full:'Естественнонаучная грамотность',n:20}};
const SK=['read','math','sci'];
/* ---------- Уроки по темам ---------- */
const READ_TOPICS=[
 {id:'fact',name:'Найди в тексте',rule:'Ответ <b>написан прямо в тексте</b>. Найди в вопросе ключевое слово, отыщи его в тексте и прочитай это место ещё раз.',ex:'«Что Тимур собирался сделать до разговора с библиотекарем?» → в тексте: «уже хотел исправить карту ручкой». Ответ: исправить карту ручкой.',trap:'Варианты часто содержат <b>слова из текста</b>, но перепутанные. Сверяй смысл, а не отдельные слова.'},
 {id:'why',name:'Почему? Зачем?',rule:'Вопросы «Почему?» и «Зачем?» — ищи в тексте место, где объясняется причина. Подсказки: слова <b>потому что, оказалось, так как, поэтому</b>.',ex:'«Почему названия на карте отличались?» → «Оказалось… карта показывала страну такой, какой она была много лет назад».',trap:'Не придумывай свою причину. Правильная та, что есть в тексте.'},
 {id:'hero',name:'Поступки и черты героя',rule:'Посмотри, <b>что герой сделал и сказал</b>. По поступкам решаем, какой он: внимательный, честный, торопливый, готов признать ошибку.',ex:'Тимур сказал: «Значит, ошибся я». Это показывает готовность пересмотреть поспешный вывод.',trap:'Слова <b>всегда, никогда, только, любой</b> в варианте ответа — чаще всего ловушка.'},
 {id:'word',name:'Значение слова',rule:'Найди слово в тексте. Обычно рядом есть объяснение: <b>«Так называется…», «это…», «то есть…»</b>.',ex:'«Что называют легендой карты?» → «Их значение объясняется в легенде карты. Так называется список условных знаков…».',trap:'Не выбирай обычное значение слова (легенда = сказка). Важно, что оно значит <b>в этом тексте</b>.'},
 {id:'main',name:'Главная мысль и вывод',rule:'Спроси себя: <b>чему учит весь текст</b>, а не один абзац? Правильный заголовок подходит ко всему тексту. Правильный вывод опирается <b>только на то, что написано</b>.',ex:'Тимур поспешил с выводом, а потом проверил. Главный урок: «Сначала проверь».',trap:'Вывод, который «выходит за пределы» текста (в тексте об этом не сказано), — неверный. Будь внимательна к слову <b>НЕ</b> в вопросе.'},
 {id:'opinion',name:'Факт, мнение, предположение',rule:'<b>Факт</b> — то, что можно проверить (дата, число, что произошло). <b>Мнение</b> — что человек думает: «по-моему», «лучше», «интересный». <b>Предположение</b> — «наверное», «возможно», «предположительно».',ex:'«Занятие было 10 мая» — факт. «Это было самое интересное занятие» — мнение.',trap:'Неподтверждённые сведения нельзя подавать как факт — их надо проверить или пометить.'},
 {id:'goal',name:'Для чего написан текст',rule:'Определи вид текста: <b>рассказ</b> (есть герой и случай), <b>инструкция</b> (советы, порядок действий), <b>объяснение</b> (почему так бывает).',ex:'Текст 2 даёт шаги: сначала найди дату, затем условные знаки… Значит, он объясняет порядок работы.',trap:'Не путай тему текста и его цель.'},
 {id:'both',name:'Два текста вместе',rule:'Вопросы 9–10 — по <b>обоим текстам</b>. Найди мысль, которая есть и в первом, и во втором. Или сравни: чем они различаются.',ex:'Первый текст — история с героем, второй — советы. Общая мысль: перед выводом нужно проверить информацию.',trap:'Ответ, верный только для одного текста, — неверный.'}
];
function readTopic(q){
  const t=q.q.toLowerCase();
  if(q.text==='both')return'both';
  if(/мнением|предположением|предположительно|неподтверждённ/.test(t))return'opinion';
  if(/называют|означает|означало|слово «/.test(t))return'word';
  if(/(для чего|задач[ау]|роль).*(текст|пример)|для чего прежде всего написан|роль играет/.test(t))return'goal';
  if(/главн|мысль|вывод|название/.test(t))return'main';
  if(/^почему|^зачем/.test(t))return'why';
  if(/показывает|в отношении|признани/.test(t))return'hero';
  return'fact';
}
const MATH_TOPICS=[
 {name:'Разряды многозначного числа',rule:'Считай разряды <b>справа налево</b>: единицы, десятки, сотни, <b>единицы тысяч</b>, десятки тысяч, сотни тысяч.',ex:'422 857 → 7 единиц, 5 десятков, 8 сотен, <b>2 единицы тысяч</b>.',trap:'Не считай слева! Первая цифра 422 857 — это сотни тысяч.'},
 {name:'Округление',rule:'Округляешь до сотен — смотри на цифру <b>десятков</b>. 0–4 → вниз, 5–9 → вверх.',ex:'3955: десятки = 5 → вверх → <b>4000</b>. 3 9|5|5',trap:'Смотри на соседнюю справа цифру, а не на последнюю.'},
 {name:'Порядок действий',rule:'Сначала <b>скобки</b>, потом <b>× и :</b>, потом <b>+ и −</b>.',ex:'9 + 7 · 4 = 9 + 28 = <b>37</b>',trap:'Ответ 64 получится, если сложить первым (16 · 4). Это ловушка.'},
 {name:'Единицы измерения',rule:'<span class="formula">1 кг = 1000 г · 1 м = 100 см · 1 км = 1000 м · 1 ч = 60 мин · 1 т = 1000 кг</span>',ex:'3 кг 150 г = 3 · 1000 + 150 = <b>3150 г</b>',trap:'153 г — неверно: килограммы нужно умножить на 1000.'},
 {name:'Доли на рисунке',rule:'<b>Знаменатель</b> (снизу) = сколько всего равных частей. <b>Числитель</b> (сверху) = сколько закрашено.',ex:'8 частей, закрашено 3 → <b>3/8</b>',trap:'Не пиши 3/5 (закрашено / незакрашено). Внизу всегда ВСЕ части.'},
 {name:'Уравнения',rule:'Неизвестный множитель = произведение <b>:</b> известный множитель. Неизвестное слагаемое = сумма <b>−</b> слагаемое.',ex:'x · 4 = 40 → x = 40 : 4 = <b>10</b>. Проверка: 10 · 4 = 40 ✓',trap:'Всегда делай проверку — подставь ответ.'},
 {name:'Площадь и периметр',rule:'<span class="formula">S = a · b</span> (м², площадь — сколько места внутри).<br><span class="formula">P = (a + b) · 2</span> (м, периметр — длина забора вокруг).',ex:'Клумба 9 м и 4 м: S = 9 · 4 = <b>36 м²</b>; P = (9 + 4) · 2 = <b>26 м</b>.',trap:'«Огородить по краю», «забор», «бордюр» → периметр. «Покрыть», «засеять» → площадь.'},
 {name:'Цена, количество, стоимость',rule:'<span class="formula">Стоимость = цена · количество</span>',ex:'4 альбома по 140 тг: 140 · 4 = <b>560 тг</b>',trap:'Не складывай цену и количество (144 тг — ловушка).'},
 {name:'Сколько длилось',rule:'Досчитай от начала <b>до ровного часа</b>, потом прибавь остаток. В часе 60 минут.',ex:'09:10 → 10:00 = 50 мин; 10:00 → 10:05 = 5 мин. Всего <b>55 мин</b>.',trap:'Нельзя просто вычитать числа как 1005 − 910: в часе не 100 минут.'},
 {name:'Площадь сложной фигуры',rule:'Дострой фигуру до <b>большого прямоугольника</b>, найди его площадь и <b>вычти</b> вырезанный кусок.',ex:'10 · 7 = 70; вырез 3 · 3 = 9; 70 − 9 = <b>61 м²</b>',trap:'70 м² — это площадь без выреза. Не забудь вычесть.'},
 {name:'Объём коробки',rule:'<span class="formula">V = длина · ширина · высота</span> (см³)',ex:'4 · 5 · 3 = <b>60 см³</b>',trap:'Перемножай все три числа, а не два.'},
 {name:'Клетки и координаты',rule:'Сначала <b>буква строки</b> (слева), потом <b>номер столбца</b> (сверху).',ex:'Звезда в строке В и столбце 2 → <b>В2</b>',trap:'Не перепутай порядок и похожие буквы А/В/Г.'},
 {name:'Часть от числа',rule:'Чтобы найти 3/4 от числа: <b>число : 4 · 3</b>. Если спрашивают «сколько осталось» — вычти из всего.',ex:'36 листов, использовали 3/4. 36 : 4 = 9 — это 1/4. Использовали 27, <b>осталось 9</b>.',trap:'Читай вопрос: «использовали» или «осталось»? Ответ 27 — ловушка.'},
 {name:'Числовой ряд',rule:'Найди <b>шаг</b>: вычти соседние числа. Прибавь шаг к последнему.',ex:'6, 10, 14, 18 → шаг 4 → 18 + 4 = <b>22</b>',trap:'Проверь шаг на всех парах чисел.'},
 {name:'Столбчатая диаграмма',rule:'Найди нужные столбики, посмотри их высоту по шкале. «<b>На сколько больше</b>» → вычитаем.',ex:'Четверг 16, понедельник 9 → 16 − 9 = <b>7</b>',trap:'«На сколько больше» ≠ «сколько всего». Не складывай.'},
 {name:'Задачи на движение',rule:'Едут <b>навстречу</b> или <b>в разные стороны</b> → скорости <b>складываем</b>. Время = расстояние : общая скорость.',ex:'11 км/ч и 14 км/ч в разные стороны: 11 + 14 = 25 км/ч. 75 : 25 = <b>3 ч</b>',trap:'Не дели расстояние на одну скорость.'},
 {name:'Покупка и сдача',rule:'1) Стоимость каждой покупки. 2) Сложи. 3) <b>Сдача = заплатили − стоимость</b>.',ex:'3 · 190 = 570; 3 · 95 = 285; 570 + 285 = 855. 2000 − 855 = <b>1145 тг</b>',trap:'855 — это стоимость, а спрашивают сдачу.'},
 {name:'Совместная работа',rule:'Работают вместе → производительности <b>складываем</b>. Время = вся работа : общая производительность.',ex:'4 + 3 = 7 деталей в час. 28 : 7 = <b>4 ч</b>',trap:'Не дели на одного мастера.'},
 {name:'Сколько вариантов',rule:'Каждый из первой группы можно взять с каждым из второй → <b>умножаем</b>.',ex:'3 супа и 2 вторых: 3 · 2 = <b>6 обедов</b>',trap:'3 + 2 = 5 — ловушка. Нарисуй пары, если сомневаешься.'},
 {name:'Упаковки и остаток',rule:'Сколько упаковок хватит? Дели и <b>округляй вверх</b>. Остаток = купили всего − нужно.',ex:'Нужно 30, в упаковке 7. 4 · 7 = 28 — мало. 5 · 7 = 35 — хватит. 35 − 30 = <b>5 шт.</b>',trap:'Остаток деления 30 : 7 = 4 (ост. 2) — это не ответ. 2 — ловушка.'}
];
const SCI_TOPICS=[
 {name:'Как изучают природу',rule:'<b>Наблюдение</b> — смотрим и ничего не меняем. <b>Опыт</b> — сами меняем условия и смотрим результат. <b>Измерение</b> — узнаём число прибором: линейка (длина), термометр (температура), весы (масса).',ex:'Алия неделю смотрела на облака, ничего не меняя → наблюдение.',trap:'Если ученик что-то менял — это уже опыт.'},
 {name:'Диаграмма роста',rule:'Прирост = <b>следующее значение − предыдущее</b>. Ищи пару соседних столбиков с наибольшей разницей.',ex:'Высоты 3, 10, 15, 18 см → приросты 7, 5, 3. Наибольший — <b>7 см</b>.',trap:'Самый высокий столбик ≠ самый большой прирост.'},
 {name:'Растения',rule:'<b>Корень</b> впитывает воду из почвы. <b>Стебель</b> проводит воду. <b>Лист</b> на свету создаёт питание. У кактуса колючки вместо листьев — <b>меньше испаряется вода</b>.',ex:'Какой орган поглощает воду из почвы? → корень.',trap:'В опыте с растением меняют только одно условие (например, свет).'},
 {name:'Животные',rule:'<b>Насекомые</b> — 6 ног. <b>Пауки</b> — 8 ног. <b>Птицы</b> — перья. <b>Рыбы</b> дышат жабрами. <b>Млекопитающие</b> кормят детёнышей молоком, покрыты шерстью (летучая мышь — млекопитающее).',ex:'Ласточка — птица, потому что у неё перья.',trap:'Летать умеют не только птицы.'},
 {name:'Организм человека',rule:'<b>Лёгкие</b> — кислород попадает в кровь. <b>Сердце</b> — качает кровь. <b>Желудок</b> — переваривает пищу. <b>Мышцы</b> сокращаются и двигают кости. <b>Скелет</b> — опора.',ex:'Что заставляет кровь двигаться? → сокращения сердца.',trap:'Кровь не «сама течёт» — её двигает сердце.'},
 {name:'Вещества и смеси',rule:'Жидкость принимает <b>форму сосуда</b>. Сахар и соль <b>растворяются</b> в воде. Железо из смеси достают <b>магнитом</b>, песок отделяют фильтром.',ex:'Песок и железные опилки → сначала магнит.',trap:'Растворившийся сахар не исчез — он в воде.'},
 {name:'Воздух',rule:'Воздух <b>занимает место</b> (надувает шар), <b>сжимается</b>, нужен для <b>горения</b>. <b>Ветер</b> — движение воздуха.',ex:'Свечу накрыли банкой — пламя погасло: закончился кислород.',trap:'Воздух невидим, но у него есть объём.'},
 {name:'Круговорот воды',rule:'<b>Испарение</b>: вода → пар (лужа высохла). <b>Конденсация</b>: пар → капли (облака, запотевшее стекло). <b>Осадки</b>: дождь, снег.',ex:'Лужа высохла в тёплый день → испарение.',trap:'Не путай: испарение — вверх (в пар), конденсация — обратно в капли.'},
 {name:'Полезные ископаемые',rule:'<b>Железная руда</b> → железо. <b>Уголь, нефть, газ</b> — топливо, при сгорании дают тепло. Они <b>не восстанавливаются</b> за жизнь человека, их надо беречь.',ex:'Почему нефть невозобновима? → её запасы образуются миллионы лет.',trap:'Вода, солнце, ветер — возобновляемые.'},
 {name:'Земля и её оболочки',rule:'<b>Атмосфера</b> — воздух. <b>Гидросфера</b> — вода (реки, моря, ледники). <b>Литосфера</b> — камни, почва. <b>Компас</b> показывает стороны горизонта. Солнце восходит на <b>востоке</b>.',ex:'Атмосфера — газовая (воздушная) оболочка Земли.',trap:'Облака и туман — это вода (гидросфера), хоть и в воздухе.'},
 {name:'Космос',rule:'<b>Солнце</b> — звезда, центр Солнечной системы, даёт свет и тепло. <b>Луна</b> не светит сама, она <b>отражает</b> свет Солнца. Далёкие объекты смотрят в <b>телескоп</b>.',ex:'Какой объект — звезда? → Солнце.',trap:'Луна и планеты — не звёзды.'},
 {name:'Движение Земли',rule:'Земля вращается <b>вокруг оси за 24 часа</b> → день и ночь. Земля летит <b>вокруг Солнца за 1 год</b> (≈365 дней) → времена года.',ex:'Ночь наступает, потому что наша сторона Земли повернулась от Солнца.',trap:'Солнце не гаснет и не «уходит» ночью.'},
 {name:'Силы',rule:'<b>Сила тяжести</b> — Земля притягивает всё вниз. <b>Упругость</b> возвращает форму (пружина). <b>Трение</b> мешает движению, колёса его уменьшают. <b>Сопротивление воздуха</b> тормозит (парашют).',ex:'Мяч падает вниз, потому что его притягивает Земля.',trap:'Пластилин после сжатия не возвращает форму — он не упругий.'},
 {name:'Свет',rule:'<b>Прозрачные</b> предметы пропускают свет, <b>непрозрачные</b> дают тень. <b>Зеркало отражает</b> свет. Мы видим предметы, потому что от них свет <b>отражается в глаза</b>. Чёрное нагревается сильнее белого.',ex:'Картон закрыл фонарик — свет не прошёл, картон непрозрачный.',trap:'Глаз не «излучает» свет — свет приходит в глаз.'},
 {name:'Звук',rule:'Звук рождается от <b>колебаний</b> (дрожания). Дальше от источника — <b>тише</b>. Двери и стены <b>ослабляют</b> звук.',ex:'Будильник отодвинули → звук тише.',trap:'Громкость зависит от расстояния, а не от длительности звонка.'},
 {name:'Тепло',rule:'<b>Металлы</b> быстро проводят тепло. <b>Дерево, пластик, ткань, воздух</b> — плохо (берегут тепло). Металл кажется холодным, потому что <b>быстро забирает тепло руки</b>.',ex:'Какая ручка нагреется медленнее? → деревянная.',trap:'Металлическая ложка не «холоднее» — она той же температуры.'},
 {name:'Электрическая цепь',rule:'Лампа горит, только если цепь <b>замкнута</b>: путь от батарейки через лампу и обратно без разрывов. Открытый ключ = разрыв.',ex:'В цепи 1 ключ закрыт → горит. В цепи 2 ключ поднят → не горит.',trap:'Смотри на ключ (выключатель) на рисунке.'},
 {name:'Магниты',rule:'Магнит притягивает <b>железо и сталь</b>. НЕ притягивает алюминий, медь, пластик, дерево, бумагу. <b>Одинаковые полюса отталкиваются</b> (С–С), разные притягиваются (С–Ю).',ex:'Стальная скрепка притянется, алюминиевая фольга — нет.',trap:'Не все металлы магнитятся!'},
 {name:'Опыт в таблице',rule:'Посчитай, <b>на сколько изменилась</b> температура в каждом стакане. Кто остыл <b>меньше</b> — тот материал лучше сохраняет тепло.',ex:'А: 60 → 54 (−6). Б: 60 → 48 (−12). Лучше сохраняет тепло <b>А</b>.',trap:'Сравнивай изменение, а не одно число в таблице.'},
 {name:'Правильный опыт',rule:'Честный опыт: меняем <b>только одно условие</b>, всё остальное одинаково. Опыт <b>повторяют несколько раз</b>. Странный результат — <b>перепроверяют</b>.',ex:'Один раз сравнили полив → нужно повторить на нескольких одинаковых участках.',trap:'Если поменять сразу два условия, непонятно, что повлияло.'}
];
function topicOf(s,q){ if(s==='read')return readTopic(q); return String(q.n-1); }
function topicInfo(s,t){ if(s==='read')return READ_TOPICS.find(x=>x.id===t); return (s==='math'?MATH_TOPICS:SCI_TOPICS)[+t]; }
function topicList(s){ return s==='read'?READ_TOPICS.map(x=>x.id):Array.from({length:20},(_,i)=>String(i)); }



/* ---------- path units ---------- */
const UNITS=[
 {s:'math',title:'Числа и действия',t:['0','1','2','3','4','5']},
 {s:'read',title:'Ищем ответ в тексте',t:['fact','why','word','hero']},
 {s:'sci',title:'Живая природа',t:['2','3','4','0','1']},
 {s:'math',title:'Величины и фигуры',t:['6','7','8','9','10','11']},
 {s:'read',title:'Главное и сравнение',t:['main','goal','opinion','both']},
 {s:'sci',title:'Вещества и Земля',t:['5','6','7','8','9','10','11']},
 {s:'math',title:'Задачи с подвохом',t:['12','13','14','15','16','17','18','19']},
 {s:'sci',title:'Силы, свет, звук и опыты',t:['12','13','14','15','16','17','18','19']}
];

/* ---------- storage ---------- */
/* Прогресс: ключи uroki:t:modo и uroki:t:modo-cur. Старый адрес (abenovkaba.github.io/modo4/) — тот же сайт, тот же localStorage:
   при каждом открытии прогресс со старых ключей modo4-v1 / modo4-cur вливается в новый (mergeS — как при загрузке кода прогресса).
   Старые ключи только читаются: не меняются и не удаляются. */
const KEY='uroki:t:modo',OLD_KEY='modo4-v1',CUR_KEY='uroki:t:modo-cur',OLD_CUR='modo4-cur';
let S={ans:{},full:{},xp:0,days:{},stars:{},tips:{},badges:{},sound:true,goal:30,lessons:0,perfect:0,fixed:0,best50:0,bestSub:{}};
let HAD=false;try{const r=localStorage.getItem(KEY);if(r){S=Object.assign(S,JSON.parse(r));HAD=true}}catch(e){}
let MIGR=null; // 'first' — первый перенос, 'merge' — догнали изменения со старого адреса
try{const o=localStorage.getItem(OLD_KEY);if(o){const old=JSON.parse(o);if(old&&typeof old==='object'){const before=JSON.stringify(S);
  S=HAD?mergeS(S,old):Object.assign(S,old);MIGR=HAD?(JSON.stringify(S)!==before?'merge':null):'first';
  localStorage.setItem(KEY,JSON.stringify(S))}}}catch(e){}
/* --- анонимный счётчик (GoatCounter): работает только в версии на своём хостинге, где задан config.js; имён, ответов и результатов не отправляет --- */
const GC={q:[],ready:false,init:false};
function track(p){try{if(SH.TAG&&SH.TAG!=='none')p+='/'+SH.TAG; /* метка класса ?c= — последним сегментом, как в других темах; без метки событие прежнее */ window.__urokiTrack&&window.__urokiTrack.push(p);if(!window.MODO_GC)return;const w=window.goatcounter;if(GC.ready&&w&&w.count)w.count({path:p,event:true});else if(GC.q.length<50)GC.q.push(p)}catch(e){}}
function initGC(){try{if(!window.MODO_GC||GC.init)return;GC.init=true;const sc=document.createElement('script');sc.async=true;sc.dataset.goatcounter='https://'+window.MODO_GC+'.goatcounter.com/count';sc.dataset.goatcounterSettings=JSON.stringify({allow_local:false});sc.src='https://gc.zgo.at/count.js';
  sc.onload=()=>{try{GC.ready=true;GC.q.splice(0).forEach(p=>window.goatcounter.count({path:p,event:true}))}catch(e){}};sc.onerror=()=>{GC.q.length=0};document.head.appendChild(sc)}catch(e){}}
const scopeL=l=>l.kind==='topic'?'lesson-'+l.s:l.kind==='err'?'errors':'test/'+(l.subj||'full');
const scopeE=e=>e.v==='mix'?(e.subj||'full'):'variant';
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}SH.setStars('modo',totalStars());scheduleCloud();}
const totalStars=()=>Object.values(S.stars||{}).reduce((a,b)=>a+(+b||0),0);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function dayKey(off){const d=new Date();d.setDate(d.getDate()-off);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function addXP(n){S.xp+=n;const k=today();S.days[k]=(S.days[k]||0)+n;save();syncDays();}
// дни занятий МОДО (S.days) — в общий счётчик серии оболочки (uroki:days), чтобы «дней подряд» на /4/ и в шапке совпадали с МОДО
function syncDays(){try{const d=SH.getJ('days',{});let ch=false;for(const k in S.days){if(S.days[k]>0&&!(d[k]&&d[k].modo)){d[k]=d[k]||{};d[k].modo=1;ch=true}}if(ch)SH.setJ('days',d)}catch(e){}}
function streak(){let n=0,off=S.days[today()]?0:1;while(S.days[dayKey(off)]){n++;off++;}return n;}
function record(o,ok){if(!o.id||o.gen)return;const a=S.ans[o.id]||{t:0,ok:false,ever:false};if(ok&&a.t&&!a.ok)S.fixed++;a.t++;a.ok=ok;if(ok)a.ever=true;S.ans[o.id]=a;save();}
const nkey=(s,t)=>s+'|'+t;
const starsOf=(s,t)=>S.stars[nkey(s,t)]||0;

/* ---------- облачное сохранение (db) + незаконченные занятия ---------- */
let S_CUR=null;try{S_CUR=JSON.parse(localStorage.getItem(CUR_KEY)||'null');
  if(!S_CUR&&MIGR==='first'){S_CUR=JSON.parse(localStorage.getItem(OLD_CUR)||'null');if(S_CUR)localStorage.setItem(CUR_KEY,JSON.stringify(S_CUR))}}catch(e){} // незаконченное занятие — только при первом переносе
const DEV=(()=>{try{let d=localStorage.getItem('uroki:modo-dev')||localStorage.getItem('modo4-dev');if(!d)d=Math.random().toString(36).slice(2,8);localStorage.setItem('uroki:modo-dev',d);return d}catch(e){return'x'+Math.random().toString(36).slice(2,6)}})();
const CLOUD={ref:null,state:'wait',busy:false,dirty:false,timer:null};
function mergeS(a,b){
  if(!b)return a;const o=Object.assign({},b,a),mx=(x,y)=>Math.max(x||0,y||0);
  o.ans={...(b.ans||{})};for(const[k,v]of Object.entries(a.ans||{})){const w=o.ans[k];o.ans[k]=!w||v.t>=w.t?{...v,ever:v.ever||!!(w&&w.ever)}:{...w,ever:w.ever||v.ever}}
  const perMax=(x,y)=>{const r={...(y||{})};for(const[k,v]of Object.entries(x||{}))r[k]=Math.max(v,r[k]||0);return r};
  o.days=perMax(a.days,b.days);o.dq=perMax(a.dq,b.dq);o.stars=perMax(a.stars,b.stars);o.bestSub=perMax(a.bestSub,b.bestSub);
  o.full={...(b.full||{})};for(const[k,v]of Object.entries(a.full||{})){const w=o.full[k];if(!w||v.score>w.score)o.full[k]=v}
  o.tips={...(b.tips||{}),...(a.tips||{})};o.badges={...(a.badges||{}),...(b.badges||{})};
  for(const f of['xp','lessons','perfect','fixed','best50'])o[f]=mx(a[f],b[f]);
  o.xp=Math.max(o.xp,Object.values(o.days).reduce((s,v)=>s+v,0));
  const H=new Map();[...(b.hist||[]),...(a.hist||[])].forEach(h=>H.set(h.id,h));o.hist=[...H.values()].sort((x,y)=>x.t-y.t).slice(-400);
  o.sound=a.sound;o.goal=a.goal;o.name=a.name||b.name||'';return o;
}
function scheduleCloud(){if(!CLOUD.ref)return;CLOUD.dirty=true;clearTimeout(CLOUD.timer);CLOUD.timer=setTimeout(pushCloud,1500);}
async function pushCloud(){
  if(!CLOUD.ref||CLOUD.busy||!CLOUD.dirty)return;CLOUD.busy=true;CLOUD.dirty=false;
  try{await CLOUD.ref.set({state:JSON.stringify(S),cur:S_CUR?JSON.stringify(S_CUR):'',updatedAt:new Date().toISOString(),device:DEV});CLOUD.state='cloud';}
  catch(e){const c=e&&e.code;if(c==='invalid_argument'||c==='revoked'||c==='not_granted'||c==='quota_exceeded'){CLOUD.state='readonly';CLOUD.ref=null}else{CLOUD.dirty=true}}
  finally{CLOUD.busy=false;if(CLOUD.dirty&&CLOUD.ref)CLOUD.timer=setTimeout(pushCloud,4000);updSync();}
}
async function initCloud(){
  let to;
  try{
    to=setTimeout(()=>{if(CLOUD.state==='wait'){CLOUD.state='local';updSync()}},10000);
    const db=window.claude&&window.claude.use?await window.claude.use('db'):null;
    const user=window.claude&&window.claude.use?await window.claude.use('user'):null;
    const uid=user?await user.id():null,owner=user?!!(await user.isOwner()):false;
    if(!db||!uid){clearTimeout(to);CLOUD.state='local';updSync();if(!L&&!(exam&&!exam.done))go(tab);return;}
    const ref=db.doc('data/users/'+uid+'/modo'),snap=await ref.get();clearTimeout(to);
    let remote='';
    if(snap.exists){const d=snap.data()||{};remote=d.state||'';try{S=mergeS(S,JSON.parse(d.state))}catch(e){}
      if(!S_CUR&&d.cur){try{S_CUR=JSON.parse(d.cur)}catch(e){}}
      try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
    CLOUD.ref=ref;CLOUD.state='cloud';
    if(remote!==JSON.stringify(S)){CLOUD.dirty=true;pushCloud();}
    updSync();
    if(!L&&!(exam&&!exam.done))go(tab);
  }catch(e){clearTimeout(to);CLOUD.state='local';updSync();}
}
const SYNC_TXT={
  wait:['Проверяю облако…','muted'],
  cloud:['Прогресс сохраняется в твоём личном облаке. Его видишь только ты — на любом устройстве, где открыт твой аккаунт Claude.','ok'],
  readonly:['Прогресс сохраняется в этом браузере. У других ребят — свой прогресс, он не смешивается.','muted'],
  local:['Прогресс сохраняется в этом браузере, у каждого свой. Чтобы он сохранялся в облаке и был виден на других устройствах, открой тренажёр, войдя в аккаунт Claude.','muted']
};
function syncHTML(){const[t,c]=SYNC_TXT[CLOUD.state]||SYNC_TXT.local;return`<div class="sync ${c}" id="sync">${I.cloud}<span>${t}</span></div>`}
function updSync(){const el=$('#sync');if(el)el.outerHTML=syncHTML();}
const itemDesc=o=>o.gen?{g:{s:o.s,topic:o.topic,q:o.q}}:{id:o.id};
const itemFrom=d=>d.id?BY[d.id]:Object.assign({gen:true,id:null,texts:[]},d.g);
function setCur(c){S_CUR=c;try{c?localStorage.setItem(CUR_KEY,JSON.stringify(c)):localStorage.removeItem(CUR_KEY)}catch(e){}scheduleCloud();}
function saveLessonCur(){const l=L;if(!l||!l.queue||!l.queue.length)return;
  setCur({type:'lesson',at:Date.now(),title:l.title,done:l.done,total:l.total,L:{kind:l.kind,s:l.s,t:l.t,title:l.title,requeue:l.requeue,back:l.back,subj:l.subj,total:l.total,done:l.done,xp:l.xp,combo:l.combo,maxCombo:l.maxCombo,wrong:l.wrong,results:l.results,el:Date.now()-l.start,queue:l.queue.map(itemDesc),items:l.items?l.items.map(itemDesc):null,fw:[...l.firstWrong].map(exKey)}});}
function saveExamCur(){const ex=exam;if(!ex||ex.done)return;
  setCur({type:'exam',at:Date.now(),title:vname(ex),done:Object.keys(ex.a).length,total:ex.list.length,ex:{v:ex.v,title:ex.title||null,subj:ex.subj||null,subs:ex.subs,list:ex.list.map(itemDesc),i:ex.i,a:ex.a,h:ex.h||{},el:Date.now()-ex.start}});}
function resumeCur(){const c=S_CUR;if(!c)return;
  if(c.type==='exam'){const e=c.ex;exam={v:e.v,title:e.title||undefined,subj:e.subj||undefined,subs:e.subs,list:e.list.map(itemFrom).filter(Boolean),i:e.i,a:e.a||{},h:e.h||{},start:Date.now()-e.el,done:false};tab='test';renderTabs();renderExam();window.scrollTo(0,0);return;}
  const s=c.L,queue=s.queue.map(itemFrom).filter(Boolean),items=s.items?s.items.map(itemFrom).filter(Boolean):null;
  L=Object.assign({},s,{queue,items,start:Date.now()-s.el,firstWrong:new Set(queue.filter(o=>(s.fw||[]).includes(exKey(o)))),sel:null,checked:false,lastText:null});
  inLesson(true);renderItem();}
function resumeCard(){const c=S_CUR;if(!c)return'';
  return`<div class="card resume"><div class="row" style="gap:12px;flex-wrap:nowrap">${mascot('happy')}<div><b>Продолжим${NAME()?', '+esc(NAME()):''}?</b><br><span class="small muted">Не закончено: «${esc(c.title)}» — ${c.type==='exam'?'отвечено':'решено'} ${c.done} из ${c.total}.</span></div></div>
   <div class="grid2"><button class="btn" id="cur-go">Продолжить</button><button class="btn ghost" id="cur-x">Начать заново</button></div></div>`}
function bindResume(){const g=$('#cur-go');if(!g)return;g.onclick=resumeCur;$('#cur-x').onclick=()=>{setCur(null);exam=null;go(tab)};}
function addHist(h){S.hist=S.hist||[];S.hist.push(Object.assign({id:DEV+'-'+Date.now(),t:Date.now()},h));if(S.hist.length>400)S.hist=S.hist.slice(-400);}
function countQ(n){S.dq=S.dq||{};const k=today();S.dq[k]=(S.dq[k]||0)+n;}
const KIND={topic:'Урок',test:'Тест',err:'Ошибки',exam:'Тест · как на МОДО'};
let histAll=false;
function histHTML(){
  const h=(S.hist||[]).slice().reverse();
  if(!h.length)return`<div class="card"><div class="eyebrow">История занятий</div><p class="muted small">Здесь появится каждый пройденный урок и тест: дата, результат и время.</p></div>`;
  const by=new Map();h.forEach(x=>{const d=new Date(x.t),k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(!by.has(k))by.set(k,{d,items:[]});by.get(k).items.push(x)});
  const days=[...by.values()],show=histAll?days:days.slice(0,7);
  return`<div class="card"><div class="eyebrow">История занятий</div>${show.map(g=>{const sec=g.items.reduce((s,x)=>s+(x.sec||0),0),q=g.items.reduce((s,x)=>s+(x.n||0),0);
    return`<div class="hday"><div class="row" style="justify-content:space-between"><b>${g.d.toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'long'})}</b><span class="small muted">${q} ${plural(q,'задание','задания','заданий')} · ${Math.max(1,Math.round(sec/60))} мин</span></div>
    ${g.items.map(x=>{const r=x.n?x.ok/x.n:0,cls=r>=.9?'g':r>=.6?'m':'b';return`<div class="hrow"><span class="ht">${String(new Date(x.t).getHours()).padStart(2,'0')}:${String(new Date(x.t).getMinutes()).padStart(2,'0')}</span><span class="hn ${x.s?'s-'+x.s:''}"><span class="small muted">${KIND[x.k]||'Занятие'}${x.early?' · не закончен':''}</span><br>${esc(x.title)}</span><span class="hs ${cls}">${x.ok}/${x.n}</span></div>`}).join('')}</div>`}).join('')}
    ${days.length>7?`<button class="btn ghost" id="h-all">${histAll?'Свернуть':'Показать всю историю'}</button>`:''}</div>`;
}

/* ---------- data ---------- */
let D=[],ALL=[],BY={};
const qid=(v,s,n)=>v+'-'+s+'-'+n;
async function load(){
  const r=await fetch('data.json');D=await r.json();
  D.forEach(V=>SK.forEach(s=>V[s].qs.forEach(q=>{
    const o={v:V.v,s,q,id:qid(V.v,s,q.n),topic:topicOf(s,q)};
    o.texts=s==='read'?(q.text==='both'?V.read.texts:V.read.texts.filter(t=>t.n===q.text)):[];
    ALL.push(o);BY[o.id]=o;
  })));
}
const notOk=o=>!S.ans[o.id]||!S.ans[o.id].ok;
const mistakes=()=>ALL.filter(o=>S.ans[o.id]&&!S.ans[o.id].ok);

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const plural=SH.plural;
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const F=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const U=(n,u)=>F(n)+(u?' '+u:'');

/* ---------- math generator: fresh numbers every time ---------- */
function mk(i,q,correct,wrong,why,fill,extra){
  const c=String(correct),set=[];
  const okv=s=>s!==c&&!set.includes(s)&&!/^-|\s-|^0(\s|$)|NaN|Infinity|undefined/.test(s);
  wrong.forEach(w=>{const s=String(w);if(okv(s))set.push(s)});
  for(let k=1;set.length<3&&k<60;k++){const s=String(fill(k));if(okv(s))set.push(s)}
  const all=shuffle([c,...set.slice(0,3)]),L=['A','B','C','D'],opts={};all.forEach((x,j)=>opts[L[j]]=x);
  return{gen:true,s:'math',topic:String(i),id:null,texts:[],q:{n:i+1,q,extra:extra||[],opts,a:L[all.indexOf(c)],why}};
}
const INK='#1A1D2E',BLUE='#2F6BEA',LIGHT='#E2EAFE';
function svgStar(cx,cy,r,fill){let p='';for(let k=0;k<10;k++){const a=Math.PI/5*k-Math.PI/2,rr=k%2?r*.45:r;p+=(cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1)+' '}return`<polygon points="${p}" fill="${fill}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`}
const G=[
 ()=>{let d;do{d=shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,6)}while(d[0]===0);
  const num=d.join(''),at=p=>num[5-p],names=['единиц','десятков','сотен','единиц тысяч','десятков тысяч','сотен тысяч'],sh=['единицы','десятки','сотни','единицы тысяч','десятки тысяч','сотни тысяч'];
  const pos=R(1,4),c=at(pos);let steps=[];for(let p=0;p<=pos;p++)steps.push(at(p)+' — '+sh[p]);
  return mk(0,`Какая цифра стоит в разряде ${names[pos]} в числе ${F(+num)}?`,c,[num[pos],at(pos+1),at(pos-1)],`Считаем справа налево: ${steps.join(', ')}. Ответ: ${c}.`,k=>(+c+k)%10)},
 ()=>{const to=pick([10,100,1000]);let n=to===1000?R(10000,99999):R(1000,9999);if(n%to===0)n+=R(1,to-1);
  const lo=Math.floor(n/to)*to,hi=lo+to,r=n-lo>=to/2?hi:lo,dig=Math.floor(n/(to/10))%10;
  const nm={10:'десятков',100:'сотен',1000:'тысяч'}[to],lk={10:'единиц',100:'десятков',1000:'сотен'}[to];
  return mk(1,`Округли число ${F(n)} до ${nm}.`,F(r),[F(r===lo?hi:lo),F(Math.round(n/(to*10))*to*10),F(to===10?n:Math.round(n/(to/10))*(to/10))],`Округляем до ${nm} — смотрим на цифру ${lk}: это ${dig}. ${dig>=5?'5–9 → округляем вверх':'0–4 → округляем вниз'}. Ответ: ${F(r)}.`,k=>F(r+k*to))},
 ()=>{const t=R(0,3);let a,b,c,e,v,w,st;
  if(t===0){a=R(2,20);b=R(2,9);c=R(2,9);e=`${a} + ${b} · ${c}`;v=a+b*c;w=(a+b)*c;st=`${b} · ${c} = ${b*c}, потом ${a} + ${b*c} = ${v}`}
  else if(t===1){b=R(2,9);c=R(2,9);a=b*c+R(1,30);e=`${a} − ${b} · ${c}`;v=a-b*c;w=(a-b)*c;st=`${b} · ${c} = ${b*c}, потом ${a} − ${b*c} = ${v}`}
  else if(t===2){a=R(2,15);b=R(2,15);c=R(2,6);e=`(${a} + ${b}) · ${c}`;v=(a+b)*c;w=a+b*c;st=`сначала скобки: ${a} + ${b} = ${a+b}, потом ${a+b} · ${c} = ${v}`}
  else{c=R(2,9);b=c*R(2,9);a=R(2,40);e=`${a} + ${b} : ${c}`;v=a+b/c;w=(a+b)%c===0?(a+b)/c:v+c;st=`${b} : ${c} = ${b/c}, потом ${a} + ${b/c} = ${v}`}
  return mk(2,`Найди значение выражения: ${e}`,v,[w,v+10,v-1],`Сначала скобки, потом умножение и деление, потом сложение и вычитание: ${st}.`,k=>v+k*2)},
 ()=>{const T=pick([{b:'кг',s:'г',f:1000,m:999},{b:'м',s:'см',f:100,m:99},{b:'км',s:'м',f:1000,m:999},{b:'ч',s:'мин',f:60,m:59},{b:'т',s:'кг',f:1000,m:999}]);
  const x=R(2,9),y=T.m>=100?pick([R(5,95),R(105,T.m)]):R(5,T.m),v=x*T.f+y;
  return mk(3,`Вырази в ${T.s === 'мин' ? 'минутах' : T.s==='г'?'граммах':T.s==='см'?'сантиметрах':T.s==='м'?'метрах':'килограммах'}: ${x} ${T.b} ${y} ${T.s}`,U(v,T.s),[U(+(String(x)+String(y)),T.s),U(x*(T.f===60?100:T.f/10)+y,T.s),U(x+y,T.s)],`1 ${T.b} = ${T.f} ${T.s}. ${x} · ${T.f} = ${x*T.f}; ${x*T.f} + ${y} = ${v} ${T.s}.`,k=>U(v+k*10,T.s))},
 ()=>{const n=R(3,10),k=R(1,n-1),w=280/n;let r='';const ord=shuffle([...Array(n).keys()]).slice(0,k);
  for(let i=0;i<n;i++)r+=`<rect x="${10+i*w}" y="10" width="${w}" height="50" fill="${ord.includes(i)?BLUE:'#fff'}" stroke="${INK}" stroke-width="2"/>`;
  const svg=`<svg viewBox="0 0 300 70" role="img" aria-label="Полоска из ${n} частей">${r}</svg>`;
  return mk(4,'Какая часть полоски закрашена?',`${k}/${n}`,[`${k}/${n-k}`,`${n-k}/${n}`,`${n}/${k}`],`Всего ${n} равных частей — это знаменатель (пишем внизу). Закрашено ${k} — это числитель (вверху). Ответ: ${k}/${n}.`,j=>`${k}/${n+j}`,[{svg}])},
 ()=>{const t=R(0,3);let e,x,w,why;
  if(t===0){const a=R(2,9);x=R(2,12);const b=a*x;e=`x · ${a} = ${b}`;w=[b*a,b-a,b+a];why=`Неизвестный множитель: ${b} : ${a} = ${x}. Проверка: ${x} · ${a} = ${b}.`}
  else if(t===1){const a=R(10,90);x=R(10,90);const b=a+x;e=`x + ${a} = ${b}`;w=[b+a,x+10,x-1];why=`Неизвестное слагаемое: ${b} − ${a} = ${x}. Проверка: ${x} + ${a} = ${b}.`}
  else if(t===2){const a=R(10,60);x=a+R(10,80);const b=x-a;e=`x − ${a} = ${b}`;w=[b-a,a,x+10];why=`Неизвестное уменьшаемое: ${b} + ${a} = ${x}. Проверка: ${x} − ${a} = ${b}.`}
  else{const a=R(2,9);x=R(2,9);const b=a*x;e=`${b} : x = ${a}`;w=[b*a,b-a,x+1];why=`Неизвестный делитель: ${b} : ${a} = ${x}. Проверка: ${b} : ${x} = ${a}.`}
  return mk(5,`Реши уравнение: ${e}. Чему равен x?`,x,w,why,k=>x+k)},
 ()=>{const a=R(4,15);let b=R(2,12);if(a===b)b++;if(a*b===(a+b)*2)b++;const P=(a+b)*2,Sq=a*b;
  const C=pick([{w:'P',t:`Огород прямоугольной формы длиной ${a} м и шириной ${b} м обносят забором. Сколько метров забора нужно?`},{w:'P',t:`Комната длиной ${a} м и шириной ${b} м. Вдоль всех стен прибивают плинтус. Какой длины нужен плинтус?`},{w:'S',t:`Клумба прямоугольной формы: длина ${a} м, ширина ${b} м. Какую площадь засеют цветами?`},{w:'S',t:`Пол в комнате длиной ${a} м и шириной ${b} м покрывают ковром. Какова площадь пола?`}]);
  return C.w==='P'?mk(6,C.t,U(P,'м'),[U(Sq,'м'),U(a+b,'м'),U(a*2+b,'м')],`Забор и плинтус идут по краю — это периметр: P = (${a} + ${b}) · 2 = ${P} м.`,k=>U(P+k*2,'м'))
   :mk(6,C.t,U(Sq,'м²'),[U(P,'м²'),U(a+b,'м²'),U(Sq*2,'м²')],`Засеять или покрыть — значит найти площадь: S = ${a} · ${b} = ${Sq} м².`,k=>U(Sq+k*a,'м²'))},
 ()=>{const it=pick([['тетрадь','тетради','тетрадей'],['альбом','альбома','альбомов'],['ручка','ручки','ручек'],['книга','книги','книг'],['мяч','мяча','мячей'],['пенал','пенала','пеналов']]);
  const p=R(4,60)*5,c=R(2,9);
  return mk(7,`Цена: ${it[0]} — ${p} тг. Сколько тенге нужно заплатить за ${c} ${plural(c,it[0],it[1],it[2])}?`,U(p*c,'тг'),[U(p+c,'тг'),U(p*(c-1),'тг'),U(p*(c+1),'тг')],`Стоимость = цена · количество: ${p} · ${c} = ${F(p*c)} тг.`,k=>U(p*c+k*5,'тг'))},
 ()=>{const h=R(8,16),m=R(1,11)*5,dur=R(4,19)*5,st=h*60+m,en=st+dur;
  const f=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'),num=t=>Math.floor(t/60)*100+t%60;
  const C=pick([`Урок рисования начался в ${f(st)} и закончился в ${f(en)}. Сколько минут он длился?`,`Автобус отправился в ${f(st)} и прибыл в ${f(en)}. Сколько минут он был в пути?`,`Фильм начался в ${f(st)} и закончился в ${f(en)}. Сколько минут шёл фильм?`]);
  const nh=(Math.floor(st/60)+1)*60;
  const why=en>nh?`От ${f(st)} до ${f(nh)} — ${nh-st} мин, от ${f(nh)} до ${f(en)} — ${en-nh} мин. Всего ${nh-st} + ${en-nh} = ${dur} мин.`:`Считаем минуты от ${f(st)} до ${f(en)}: ${dur} мин.`;
  return mk(8,C,U(dur,'мин'),[U(num(en)-num(st),'мин'),U(dur+10,'мин'),U(dur-5,'мин')],why+' Помни: в часе 60 минут, а не 100.',k=>U(dur+k*5,'мин'))},
 ()=>{const W=R(6,14),H=R(5,10),cw=R(2,W-3),ch=R(2,H-2),s=Math.min(220/W,150/H),px=W*s,py=H*s,cx=cw*s,cy=ch*s,ox=46,oy=30;
  const svg=`<svg viewBox="0 0 ${px+110} ${py+70}" role="img" aria-label="Фигура с вырезом"><polygon points="${ox},${oy} ${ox+px-cx},${oy} ${ox+px-cx},${oy+cy} ${ox+px},${oy+cy} ${ox+px},${oy+py} ${ox},${oy+py}" fill="${LIGHT}" stroke="${INK}" stroke-width="2.5"/><polyline points="${ox+px-cx},${oy} ${ox+px},${oy} ${ox+px},${oy+cy}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${ox+px/2}" y="${oy+py+24}" text-anchor="middle" font-size="16" fill="${INK}" font-family="sans-serif">${W} м</text><text x="${ox-8}" y="${oy+py/2+5}" text-anchor="end" font-size="16" fill="${INK}" font-family="sans-serif">${H} м</text><text x="${ox+px-cx/2}" y="${oy-8}" text-anchor="middle" font-size="16" fill="${INK}" font-family="sans-serif">${cw} м</text><text x="${ox+px+8}" y="${oy+cy/2+5}" font-size="16" fill="${INK}" font-family="sans-serif">${ch} м</text></svg>`;
  const res=W*H-cw*ch;
  return mk(9,'Из прямоугольного участка вырезали угол (пунктир — вырезанная часть). Найди площадь оставшейся фигуры.',U(res,'м²'),[U(W*H,'м²'),U(W*H+cw*ch,'м²'),U((W-cw)*(H-ch),'м²')],`Большой прямоугольник: ${W} · ${H} = ${W*H} м². Вырез: ${cw} · ${ch} = ${cw*ch} м². Осталось: ${W*H} − ${cw*ch} = ${res} м².`,k=>U(res+k*2,'м²'),[{svg}])},
 ()=>{const a=R(2,9),b=R(2,9),c=R(2,9),u=pick(['см','дм']),v=a*b*c;
  const t=u==='см'?`Коробка: длина ${a} см, ширина ${b} см, высота ${c} см. Найди её объём.`:`Аквариум: длина ${a} дм, ширина ${b} дм, высота ${c} дм. Каков его объём?`;
  return mk(10,t,U(v,u+'³'),[U(a*b,u+'³'),U(a+b+c,u+'³'),U(a*b+c,u+'³')],`V = длина · ширина · высота: ${a} · ${b} = ${a*b}; ${a*b} · ${c} = ${v} ${u}³.`,k=>U(v+k*a,u+'³'))},
 ()=>{const rows=['А','Б','В','Г'],r=R(0,3),c=R(0,4),cs=44,ox=40,oy=34;let g='';
  for(let i=0;i<4;i++)g+=`<text x="${ox-14}" y="${oy+i*cs+cs/2+6}" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}" font-family="sans-serif">${rows[i]}</text>`;
  for(let j=0;j<5;j++)g+=`<text x="${ox+j*cs+cs/2}" y="${oy-10}" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}" font-family="sans-serif">${j+1}</text>`;
  for(let i=0;i<4;i++)for(let j=0;j<5;j++)g+=`<rect x="${ox+j*cs}" y="${oy+i*cs}" width="${cs}" height="${cs}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
  g+=svgStar(ox+c*cs+cs/2,oy+r*cs+cs/2,16,'#F2A900');
  let r2,c2;do{r2=R(0,3);c2=R(0,4)}while(r2===r&&c2===c);g+=`<circle cx="${ox+c2*cs+cs/2}" cy="${oy+r2*cs+cs/2}" r="12" fill="${BLUE}"/>`;
  const svg=`<svg viewBox="0 0 ${ox+5*cs+10} ${oy+4*cs+10}" role="img" aria-label="Клетчатое поле">${g}</svg>`;
  const ans=rows[r]+(c+1);
  return mk(11,'В какой клетке находится звезда? Сначала строка (буква), потом столбец (число).',ans,[rows[r]+((c+1)%5+1),rows[(r+1)%4]+(c+1),rows[c%4]+(r+1)],`Строка слева — ${rows[r]}, столбец сверху — ${c+1}. Ответ: ${ans}. Синий круг — не звезда, его не путаем.`,k=>rows[(r+k)%4]+((c+k)%5+1),[{svg}])},
 ()=>{const d=pick([2,3,4,5,6,8,10]),k=R(1,d-1),N=d*R(3,12),one=N/d,part=one*k,rest=N-part,ask=pick(['used','left']);
  const C=pick([['В пачке',`листов бумаги`,'Использовали','пачки','листов'],['В корзине',`яблок`,'Съели','корзины','яблок'],['В книге',`страниц`,'Прочитали','книги','страниц']]);
  const q=`${C[0]} ${N} ${C[1]}. ${C[2]} ${k}/${d} ${C[3]}. Сколько ${C[4]} ${ask==='used'?C[2].toLowerCase():'осталось'}?`;
  const c=ask==='used'?part:rest;
  return mk(12,q,c,[ask==='used'?rest:part,one,N-one],`${N} : ${d} = ${one} — это 1/${d}. ${k}/${d} — это ${one} · ${k} = ${part}.`+(ask==='left'?` Осталось: ${N} − ${part} = ${rest}.`:''),j=>c+j)},
 ()=>{const t=R(0,2);let terms=[],nx,w,why;
  if(t===0){const s=R(1,30),st=R(2,12);for(let i=0;i<4;i++)terms.push(s+i*st);const l=terms[3];nx=l+st;w=[nx+1,l+2*st,nx-2];why=`Каждое число больше предыдущего на ${st}: ${l} + ${st} = ${nx}.`}
  else if(t===1){const s=R(60,120),st=R(3,9);for(let i=0;i<4;i++)terms.push(s-i*st);const l=terms[3];nx=l-st;w=[l+st,nx-1,l-2*st];why=`Каждое число меньше предыдущего на ${st}: ${l} − ${st} = ${nx}.`}
  else{const s=R(1,6);for(let i=0;i<4;i++)terms.push(s*2**i);const l=terms[3];nx=l*2;w=[l+(l-terms[2]),nx+2,nx-4];why=`Каждое число в 2 раза больше предыдущего: ${l} · 2 = ${nx}.`}
  return mk(13,`Продолжи ряд: ${terms.join(', ')}, … Какое число следующее?`,nx,w,why,k=>nx+k)},
 ()=>{const days=['Пн','Вт','Ср','Чт','Пт'],full=['понедельник','вторник','среду','четверг','пятницу'];let vals;do{vals=days.map(()=>R(2,20))}while(new Set(vals).size<4);
  const H=180,ox=36,oy=16,bw=34,gap=20,sc=(H-oy-30)/20;let g='';
  for(let y=0;y<=20;y+=5){const yy=H-30-y*sc;g+=`<line x1="${ox}" x2="${ox+5*(bw+gap)}" y1="${yy}" y2="${yy}" stroke="#C9CEDD" stroke-width="1"/><text x="${ox-6}" y="${yy+4}" text-anchor="end" font-size="12" fill="${INK}" font-family="sans-serif">${y}</text>`}
  vals.forEach((v,i)=>{const x=ox+gap/2+i*(bw+gap),h=v*sc;g+=`<rect x="${x}" y="${H-30-h}" width="${bw}" height="${h}" fill="${BLUE}" rx="3"/><text x="${x+bw/2}" y="${H-34-h}" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}" font-family="sans-serif">${v}</text><text x="${x+bw/2}" y="${H-12}" text-anchor="middle" font-size="13" fill="${INK}" font-family="sans-serif">${days[i]}</text>`});
  const svg=`<svg viewBox="0 0 ${ox+5*(bw+gap)+8} ${H}" role="img" aria-label="Столбчатая диаграмма">${g}</svg>`;
  let X,Y;do{X=R(0,4);Y=R(0,4)}while(X===Y||vals[X]===vals[Y]);if(vals[X]<vals[Y])[X,Y]=[Y,X];
  const diff=vals[X]-vals[Y],sum=vals[X]+vals[Y];
  return pick([0,1])?mk(14,`На диаграмме — сколько книг брали в библиотеке каждый день. На сколько больше книг взяли в ${full[X]}, чем в ${full[Y]}?`,diff,[sum,vals[X],vals[Y]],`«На сколько больше» — вычитаем: ${vals[X]} − ${vals[Y]} = ${diff}.`,k=>diff+k,[{svg}])
   :mk(14,`На диаграмме — сколько книг брали в библиотеке каждый день. Сколько всего книг взяли в ${full[X]} и ${full[Y]}?`,sum,[diff,vals[X],sum+5],`«Сколько всего» — складываем: ${vals[X]} + ${vals[Y]} = ${sum}.`,k=>sum+k,[{svg}])},
 ()=>{const W=pick([{who:'Два пешехода',vb:'вышли',a:3,b:6,st:1,o1:'одного',o2:'другого'},{who:'Два велосипедиста',vb:'выехали',a:10,b:18,st:1,o1:'одного',o2:'другого'},{who:'Две машины',vb:'выехали',a:10,b:18,st:5,o1:'одной',o2:'другой'}]);
  const v1=R(W.a,W.b)*W.st,v2=R(W.a,W.b)*W.st,t=R(2,5),V=v1+v2,Dd=V*t;
  if(pick([0,1]))return mk(15,`${W.who} одновременно ${W.vb} из одного места в противоположных направлениях. Скорость ${W.o1} — ${v1} км/ч, ${W.o2} — ${v2} км/ч. Какое расстояние будет между ними через ${t} ч?`,U(Dd,'км'),[U(Math.abs(v1-v2)*t,'км'),U(v1*t,'км'),U(V+t,'км')],`Едут в разные стороны — скорости складываем: ${v1} + ${v2} = ${V} км/ч. За ${t} ч: ${V} · ${t} = ${Dd} км.`,k=>U(Dd+k*V,'км'));
  return mk(15,`Расстояние между сёлами ${Dd} км. ${W.who} одновременно ${W.vb} навстречу друг другу: скорость ${W.o1} — ${v1} км/ч, ${W.o2} — ${v2} км/ч. Через сколько часов они встретятся?`,U(t,'ч'),[U(t*2,'ч'),U(t+1,'ч'),U(Dd%v1===0?Dd/v1:t+2,'ч')],`Едут навстречу — скорости складываем: ${v1} + ${v2} = ${V} км/ч. Время: ${Dd} : ${V} = ${t} ч.`,k=>U(t+k+2,'ч'))},
 ()=>{const p1=R(5,40)*5,a=R(2,4),p2=R(5,30)*5,b=R(1,3),tot=a*p1+b*p2,bill=[1000,2000,5000,10000].find(x=>x>tot),ch=bill-tot;
  const it=pick([['йогурт','хлеб'],['тетрадь','карандаш'],['сок','булочка'],['блокнот','ластик']]);
  return mk(16,`Покупка: ${it[0]} — ${a} шт. по ${p1} тг, ${it[1]} — ${b} шт. по ${p2} тг. Заплатили купюрой ${F(bill)} тг. Сколько сдачи?`,U(ch,'тг'),[U(tot,'тг'),U(bill-a*p1,'тг'),U(ch+p2,'тг')],`${a} · ${p1} = ${a*p1}; ${b} · ${p2} = ${b*p2}; ${a*p1} + ${b*p2} = ${tot} тг. Сдача: ${F(bill)} − ${F(tot)} = ${F(ch)} тг.`,k=>U(ch+k*5,'тг'))},
 ()=>{const r1=R(2,9),r2=R(2,9),t=R(2,6),Wk=(r1+r2)*t,dt=n=>plural(n,'деталь','детали','деталей');
  return mk(17,`Один мастер делает ${r1} ${dt(r1)} в час, другой — ${r2} ${dt(r2)} в час. За сколько часов они вместе сделают ${Wk} ${dt(Wk)}?`,U(t,'ч'),[U(Wk%r1===0?Wk/r1:t+2,'ч'),U(t*2,'ч'),U(t+1,'ч')],`Вместе за час: ${r1} + ${r2} = ${r1+r2}. Время: ${Wk} : ${r1+r2} = ${t} ч.`,k=>U(t+k+2,'ч'))},
 ()=>{const m=R(2,6),n=R(2,5),C=pick([[`Супов на выбор: ${m}, вторых блюд: ${n}. Сколько разных обедов «суп + второе» можно составить?`,'суп','второе'],[`Футболок: ${m}, шорт: ${n}. Сколько разных комплектов «футболка + шорты» можно составить?`,'футболку','шорты'],[`Есть ${m} цвета шарика и ${n} цвета ленточки. Сколько разных пар «шарик + ленточка»?`,'шарик','ленточку']]);
  return mk(18,C[0],m*n,[m+n,m*n-1,m*n+m],`Каждый из ${m} вариантов первой группы сочетается с каждым из ${n} вариантов второй — умножаем: ${m} · ${n} = ${m*n}. Сложение (${m} + ${n}) — ловушка.`,k=>m*n+k)},
 ()=>{const p=R(4,12),N=p*R(2,8)+R(1,p-1),pk=Math.ceil(N/p),left=pk*p-N,r=N%p,ask=pick(['packs','left']);
  const base=`Для праздника нужно ${N} шариков. В одной упаковке ${p} шариков.`;
  const why=`${pk-1} · ${p} = ${(pk-1)*p} — не хватит. ${pk} · ${p} = ${pk*p} — хватит.`;
  return ask==='packs'?mk(19,base+' Какое наименьшее число упаковок нужно купить?',pk,[pk-1,pk+1,r],why+` Значит, ${pk} упаковок.`,k=>pk+k+1)
   :mk(19,base+' Купили столько упаковок, чтобы хватило. Сколько шариков останется лишними?',left,[r,pk,left+1],why+` Лишних: ${pk*p} − ${N} = ${left}.`,k=>left+k+1)}
];
const genItem=i=>G[i]();

/* ---------- sound & confetti ---------- */
let AC=null;
function tone(seq){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t0=AC.currentTime;seq.forEach(([f,d,st])=>{const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t0+st);g.gain.exponentialRampToValueAtTime(.18,t0+st+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+st+d);o.connect(g).connect(AC.destination);o.start(t0+st);o.stop(t0+st+d+.05)})}catch(e){}}
const sOk=()=>tone([[660,.12,0],[990,.2,.1]]),sBad=()=>tone([[220,.25,0],[180,.3,.12]]),sWin=()=>tone([[523,.15,0],[659,.15,.12],[784,.15,.24],[1047,.4,.36]]);
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=$('#confetti');c.hidden=false;const x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight;
  const cols=['#F2A900','#2F6BEA','#E4572E','#14925F','#8F86FF','#FF7FA8'];const P=Array.from({length:140},()=>({x:Math.random()*W,y:-20-Math.random()*H*.5,vx:(Math.random()-.5)*3,vy:2+Math.random()*3,r:Math.random()*6,s:4+Math.random()*5,c:pick(cols)}));
  let f=0;(function step(){x.clearRect(0,0,W,H);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.04;p.r+=.1;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++f<170)requestAnimationFrame(step);else{x.clearRect(0,0,W,H);c.hidden=true}})();}

/* ---------- персонаж: Руру из общей оболочки ---------- */
// Руру вместо своего персонажа (решение 03.12: никаких отдельных персонажей): happy → радость, sad → «ой», wow → удивление
function mascot(mood,size){return SH.ruru({size:size||'sm',mood:{happy:'happy',sad:'oops',wow:'surprised'}[mood]||'idle'})}

/* ---------- icons ---------- */
const I={
 path:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/></svg>',
 test:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8l1.5 1.5L13 7M9 14h6M9 17h4"/></svg>',
 err:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 9 9"/><path d="M21 3v6h-6"/><path d="M21 9a9 9 0 0 0-3-4"/><path d="M12 8v5l3 2"/></svg>',
 me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
 fire:'<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="currentColor"/><path d="M12 13c1.5 1.5 3 2.5 3 4.5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-4.5z" fill="#FFD36B"/></svg>',
 gem:'<svg viewBox="0 0 24 24"><path d="M7 3h10l4 6-9 12L3 9z" fill="currentColor"/><path d="M3 9h18M12 21 8 9l4-6 4 6z" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" fill="none" stroke-linejoin="round"/></svg>',
 star:c=>`<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z" fill="${c}" stroke="${c}" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 bulb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>',
 cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5a4 4 0 0 1 0 8.5z"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>'
};
function goalRing(){const x=S.days[today()]||0,p=Math.min(1,x/S.goal),C=2*Math.PI*14;
  return`<span class="goalring"><svg viewBox="0 0 34 34"><circle cx="17" cy="17" r="14" fill="none" stroke="var(--soft)" stroke-width="5"/><circle cx="17" cy="17" r="14" fill="none" stroke="var(--ok)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C*p} ${C}" transform="rotate(-90 17 17)"/></svg><span>${Math.min(x,S.goal)}/${S.goal} XP<br><span class="muted" style="font-weight:700">цель дня</span></span></span>`}
// фишки в шапке (как в других темах): серия дней и опыт; цель дня — в карточке темы
function statsBar(){const st=streak(),done=(S.days[today()]||0)>0;
  return`<div class="chips"><span class="chip fire ${done?'':'off'}" title="Дней подряд">${SH.I.fire}${st}<small>${plural(st,'день','дня','дней')}</small></span><span class="chip gold" title="Очки опыта">${I.gem}${F(S.xp)}<small>XP</small></span></div>`}

/* ---------- badges ---------- */
const allStars=(s,n)=>UNITS.filter(u=>u.s===s).every(u=>u.t.every(t=>starsOf(s,t)>=n));
const BADGES=[
 {id:'first',ic:'1',c:'#2F6BEA',name:'Первый урок',d:'Пройди любой урок',ok:()=>S.lessons>=1},
 {id:'perfect',ic:'✓',c:'#14925F',name:'Без ошибок',d:'Урок без единой ошибки',ok:()=>S.perfect>=1},
 {id:'s3',ic:'3',c:'#F26B1D',name:'3 дня подряд',d:'Занимайся 3 дня подряд',ok:()=>streak()>=3},
 {id:'s7',ic:'7',c:'#F26B1D',name:'Неделя',d:'7 дней подряд',ok:()=>streak()>=7},
 {id:'x100',ic:'100',c:'#F2A900',name:'100 XP',d:'Набери 100 очков',ok:()=>S.xp>=100},
 {id:'x500',ic:'500',c:'#F2A900',name:'500 XP',d:'Набери 500 очков',ok:()=>S.xp>=500},
 {id:'x1000',ic:'1K',c:'#F2A900',name:'1000 XP',d:'Набери 1000 очков',ok:()=>S.xp>=1000},
 {id:'fix10',ic:'10',c:'#8F86FF',name:'10 исправлений',d:'Исправь 10 ошибок',ok:()=>S.fixed>=10},
 {id:'star3',ic:'★',c:'#F2A900',name:'Звёздная тема',d:'3 звезды в любой теме',ok:()=>Object.values(S.stars).some(v=>v>=3)},
 {id:'read',ic:'Ч',c:'#E4572E',name:'Мир книг',d:'Все темы чтения',ok:()=>allStars('read',1)},
 {id:'math',ic:'М',c:'#2F6BEA',name:'Мир чисел',d:'Все темы математики',ok:()=>allStars('math',1)},
 {id:'sci',ic:'Е',c:'#14925F',name:'Мир природы',d:'Все темы естествознания',ok:()=>allStars('sci',1)},
 {id:'t40',ic:'40',c:'#4B3FE0',name:'40 из 50',d:'40+ баллов в тесте из 50',ok:()=>S.best50>=40},
 {id:'t45',ic:'45',c:'#4B3FE0',name:'45 из 50',d:'45+ баллов в тесте из 50',ok:()=>S.best50>=45},
 {id:'all3',ic:'♛',c:'#F2A900',name:'Кубок МОДО',d:'3 звезды во всех темах',ok:()=>SK.every(s=>allStars(s,3))}
];
const medal=(b)=>`<svg viewBox="0 0 52 52"><path d="M16 2h8l4 14h-8zM36 2h-8l-4 14h8z" fill="${b.c}" opacity=".55"/><circle cx="26" cy="31" r="18" fill="${b.c}"/><circle cx="26" cy="31" r="14" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><text x="26" y="${b.ic.length>2?36:37}" text-anchor="middle" font-size="${b.ic.length>2?12:16}" font-weight="800" fill="#fff" font-family="sans-serif">${b.ic}</text></svg>`;
function checkBadges(){const nw=BADGES.filter(b=>!S.badges[b.id]&&b.ok());nw.forEach(b=>S.badges[b.id]=today());if(nw.length){save();nw.forEach((b,i)=>setTimeout(()=>toast(b),900+i*2600))}}
function toast(b){const t=document.createElement('div');t.className='toast';t.innerHTML=medal(b)+`<span>Новая награда!<br><span class="muted">${esc(b.name)}</span></span>`;document.body.appendChild(t);setTimeout(()=>t.remove(),2400);}

/* ---------- navigation ---------- */
const TABS=[['path','Путь',I.path],['test','Тест',I.test],['err','Ошибки',I.err],['me','Я',I.me]];
let tab='path';
function renderTabs(){const m=mistakes().length;$('#tabs').innerHTML=TABS.map(([k,l,ic])=>`<button id="tab-${k}" data-tab="${k}" ${tab===k?'aria-current="page"':''}>${ic}<span>${l}</span>${k==='err'&&m?`<span class="badge">${m>99?'99+':m}</span>`:''}</button>`).join('');}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)go(b.dataset.tab)});
function go(t,arg){tab=t;inLesson(false);renderTabs();({path:renderPath,test:renderTest,err:renderErr,me:renderMe,rules:renderRules})[t](arg);window.scrollTo(0,0);}
const app=()=>$('#app');
function inLesson(on){document.body.classList.toggle('inlesson',on);$('#nav').hidden=on;if(!on)$('#checkbar').hidden=true;}

/* ---------- PATH ---------- */
function recommended(){for(const u of UNITS)for(const t of u.t)if(starsOf(u.s,t)<1)return nkey(u.s,t);
  let best=null,min=9;for(const u of UNITS)for(const t of u.t){const s=starsOf(u.s,t);if(s<min){min=s;best=nkey(u.s,t)}}return min<3?best:null}
/* Путь — как в «Часах»: переключатель разделов, шапка раздела цвета предмета, таблетки на линии. */
// короткие названия на пути (полное — в листе темы и в aria-label)
const SHORT={'Поступки и черты героя':'Поступки героя','Главная мысль и вывод':'Главная мысль','Факт, мнение, предположение':'Факт и мнение','Для чего написан текст':'Цель текста','Два текста вместе':'Два текста',
  'Разряды многозначного числа':'Разряды числа','Единицы измерения':'Единицы','Доли на рисунке':'Доли','Цена, количество, стоимость':'Цена и стоимость','Площадь сложной фигуры':'Сложная площадь','Клетки и координаты':'Координаты',
  'Столбчатая диаграмма':'Диаграмма','Задачи на движение':'Движение','Совместная работа':'Работа вместе','Сколько вариантов':'Варианты','Упаковки и остаток':'Остаток',
  'Как изучают природу':'Наблюдения','Организм человека':'Тело человека','Полезные ископаемые':'Ископаемые','Земля и её оболочки':'Оболочки Земли','Электрическая цепь':'Ток и цепь'};
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
const SUBJCLS={read:'s-ru',math:'s-ma',sci:'s-sci'};
let SEC=null; // выбранный раздел (только на экране, не сохраняется)
const secOf=key=>Math.max(0,UNITS.findIndex(u=>u.t.some(t=>nkey(u.s,t)===key)));
function curIn(u,rec){
  const own=u.t.find(t=>nkey(u.s,t)===rec);if(own!=null)return own;
  const fresh=u.t.find(t=>starsOf(u.s,t)<1);if(fresh!=null)return fresh;
  const min=Math.min(...u.t.map(t=>starsOf(u.s,t)));return min<3?u.t.find(t=>starsOf(u.s,t)===min):null;
}
function renderPath(){
  const rec=recommended();if(SEC==null)SEC=rec?secOf(rec):0;
  const u=UNITS[SEC],cur=curIn(u,rec),done=u.t.filter(t=>starsOf(u.s,t)>=1).length,dx=S.days[today()]||0;
  const tAll=UNITS.flatMap(x=>x.t.map(t=>nkey(x.s,t))),tDone=tAll.filter(k=>(S.stars[k]||0)>=1).length;
  app().innerHTML=SH.topbar(SH.backLink(SH.link('../'),'4 класс','back'),statsBar())+SH.greet({text:greet0()})+newBanner()+resumeCard()+`
  <div class="secsw scroll" role="group" aria-label="Разделы">${UNITS.map((x,i)=>`<button type="button" class="${i===SEC?'on':''}" data-sec="${i}" aria-pressed="${i===SEC}">${esc(x.title)} <span>${x.t.length}</span></button>`).join('')}</div>
  <div class="trail s-ma">
  ${SH.topicCard({subj:SUBJCLS[u.s],h:'h2',icon:SH.I.book,sub:SUBJ[u.s].name,title:esc(u.title),meta:`Пройдено ${done} из ${u.t.length} тем · цель дня ${Math.min(dx,S.goal)}/${S.goal} XP`,
    extra:`<button type="button" class="t-btn" data-rules="${u.s}">Правила</button>`})}
  <div class="path">${u.t.map((t,i)=>{const st=starsOf(u.s,t),T=topicInfo(u.s,t),isCur=t===cur,cls=isCur?'is-current':st>=1?'is-done':'is-open';
    const node=isCur?PLAY:st>=1?SH.I.ok:`<span class="nlbl">${i+1}</span>`;
    return`<button type="button" class="pstep ${cls}" id="node-${u.s}-${t}" data-lv="${u.s}-${t}" data-node="${nkey(u.s,t)}" aria-label="${esc(T.name)}: звёзд ${st} из 3">
    <span class="pnode">${node}</span><span class="pcard"><span class="p-name">${esc(SHORT[T.name]||T.name)}</span>${st?SH.starRow(st,3):''}</span></button>`}).join('')}</div>
  </div>
  <p class="pathnote">Всего пройдено ${tDone} из ${tAll.length} тем. Собери 3 звезды во всех темах — получишь награду «Кубок МОДО».</p>`;
  app().querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>nodeSheet(...b.dataset.node.split('|')));
  app().querySelectorAll('[data-rules]').forEach(b=>b.onclick=()=>go('rules',b.dataset.rules));
  app().querySelectorAll('[data-sec]').forEach(b=>b.onclick=()=>{SEC=+b.dataset.sec;const y=window.scrollY;renderPath();window.scrollTo(0,y);const n=$(`[data-sec="${SEC}"]`);if(n)n.focus({preventScroll:true})});
  const sw=$('.secsw'),on=sw.querySelector('.on');sw.scrollLeft=on.offsetLeft-sw.offsetLeft-(sw.clientWidth-on.offsetWidth)/2;
  bindResume();SH.greetBind({text:greet0},()=>renderPath());
  SH.pathWatch($('.path'));
}
const NEW_URL='';
function newBanner(){if(window.MODO_PUB||!NEW_URL)return'';return`<div class="card resume"><b>Тренажёр переехал на новый адрес</b><span class="small muted">Открывай новую версию. Чтобы перенести прогресс: вкладка «Я» → «Для родителей» → резервная копия, а на новом адресе — «Восстановить».</span><a class="btn" href="${NEW_URL}" target="_blank" rel="noopener" style="text-decoration:none;text-align:center;display:block">Открыть новую версию тренажёра</a><span class="small" style="word-break:break-all;user-select:all">${NEW_URL}</span></div>`}
const NAME=()=>SH.getName()||(S.name||'').trim();
if(!SH.getName()&&(S.name||'').trim()){SH.setName(S.name);SH.LS.set('met','1')} // имя из старого МОДО — в общее имя, знакомство не повторяем
function greet(){return(NAME()?'Привет, '+esc(NAME())+'! ':'Привет! ')+greet0()}
let nameEdit=false;
function nameChip(){
  if(nameEdit)return`<div class="row" style="flex-wrap:nowrap;margin-top:6px"><input id="nm-in2" class="nmin" maxlength="20" value="${esc(NAME())}" placeholder="Имя" style="width:10em"><button class="btn" id="nm-ok2" style="padding:10px 14px">OK</button></div>`;
  if(!NAME())return'';
  return`<button id="nm-chip" aria-label="Сменить имя" style="margin-top:6px;border:2px solid var(--line);background:var(--card,transparent);color:inherit;border-radius:999px;padding:6px 14px;font:inherit;font-weight:700;cursor:pointer">${esc(NAME())} ✎</button>`}
function bindChip(){
  const c=$('#nm-chip');if(c)c.onclick=()=>{nameEdit=true;renderPath();const i=$('#nm-in2');if(i){i.focus();i.select()}};
  const b=$('#nm-ok2');if(b){const go2=()=>{const v=$('#nm-in2').value.trim().slice(0,20);if(v){S.name=v;save()}nameEdit=false;renderPath()};b.onclick=go2;$('#nm-in2').onkeydown=e=>{if(e.key==='Enter')go2();if(e.key==='Escape'){nameEdit=false;renderPath()}}}}
function nameCard(){if(NAME())return'';return`<div class="card resume"><b>Как тебя зовут?</b><span class="small muted">Имя увидишь только ты — оно хранится в этом браузере.</span><div class="row" style="flex-wrap:nowrap"><input id="nm-in" class="nmin" maxlength="20" placeholder="Имя" autocomplete="given-name"><button class="btn" id="nm-ok" style="padding:12px 16px">Готово</button></div></div>`}
function bindName(after){const b=$('#nm-ok');if(!b)return;const go2=()=>{const v=$('#nm-in').value.trim().slice(0,20);if(!v)return;S.name=v;save();after()};b.onclick=go2;$('#nm-in').onkeydown=e=>{if(e.key==='Enter')go2()};}
function greet0(){const d=S.days[today()]||0,st=streak();
  if(!S.lessons)return'Начнём с первой темы — это быстро!';
  if(d>=S.goal)return`Цель дня выполнена! ${st>1?'Серия: '+st+' '+plural(st,'день','дня','дней')+' подряд.':''} Можно ещё урок?`;
  if(d>0)return`Ещё ${S.goal-d} XP до цели дня. Давай!`;
  return st?`Серия ${st} ${plural(st,'день','дня','дней')}! Пройди урок, чтобы её не потерять.`:'Один урок в день — и контрольная будет не страшной!';}
function nodeSheet(s,t){
  const T=topicInfo(s,t),st=starsOf(s,t),sc=document.createElement('div');sc.className='scrim';
  sc.innerHTML=`<div class="sheet s-${s}" role="dialog" aria-label="${esc(T.name)}">
    <div class="row between"><span class="chip subj">${SUBJ[s].name}</span>${SH.starRow(st,3)}</div>
    <h2>${esc(T.name)}</h2>
    <p class="muted">${st>=3?'Тема освоена! Повторение тоже даёт XP.':`Уровень ${st} из 3. Пройди урок, чтобы получить звезду.`}${s==='math'?' В уроке будут задачи с новыми числами.':''}</p>
    <button class="btn wide" id="sh-go">${st?'Урок · +XP':'Начать урок'}</button>
    <button class="btn ghost wide" id="sh-tip">Правило</button>
    <button class="btn ghost wide" id="sh-x">Закрыть</button></div>`;
  document.body.appendChild(sc);
  const close=()=>sc.remove();
  sc.onclick=e=>{if(e.target===sc)close()};$('#sh-x').onclick=close;
  $('#sh-go').onclick=()=>{close();startTopicLesson(s,t)};
  $('#sh-tip').onclick=()=>{close();showTip(s,t,false)};
}

/* ---------- RULES ---------- */
function renderRules(s){s=s||'math';
  app().innerHTML=SH.topbar('<h1 class="brand">Правила</h1>','<button type="button" class="btn ghost slim" id="r-back">Назад</button>')+`
  <div class="secsw" role="group" aria-label="Предмет">${SK.map(k=>`<button type="button" class="s-${k} ${k===s?'on':''}" data-ls="${k}" aria-pressed="${k===s}">${SUBJ[k].name}</button>`).join('')}</div>
  <div class="pick s-${s}">${topicList(s).map((t,i)=>{const T=topicInfo(s,t);return`<details class="mtopic"><summary><span class="tn">${s==='read'?i+1:+t+1}</span><span>${esc(T.name)}</span></summary>
   <div class="lesson"><div class="rule"><span class="lbl">Правило</span>${T.rule}</div><div class="ex"><span class="lbl">Пример</span>${T.ex}</div><div class="trap"><span class="lbl">Ловушка</span>${T.trap}</div><button class="btn" data-tt="${t}">Урок по теме</button></div></details>`}).join('')}</div>`;
  $('#r-back').onclick=()=>go('path');
  app().querySelectorAll('[data-ls]').forEach(b=>b.onclick=()=>renderRules(b.dataset.ls));
  app().querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>startTopicLesson(s,b.dataset.tt));
}

/* ---------- решение «как на бумажке»: вычисления в столбик ---------- */
const NUMRE='(\\d{1,3}(?:[ \\u00a0]\\d{3})+|\\d+)';
const toN=s=>+String(s).replace(/[  ]/g,'');
function findOps(text){
  const re=new RegExp(NUMRE+'\\s*([+−·×:]|-(?=\\s))\\s*'+NUMRE+'\\s*=\\s*'+NUMRE,'g'),out=[],seen=new Set();let m;
  while((m=re.exec(String(text)))){
    const a=toN(m[1]),op=m[2]==='-'?'−':m[2]==='×'?'·':m[2],b=toN(m[3]),c=toN(m[4]);
    const ok=op==='+'?a+b===c:op==='−'?a-b===c:op==='·'?a*b===c:(b>0&&a/b===c);
    const k=a+op+b;if(ok&&!seen.has(k)){seen.add(k);out.push({a,op,b,c})}
  }
  const re2=new RegExp(NUMRE+'\\s*([·×:])\\s*'+NUMRE+'(?!\\d)(?!\\s*=)','g');
  while((m=re2.exec(String(text)))){const a=toN(m[1]),op=m[2]==='×'?'·':m[2],b=toN(m[3]);if(op===':'&&(!b||a%b))continue;const c=op==='·'?a*b:a/b,k=a+op+b;if(!seen.has(k)){seen.add(k);out.push({a,op,b,c})}}
  return out;
}
const isP10=n=>/^10+$/.test(String(n));
function worthCol(o){const{a,b,c,op}=o;
  if(op==='+')return a>=10&&b>=10&&(a+b>=100||a%10+b%10>=10);
  if(op==='−')return a>=10&&b>=10&&(a>=100||a%10<b%10);
  if(op==='·')return c>=100&&!isP10(a)&&!isP10(b)&&(a>=10||b>=10);
  return a>=100||b>=10;}
function gridHTML(rows){return`<div class="colm">${rows.map(r=>`<div class="cr ${r.cls||''}">${r.cells.map(c=>`<span class="cc ${c.u?'u':''} ${c.bl?'bl':''} ${c.s?'sg':''}">${c.ch||''}</span>`).join('')}</div>`).join('')}</div>`}
function rowR(str,W,end,opt){const cells=Array.from({length:W},()=>({}));const s=String(str);for(let k=0;k<s.length;k++)cells[end-s.length+1+k].ch=s[k];
  if(opt&&opt.sign!=null){cells[opt.signAt!=null?opt.signAt:end-s.length]={ch:opt.sign,s:1}}
  if(opt&&opt.u){const from=opt.full?0:Math.max(0,end-opt.u+1),to=opt.full?W-1:end;for(let k=from;k<=to;k++)cells[k].u=1}return cells;}
function colAddSub(a,b,sub){
  const A=String(a),B=String(b),C=String(sub?a-b:a+b),W=Math.max(A.length,B.length,C.length)+1,top=Array.from({length:W},()=>({}));
  let c=0,any=false;
  for(let i=0;i<A.length;i++){const da=+A[A.length-1-i],db=+(B[B.length-1-i]||0);
    if(!sub){const s=da+db+c;c=s>=10?1:0;if(c&&W-2-i>=0){top[W-2-i].ch='1';any=true}}
    else{const s=da-c-db;c=s<0?1:0;if(c&&W-2-i>=1){top[W-2-i].ch='•';any=true}}}
  const rows=[];if(any)rows.push({cls:'carry',cells:top});
  rows.push({cells:rowR(A,W,W-1,{sign:sub?'−':'+',signAt:0})});
  rows.push({cells:rowR(B,W,W-1,{u:W})});
  rows.push({cells:rowR(C,W,W-1)});
  const note=!any?'':sub?'Точка над цифрой — заняли 1 десяток у соседа слева.':'Маленькая 1 сверху — перенос десятка в следующий разряд.';
  return{html:gridHTML(rows),note};
}
function colMul(a,b){
  let A=String(a),B=String(b);if(B.length>A.length)[A,B]=[B,A];
  const C=String(a*b),parts=[];for(let j=0;j<B.length;j++){const d=+B[B.length-1-j];if(d)parts.push({s:String(+A*d),j})}
  const W=Math.max(A.length,B.length,C.length,...parts.map(p=>p.s.length+p.j))+1,rows=[];
  rows.push({cells:rowR(A,W,W-1,{sign:'×',signAt:0})});
  rows.push({cells:rowR(B,W,W-1,{u:W})});
  if(parts.length>1){parts.forEach((p,k)=>rows.push({cells:rowR(p.s,W,W-1-p.j,k===0&&k===parts.length-1?{sign:'+',signAt:0,u:W,full:1}:k===0?{sign:'+',signAt:0}:(k===parts.length-1?{u:W,full:1}:null))}));}
  rows.push({cells:rowR(C,W,W-1)});
  const note=parts.length>1?`Умножаем ${A} на каждую цифру числа ${B}, каждую строку сдвигаем на одну клетку влево, потом складываем.`:`Умножаем ${A} на ${B}, начиная с единиц (справа).`;
  return{html:gridHTML(rows),note};
}
function colDiv(a,b){
  const D=String(a),n=D.length,L=[],trials=[];let i=0,cur=0,q='';
  while(i<n&&cur<b){cur=cur*10+ +D[i];i++}
  L.push({s:D,end:n,minus:true,first:true});const firstCur=cur;
  for(let guard=0;guard<20;guard++){
    const qd=Math.floor(cur/b),prod=qd*b;q+=qd;
    if(b>=10)trials.push(`${b} · ${qd} = ${prod}`+(qd<9?` (а ${b} · ${qd+1} = ${b*(qd+1)} — уже больше ${cur})`:''));
    L.push({s:String(prod),end:i,u:Math.max(String(cur).length,String(prod).length)});
    const rem=cur-prod;
    if(i>=n){L.push({s:String(rem),end:i});break}
    cur=rem*10+ +D[i];i++;
    while(cur<b&&i<n){q+='0';cur=cur*10+ +D[i];i++}
    if(cur<b){q+='0';L.push({s:String(cur),end:i});break}
    L.push({s:String(cur),end:i,minus:true});
  }
  const Wl=n+1,Wr=Math.max(String(b).length,q.length);
  const rows=L.map((r,ri)=>{const cells=Array.from({length:Wl},()=>({}));const s=r.s,e=r.end;
    for(let k=0;k<s.length;k++)cells[e-s.length+1+k].ch=s[k];
    if(r.minus){const at=r.first?0:e-s.length;if(at>=0)cells[at]={ch:'−',s:1}}
    if(r.u)for(let k=e-r.u+1;k<=e;k++)if(k>=1)cells[k].u=1;
    const right=Array.from({length:Wr+1},()=>({}));
    if(ri===0){right[0].bl=1;String(b).split('').forEach((ch,k)=>right[k+1].ch=ch);for(let k=0;k<=Wr;k++)right[k].u=1}
    if(ri===1){right[0].bl=1;q.split('').forEach((ch,k)=>right[k+1].ch=ch)}
    return{cells:cells.concat(right)}});
  if(rows[1]){rows[1].cells[Wl].bl=1}
  let note=`Сначала берём первое неполное делимое: ${firstCur}. Делим, умножаем, вычитаем, сносим следующую цифру.`;
  if(trials.length)note+=' Подбираем цифру: '+trials.join('; ')+'.';
  return{html:gridHTML(rows),note};
}
function colFor(o){
  const title={'+':'Складываем в столбик','−':'Вычитаем в столбик','·':'Умножаем в столбик',':':'Делим уголком'}[o.op];
  const r=o.op==='+'?colAddSub(o.a,o.b,false):o.op==='−'?colAddSub(o.a,o.b,true):o.op==='·'?colMul(o.a,o.b):colDiv(o.a,o.b);
  return`<div class="colbox"><div class="lbl">${title}: ${F(o.a)} ${o.op} ${F(o.b)} = ${F(o.c)}</div><div class="colscroll">${r.html}</div>${r.note?`<div class="small muted">${esc(r.note)}</div>`:''}</div>`;
}
function solutionHTML(o){
  const cols=findOps(o.q.why).filter(worthCol);
  return`<div class="why">${esc(o.q.why)}</div>${cols.length?`<div class="cols">${cols.map(colFor).join('')}</div>`:''}`;
}
function hintHTML(o,step){
  const T=topicInfo(o.s,o.topic);let h=`<div class="rule"><span class="lbl">С чего начать</span>${T.rule}</div>`;
  if(step>=2)h+=`<div class="sol"><span class="lbl">Решение</span>${solutionHTML(o)}</div>`;
  return h;
}

/* ---------- LESSON ENGINE ---------- */
let L=null;
function showTip(s,t,thenStart){
  const T=topicInfo(s,t);inLesson(true);$('#checkbar').hidden=true;
  app().innerHTML=`<div class="ltop"><button type="button" class="iconbtn cbtn" id="tp-x" aria-label="Закрыть">${SH.I.x}</button><span class="lsubj">${SUBJ[s].name}</span></div>
  <div class="tip s-${s}"><div class="mascotline">${mascot('happy')}<div class="bubble">${thenStart?'Новая тема! Сначала короткое правило.':'Вот правило этой темы.'}</div></div>
   <h1>${esc(T.name)}</h1>
   <div class="rule"><span class="lbl">Правило</span>${T.rule}</div><div class="ex"><span class="lbl">Пример</span>${T.ex}</div><div class="trap"><span class="lbl">Ловушка</span>${T.trap}</div>
   <button class="btn wide" id="tp-go">${thenStart?'Понятно, начинаем!':'Начать урок'}</button></div>`;
  $('#tp-x').onclick=()=>go('path');
  $('#tp-go').onclick=()=>{S.tips[nkey(s,t)]=1;save();if(thenStart)runLesson(L);else startTopicLesson(s,t)};
}
function buildTopicItems(s,t){
  const bank=ALL.filter(o=>o.s===s&&o.topic===t),fresh=shuffle(bank.filter(notOk)),done=shuffle(bank.filter(o=>!notOk(o)));
  if(s==='math'){const it=fresh.slice(0,3);while(it.length<6)it.push(genItem(+t));return shuffle(it);}
  const n=s==='read'?5:6;let it=fresh.slice(0,n);if(it.length<n)it=it.concat(done.slice(0,n-it.length));
  if(s==='read')it.sort((a,b)=>a.v-b.v||String(a.q.text).localeCompare(String(b.q.text))||a.q.n-b.q.n);
  return it;
}
function startTopicLesson(s,t){
  SEC=secOf(nkey(s,t));
  L={kind:'topic',s,t,title:topicInfo(s,t).name,queue:buildTopicItems(s,t),requeue:true};
  if(!S.tips[nkey(s,t)])showTip(s,t,true);else runLesson(L);
}
function startList(list,opt){L=Object.assign({queue:list,requeue:true},opt);runLesson(L);}
function runLesson(l){
  track('modo-test-start/'+scopeL(l));
  l.total=l.queue.length;l.done=0;l.xp=0;l.combo=0;l.maxCombo=0;l.wrong=0;l.firstWrong=new Set();l.start=Date.now();l.sel=null;l.checked=false;l.results=[];
  inLesson(true);renderItem();
}
function qBody(o,open=true){
  const q=o.q;let h='';
  o.texts.forEach((t,k)=>{h+=`<details class="passage" ${k===0&&open?'open':''}><summary>Текст ${t.n}. ${esc(t.title)}${open?'':' — нажми, чтобы перечитать'}</summary><div class="ptext">${t.paras.map(p=>`<p>${esc(p)}</p>`).join('')}</div></details>`});
  if(q.text==='both')h+=`<p class="small muted"><b>Ответь по двум текстам.</b></p>`;
  h+=`<p class="qtext">${esc(q.q)}</p>`;
  q.extra.forEach(e=>{
    if(e.svg)h+=`<div class="fig">${e.svg}</div>`;
    else if(e.img)h+=`<div class="fig"><img src="${e.img}" alt="Рисунок к заданию"></div>`;
    else if(e.p)h+=`<p>${esc(e.p)}</p>`;
    else if(e.table)h+=`<div class="tblw"><table>${e.table.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  });
  return h;
}
function renderItem(){
  saveLessonCur();
  const l=L,o=l.queue[0],q=o.q,T=topicInfo(o.s,o.topic),again=l.firstWrong.has(o);
  const pct=l.total?l.done/l.total*100:0;
  const tk=o.texts.map(t=>o.v+'-'+t.n).join(','),openText=tk!==l.lastText;l.lastText=tk;
  app().innerHTML=`${SH.lessonTop(SUBJ[o.s].name,l.done,l.total||1,`${Math.min(l.done+1,l.total)} из ${l.total}`)}
  <div class="s-${o.s}" style="display:flex;flex-direction:column;gap:14px">
    <div class="row between"><span class="chip subj">${SUBJ[o.s].name} · ${esc(T.name)}</span>${l.combo>=2?`<span class="combo">${SH.I.fire}${l.combo}</span>`:''}${again?'<span class="retry">Ещё раз</span>':o.gen?'<span class="chip fresh">новая задача</span>':''}</div>
    ${qBody(o,openText)}
    <div class="opts">${['A','B','C','D'].map(k=>`<button class="opt" id="opt-${k}" data-l="${k}" aria-pressed="false"><span class="L">${k}</span><span>${esc(q.opts[k])}</span></button>`).join('')}</div>
    <button class="btn ghost hintbtn" id="l-tip">${I.bulb}<span id="l-tipt">Подсказка</span></button>
    <div id="tipbox"></div>
  </div>`;
  const cb=$('#checkbar');cb.hidden=false;cb.className='checkbar s-'+o.s;
  $('#checkin').innerHTML=`<button class="btn okb wide" id="l-check" disabled>Проверить</button>`;
  l.sel=null;l.checked=false;l.hint=0;
  app().querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(l.checked)return;l.sel=b.dataset.l;app().querySelectorAll('.opt').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#l-check').disabled=false;});
  $('#l-check').onclick=check;
  $('#quit').onclick=quitLesson;
  $('#l-tip').onclick=()=>{l.hint++;$('#tipbox').innerHTML=hintHTML(o,l.hint);if(l.hint>=2)$('#l-tip').remove();else $('#l-tipt').textContent='Показать решение';};
  window.scrollTo(0,0);
}
const PRAISE0=['Отлично!','Верно!','Супер!','Так держать!','Здорово!','Молодец!'];
const PRAISEL=()=>NAME()?PRAISE0.concat([NAME()+', отлично!',NAME()+', получилось!']):PRAISE0;
function check(){
  const l=L,o=l.queue[0],q=o.q,ok=l.sel===q.a;l.checked=true;
  app().querySelectorAll('.opt').forEach(b=>{b.disabled=true;b.removeAttribute('aria-pressed');if(b.dataset.l===q.a)b.classList.add('ok');else if(b.dataset.l===l.sel&&!ok)b.classList.add('bad');});
  const tb=$('#l-tip');if(tb)tb.remove();
  record(o,ok);
  let gain=0;
  if(ok){l.combo++;l.maxCombo=Math.max(l.maxCombo,l.combo);gain=l.hint>=2?3:l.firstWrong.has(o)?5:10;if(l.combo>0&&l.combo%5===0)gain+=5;l.xp+=gain;l.done++;sOk();}
  else{l.combo=0;l.wrong++;if(!l.firstWrong.has(o))l.firstWrong.add(o);sBad();}
  l.results.push(ok);countQ(1);save();
  const T=topicInfo(o.s,o.topic),cb=$('#checkbar');cb.className='checkbar '+(ok?'ok':'bad');
  $('#checkin').innerHTML=`${SH.verdict(ok,ok?esc(pick(PRAISEL()))+(l.combo>=3?' '+l.combo+' подряд!':''):'Давай посмотрим вместе')}${ok?`<div class="xp-line">+${gain} XP</div>`:`<div class="v ans">Правильный ответ: ${q.a}</div>`}
   ${ok?`<div class="why">${esc(q.why)}</div>`:solutionHTML(o)}
   ${ok?'':`<div class="rulebox"><span class="lbl">Правило</span>${T.rule}</div>${l.requeue?'<div class="small muted">Эта задача вернётся в конце урока.</div>':''}`}
   <button class="btn wide" id="l-next">Дальше</button>`;
  $('#l-next').onclick=()=>{
    const cur=l.queue.shift();
    if(!ok&&l.requeue)l.queue.push(cur);
    if(!ok&&!l.requeue)l.done++;
    const p=app().querySelector('.pbar i');if(p)p.style.width=(l.done/l.total*100)+'%';
    if(l.queue.length)renderItem();else finishLesson();
  };
  $('#l-next').focus({preventScroll:true});
}
function quitLesson(){
  const l=L;setCur(null);
  if(l.results.length&&l.kind!=='test'){addHist({k:l.kind,title:l.title,s:l.s||l.subj||'',ok:l.results.filter(Boolean).length,n:l.results.length,xp:l.xp,sec:Math.round((Date.now()-l.start)/1000),early:true});save();}
  if(l.results.length&&l.kind==='test'){l.queue=[];finishLesson(true);return;}
  if(l.xp)addXP(l.xp);
  L=null;go(l.back||'path');
}
function finishLesson(early){
  if(!early)track('modo-test-finish/'+scopeL(L));
  const l=L;setCur(null);inLesson(true);$('#checkbar').hidden=true;$('#checkin').innerHTML='';
  const perfect=l.wrong===0&&!early;let bonus=early?0:5+(perfect&&l.kind!=='test'?5:0);
  const xp=l.xp+bonus;addXP(xp);
  if(!early){S.lessons++;if(perfect&&l.kind!=='test')S.perfect++;}
  let starMsg='';
  if(l.kind==='topic'&&!early){const k=nkey(l.s,l.t),b=starsOf(l.s,l.t);if(b<3){S.stars[k]=b+1;starMsg=`Тема «${l.title}»: ${b+1} ${plural(b+1,'звезда','звезды','звёзд')} из 3!`}}
  let score=null;
  if(l.kind==='test'){const n=l.results.length,ok=l.results.filter(Boolean).length;score={ok,n};if(n===50&&!l.subj)S.best50=Math.max(S.best50,ok);if(l.subj&&!early){S.bestSub=S.bestSub||{};S.bestSub[l.subj]=Math.max(S.bestSub[l.subj]||0,ok);}}
  addHist({k:l.kind,title:l.title,s:l.s||l.subj||'',ok:l.results.filter(Boolean).length,n:l.results.length,xp,sec:Math.round((Date.now()-l.start)/1000),early:!!early});
  save();
  const secs=Math.round((Date.now()-l.start)/1000),acc=l.results.length?Math.round(l.results.filter(Boolean).length/l.results.length*100):0;
  const wrongItems=l.kind==='test'?l.items.slice(0,l.results.length).filter((_,i)=>!l.results[i]):[];
  app().innerHTML=`<div class="finish">
    ${SH.ruru({size:'lg',mood:'happy',id:'rr',rays:early?false:'around'})}
    <h1>${l.kind==='test'?(early?'Тест остановлен':'Тест пройден!'):perfect?'Идеально!':'Урок пройден!'}</h1>
    ${early?'':SH.proud()}
    ${score?`<div class="score">${score.ok} / ${score.n}</div><p class="muted">${!early?(score.ok/score.n>=.9?'Это отлично — пятёрка!':score.ok/score.n>=.76?'Это четвёрка! Почти пятёрка.':score.ok/score.n>=.5?'Это тройка. Пройди уроки по темам с ошибками.':'Начни с уроков на «Пути» — правила помогут.'):''}</p>`:''}
    ${starMsg?`<p><b>${esc(starMsg)}</b></p>`:''}
    <div class="tiles">
      <div class="tile"><span class="gem">${I.gem}</span><span class="b">+${xp}</span><span class="h">опыт</span></div>
      <div class="tile"><span class="acc">${I.check}</span><span class="b">${acc}%</span><span class="h">точность</span></div>
      <div class="tile"><span class="fr">${SH.I.fire}</span><span class="b">${streak()}</span><span class="h">${plural(streak(),'день','дня','дней')} подряд</span></div>
    </div>
    ${l.maxCombo>=5?`<p class="small muted">Лучшая серия ответов подряд: ${l.maxCombo}</p>`:''}
  </div>
  ${wrongItems.length?`<div class="card"><div class="eyebrow">Ошибки — уже в разделе «Ошибки»</div>${wrongItems.map(o=>`<div class="wrong s-${o.s}"><span class="chip subj" style="align-self:flex-start">${esc(topicInfo(o.s,o.topic).name)}</span><p>${esc(o.q.q)}</p><p class="small"><b style="color:var(--ok)">${o.q.a}) ${esc(o.q.opts[o.q.a])}</b> — ${esc(o.q.why)}</p></div>`).join('')}</div>`:''}
  <button class="btn wide" id="f-go">Продолжить</button>`;
  sWin();checkBadges();
  $('#f-go').onclick=()=>{const b=l.back||'path';L=null;go(b)};
}

/* ---------- TEST ---------- */
function buildSubj(s){
  const vs=D.map(V=>V.v);
  if(s==='read'){const fr=vs.filter(v=>ALL.some(o=>o.v===v&&o.s==='read'&&notOk(o))),rv=shuffle(fr.length?fr:vs)[0];return ALL.filter(o=>o.v===rv&&o.s==='read');}
  const list=[];
  for(let n=1;n<=20;n++){const c=vs.map(v=>BY[qid(v,s,n)]).filter(Boolean),f=c.filter(notOk);
    if(s==='math')list.push(f.length&&Math.random()<.5?pick(f):genItem(n-1));else list.push(pick(f.length?f:c));}
  return list;
}
const build50=()=>[...buildSubj('read'),...buildSubj('math'),...buildSubj('sci')];
const SUBTEST={read:'2 текста и 10 вопросов, как в настоящей работе. Каждый раз другие тексты.',math:'20 задач — все темы по порядку. Половина задач с новыми числами.',sci:'20 заданий — все темы по порядку.'};
let exam=null,timerId=null;
const PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/></svg>';
function startTest(subj,mode){
  const list=subj?buildSubj(subj):build50(),title=subj?'Тест: '+SUBJ[subj].name.toLowerCase():'Тест из 50',subs=subj?[subj]:SK;
  if(mode==='learn')startList(list.slice(),{kind:'test',title,requeue:false,items:list,back:'test',subj});
  else{exam={v:'mix',title,subj,subs,list,i:0,a:{},start:Date.now(),done:false};track('modo-test-start/'+scopeE(exam));renderExam();window.scrollTo(0,0)}
}
const bestTxt=s=>{const v=s?(S.bestSub||{})[s]:S.best50,n=s?(s==='read'?10:20):50;return v!=null&&(s||v)?`Лучший: ${v} / ${n}`:'Ещё нет результата'};
function renderTest(){
  if(exam&&!exam.done){renderExam();return;}
  app().innerHTML=SH.topbar('<h1 class="brand">Тесты</h1>',statsBar())+resumeCard()+`
  <div class="card">
    <div class="row between"><h2>Общий тест · 50 заданий</h2><span class="small muted">${bestTxt(null)}</span></div>
    <p class="small muted">Как настоящая работа: 10 — чтение, 20 — математика, 20 — естествознание. Каждый раз новый набор.</p>
    <div class="grid2"><button class="btn" data-t="|learn">С проверкой</button><button class="btn ghost" data-t="|exam">Как на МОДО</button></div>
  </div>
  <h2>Тесты по предметам</h2>
  ${SK.map(s=>`<div class="card s-${s}">
    <div class="row between"><h2 style="color:var(--c)">${SUBJ[s].name}</h2><span class="chip">${s==='read'?10:20} ${plural(s==='read'?10:20,'задание','задания','заданий')}</span></div>
    <p class="small muted">${SUBTEST[s]} ${bestTxt(s)}.</p>
    <div class="grid2"><button class="btn ghost" data-t="${s}|learn">С проверкой</button><button class="btn ghost" data-t="${s}|exam">Как на МОДО</button></div>
  </div>`).join('')}
  <p class="small muted"><b>С проверкой</b> — после каждого ответа видно, верно ли, есть подсказки и решение. <b>Как на МОДО</b> — ответы проверяются в конце, с таймером.</p>
  <h2>Варианты из сборника учителя</h2><p class="small muted">По 50 заданий.</p>
  <div class="vgrid">${D.map(V=>{const r=S.full[V.v];return`<button class="vbtn ${r?'done':''}" data-v="${V.v}"><small>Вариант</small><b>${V.v}</b><small>${r?r.score+' / '+r.total:'—'}</small></button>`}).join('')}</div>`;
  app().querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const[s,m]=b.dataset.t.split('|');startTest(s||null,m)});bindResume();
  app().querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;exam={v,subs:SK,list:ALL.filter(o=>o.v===v),i:0,a:{},start:Date.now(),done:false};track('modo-test-start/'+scopeE(exam));renderExam()});
}
const vname=ex=>ex.title||(ex.v==='mix'?'Тест из 50':'Вариант '+ex.v);
const exKey=o=>o.id||o.q.q;
function fmtT(ms){const s=Math.floor(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function renderExam(){
  const ex=exam,o=ex.list[ex.i],q=o.q,answered=Object.keys(ex.a).length;inLesson(false);
  app().innerHTML=SH.lessonTop(vname(ex),answered,ex.list.length,`${ex.i+1} из ${ex.list.length} · <span class="timer" id="e-t">${fmtT(Date.now()-ex.start)}</span>`)+`
  <div class="s-${o.s}" style="display:flex;flex-direction:column;gap:14px"><div class="row between"><span class="chip subj">${SUBJ[o.s].name} · №${q.n}</span><span class="small muted">Отвечено: ${answered} / ${ex.list.length}</span></div>
    ${qBody(o)}
    <div class="opts">${['A','B','C','D'].map(k=>`<button class="opt" id="eo-${k}" data-l="${k}" aria-pressed="${ex.a[exKey(o)]===k}"><span class="L">${k}</span><span>${esc(q.opts[k])}</span></button>`).join('')}</div>
    ${(()=>{const hs=(ex.h||{})[exKey(o)]||0;return`<div id="ehint" style="display:flex;flex-direction:column;gap:10px">${hs?hintHTML(o,hs):''}</div>${hs>=2?'':`<button class="btn ghost hintbtn" id="e-hint">${I.bulb}${hs?'Показать решение':'Подсказка'}</button>`}`})()}
    <div class="grid2"><button class="btn ghost" id="e-prev" ${ex.i===0?'disabled':''}>Назад</button><button class="btn" id="e-next">${ex.i<ex.list.length-1?'Дальше':'Проверить'}</button></div></div>
  <div class="card"><h2>Все задания</h2>${ex.subs.map(s=>`<div class="s-${s}"><div class="small" style="font-weight:800;color:var(--c);margin-bottom:4px">${SUBJ[s].name}</div><div class="ngrid">${ex.list.map((x,k)=>x.s!==s?'':`<button data-j="${k}" class="${ex.a[exKey(x)]?'ans':''} ${k===ex.i?'cur':''}">${x.q.n}</button>`).join('')}</div></div>`).join('')}
  <button class="btn ghost" id="e-finish">Завершить и проверить</button><p class="small muted" id="e-warn"></p></div>`;
  saveExamCur();
  clearInterval(timerId);timerId=setInterval(()=>{const t=$('#e-t');if(t)t.textContent=fmtT(Date.now()-ex.start);else clearInterval(timerId)},1000);
  app().querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ex.a[exKey(o)]=b.dataset.l;renderExam()});
  $('#e-prev').onclick=()=>{ex.i--;renderExam();window.scrollTo(0,0)};
  $('#e-next').onclick=()=>{if(ex.i<ex.list.length-1){ex.i++;renderExam();window.scrollTo(0,0)}else finishAsk()};
  app().querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{ex.i=+b.dataset.j;renderExam();window.scrollTo(0,0)});
  $('#e-finish').onclick=finishAsk;const eh=$('#e-hint');if(eh)eh.onclick=()=>{ex.h=ex.h||{};ex.h[exKey(o)]=((ex.h[exKey(o)])||0)+1;renderExam()};const px=$('#quit');px.setAttribute('aria-label','Пауза');px.innerHTML=PAUSE;px.onclick=()=>{clearInterval(timerId);go('path')};
}
function finishAsk(){
  const ex=exam,left=ex.list.length-Object.keys(ex.a).length,w=$('#e-warn');
  if(left&&!ex.confirm){ex.confirm=true;w.innerHTML=`<b style="color:var(--bad)">Без ответа: ${left}.</b> Пустой ответ = 0 баллов. Нажми «Завершить» ещё раз, если всё равно хочешь закончить.`;w.scrollIntoView({block:'center'});return;}
  clearInterval(timerId);ex.done=true;track('modo-test-finish/'+scopeE(ex));ex.time=Date.now()-ex.start;setCur(null);let score=0;const per={};
  ex.list.forEach(o=>{const ok=ex.a[exKey(o)]===o.q.a;if(ok)score++;per[o.s]=per[o.s]||[0,0];per[o.s][1]++;if(ok)per[o.s][0]++;record(o,ok);});
  ex.score=score;ex.per=per;addXP(score*5);
  if(ex.v!=='mix'){const p=S.full[ex.v];if(!p||score>=p.score)S.full[ex.v]={score,total:ex.list.length};}
  if(ex.list.length===50)S.best50=Math.max(S.best50,score);if(ex.subj){S.bestSub=S.bestSub||{};S.bestSub[ex.subj]=Math.max(S.bestSub[ex.subj]||0,score);}countQ(Object.keys(ex.a).length);addHist({k:'exam',title:vname(ex),s:ex.subj||'',ok:score,n:ex.list.length,xp:score*5,sec:Math.round(ex.time/1000)});save();renderTabs();renderExamResult();checkBadges();
}
function renderExamResult(){
  const ex=exam;
  app().innerHTML=`<div class="finish">${SH.ruru({size:'lg',mood:'happy',id:'rr',rays:'around'})}<div class="eyebrow">${vname(ex)} · время ${fmtT(ex.time)}</div><div class="score">${ex.score} / ${ex.list.length}</div><p class="xp-line">+${ex.score*5} XP</p></div>
  <div class="subjres">${ex.subs.map(s=>`<div class="card s-${s}"><b>${ex.per[s][0]}/${ex.per[s][1]}</b><span>${SUBJ[s].name}</span></div>`).join('')}</div>
  <div class="card"><div class="eyebrow">Ответы — нажми на номер</div>${ex.subs.map(s=>`<div class="s-${s}"><div class="small" style="font-weight:800;color:var(--c);margin-bottom:4px">${SUBJ[s].name}</div><div class="ngrid">${ex.list.map((x,k)=>x.s!==s?'':`<button data-r="${k}" class="${ex.a[exKey(x)]===x.q.a?'ok':'bad'}">${x.q.n}</button>`).join('')}</div></div>`).join('')}</div>
  <div id="review"></div>
  <div class="grid2"><button class="btn" id="r-err">К ошибкам</button><button class="btn ghost" id="r-new">Ещё тест</button></div>`;
  app().querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>showReview(+b.dataset.r));
  $('#r-err').onclick=()=>{exam=null;go('err')};$('#r-new').onclick=()=>{exam=null;go('test')};
  const fb=ex.list.findIndex(o=>ex.a[exKey(o)]!==o.q.a);if(fb>=0)showReview(fb,true);
  sWin();window.scrollTo(0,0);
}
function showReview(k,quiet){
  const ex=exam,o=ex.list[k],q=o.q,my=ex.a[exKey(o)],T=topicInfo(o.s,o.topic);
  $('#review').innerHTML=`<div class="card s-${o.s}"><div class="row"><span class="chip subj">${SUBJ[o.s].name} · №${q.n}</span><span class="small muted">${esc(T.name)}</span></div>${qBody(o)}
    <div class="opts">${['A','B','C','D'].map(x=>`<button class="opt ${x===q.a?'ok':(x===my?'bad':'')}" disabled><span class="L">${x}</span><span>${esc(q.opts[x])}</span></button>`).join('')}</div>
    <div class="rule" style="background:${my===q.a?'var(--okbg)':'var(--badbg)'}"><b style="color:${my===q.a?'var(--ok)':'var(--bad)'}">${my===q.a?'Верно':my?'Твой ответ: '+my+'. Верно: '+q.a:'Нет ответа. Верно: '+q.a}</b><br>${esc(q.why)}</div>
    ${my!==q.a?`<div class="rule"><span class="lbl">Правило</span>${T.rule}</div>`:''}</div>`;
  if(!quiet)$('#review').scrollIntoView({behavior:'smooth',block:'start'});
}

/* ---------- MISTAKES ---------- */
function renderErr(){
  const m=mistakes();
  if(!m.length){app().innerHTML=SH.topbar('<h1 class="brand">Ошибки</h1>',statsBar())+`<div class="card empty">${mascot('wow','md')}<h2>Ошибок нет!</h2><p class="muted">Сюда попадают задачи, где ответ был неверным. Решишь правильно — задача уйдёт.</p><button class="btn" id="e-go">На путь</button></div>`;$('#e-go').onclick=()=>go('path');return;}
  const by={};m.forEach(o=>{const k=nkey(o.s,o.topic);(by[k]=by[k]||[]).push(o)});
  app().innerHTML=SH.topbar('<h1 class="brand">Ошибки</h1>',statsBar())+`
  <div class="mascotline">${mascot('happy')}<div class="bubble">${m.length} ${plural(m.length,'задача ждёт','задачи ждут','задач ждут')} исправления. Каждая исправленная — +10 XP!</div></div>
  <button class="btn wide" id="e-all">Исправить ошибки (${Math.min(10,m.length)})</button>
  <div class="pick">${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([k,list])=>{const[s,t]=k.split('|');return`<button class="pbtn s-${s}" data-et="${k}"><span><span class="kicker">${SUBJ[s].name}</span>${esc(topicInfo(s,t).name)}</span><span class="chip">${list.length}</span></button>`}).join('')}</div>`;
  $('#e-all').onclick=()=>startList(shuffle(m).slice(0,10),{kind:'err',title:'Работа над ошибками',back:'err'});
  app().querySelectorAll('[data-et]').forEach(b=>b.onclick=()=>startList(shuffle(by[b.dataset.et]).slice(0,10),{kind:'err',title:'Ошибки',back:'err'}));
}

/* ---------- отчёт для родителей и резервная копия ---------- */
function weakTopics(){const m=new Map();ALL.forEach(o=>{const a=S.ans[o.id];if(!a)return;const k=nkey(o.s,o.topic);const r=m.get(k)||{s:o.s,t:o.topic,n:0,ok:0};r.n++;if(a.ok)r.ok++;m.set(k,r)});
  return[...m.values()].filter(r=>r.n>=2&&r.ok/r.n<.7).sort((a,b)=>a.ok/a.n-b.ok/b.n).slice(0,6);}
function reportText(){
  const nm=NAME()||'ученик',d=new Date(),L2=[];
  L2.push(`МОДО-тренажёр — отчёт: ${nm}`);
  L2.push(d.toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}));
  L2.push('');
  L2.push(`Опыт: ${S.xp} XP · дней подряд: ${streak()} · уроков: ${S.lessons}`);
  const b=[];if(S.best50)b.push(`общий тест ${S.best50}/50`);const bs=S.bestSub||{};SK.forEach(s=>{if(bs[s]!=null)b.push(`${SUBJ[s].name.toLowerCase()} ${bs[s]}/${s==='read'?10:20}`)});
  if(b.length)L2.push('Лучшие тесты: '+b.join(', '));
  const m=mistakes().length;if(m)L2.push(`Ошибок ждут исправления: ${m}`);
  const w=weakTopics();if(w.length){L2.push('');L2.push('Нужно подтянуть:');w.forEach(r=>L2.push(`• ${SUBJ[r.s].name}: ${topicInfo(r.s,r.t).name} — верно ${Math.round(r.ok/r.n*100)}%`))}
  const h=(S.hist||[]).filter(x=>x.t>Date.now()-7*864e5);
  L2.push('');L2.push('Занятия за 7 дней:');
  if(!h.length)L2.push('— не было');
  const by=new Map();h.forEach(x=>{const k=new Date(x.t).toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short'});if(!by.has(k))by.set(k,[]);by.get(k).push(x)});
  for(const[k,list]of by){const sec=list.reduce((s,x)=>s+(x.sec||0),0);L2.push(`${k} — ${Math.max(1,Math.round(sec/60))} мин`);
    list.forEach(x=>L2.push(`  ${String(new Date(x.t).getHours()).padStart(2,'0')}:${String(new Date(x.t).getMinutes()).padStart(2,'0')} ${x.k==='topic'?'Урок: '+x.title:x.k==='err'?'Работа над ошибками':x.title+(x.k==='exam'?' (как на МОДО)':'')} — ${x.ok}/${x.n}${x.early?' (не закончен)':''}`))}
  return L2.join('\n');
}
const BKP='MODO1:';
function backupCode(){try{return BKP+btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){return''}}
function readBackup(t){t=String(t||'').trim();const i=t.indexOf(BKP);if(i<0)return null;try{const o=JSON.parse(decodeURIComponent(escape(atob(t.slice(i+BKP.length).replace(/\s+/g,'')))));return o&&o.ans?o:null}catch(e){return null}}
async function copyOut(text,box,msg){const el=$(box);
  try{await navigator.clipboard.writeText(text);el.innerHTML=`<p class="small" style="color:var(--ok);font-weight:800">${msg}</p>`;}
  catch(e){el.innerHTML=`<p class="small muted">Не получилось скопировать автоматически. Выдели текст ниже и скопируй:</p><textarea id="copy-ta" class="ta" readonly></textarea>`;const ta=$('#copy-ta');ta.value=text;ta.focus();ta.select();}}
function parentHTML(){return`<div class="card"><div class="eyebrow">Для родителей</div>
  <p class="small muted">Прогресс хранится в этом браузере. Отправь отчёт родителям в WhatsApp: нажми кнопку и вставь сообщение.</p>
  <button class="btn" id="rep-copy">Скопировать отчёт</button><div id="rep-box"></div>
  <details class="mtopic"><summary><span class="tn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></span><span>Резервная копия прогресса</span></summary><div class="lesson">
   <p class="small muted">Код прогресса пригодится, если браузер очистится или занятия переедут на другой телефон. Скопируй код и отправь себе в WhatsApp. На новом телефоне вставь его сюда — прогресс сложится с тем, что уже есть.</p>
   <button class="btn ghost" id="bk-copy">Скопировать код прогресса</button><div id="bk-box"></div>
   <textarea id="bk-in" class="ta" placeholder="Вставь код, который начинается с MODO1:"></textarea>
   <button class="btn ghost" id="bk-load">Загрузить код</button><p class="small" id="bk-msg"></p></div></details></div>`}
function bindParent(){
  $('#rep-copy').onclick=()=>copyOut(reportText(),'#rep-box','Отчёт скопирован — вставь его в WhatsApp.');
  $('#bk-copy').onclick=()=>copyOut(backupCode(),'#bk-box','Код скопирован — сохрани его в WhatsApp.');
  $('#bk-load').onclick=()=>{const R=readBackup($('#bk-in').value),m=$('#bk-msg');if(!R){m.style.color='var(--bad)';m.textContent='Код не подошёл. Проверь, что он скопирован целиком и начинается с MODO1:';return;}
    const nm=S.name;S=mergeS(S,R);if(!nm&&R.name)S.name=R.name;if(!SH.getName()&&S.name)SH.setName(S.name);save();renderMe();window.scrollTo(0,0);};
}

/* ---------- PROFILE ---------- */
function renderMe(){
  const st=streak(),lvl=1+Math.floor(S.xp/150),into=S.xp%150;
  const week=[...Array(7).keys()].reverse().map(i=>({k:dayKey(i),d:new Date(Date.now()-i*864e5)}));
  const vals=week.map(w=>S.days[w.k]||0),mx=Math.max(S.goal,...vals),dn=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
  const H=120,bw=26,gp=16;let g=`<line x1="0" x2="${7*(bw+gp)}" y1="${H-20-(S.goal/mx)*(H-40)}" y2="${H-20-(S.goal/mx)*(H-40)}" stroke="var(--ok)" stroke-dasharray="4 4" stroke-width="1.5"/>`;
  vals.forEach((v,i)=>{const h=v/mx*(H-40),x=gp/2+i*(bw+gp);g+=`<rect x="${x}" y="${H-20-h}" width="${bw}" height="${Math.max(h,2)}" rx="5" fill="${v>=S.goal?'var(--gold)':v?'var(--accent)':'var(--line)'}"/>${v?`<text x="${x+bw/2}" y="${H-25-h}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">${v}</text>`:''}<text x="${x+bw/2}" y="${H-4}" text-anchor="middle" font-size="11" fill="var(--muted)">${dn[week[i].d.getDay()]}</text>`});
  const sub=s=>{const all=UNITS.filter(u=>u.s===s).flatMap(u=>u.t);return{n:all.reduce((a,t)=>a+starsOf(s,t),0),max:all.length*3}};
  app().innerHTML=SH.topbar('<h1 class="brand">Мой прогресс</h1>')+`${syncHTML()}
  <div class="tiles"><div class="tile"><span class="h">Дней подряд</span><span class="b">${st}</span></div><div class="tile"><span class="h">Всего XP</span><span class="b">${F(S.xp)}</span></div><div class="tile"><span class="h">Уровень</span><span class="b">${lvl}</span></div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><b>До уровня ${lvl+1}</b><span class="small muted">${into} / 150 XP</span></div><div class="pbar"><i style="width:${into/150*100}%;background:var(--accent)"></i></div></div>
  <div class="card"><div class="eyebrow">XP за неделю · пунктир — цель дня</div><svg viewBox="0 0 ${7*(bw+gp)} ${H}" role="img" aria-label="XP по дням">${g}</svg></div>
  ${histHTML()}
  ${parentHTML()}
  <div class="card"><div class="eyebrow">Звёзды по предметам</div>${SK.map(s=>{const x=sub(s);return`<div class="s-${s}" style="display:flex;flex-direction:column;gap:4px"><div class="row" style="justify-content:space-between"><b style="color:var(--c)">${SUBJ[s].name}</b><span class="small" style="font-weight:800">${x.n} / ${x.max}</span></div><div class="pbar" style="height:10px"><i style="width:${x.n/x.max*100}%;background:var(--c)"></i></div></div>`}).join('')}
   <p class="small muted">Лучший тест из 50: <b>${S.best50||'—'}</b> · уроков пройдено: <b>${S.lessons}</b> · ошибок исправлено: <b>${S.fixed}</b></p></div>
  <div class="card"><div class="eyebrow">Награды · ${Object.keys(S.badges).length} из ${BADGES.length}</div><div class="badges">${BADGES.map(b=>`<div class="bd ${S.badges[b.id]?'':'off'}">${medal(b)}<b>${esc(b.name)}</b><small>${esc(b.d)}</small></div>`).join('')}</div></div>
  <div class="card"><div class="eyebrow">Настройки</div>
   <div class="toggle"><span>Цель дня</span><div class="seg" id="goalseg">${[20,30,50].map(v=>`<button data-goal="${v}" aria-pressed="${S.goal===v}">${v} XP</button>`).join('')}</div></div>
   <div class="toggle"><span>Звуки</span><div class="seg">${[['1','Вкл'],['0','Выкл']].map(([v,l])=>`<button data-snd="${v}" aria-pressed="${(S.sound?'1':'0')===v}">${l}</button>`).join('')}</div></div>
   <div class="toggle"><span>Имя</span><div class="row" style="flex-wrap:nowrap"><input id="nm-ed" class="nmin" maxlength="20" value="${esc(NAME())}" placeholder="Имя" style="width:9em"><button class="btn ghost" id="nm-save" style="padding:10px 12px">OK</button></div></div>
   <button class="btn ghost" id="m-rules">Все правила</button></div>`;
  app().querySelectorAll('[data-goal]').forEach(b=>b.onclick=()=>{S.goal=+b.dataset.goal;save();renderMe()});
  app().querySelectorAll('[data-snd]').forEach(b=>b.onclick=()=>{S.sound=b.dataset.snd==='1';save();renderMe();if(S.sound)sOk()});
  bindParent();
  $('#nm-save').onclick=()=>{S.name=$('#nm-ed').value.trim().slice(0,20);if(S.name)SH.setName(S.name);save();renderMe()};
  $('#m-rules').onclick=()=>go('rules');const ha=$('#h-all');if(ha)ha.onclick=()=>{histAll=!histAll;renderMe()};
}

/* ---------- boot ---------- */
load().then(()=>{SH.setStars('modo',totalStars());syncDays();renderTabs();renderPath();checkBadges();initGC();track('modo-open');initCloud();}).catch(e=>{console.error(e);app().innerHTML=`<div class="card empty"><h2>Не удалось загрузить задания</h2><p class="muted">Обнови страницу.</p></div>`});

})();
