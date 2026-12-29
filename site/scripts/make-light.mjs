// 整站墙上的那片窗光：两列三行的窗格和几片叶影，上下能接起来。只有透明度，颜色是白。
// 输出 src/assets/home/light.webp，用法：node scripts/make-light.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
const W = 720, H = 690, P = H / W;
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const pane = (a, b, x, s) => step(a - s, a + s, x) * (1 - step(b - s, b + s, x));
const leaves = Array.from({ length: 9 }, (_, i) => [0.2 + ((i * 0.37) % 0.6), (i * 0.23) % P, 0.03 + (i % 3) * 0.014, 0.075 + (i % 4) * 0.012, i * 1.3]);
const out = Buffer.alloc(W * H * 4, 255);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const u = x / W, v = y / W, soft = 0.03 + 0.012 * Math.sin((v / P) * Math.PI * 2);
  let lit = 0;
  for (const a of [0.1, 0.37, 0.64]) lit += pane(a, a + 0.22, u, soft) * (pane(0.07, 0.42, v, soft) + pane(0.5, 0.85, v, soft));
  let shade = 0;
  for (const [cx, cy, rx, ry, turn] of leaves) for (const wrap of [-P, 0, P]) {
    const dx = u - cx, dy = v - cy - wrap, a = dx * Math.cos(turn) + dy * Math.sin(turn), b = dy * Math.cos(turn) - dx * Math.sin(turn);
    shade += 0.62 * Math.exp(-(a * a) / (rx * rx) - (b * b) / (ry * ry));
  }
  out[(y * W + x) * 4 + 3] = Math.round(255 * Math.min(1, lit) * (1 - 0.8 * Math.min(1, shade)));
}
await sharp(out, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 80, alphaQuality: 90 }).toFile(fileURLToPath(new URL('../src/assets/home/light.webp', import.meta.url)));
