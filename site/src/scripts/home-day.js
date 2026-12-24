// 首页动效：首屏把一句话记进真实界面；往下滚动时，屋里的光从早到晚。
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// 不认识声明式 Shadow DOM 的浏览器在这里补上
for (const t of document.querySelectorAll('template[shadowrootmode]')) {
  const root = t.parentNode.attachShadow({ mode: 'open' });
  root.append(t.content);
  t.remove();
}

const SAID = '72.1 公斤';
async function record(ui) {
  const box = ui.shadowRoot.querySelector('#cockpit-card-today[data-when=before] input[placeholder^=记]');
  if (!box) return;
  if (!quiet) {
    const send = box.parentNode.querySelector('button');
    for (let n = 1; n <= SAID.length; n++) { box.value = SAID.slice(0, n); await wait(130); }
    send?.removeAttribute('disabled');
    await wait(650);
  }
  ui.dataset.now = 'after';
}

// 首屏：看得见的那一份窗口里打字
const hero = [...document.querySelectorAll('.gd-hero .ui')];
wait(quiet ? 0 : 1100).then(() => hero.forEach(record));

// 一天三幕
const day = document.querySelector('.gd-day');
const long = day.querySelector('.gd-long');
const ui = day.querySelector('.ui');
const acts = [...day.querySelectorAll('.gd-acts li')];
const inner = ui.shadowRoot.querySelector('[data-cards] > div');
const at = (id) => { const card = [...inner.querySelectorAll(`#cockpit-card-${id}`)].find((c) => c.offsetHeight); return card ? card.offsetTop - 14 : 0; };
day.classList.add('live');
const header = document.getElementById('hdr');
let act = 0, typed = false;
// 曲线一段一段画出来，断开的地方仍然断开
function draw() {
  if (quiet) return;
  let delay = 500;
  for (const path of ui.shadowRoot.querySelectorAll('#cockpit-card-weight-trend[data-when=after] svg path')) {
    const long = path.getTotalLength(), time = 160 + long * 5;
    path.animate([{ strokeDasharray: `${long} ${long}`, strokeDashoffset: long }, { strokeDasharray: `${long} ${long}`, strokeDashoffset: 0 }], { duration: time, delay, fill: 'backwards', easing: 'linear' });
    delay += time + 60;
  }
}
function scene() {
  const box = long.getBoundingClientRect(), span = box.height - innerHeight;
  const p = Math.min(1, Math.max(0, -box.top / span));
  const next = p < 0.3 ? 1 : p < 0.62 ? 2 : 3;
  if (next !== act) {
    act = next;
    day.dataset.act = act;
    acts.forEach((li, i) => li.classList.toggle('on', i === act - 1));
    if (act === 2) draw();
  }
  const inside = box.top < 60 && box.bottom > 60;
  header.classList.toggle('in-day', inside);
  header.classList.toggle('night', inside && act === 3);
  const view = inner.parentNode.clientHeight, card = [...inner.querySelectorAll('#cockpit-card-reviews')].find((c) => c.offsetHeight);
  let y = 0;
  if (act === 1 && box.top < innerHeight * 0.35 && !typed) { typed = true; wait(quiet ? 0 : 500).then(() => record(ui)); }
  if (act > 1) { typed = true; ui.dataset.now = 'after'; }
  if (act === 2) y = at('weight-trend');
  // 晚上那一幕，跟着滚动把小结读到底
  if (act === 3 && card) y = at('reviews') + Math.max(0, card.offsetHeight - view + 28) * Math.min(1, Math.max(0, (p - 0.7) / 0.22));
  inner.style.setProperty('--y', `${Math.round(y)}px`);
}
let queued = false;
const plan = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; scene(); }); } };
addEventListener('scroll', plan, { passive: true });
addEventListener('resize', plan);
scene();

// 换一个小秘书
const tabs = [...document.querySelectorAll('.gd-pick button')];
const pick = (tab) => {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  }
};
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => pick(tab));
  tab.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    pick(next);
    next.focus();
  });
});
