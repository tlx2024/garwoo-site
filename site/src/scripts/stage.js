// 首页和专题页共用：页头跟着身后的墙换深浅、步骤切换、关灯放片、领域包四层。
import './room.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const wait = (ms) => new Promise((done) => setTimeout(done, quiet ? 0 : ms));
export const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));

// 滚动时要做的事，合在一帧里
const jobs = [];
let queued = false;
const run = () => jobs.forEach((job) => job());
const plan = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; run(); }); } };
export function onScroll(job) { jobs.push(job); job(); }
addEventListener('scroll', plan, { passive: true });
addEventListener('resize', plan);

// 页头
const root = document.documentElement;
const header = document.getElementById('hdr');
const dark = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : dark.matches);
const walls = $$('[data-wall]');
function tone() {
  const wall = walls.find((el) => { const box = el.getBoundingClientRect(); return box.top <= 30 && box.bottom > 60; })?.dataset.wall;
  header.classList.toggle('in-day', Boolean(wall));
  header.classList.toggle('on-blue', wall === 'blue');
  header.classList.toggle('night', wall === 'night' || wall === 'blue' || (Boolean(wall) && isDark()));
}
onScroll(tone);
new MutationObserver(tone).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
dark.addEventListener('change', tone);

/** 一组标签和它们的画面。play 从头放一遍；点任一标签就停下。 */
export function deck(box, times = []) {
  const tabs = $$('[role=tab]', box), views = $$('[data-view]', box);
  let turn = 0;
  const show = (i) => {
    box.dataset.at = i;
    tabs.forEach((tab, n) => { tab.setAttribute('aria-selected', String(n === i)); tab.tabIndex = n === i ? 0 : -1; });
    views.forEach((view) => view.classList.toggle('on', view.dataset.view === String(i)));
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => { turn++; box.classList.remove('playing'); show(i); });
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });
  });
  show(0);
  return {
    show,
    touched: () => turn > 0,
    async play() {
      const mine = ++turn;
      box.classList.add('playing');
      for (let i = 0; i < tabs.length; i++) {
        box.style.setProperty('--t', `${times[i]}ms`);
        show(i);
        await wait(times[i]);
        if (mine !== turn) return;
      }
      box.classList.remove('playing');
    },
  };
}

// 放片：点了才加载。屋里的灯暗下来，窗口变成银幕
for (const button of $$('[data-film]')) button.addEventListener('click', () => {
  const hero = button.closest('.gd-hero'), win = $('.gd-win', hero);
  if (hero.classList.contains('cinema')) return;
  const wall = hero.dataset.wall, screen = document.createElement('div'), video = document.createElement('video'), close = document.createElement('button');
  screen.className = 'screen';
  Object.assign(video, { controls: true, playsInline: true, preload: 'metadata', src: button.dataset.film });
  video.setAttribute('aria-label', button.getAttribute('aria-label'));
  Object.assign(close, { type: 'button', className: 'btn btn-sm shut', textContent: '关闭影片' });
  const failed = document.createElement('p');
  failed.className = 'nofilm';
  failed.textContent = '影片没有加载出来，请稍后再试。';
  failed.hidden = true;
  screen.append(video, failed, close);
  win.append(screen);
  hero.classList.add('cinema');
  hero.dataset.wall = 'night';
  tone();
  win.scrollIntoView({ behavior: quiet ? 'auto' : 'smooth', block: 'center' });
  const shut = () => {
    removeEventListener('keydown', escape);
    video.pause();
    screen.remove();
    hero.classList.remove('cinema');
    hero.dataset.wall = wall;
    tone();
    button.focus({ preventScroll: true });
  };
  const escape = (event) => { if (event.key === 'Escape') shut(); };
  addEventListener('keydown', escape);
  close.addEventListener('click', shut);
  video.addEventListener('error', () => { failed.hidden = false; video.hidden = true; });
  close.focus({ preventScroll: true });
  wait(900).then(() => { if (screen.isConnected) video.play().catch(() => {}); });
});

// 领域包四层：滚到眼前时合拢；指到哪一行，哪一层亮
for (const stack of $$('[data-stack]')) {
  if (!quiet) onScroll(() => {
    const p = clamp((innerHeight * 0.22 - stack.getBoundingClientRect().top) / (innerHeight * 0.42));
    stack.style.setProperty('--shut', (p * p * (3 - 2 * p)).toFixed(3));
  });
  const top = stack.parentElement;
  for (const row of $$('.layers [data-layer]', top)) {
    row.addEventListener('pointerenter', () => { top.dataset.layer = row.dataset.layer; });
    row.addEventListener('pointerleave', () => { delete top.dataset.layer; });
  }
}
