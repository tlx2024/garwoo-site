// 首页的镜头表：滚到第几步，镜头摆在哪里、屋里是什么光、屏幕上演到哪儿。
import { $, $$, onScroll, wait } from './stage.js';
import { BOARD, PHONES, fit, moving, onSize, shoot, view } from './room.js';
import { graph } from './graph.js';

const root = document.documentElement, track = $('[data-film-track]'), cuts = $$('.cut', track);
const steps = cuts.flatMap((cut) => Array.from({ length: Number(cut.dataset.steps) }, (_, i) => ({ cut, name: cut.dataset.cut, i })));
const trio = { x: PHONES[0].x, y: PHONES[0].y, w: PHONES[2].x + PHONES[2].w - PHONES[0].x, h: PHONES[0].h };
const near = (fx = 0.5) => fit(BOARD, 0.74, 0.7, fx, 0.475);

// 宽屏：界面贴在屋里的屏幕上。窄屏：只有墙和桌子，界面是卡片
const WIDE = {
  hero: [() => ({ x: 960, y: 473, s: 1.24, fy: 0.5, board: 1 }), () => ({ ...near(), board: 1 }), () => ({ ...near(), board: 1 }), () => ({ ...near(), board: 1 })],
  again: [() => ({ ...fit(BOARD, 0.6, 0.74, 0.67, 0.53), s: 1.34, board: 1 }), () => ({ ...fit(BOARD, 0.6, 0.74, 0.67, 0.53), s: 1.36, board: 1 })],
  phones: [() => ({ ...fit(trio, 0.62, 0.55, 0.5, 0.53), phones: 1 })],
  relay: [0, 1, 2, 3].map((i) => () => ({ x: 760 + i * 70, y: 430, s: 1.4, dusk: 1 })),
  grow: [() => ({ x: 1190, y: 740, s: 1.34, fx: 0.67, fy: 0.62, night: 1, guide: 1 }), () => ({ x: 1120, y: 560, s: 1.34, night: 1, sky: 0.62 }), () => ({ x: 860, y: 430, s: 1.6, night: 1, sky: 0.96 })],
  own: [() => ({ ...fit(BOARD, 0.6, 0.74, 0.67, 0.53), s: 1.34, night: 1, nboard: 1 })],
  pack: [() => ({ x: 860, y: 470, s: 1.3 }), () => ({ x: 960, y: 500, s: 1.22 })],
};
const TALL = {
  hero: [0, 1, 2, 3].map((i) => () => ({ x: 640 + i * 60, y: 560, s: 1.08 })),
  again: [0, 1].map((i) => () => ({ x: 860 + i * 40, y: 500, s: 1.2 })),
  phones: [() => ({ x: 1000, y: 560, s: 1.1 })],
  relay: [0, 1, 2, 3].map((i) => () => ({ x: 560 + i * 70, y: 480, s: 1.15, dusk: 1 })),
  grow: [() => ({ x: 1330, y: 640, s: 1, night: 1 }), () => ({ x: 1200, y: 540, s: 1.2, night: 1, sky: 0.7 }), () => ({ x: 900, y: 430, s: 1.4, night: 1, sky: 0.96 })],
  own: [() => ({ x: 1330, y: 560, s: 1.1, night: 1 })],
  pack: [0, 1].map((i) => () => ({ x: 760 + i * 80, y: 500, s: 1.2 })),
};
const wall = (p) => ({ x: 820 + p * 200, y: 380, s: 1.5 });

let at = -1, jotted = false;
function show(next) {
  if (next === at) return;
  at = next;
  const { cut, name, i } = steps[at], hero = name === 'hero', step = hero ? i : i + 1;
  for (const el of cuts) { if (el === cut) el.dataset.show = 'on'; else if (el.dataset.show !== undefined) { el.dataset.show = 'off'; setTimeout(() => { if (el.dataset.show === 'off') delete el.dataset.show; }, 900); } }
  cut.dataset.at = step;
  for (const el of $$('[data-view]', cut)) { el.classList.toggle('on', Number(el.dataset.view) === step); el.classList.toggle('past', Number(el.dataset.view) < step); }
  for (const el of $$('[data-face]', cut)) el.classList.toggle('on', Number(el.dataset.face) === Math.max(1, step));
  if (name === 'again') { const less = $('.less', cut); less.classList.remove('go'); if (step === 1) setTimeout(() => less.classList.add('go'), 1300); }
  if (name === 'grow') { if (step === 1) jot(cut); if (step === 3) net.play(); else net.stop(); }
  root.dataset.tone = cut.classList.contains('night') ? 'night' : 'day';
}

function place(cut) {
  const box = track.getBoundingClientRect(), long = box.height - innerHeight, p = Math.min(0.9999, Math.max(0, -box.top / long)) * steps.length;
  const left = box.bottom, end = $('.gd-end').getBoundingClientRect();
  if (left > innerHeight * 0.55) {
    show(Math.floor(p));
    const { name, i } = steps[at], shot = (view.wide ? WIDE : TALL)[name][i]();
    // 停在一步里也慢慢往前推一点
    shoot({ ...shot, s: shot.s * (1 + (p % 1) * 0.03) }, cut);
    root.dataset.stage = '';
  } else {
    delete root.dataset.stage;
    root.dataset.tone = 'day';
    const done = Math.min(1, Math.max(0, (innerHeight * 0.55 - left) / Math.max(1, document.body.scrollHeight - track.offsetHeight)));
    shoot(end.top < innerHeight * 0.6 ? desk() : wall(done), cut);
  }
}
export const desk = () => (view.wide ? { x: 1100, y: 760, s: 1.12, fx: 0.5, fy: 0.62, guide: 1 } : { x: 1250, y: 760, s: 1, fy: 0.64, guide: 1 });

const net = graph($('.net3 [data-graph]'), $('.graph-say'), moving);
if (moving) {
  track.style.setProperty('--shots', steps.length);
  onScroll(() => place());
  // 手机下面的名字和屋里三台手机对齐
  const names = () => $('.labels').style.setProperty('--trio', `${(3 * (PHONES[1].x - PHONES[0].x) * view.u * WIDE.phones[0]().s).toFixed(1)}px`);
  onSize(() => { names(); place(true); });
  names();
  const go = (n) => { const box = track.getBoundingClientRect(); scrollTo({ top: scrollY + box.top + ((n + 0.35) / steps.length) * (box.height - innerHeight) }); };
  for (const b of $$('[data-go]', track)) b.addEventListener('click', () => go(Number(b.dataset.go)));
  // 用键盘走到别的幕时，把那一幕翻出来
  track.addEventListener('focusin', (event) => { const cut = event.target.closest('.cut'); if (cut && steps[at]?.cut !== cut) go(steps.findIndex((s) => s.cut === cut)); });
  requestAnimationFrame(() => root.classList.add('lit'));
  open();
}

// 首屏：打字、发出去，屏幕上出现起草好的应用
async function open() {
  const hero = $('.c-hero'), said = $('.said'), words = $('b', said), full = words.textContent;
  words.textContent = '';
  said.classList.add('go');
  await wait(700);
  for (let n = 1; n <= full.length; n++) { words.textContent = full.slice(0, n); await wait(44 + 44 * Math.random()); }
  await wait(320);
  said.classList.add('sent');
  hero.classList.add('sent');
}
async function jot(cut) {
  if (jotted) return;
  jotted = true;
  const text = $('.typed', cut), full = text.textContent;
  text.textContent = '';
  await wait(900);
  for (let n = 1; n <= full.length; n++) { text.textContent = full.slice(0, n); await wait(120); }
  await wait(350);
  $('.jot', cut).classList.add('sent');
  cut.classList.add('jotted');
}
