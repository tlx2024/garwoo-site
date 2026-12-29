// 首页的小珠子：四种颜色各渲染一颗，横排成 src/assets/home/beads.webp，每颗 256×256。
// 材质照吉祥物：哑光塑料，左上一扇窗的柔光，底下有桌面的反光。用法：node scripts/make-beads.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
const S = 256, SS = 3, R = 0.94;
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mix = (a, b, t) => a + (b - a) * t, clamp = (x) => Math.min(1, Math.max(0, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lin = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const key = norm([-0.55, 0.72, 0.62]);
const tones = [['#0650ff', 0.62], ['#12b4fa', 0.6], ['#0a2a66', 0.5], ['#e9ecf4', 0.2]];
const out = Buffer.alloc(S * tones.length * S * 4);
tones.forEach(([hex, gloss], k) => {
  const base = lin(hex);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const sum = [0, 0, 0]; let cover = 0;
    for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
      const u = ((x + (i + 0.5) / SS) / S * 2 - 1) / R, v = -((y + (j + 0.5) / SS) / S * 2 - 1) / R, d = u * u + v * v;
      if (d > 1) continue;
      cover++;
      const n = [u, v, Math.sqrt(1 - d)], nz = n[2], r = [2 * nz * n[0], 2 * nz * n[1], 2 * nz * nz - 1];
      const wrap = clamp((dot(n, key) + 0.35) / 1.35), sky = 0.5 + 0.5 * n[1], fres = 0.04 + 0.96 * (1 - nz) ** 5;
      const h = clamp(dot(r, key)), box = 0.3 * h ** 7 + 0.95 * smooth(0.945, 0.995, h);
      const floor = clamp(-n[1] - 0.15) ** 1.4;
      for (let c = 0; c < 3; c++) {
        const tint = [0.93, 0.96, 1.05][c];
        let light = base[c] * (0.2 + 1.02 * wrap * [1.03, 1, 0.96][c] + 0.24 * sky * tint) + base[c] * floor * 0.5;
        light += box * gloss * 0.5 + fres * 0.36 * mix(0.55, 1, sky) * tint * (k === 3 ? 0.3 : 0.8);
        sum[c] += light;
      }
    }
    const o = (y * S * tones.length + k * S + x) * 4;
    for (let c = 0; c < 3; c++) { const l = cover ? sum[c] / cover : 0; out[o + c] = Math.round(255 * clamp((l * (1 + l * 0.08)) / (1 + l * 0.18)) ** (1 / 2.2)); }
    out[o + 3] = Math.round(255 * cover / (SS * SS));
  }
});
await sharp(out, { raw: { width: S * tones.length, height: S, channels: 4 } }).webp({ quality: 92, alphaQuality: 100 }).toFile(fileURLToPath(new URL('../src/assets/home/beads.webp', import.meta.url)));
