// 首页：首屏把一句话做成应用；第二屏换数字和玩法；黄昏和夜里两屏随滚动换幕。
import { $, $$, clamp, deck, onScroll, quiet, wait } from './stage.js';

// 首屏：打出那句话，再把三步放一遍
const make = $('[data-make]'), said = $('.said', make), words = $('b', said), full = words.textContent;
const steps = deck(make, [2600, 2600, 3200]);
if (quiet) {
  said.classList.add('typed');
  steps.show(2);
} else (async () => {
  words.textContent = '';
  said.classList.add('go');
  await wait(700);
  for (let n = 1; n <= full.length; n++) { words.textContent = full.slice(0, n); await wait(75); }
  said.classList.add('typed');
  await wait(500);
  if (!steps.touched()) steps.play();
})();

// 第二屏：进入视野后数字滚一次
const again = $('[data-again]');
deck(again);
new IntersectionObserver((entries, watch) => {
  if (entries.some((entry) => entry.isIntersecting)) { again.classList.add('seen'); watch.disconnect(); }
}, { threshold: 0.4 }).observe(again);

// 随滚动换幕：.at1 … .atN 逐个加上
for (const day of $$('[data-acts]')) {
  const long = $('.gd-long', day), acts = $$('.gd-acts li', day), count = Number(day.dataset.acts);
  let act = 0;
  day.classList.add('live');
  onScroll(() => {
    const box = long.getBoundingClientRect(), p = clamp(-box.top / (box.height - innerHeight));
    const next = Math.min(count, 1 + Math.floor(p * count * 0.999));
    if (next === act || box.top > innerHeight) return;
    act = next;
    for (let i = 1; i <= count; i++) day.classList.toggle(`at${i}`, act >= i);
    acts.forEach((li, i) => li.classList.toggle('on', i === act - 1));
    day.dispatchEvent(new CustomEvent('act', { detail: act }));
  });
}

// 夜里：第一幕记一句，第二幕看曲线
const night = $('[data-night]'), ui = $('.ui', night), inner = $('[data-cards] > div', ui.shadowRoot);
const card = (id) => $$(`#cockpit-card-${id}`, ui.shadowRoot).find((el) => el.offsetHeight);
let typed = false;
async function record() {
  const box = $('#cockpit-card-today[data-when=before] input[placeholder^=记]', ui.shadowRoot), send = box?.parentNode.querySelector('button');
  if (box && !quiet) {
    for (const text of ['7', '72', '72.', '72.1', '72.1 ', '72.1 公', '72.1 公斤']) { box.value = text; await wait(130); }
    send?.removeAttribute('disabled');
    await wait(500);
  }
  ui.dataset.now = 'after';
}
const act = (now) => {
  if (now === 1 && !typed) { typed = true; wait(500).then(record); }
  if (now >= 2) { typed = true; ui.dataset.now = 'after'; }
  const chart = now >= 2 && card('weight-trend');
  inner.style.setProperty('--y', `${chart ? chart.offsetTop - 14 : 0}px`);
};
night.addEventListener('act', ({ detail }) => act(detail));

// 图谱：指到一个名字，亮出它的线，说出关系
const graph = $('[data-graph]'), say = $('.graph-say'), nodes = $$('.n', graph), lines = $$('line', graph);
function tell(i) {
  const mine = lines.filter((line) => line.dataset.a === String(i) || line.dataset.b === String(i));
  const keep = new Set([i, ...mine.flatMap((line) => [Number(line.dataset.a), Number(line.dataset.b)])]);
  graph.classList.add('pick');
  nodes.forEach((node, n) => { node.classList.toggle('on', keep.has(n)); node.classList.toggle('me', n === i); });
  lines.forEach((line) => line.classList.toggle('on', mine.includes(line)));
  say.textContent = nodes[i].dataset.label;
}
nodes.forEach((node, i) => { for (const type of ['pointerenter', 'focus', 'click']) node.addEventListener(type, () => tell(i)); });
tell(nodes.findIndex((node) => node.dataset.label === say.textContent));
