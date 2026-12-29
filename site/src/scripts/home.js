// 首页：首屏把一句话做成应用；之后各屏的珠子和文字跟着滚动换。
import { $, $$, chapters, moving, wait } from './stage.js';

const hero = $('.hero'), make = $('[data-make]'), card = $('[data-word]', make), tabs = $$('[role=tab]', make), row = $$('.row20 .b', card);
let sent = !moving, turn = 0, jotted = false;
const show = (i) => {
  card.dataset.face = i;
  row.forEach((b, n) => { b.dataset.t = n < [20, 1, 3][i] ? 0 : 3; });
  tabs.forEach((tab, n) => { tab.setAttribute('aria-selected', String(n === i)); tab.tabIndex = n === i ? 0 : -1; });
};
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => { turn++; make.classList.remove('playing'); show(i); });
  tab.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    next.focus();
    next.click();
  });
});
show(moving ? 0 : 2);

const rows = $$('[data-row]');
const story = chapters({
  hero: { state: () => [sent ? 'row' : 'loose'], move: () => ({ spread: 26 }) },
  again: { move: (before, next) => (before === 'again:1' && next === 'again:2' ? { drop: [15, 16, 17, 18, 19], spread: 9 } : {}) },
  grow: { step: (at) => { if (at === 1) jot(); }, state: () => (jotted ? ['jotted'] : []) },
  own: { state: () => rows.map((r) => `${r.dataset.row}${r.checked ? 'on' : 'off'}`), move: () => ({ spread: 22 }) },
});
rows.forEach((r) => r.addEventListener('change', () => story.refresh()));

// 首屏：打字、发出去，珠子排进卡片，再把三步放一遍
if (moving) (async () => {
  const said = $('.said'), words = $('b', said), full = words.textContent;
  words.textContent = '';
  said.classList.add('go');
  await wait(900);
  for (let n = 1; n <= full.length; n++) { words.textContent = full.slice(0, n); await wait(48 + 50 * Math.random()); }
  await wait(420);
  said.classList.add('sent');
  hero.classList.add('sent');
  sent = true;
  story.refresh();
  await wait(2600);
  if (turn) return;
  const mine = ++turn;
  make.classList.add('playing');
  for (const i of [0, 1, 2]) {
    if (i) await wait(3000);
    if (mine !== turn) return;
    show(i);
  }
  await wait(3000);
  if (mine === turn) make.classList.remove('playing');
})();

// 随手记：打出“72.1 公斤”，这一天的珠子才落下来
async function jot() {
  if (jotted) return;
  const text = $('.jot .typed'), full = text.textContent;
  text.textContent = '';
  await wait(500);
  for (let n = 1; n <= full.length; n++) { text.textContent = full.slice(0, n); await wait(110); }
  await wait(350);
  jotted = true;
  $('.jot').classList.add('sent');
  story.refresh();
}

// 图谱：指到一个名字，亮出它的线，说出关系
const graph = $('[data-graph]'), say = $('.graph-say'), nodes = $$('.n', graph), lines = $$('line', graph), spots = $$('.mesh .b');
function tell(i) {
  const mine = lines.filter((line) => line.dataset.a === String(i) || line.dataset.b === String(i));
  const keep = new Set([i, ...mine.flatMap((line) => [Number(line.dataset.a), Number(line.dataset.b)])]);
  graph.classList.add('pick');
  nodes.forEach((node, n) => { node.classList.toggle('on', keep.has(n)); node.classList.toggle('me', n === i); spots[n]?.classList.toggle('big', keep.has(n)); });
  lines.forEach((line) => line.classList.toggle('on', mine.includes(line)));
  say.textContent = nodes[i].dataset.label;
}
nodes.forEach((node, i) => { for (const type of ['pointerenter', 'focus', 'click']) node.addEventListener(type, () => tell(i)); });
tell(nodes.findIndex((node) => node.dataset.label === say.textContent));
