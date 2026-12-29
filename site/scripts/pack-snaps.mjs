// 把从产品里取出的界面整理成首页和专题页用的片段：整窗、手机宽度，或只取其中一块；样式合并成一份，颜色用官网令牌。
// 用法：node scripts/pack-snaps.mjs <取景输出目录>。取景脚本不在本仓，这里只读它输出的 JSON。
// 产物写入 src/data/snaps/ 和 public/ui/snap*.css，提交进仓，构建不依赖本脚本。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFragment, serialize } from 'parse5';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (!process.argv[2]) throw new Error('用法：node scripts/pack-snaps.mjs <取景输出目录>');
const dir = path.resolve(process.argv[2]), to = path.join(root, 'src/data/snaps'), ui = path.join(root, 'public/ui');
const card = { has: '起草好了', in: (n) => cls(n).includes('rounded-[5px]') }, dialog = (n) => cls(n).includes('rounded-xl');
const page = (n) => n.tagName === 'section' && / mx-auto /.test(` ${cls(n)} `);

// 整窗给 w、h；只取一块给 has（里面的字）和 in（哪种元素）；game 只要窗口里的小游戏；没有 w 的那几块跟着容器宽度排版
const SNAPS = {
  'win-chat': { from: 'chat-card', w: 1120, h: 718 }, 'win-try': { from: 'try-1', w: 1120, h: 718 }, 'win-play': { from: 'play-1r', w: 1120, h: 718 },
  'win-apps': { from: 'play-1', w: 1120, h: 718 }, 'win-team': { from: 'pick-Claude', w: 1120, h: 718 }, 'win-data': { from: 'w-2', w: 1120, h: 718 }, 'win-pack': { from: 'fit-1', w: 1120, h: 718 },
  draft: { from: 'chat-card', ...card }, confirm: { from: 'confirm', has: '应用名称', in: dialog }, change: { from: 'change-preview', has: '会改什么', in: dialog },
  'game-try': { from: 'try-1', game: true, w: 700, h: 560 }, 'game-bubble': { from: 'bubble-1', game: true, w: 700, h: 560 },
  'slim-try': { from: 'try-1', game: true, w: 358, h: 466 }, 'slim-play': { from: 'play-1r', game: true, w: 358, h: 466 },
  'phone-fit': { from: 'p-fit', has: '手臂', in: page, w: 330 }, 'phone-bp': { from: 'p-bp', has: '早上', in: page, w: 330 }, 'phone-math': { from: 'p-math', game: true, w: 360, h: 733 },
  fit: { from: 'fit-1', has: '手臂绕环', in: page, w: 620 },
  stop: { from: 'flow-run4', has: '没有完成', in: (n) => n.tagName === 'details' && cls(n).includes('border-t') },
  switch: { from: 'switch', has: '改记录', in: (n) => n.tagName === 'ul' && cls(n).includes('divide-y') },
  tier: { from: 'tier', has: '省的模型', in: (n) => n.tagName === 'section' && cls(n).includes('mt-5') },
  grant: { from: 'grant-2', has: '其他应用的记录', in: (n) => n.tagName === 'section' && cls(n).includes('rounded-lg') },
  update: { from: 'update', has: '有新版本', in: (n) => n.tagName === 'section' },
};

function cls(n) { return attr(n, 'class') ?? ''; }
function attr(n, k) { return n.attrs?.find((a) => a.name === k)?.value; }
function set(n, k, v) { const a = n.attrs.find((x) => x.name === k); if (a) a.value = v; else n.attrs.push({ name: k, value: v }); }
function* all(n) { for (const c of n.childNodes ?? []) { yield c; yield* all(c); } }
const text = (n) => (n.nodeName === '#text' ? n.value : (n.childNodes ?? []).map(text).join(''));
const read = (n) => JSON.parse(fs.readFileSync(path.join(dir, `${n}.json`), 'utf8'));
const shots = Object.fromEntries([...new Set(Object.values(SNAPS).map((s) => s.from))].map((n) => [n, read(n)]));

// ---- 样式。各片段的规则都是同一份样式表的子集、次序一致，逐层按次序并起来
const rules = (css) => { const out = []; let depth = 0, from = 0; for (let i = 0; i < css.length; i++) { if (css[i] === '{') depth++; else if (css[i] === '}' ? --depth === 0 : css[i] === ';' && !depth) { out.push(css.slice(from, i + 1).trim()); from = i + 1; } } return out; };
const flat = (s) => s.replace(/\s+/g, '').replace(/;}/g, '}').replace(/(?<![\d.])0\./g, '.').replace(/([:,(])0px/g, '$10').toLowerCase();
const layers = new Map(), loose = [], vars = {};
const merge = (into, list) => { let at = 0; for (const rule of list) { const key = flat(rule), found = into.findIndex((x) => x.key === key); if (found >= 0) { at = Math.max(at, found + 1); continue; } into.splice(at++, 0, { key, rule }); } };
for (const { css, vars: own } of Object.values(shots)) {
  for (const [k, v] of Object.entries(own)) vars[k] ??= v;
  for (const rule of rules(css)) {
    const [, name, body] = rule.match(/^@layer ([\w-]+)\s*\{([\s\S]*)\}$/) ?? [];
    if (name) { if (!layers.has(name)) layers.set(name, []); merge(layers.get(name), rules(body)); } else if (!rule.startsWith('@layer')) merge(loose, [rule]);
  }
}
const site = new Set(fs.readFileSync(path.join(root, 'src/styles/site.css'), 'utf8').match(/--[\w-]+(?=:)/g));
const host = Object.entries(vars).filter(([k]) => !site.has(k)).map(([k, v]) => `${k}:${v}`).join(';');
const still = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent}';
const { font, size, lh, ls } = shots['chat-card'];
fs.mkdirSync(ui, { recursive: true });
fs.writeFileSync(path.join(ui, 'snap.css'), `/* 由产品界面取出，勿手改。见 scripts/pack-snaps.mjs。 */
/* 字标跟着明暗换，图由 Snap.astro 给 */
[data-word]{content:var(--ui-logo)}
@layer properties,theme,base,components,utilities;
:host{display:block;container-type:inline-size;${host};color:var(--ink);font-family:"Garwoo Noto Sans SC",${font};font-size:${size};line-height:${lh};letter-spacing:${ls ?? 'normal'};text-align:left}
.page{position:relative;overflow:hidden;background:var(--panel)}
.page[style]{transform:scale(tan(atan2(100cqw,var(--w))));transform-origin:0 0;width:var(--w);height:var(--h,auto)}
.only{max-width:none!important;max-height:none!important;width:100%!important;margin:0!important;box-shadow:none!important}
.frame{display:block;overflow:hidden}
${still}
${[...layers].map(([name, list]) => `@layer ${name}{${list.map((x) => x.rule).join('\n')}}`).join('\n')}
${loose.map((x) => x.rule).join('\n')}
`);
// 小游戏自己的样式：两种玩法各一份。视口单位换成容器单位，所以放在多宽的框里都照原样排
const games = new Map();
const gameSheet = (css) => {
  if (!games.has(css)) {
    const name = games.size ? `snap-game-${games.size + 1}` : 'snap-game'; games.set(css, name);
    fs.writeFileSync(path.join(ui, `${name}.css`), `/* 由产品界面取出，勿手改。见 scripts/pack-snaps.mjs。 */\n:host{display:block;container-type:inline-size}\n.b[style]{transform:scale(tan(atan2(100cqw,var(--w))));transform-origin:0 0;width:var(--w);height:var(--h)}\n.b{container-type:size;height:100%;overflow:hidden}\n${still}\n`
      + css.replace(/([\d.]+)[sdl]?v([wh])\b/g, '$1cq$2').replace(/:root/g, ':host').replace(/html, body \{/, '.b {').replace(/(^|\n)body \{/g, '$1.b {').replace(/ fixed;/g, ';'));
  }
  return games.get(css);
};

// ---- 结构
const tidy = (html) => html.replace(/^<body/, '<div').replace(/<\/body>$/, '</div>')
  .replaceAll('/assets/garwoo-logo.png', '/brand/head-light.webp').replaceAll('/assets/logo-light.png', '/brand/wordmark-light.webp').replaceAll('/assets/logo-dark.png', '/brand/wordmark-dark.webp').replaceAll('/home-workout.jpg', '/home/workout.webp')
  .replace(/ (href|tabindex|data-testid|data-state|id|for|name)="[^"]*"/g, '')
  .replace(/ aria-(controls|labelledby|describedby)="[^"]*"/g, '');
const link = (name) => `<link rel="stylesheet" href="/ui/${name}.css">`;
const size_ = ({ w, h }) => (w ? ` style="--w:${w}px${h ? `;--h:${h}px` : ''}"` : '');
fs.rmSync(to, { recursive: true, force: true }); fs.mkdirSync(to, { recursive: true });
const index = {};
for (const [name, spec] of Object.entries(SNAPS)) {
  const shot = shots[spec.from]; let out;
  if (spec.game) out = `${link(gameSheet(shot.frame.css))}<div class="b"${size_(spec)}>${tidy(shot.frame.html)}</div>`;
  else {
    let tree = parseFragment(tidy(shot.html));
    if (spec.has) {
      const hit = [...all(tree)].filter((n) => n.tagName && spec.in(n) && text(n).includes(spec.has)).pop();
      if (!hit) throw new Error(`${spec.from} 里没有“${spec.has}”`);
      set(hit, 'class', `${cls(hit)} only`); tree = { ...tree, childNodes: [hit] };
    }
    for (const n of all(tree)) {
      if (n.tagName === 'select') { const v = attr(n, 'data-value'); for (const o of all(n)) if (o.tagName === 'option' && (attr(o, 'value') ?? text(o)) === v) set(o, 'selected', ''); }
      if (n.tagName === 'textarea' && attr(n, 'value')) n.childNodes = [{ nodeName: '#text', value: attr(n, 'value'), parentNode: n }];
      if (n.tagName === 'img' && /wordmark-/.test(attr(n, 'src'))) set(n, 'data-word', '');
    }
    let html = serialize(tree);
    if (shot.frame && !spec.has) html = html.replace(/<iframe[^>]*class="([^"]*)"[^>]*>[\s\S]*?<\/iframe>/, (_, c) => `<div class="${c} frame"><template shadowrootmode="open">${link(gameSheet(shot.frame.css))}<div class="b">${tidy(shot.frame.html)}</div></template></div>`);
    out = `${link('snap')}<div class="page"${size_(spec)}>${html}</div>`;
  }
  fs.writeFileSync(path.join(to, `${name}.html`), out);
  index[name] = spec.h ? `${spec.w}/${spec.h}` : null; console.log(name.padEnd(12), `${(out.length / 1024).toFixed(1)} KB`);
}
fs.writeFileSync(path.join(to, 'index.json'), `${JSON.stringify(index, null, 2)}\n`);
console.log('snap.css', `${(fs.statSync(path.join(ui, 'snap.css')).size / 1024).toFixed(1)} KB`, [...layers].map(([n, l]) => `${n} ${l.length}`).join(', '));
