// 首页和专题页共用：标题进场、随滚动换幕、放片。
import { moving } from './room.js';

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
  const watch = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); watch.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-rise]').forEach((el) => watch.observe(el));
}

/** 钉住一屏、滚动换步的段落：data-at 是当前这一步，[data-view] 对得上的加 .on */
export function chapters() {
  if (!moving) return;
  const list = $$('.pin').map((el) => ({ el, n: Number(el.dataset.n), at: 0, views: $$('[data-view]', el) }));
  onScroll(() => {
    for (const ch of list) {
      const box = ch.el.getBoundingClientRect(), at = Math.min(ch.n, 1 + Math.floor(clamp(-box.top / (box.height - innerHeight)) * ch.n * 0.999));
      if (at === ch.at) continue;
      ch.at = at;
      ch.el.dataset.at = at;
      ch.views.forEach((v) => v.classList.toggle('on', v.dataset.view === String(at)));
    }
  });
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
