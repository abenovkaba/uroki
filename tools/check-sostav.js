#!/usr/bin/env node
/* Проверка данных темы «Состав слова»: node tools/check-sostav.js [путь/к/data.json]
   Выводит список нарушений и завершается с кодом 1, если они есть. Запускать перед каждым коммитом темы. */
const fs = require('fs');
const path = require('path');

const file = process.argv[2] || path.join(__dirname, '..', '2', 'sostav-slova', 'data.json');
const D = JSON.parse(fs.readFileSync(file, 'utf8'));

// Программа 2 класса: приставки (учебник, уроки 40–47). Список здесь, а не в data.json, чтобы его нельзя было расширить правкой данных.
const PREFIXES = ['с', 'по', 'про', 'за', 'во', 'до', 'пере'];
// Слова со спорным разбором: в набор не попадают, пока учебник не разбирает их именно так (см. README, «Проверка данных»).
const DISPUTED = ['вопрос', 'вопросы', 'прохладный', 'огород', 'огородный', 'математика', 'сдача'];
// В учебнике 2 класса приставка во- есть только у глаголов (войти, вовлечь); их разбор тренажёр не показывает, поэтому слов с во- в заданиях нет.
const NO_EXAMPLE_PREFIXES = ['во'];
const TYPES = ['prefix', 'root', 'suffix', 'ending'];
const bad = [];
const err = (m) => bad.push(m);

const allowedSuffixes = D.allowedSuffixes;
if (!Array.isArray(allowedSuffixes) || !allowedSuffixes.length) err('в data.json нет списка allowedSuffixes');
const SUF = new Set(allowedSuffixes || []);
if (SUF.size !== (allowedSuffixes || []).length) err('в allowedSuffixes есть повторы');

const where = (w, src) => `«${w}» (${src})`;
const parseOf = {}; // слово -> запись
function checkWord(x, src) {
  const w = x.word, ps = x.parts;
  if (DISPUTED.includes(w)) err(`${where(w, src)}: спорный разбор, в учебнике так не разбирается`);
  if (!w || !Array.isArray(ps) || !ps.length) return err(`${where(w, src)}: нет разбора parts`);
  if (parseOf[w] && src !== 'examples') err(`${where(w, src)}: слово записано дважды`);
  parseOf[w] = x;
  if (ps.map((p) => p.text).join('') !== w) err(`${where(w, src)}: части «${ps.map((p) => p.text || '∅').join('-')}» не складываются в слово`);
  ps.forEach((p) => { if (!TYPES.includes(p.type)) err(`${where(w, src)}: неизвестный тип части «${p.type}»`); });
  const roots = ps.filter((p) => p.type === 'root');
  if (roots.length !== 1) err(`${where(w, src)}: корней ${roots.length}, должен быть один`);
  const order = ps.map((p) => TYPES.indexOf(p.type));
  if (order.some((v, i) => i && v < order[i - 1])) err(`${where(w, src)}: части идут не в порядке приставка–корень–суффикс–окончание`);
  const ends = ps.filter((p) => p.type === 'ending');
  if (ends.length !== 1 || ps[ps.length - 1].type !== 'ending') err(`${where(w, src)}: окончание должно быть одно и последним (у нулевого text пустой)`);
  ps.filter((p) => p.type === 'prefix').forEach((p) => { if (!PREFIXES.includes(p.text)) err(`${where(w, src)}: приставка «${p.text}» не из программы 2 класса (${PREFIXES.join(', ')}-)`); });
  ps.filter((p) => p.type === 'suffix').forEach((p) => { if (!SUF.has(p.text)) err(`${where(w, src)}: суффикса «${p.text}» нет в allowedSuffixes`); });
  const zero = ends.length === 1 && ends[0].text === '';
  if (zero && x.zeroEnding !== true) err(`${where(w, src)}: окончание пустое, но нет флага zeroEnding: true`);
  if (!zero && x.zeroEnding) err(`${where(w, src)}: стоит zeroEnding, но окончание не пустое`);
}
(D.words || []).forEach((x) => checkWord(x, 'words'));
(D.examples || []).forEach((x) => {
  if (parseOf[x.word] && (D.words || []).includes(parseOf[x.word])) err(`${where(x.word, 'examples')}: пример для подсказки не должен быть заданием (есть в words)`);
  checkWord(x, 'examples');
});

const inWords = (w, src) => { if (!(D.words || []).some((x) => x.word === w)) err(`${where(w, src)}: слова нет в words с разбором`); };
const L = D.levels || [];
if (L.length !== 4) err(`уровней ${L.length}, ожидалось 4`);
const used = new Set();
const dup = (list, name) => { const s = new Set(); list.forEach((w) => { if (s.has(w)) err(`${name}: слово «${w}» повторено`); s.add(w); }); };

// уровень 1: окончание
const l1 = (L[0] && L[0].items) || [];
l1.forEach((it) => { inWords(it.word, 'уровень 1'); used.add(it.word); if (!it.forms || it.forms.length < 2) err(`${where(it.word, 'уровень 1')}: нужно минимум 2 формы слова`); });
dup(l1.map((i) => i.word), 'уровень 1');

// уровень 2: однокоренные и ловушки
const l2 = (L[1] && L[1].items) || [];
l2.forEach((it) => {
  const n = `уровень 2, «${it.base}»`;
  inWords(it.mark, n); used.add(it.mark);
  const ok = (it.options || []).filter((o) => o.ok), trap = (it.options || []).filter((o) => !o.ok);
  if (!trap.length) err(`${n}: нет ни одной ловушки`);
  if (ok.length < 2) err(`${n}: однокоренных вариантов меньше двух`);
  const m = parseOf[it.mark], root = m && (m.parts.find((p) => p.type === 'root') || {}).text;
  if (!(it.options || []).some((o) => o.w === it.mark) && it.mark !== it.base) err(`${n}: слово для отметки корня «${it.mark}» не среди вариантов и не равно основному`);
  if (root) {
    if (!it.mark.includes(root) || !it.base.includes(root.slice(0, Math.max(2, root.length - 1)))) err(`${n}: корень «${root}» слова «${it.mark}» не совпадает с основным словом`);
    ok.forEach((o) => { if (!o.w.includes(root.slice(0, Math.max(2, root.length - 1)))) err(`${n}: у «${o.w}» нет общего с «${it.mark}» корня «${root}»`); });
    trap.forEach((o) => { if (o.w[0] !== root[0]) err(`${n}: ловушка «${o.w}» не похожа на слово по буквам`); });
  }
  const seen = new Set();
  (it.options || []).forEach((o) => { if (seen.has(o.w)) err(`${n}: вариант «${o.w}» повторён`); seen.add(o.w); });
});
dup(l2.map((i) => i.base), 'уровень 2');

// уровни 3–4: разбор
[2, 3].forEach((i) => {
  const items = (L[i] && L[i].items) || [];
  items.forEach((w) => { inWords(w, `уровень ${i + 1}`); used.add(w); });
  dup(items, `уровень ${i + 1}`);
  if (items.length < 10) err(`уровень ${i + 1}: слов меньше десяти`);
});

// покрытие набора
const lv34 = [...new Set([...(L[2].items || []), ...(L[3].items || [])])].map((w) => parseOf[w]).filter(Boolean);
const have = new Set();
lv34.forEach((x) => x.parts.filter((p) => p.type === 'prefix').forEach((p) => have.add(p.text)));
PREFIXES.filter((p) => !NO_EXAMPLE_PREFIXES.includes(p)).forEach((p) => { if (!have.has(p)) err(`в уровнях 3–4 нет слова с приставкой «${p}-»`); });
const sufNk = lv34.filter((x) => x.parts.some((p) => p.type === 'suffix' && (p.text === 'оньк' || p.text === 'еньк')));
if (sufNk.length < 4 || sufNk.length > 6) err(`слов с -оньк-/-еньк- ${sufNk.length}, нужно от 4 до 6`);
if (!sufNk.some((x) => x.parts.some((p) => p.text === 'оньк')) || !sufNk.some((x) => x.parts.some((p) => p.text === 'еньк'))) err('нужны слова и с -оньк-, и с -еньк-');

// нулевое окончание: не больше пятой части набора и каждого списка
const share = (list) => list.filter((w) => parseOf[w] && parseOf[w].zeroEnding).length / (list.length || 1);
[['слов в words', (D.words || []).map((x) => x.word)], ['уровень 1', l1.map((i) => i.word)], ['уровень 3', L[2].items], ['уровень 4', L[3].items]]
  .forEach(([n, list]) => { if (share(list) > 0.2) err(`${n}: слов с нулевым окончанием ${Math.round(share(list) * 100)}%, допустимо не больше 20%`); });

// слова с -оньк-/-еньк-: исходное слово и тот же корень буква в букву
(D.words || []).forEach((x) => {
  if (!x.parts.some((p) => p.type === 'suffix' && (p.text === 'оньк' || p.text === 'еньк'))) return;
  const n = where(x.word, 'words');
  if (!x.base) return err(`${n}: не указано исходное слово base`);
  const b = parseOf[x.base];
  if (!b) return err(`${n}: исходного слова «${x.base}» нет в words`);
  used.add(x.base);
  const r1 = x.parts.find((p) => p.type === 'root').text, r2 = b.parts.find((p) => p.type === 'root').text;
  if (r1 !== r2) err(`${n}: корень «${r1}» не совпадает с корнем «${r2}» слова «${x.base}»`);
});

// слова из words, которых нет ни в одном задании
(D.words || []).forEach((x) => { if (!used.has(x.word)) err(`${where(x.word, 'words')}: слова нет ни в одном уровне`); });

// подсказки: примеры есть в examples
(D.help || []).forEach((h, i) => (h.examples || []).forEach((e) => { if (!parseOf[e.word]) err(`подсказка уровня ${i + 1}: слова «${e.word}» нет в words/examples`); }));

if (bad.length) {
  console.log(`Нарушений: ${bad.length}`);
  bad.forEach((m) => console.log(' - ' + m));
  process.exit(1);
}
console.log(`Данные «Состав слова» в порядке: слов ${D.words.length}, примеров ${D.examples.length}, приставки ${[...have].join(', ')}-, с -оньк-/-еньк- ${sufNk.length}.`);
