// 渲染首页那间屋子的光影图，写入 src/assets/room/。产物提交进仓，构建不依赖本脚本。
// 用法：在 site/ 下执行 node scripts/room/render.mjs <工作目录> [--draft] [图名…]，需要 C 编译器。
// 每种光单独渲染成一层，存在工作目录里，已有的层不重算；look.json 决定各层的颜色和明暗，只调颜色时几秒就能重出。
// 正式渲染全部图层约半小时；--draft 是低清草稿，只写进工作目录，不动仓里的图。
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), draft = args.includes('--draft');
const [work, ...picked] = args.filter((a) => a !== '--draft');
if (!work) throw new Error('用法：node scripts/room/render.mjs <工作目录> [--draft] [图名…]');
const dir = path.resolve(work, draft ? 'draft' : 'final');
fs.mkdirSync(dir, { recursive: true });

// 图层名：构图 h 首屏、s 滚动场景、e 结尾、p 三台手机、n 夜班、r 桌上没有屏幕；数字是光源，0 环境、1 和 2 晨光、3 夕照、4 台灯
const SCENE = { h: [0, 1920], s: [1, 1920], e: [2, 1600], p: [3, 1920], n: [4, 1920], r: [5, 1920] };
const samples = (name) => ({ h2: 30, h4: 36, e0: 24, e1: 24, e4: 28 })[name] ?? 40;
const look = JSON.parse(fs.readFileSync(path.join(here, 'look.json'), 'utf8'));
const images = picked.length ? picked : Object.keys(look);
for (const n of images) if (!look[n]) throw new Error(`look.json 里没有 ${n}`);

const bin = path.join(dir, 'room');
execFileSync('cc', ['-O3', '-march=native', '-ffast-math', '-o', bin, path.join(here, 'room.c'), '-lpthread', '-lm'], { stdio: 'inherit' });
for (const name of new Set(images.flatMap((n) => look[n].layers.map(([f]) => f)))) {
  const file = path.join(dir, `${name}.bin`), [scene, width] = SCENE[name[0]];
  if (fs.existsSync(file)) continue;
  // 先写临时文件，中途停掉不会留下半张
  execFileSync('nice', ['-n', '10', bin, String(scene), name[1], String(draft ? 384 : width), String(draft ? 9 : samples(name)), `${file}.part`, '3'], { stdio: 'inherit' });
  fs.renameSync(`${file}.part`, file); console.log('图层', name);
}

const load = (name) => { const b = fs.readFileSync(path.join(dir, `${name}.bin`)); return { w: b.readInt32LE(0), h: b.readInt32LE(4), d: new Float32Array(b.buffer.slice(b.byteOffset + 8, b.byteOffset + b.length)) }; };
// r 和 p 两组里嘎呜不总在场，它落脚处的影子要抹掉（在场时由页面补上）：用上下两行的光线把中间接起来
const FEET = { r: [1125, 1275], p: [310, 490] };
function wipe({ w, d }, name) {
  const at = w === 1920 && FEET[name[0]]; if (!at) return;
  const [x0, x1] = at, y0 = 1012, y1 = 1058, line = (y) => Array.from({ length: x1 - x0 }, (_, i) => [0, 1, 2].map((j) => { let sum = 0; for (let k = -12; k <= 12; k++) for (let r = -2; r <= 2; r++) sum += d[((y + r) * w + x0 + i + k) * 3 + j]; return sum / 125; }));
  const top = line(y0), low = line(y1);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) for (let j = 0; j < 3; j++) {
    const v = (y - y0) / (y1 - y0), i = x - x0, soft = Math.min(1, Math.min(i, x1 - 1 - x) / 24, Math.min(y - y0, y1 - y) / 6), n = (y * w + x) * 3 + j;
    d[n] += (top[i][j] * (1 - v) + low[i][j] * v - d[n]) * soft;
  }
}
const tone = (x) => { x = Math.max(0, x); return x * (1 + x / 6.5) / (1 + x); }; // 高光柔和收拢
for (const name of images) {
  const { exposure, layers } = look[name], src = layers.map(([f, c]) => [load(f), c]), { w, h } = src[0][0], out = Buffer.alloc(w * h * 3);
  for (const [n, [name]] of layers.entries()) wipe(src[n][0], name);
  let seed = 1;
  for (let i = 0; i < w * h; i++) for (let j = 0; j < 3; j++) {
    let y = 0; for (const [s, k] of src) y += s.d[i * 3 + j] * k[j];
    y = tone(y * exposure); y = y <= .0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - .055;
    seed = (seed * 1103515245 + 12345) & 0x7fffffff; // 加一点噪点，避免大片渐变出现色带
    out[i * 3 + j] = Math.max(0, Math.min(255, y * 255 + (seed / 0x7fffffff - .5) * 1.6));
  }
  const to = path.join(draft ? dir : path.resolve(here, '../../src/assets/room'), `${name}.webp`);
  const info = await sharp(out, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 90, smartSubsample: true, effort: 6 }).toFile(to);
  console.log(name, `${info.width}x${info.height}`, `${info.size >> 10} KB`);
}
