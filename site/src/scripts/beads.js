// 珠子：页面里每个 .b 是一个位置，画布上的珠子跟着当前这一屏的位置走。
// 换屏时位置一下子变了，珠子用弹簧从原处过去，随时可以被下一次滚动打断。
// 不支持画布或要求减少动态时不启用，.b 自己就是画好的珠子，页面静态也完整。
import sprite from '../assets/home/beads.webp?url';

const SIZE = 256, MOST = 40;
export const moving = !matchMedia('(prefers-reduced-motion: reduce)').matches && Boolean(document.createElement('canvas').getContext('2d'));

export function createBeads() {
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'), art = new Image();
  canvas.className = 'beads-layer';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  art.src = sprite;
  const soft = document.createElement('canvas');
  soft.width = soft.height = 64;
  { const c = soft.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(12,28,66,1)'); g.addColorStop(0.45, 'rgba(12,28,66,.5)'); g.addColorStop(1, 'rgba(12,28,66,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }

  const beads = Array.from({ length: MOST }, (_, i) => ({ i, x: 0, y: 0, r: 0, ox: 0, oy: 0, or: 0, vx: 0, vy: 0, vr: 0, spot: null, next: null, due: 0, tone: 0, from: 0, mix: 1, fall: 0, seed: (i * 0.6180339) % 1 }));
  const mouse = { x: -999, y: -999 };
  let ratio = 1, before = 0, shown = '';
  const fit = () => { ratio = Math.min(2, devicePixelRatio || 1); canvas.width = innerWidth * ratio; canvas.height = innerHeight * ratio; };
  addEventListener('resize', fit);
  fit();
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; } }, { passive: true });

  const place = (spot) => { const b = spot.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b.width / 2]; };
  /** 换到一组新位置。spots 按编号放；drop 里的珠子掉下去。 */
  function go(spots, { spread = 14, drop = [] } = {}) {
    const now = performance.now();
    for (const bead of beads) {
      const spot = spots[bead.i] ?? null;
      if (spot === (bead.next ? bead.next.spot : bead.spot)) continue;
      bead.next = { spot, drop: drop.includes(bead.i) };
      bead.due = now + bead.i * spread * (0.7 + 0.6 * bead.seed);
    }
  }
  function swap(bead) {
    const { spot, drop } = bead.next;
    bead.next = null;
    if (!spot) {
      if (drop) { bead.fall = 1; bead.vx = 120 + 180 * bead.seed; bead.vy = -160 - 160 * bead.seed; }
      bead.spot = null;
      return;
    }
    const [x, y, r] = place(spot);
    if (bead.r < 0.4) {
      // 新出来的珠子从同伴身上分出来；没有同伴就在原地长大
      const twin = beads[bead.i % 20];
      const near = twin !== bead && twin.r > 1 && Math.hypot(twin.x - x, twin.y - y) < innerHeight;
      bead.x = near ? twin.x : x; bead.y = near ? twin.y : y; bead.r = 0; bead.vx = bead.vy = bead.vr = 0;
    }
    bead.fall = 0;
    bead.spot = spot;
    bead.floor = Boolean(spot.closest('[data-floor]'));
    bead.float = Number(spot.closest('[data-float]')?.dataset.float) || 0;
    const reach = innerHeight * 0.9, dx = bead.x - x, dy = bead.y - y, far = Math.hypot(dx, dy) || 1, k = Math.min(1, reach / far);
    bead.ox = dx * k; bead.oy = dy * k; bead.or = bead.r - r;
    // 出发时往旁边带一点，走的是弧线
    const arc = Math.min(far, 500) * 1.5 * (bead.seed - 0.35);
    bead.vx = (-dy / far) * arc; bead.vy = (dx / far) * arc - Math.min(far, 300) * 0.6;
  }

  function draw(bead) {
    const { x, y, r } = bead;
    if (r < 0.5 || y < -80 || y > innerHeight + 90) return;
    const { floor } = bead;
    ctx.globalAlpha = floor ? 0.34 : 0.2;
    if (floor) ctx.drawImage(soft, x - r * 1.25, y + r * 0.68, r * 2.5, r * 0.62);
    else ctx.drawImage(soft, x - r * 1.2, y - r * 0.75, r * 2.5, r * 2.5);
    const stamp = (tone, alpha) => { ctx.globalAlpha = alpha; ctx.drawImage(art, tone * SIZE, 0, SIZE, SIZE, x - r * 1.064, y - r * 1.064, r * 2.128, r * 2.128); };
    if (bead.mix < 1) stamp(bead.from, 1);
    stamp(bead.tone, bead.mix);
    const word = bead.spot?.dataset.l;
    if (word && r > 16) {
      ctx.globalAlpha = Math.min(1, (r - 16) / 10);
      ctx.fillStyle = '#fff';
      const font = (px) => { ctx.font = `600 ${px}px "Garwoo Noto Sans SC","Noto Sans SC","PingFang SC",sans-serif`; };
      font(100);
      font(Math.min(r * 0.46, (r * 156) / ctx.measureText(word).width));
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(word, x, y + r * 0.04);
    }
  }
  function frame(now) {
    const dt = Math.min(0.032, (now - before) / 1000 || 0.016);
    before = now;
    for (const bead of beads) {
      if (bead.next && now >= bead.due) swap(bead);
      if (bead.fall) { bead.vy += 2600 * dt; bead.x += bead.vx * dt; bead.y += bead.vy * dt; if (bead.y > innerHeight + 120) { bead.fall = 0; bead.r = 0; } continue; }
      if (!bead.spot) { bead.r *= Math.exp(-dt * 11); bead.y -= dt * 12; continue; }
      const [x, y, r] = place(bead.spot), k = 88, c = 14.5;
      for (const [o, v, kk, cc] of [['ox', 'vx', k, c], ['oy', 'vy', k, c], ['or', 'vr', 130, 17]]) { bead[v] += (-kk * bead[o] - cc * bead[v]) * dt; bead[o] += bead[v] * dt; }
      let lx = 0, ly = 0;
      if (bead.float) {
        const d = bead.float;
        lx = Math.sin(now / 1900 + bead.seed * 40) * d; ly = Math.cos(now / 1500 + bead.seed * 60) * d;
        const mx = bead.x - mouse.x, my = bead.y - mouse.y, m = Math.hypot(mx, my), near = bead.r + 70;
        if (m < near && m > 1) { bead.vx += (mx / m) * (near - m) * 26 * dt; bead.vy += (my / m) * (near - m) * 26 * dt; }
      }
      bead.x = x + bead.ox + lx; bead.y = y + bead.oy + ly; bead.r = Math.max(0, r + bead.or);
      const tone = Number(bead.spot.dataset.t) || 0;
      if (tone !== bead.tone) { bead.from = bead.tone; bead.tone = tone; bead.mix = 0; }
      bead.mix = Math.min(1, bead.mix + dt * 3.2);
    }
    // 都停住了就不重画
    const shape = art.complete + beads.map((b) => `${b.x.toFixed(1)},${b.y.toFixed(1)},${b.r.toFixed(1)},${b.mix.toFixed(1)}`).join() + canvas.width;
    if (shape === shown) return void requestAnimationFrame(frame);
    shown = shape;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (art.complete) [...beads].sort((a, b) => a.r - b.r).forEach(draw);
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { go, beads };
}
