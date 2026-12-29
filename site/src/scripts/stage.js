// 首页和专题页共用：标题进场、随滚动换幕、放片。
import { createBeads, moving } from './beads.js';

export { moving };
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const wait = (ms) => new Promise((done) => setTimeout(done, ms));
export const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));

const jobs = [];
let queued = false;
const run = () => { queued = false; jobs.forEach((job) => job()); };
const plan = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
export function onScroll(job) { jobs.push(job); job(); }
addEventListener('scroll', plan, { passive: true });
addEventListener('resize', plan);

if (moving) {
  document.documentElement.classList.add('moving');
  const watch = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); watch.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-rise]').forEach((el) => watch.observe(el));
}

/** 各屏的珠子。state 里的词和 data-s 对得上的位置才算数。 */
export function chapters(options = {}) {
  if (!moving) return { refresh() {} };
  const beads = createBeads(), list = $$('[data-ch]').map((el) => ({ el, name: el.dataset.ch, n: Number(el.dataset.n) || 0, at: 0, spots: $$('.b', el) }));
  let key = '';
  const update = () => {
    let now = list[0];
    for (const ch of list) {
      const box = ch.el.getBoundingClientRect();
      if (box.top < innerHeight * 0.6) now = ch;
      if (!ch.n) continue;
      const p = clamp(-box.top / (box.height - innerHeight)), at = Math.min(ch.n, 1 + Math.floor(p * ch.n * 0.999));
      if (at !== ch.at) {
        const old = ch.at;
        ch.at = at;
        ch.el.dataset.at = at;
        $$('[data-view]', ch.el).forEach((v) => v.classList.toggle('on', v.dataset.view === String(at)));
        options[ch.name]?.step?.(at, old);
      }
    }
    if (now.el.getBoundingClientRect().bottom < innerHeight * 0.25) now = { name: '', spots: [] };
    const state = [String(now.at ?? 0), ...(options[now.name]?.state?.() ?? [])], next = `${now.name}:${state.join()}`;
    if (next === key) return;
    const [was] = key.split(':'), before = key;
    key = next;
    const spots = [];
    for (const el of now.spots) if (el.offsetParent !== null && (!el.dataset.s || el.dataset.s.split(' ').some((s) => state.includes(s)))) spots[Number(el.dataset.b)] = el;
    beads.go(spots, options[now.name]?.move?.(before, next, was) ?? {});
  };
  onScroll(update);
  return { refresh: update, beads };
}

// 放片：点了才加载，放在盖住全页的对话框里；Esc 和点外面都能关
for (const button of $$('[data-film]')) button.addEventListener('click', () => {
  const box = document.createElement('dialog'), video = document.createElement('video'), close = document.createElement('button'), failed = document.createElement('p');
  box.className = 'cinema';
  box.setAttribute('aria-label', button.getAttribute('aria-label'));
  Object.assign(video, { controls: true, playsInline: true, autoplay: true, src: button.dataset.film });
  Object.assign(close, { type: 'button', className: 'btn btn-sm', textContent: '关闭影片' });
  failed.textContent = '影片没有加载出来，请稍后再试。';
  failed.hidden = true;
  box.append(video, failed, close);
  document.body.append(box);
  close.addEventListener('click', () => box.close());
  box.addEventListener('click', (event) => { if (event.target === box) box.close(); });
  box.addEventListener('close', () => { video.pause(); box.remove(); button.focus({ preventScroll: true }); });
  video.addEventListener('error', () => { failed.hidden = false; video.hidden = true; });
  box.showModal();
  close.focus();
});
