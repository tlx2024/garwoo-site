// 屋子里的镜头。画面坐标沿用影片：1920×1185，屏幕和三部手机的位置是渲染时定死的。
// shoot() 给出下一个镜头，镜头和光带着惯性过去；[data-lock] 的界面贴在屋里的屏幕上，跟着镜头走。
// 横过来的手机太矮，钉不住一屏，和减少动态时一样直接排开
export const moving = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 540px)').matches;
export const BOARD = { x: 540, y: 473, w: 840, h: 538 };
export const PHONES = [577, 855, 1133].map((x) => ({ x, y: 585, w: 209, h: 426 }));
const W = 1920, H = 1185, SPOTS = { board: BOARD, p0: PHONES[0], p1: PHONES[1], p2: PHONES[2] };
const LIGHTS = ['board', 'phones', 'dusk', 'night', 'nboard', 'sky', 'guide'];
const room = document.getElementById('room'), world = room.querySelector('.world');
const layers = LIGHTS.map((name) => [name, room.querySelector(`.r-${name}`)]).filter(([, el]) => el);
const locks = [...document.querySelectorAll('[data-lock]')].map((el) => ({ el, at: SPOTS[el.dataset.lock], cut: el.closest('.cut') }));
const size = { w: 1, h: 1, u: 1, wide: true };
let now, goal, speed = {}, frame = 0, last = 0, again = () => {};

// 滚到页脚时整间屋子跟着往上走，台灯和嘎呜一直站在页脚上面
const footer = document.querySelector('.site-footer');
let lifted = 0;
function lift() {
  const up = footer ? Math.max(0, Math.min(size.h, size.h - footer.getBoundingClientRect().top)) : 0;
  if (Math.abs(up - lifted) > 0.5 || (!up && lifted)) room.style.transform = (lifted = up) ? `translate3d(0,${-up.toFixed(1)}px,0)` : '';
}
if (moving && footer) { addEventListener('scroll', lift, { passive: true }); addEventListener('resize', lift); requestAnimationFrame(lift); }

export const view = size;
/** 让屋里的一块地方占到多宽多高，落在画面的哪个位置 */
export const fit = (box, w, h, fx = 0.5, fy = 0.5) => ({ x: box.x + box.w / 2, y: box.y + box.h / 2, s: Math.max(1, Math.min((size.w * w) / (box.w * size.u), (size.h * h) / (box.h * size.u))), fx, fy });

function measure() {
  size.w = room.clientWidth; size.h = room.clientHeight;
  size.u = Math.max(size.w / W, size.h / H);
  size.wide = size.w > 1000 && size.w / size.h > 1.2;
  document.documentElement.classList.toggle('wide', size.wide);
  for (const lock of locks) lock.width = lock.el.offsetWidth || 1;
}
function paint() {
  const k = size.u * now.s, tx = Math.min(0, Math.max(size.w - W * k, now.fx * size.w - now.x * k)), ty = Math.min(0, Math.max(size.h - H * k, now.fy * size.h - now.y * k));
  world.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) scale(${now.s.toFixed(5)})`;
  for (const [name, el] of layers) { const v = Math.min(1, Math.max(0, now[name])); el.style.opacity = v.toFixed(3); el.style.visibility = v < 0.004 ? 'hidden' : 'visible'; }
  if (size.wide) for (const { el, at, cut, width } of locks) if (cut.dataset.show !== undefined) el.style.transform = `translate(${(tx + at.x * k).toFixed(2)}px,${(ty + at.y * k).toFixed(2)}px) scale(${((at.w * k) / width).toFixed(5)})`;
}
function tick(time) {
  // 掉帧时把落下的时间分成小步补上，镜头不会因此变慢
  const lag = Math.min(0.3, (time - last) / 1000 || 0.016), n = Math.ceil(lag / 0.016), dt = lag / n; last = time;
  let rest = true;
  for (let i = 0; i < n; i++) for (const key in goal) {
    // 每秒追上多少：镜头沉一点，光快一点
    const cam = key.length < 3, pull = cam ? 4.6 : 5.4, gap = goal[key] - now[key];
    speed[key] = (speed[key] ?? 0) + (pull * pull * gap - 2 * pull * (speed[key] ?? 0)) * dt;
    now[key] += speed[key] * dt;
    if (i === n - 1 && Math.abs(gap) > (key === 'x' || key === 'y' ? 0.15 : 0.0006)) rest = false;
  }
  if (rest) { now = { ...goal }; speed = {}; }
  paint();
  frame = rest ? 0 : requestAnimationFrame(tick);
  document.documentElement.classList.toggle('panning', !rest);
}
export function shoot(shot, cut) {
  goal = { x: 960, y: 560, s: 1, fx: 0.5, fy: 0.5, ...Object.fromEntries(LIGHTS.map((name) => [name, 0])), ...shot };
  if (!now || cut) { now = { ...goal }; speed = {}; paint(); return; }
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
}
/** 窗口大小变了，重新量一遍再摆镜头 */
export function onSize(job) { again = job; }
measure();
addEventListener('resize', () => { const { w, h } = size; if (room.clientWidth === w && room.clientHeight === h) return; measure(); again(); });
document.fonts?.ready.then(() => { measure(); if (now) paint(); });
