// 把从产品里取出的界面整理成首页用的片段：共用一份样式，状态不同的卡片放在同一扇窗里切换。
// 用法：node scripts/pack-app-ui.mjs <取景输出目录>。取景在产品的隔离环境里用虚构数据完成，取景脚本不在本仓，这里只读它输出的 JSON。
// 产物写入 src/data/app-ui/ 和 public/ui/app-ui.css，提交进仓，构建不依赖本脚本。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFragment, serialize } from 'parse5';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (!process.argv[2]) throw new Error('用法：node scripts/pack-app-ui.mjs <取景输出目录>');
const dir = path.resolve(process.argv[2]) + path.sep, to = path.join(root, 'src/data/app-ui');
fs.mkdirSync(to, { recursive: true });
const read = (n) => JSON.parse(fs.readFileSync(`${dir}${n}.json`, 'utf8'));
const names = ['wide-a', 'wide-b', 'receipt-today', 'slim-a', 'slim-b', 'settings-wide', 'app-exam-prep', 'app-household-expense', 'app-pet-care', 'app-job-search', 'app-homework'];
const snaps = Object.fromEntries(names.map((n) => [n, read(n)]));

// ---- 样式：一份，断点是容器查询
const { css: raw, vars, dark } = JSON.parse(fs.readFileSync(`${dir}css.json`, 'utf8'));
const site = new Set((fs.readFileSync(path.join(root, 'src/styles/site.css'), 'utf8').match(/--[\w-]+(?=:)/g)));
const host = Object.entries(vars).filter(([k]) => !site.has(k) && k !== '--shadow-modal');
const css = `/* 由产品界面取出，勿手改。见 README“首页里的产品界面”。 */\n:host{display:block;${host.map(([k, v]) => `${k}:${v}`).join(';')};color:var(--ink);font-family:"Garwoo Noto Sans SC","Noto Sans SC","PingFang SC","Microsoft YaHei",ui-sans-serif,system-ui,sans-serif;font-size:15px;line-height:1.5;font-weight:400;letter-spacing:normal;text-align:left}\n` + raw.replace(/^::backdrop.*$/gm, '').replace(/100d?vh/g, '100%').replace(/: /g, ':').replace(/; /g, ';').replace(/;}/g, '}').replace(/\n{2,}/g, '\n');
fs.mkdirSync(path.join(root, 'public/ui'), { recursive: true });
fs.writeFileSync(path.join(root, 'public/ui/app-ui.css'), css.replace('::placeholder{color:currentcolor}', '::placeholder{color:color-mix(in oklab,currentcolor 50%,transparent)}') + `
/* 以下是官网补的：按容器宽度排版、切换前后状态、画出 Mac 系统按钮 */
:host{height:100%;container-type:inline-size}
:host([data-now=after]) [data-when=before],:host([data-now=before]) [data-when=after]{display:none!important}
[data-bar]{position:relative;padding-left:84px!important}
[data-bar]::before{content:"";position:absolute;left:14px;top:50%;width:12px;height:12px;margin-top:-6px;border-radius:50%;background:#ff5f57;box-shadow:20px 0 #febc2e,40px 0 #28c840}
[data-skip]{margin-top:-92px}
/* 产品卡片自己的断点（Tailwind @lg） */
@container (width >= 32rem){.\\@lg\\:flex-row{flex-direction:row}.\\@lg\\:border-t-0{border-top-width:0}.\\@lg\\:border-l{border-left:1px solid var(--line-soft)}.\\@lg\\:max-h-none{max-height:none}.\\@lg\\:w-\\[38\\%\\]{width:38%}}
/* 手机上只留标题栏和卡片 */
@container (width < 30rem){[data-skip],[data-nav],[data-head]{display:none!important}[data-chart]{height:236px!important}}
[data-cards]{position:relative;overflow:hidden;height:calc(100% - 40px);background:var(--panel)}
[data-cards]>div{padding:14px;transform:translateY(calc(var(--y,0px)*-1));transition:transform 1.1s cubic-bezier(.6,0,.2,1)}
@media(prefers-reduced-motion:reduce){[data-cards]>div{transition:none}}
`);

// ---- 结构
const walk = (n, f) => { if (f(n)) return n; for (const c of n.childNodes ?? []) { const r = walk(c, f); if (r) return r; } return null; };
const attr = (n, k) => n.attrs?.find((a) => a.name === k)?.value;
const set = (n, k, v) => { const a = n.attrs.find((x) => x.name === k); if (a) a.value = v; else n.attrs.push({ name: k, value: v }); };
const byId = (t, id) => walk(t, (n) => attr(n, 'id') === id);
const tidy = (html) => html
  .replace(/^<body/, '<div').replace(/<\/body>$/, '</div>')
  .replace(/ src="[^"]*(garwoo|logo|mascot|head)[^"]*"/gi, ' src="/brand/head-light.webp"')
  .replace(/更新于 [\d-]{10} \d\d:\d\d/g, '更新于 2026-12-20 08:02')               // 服务端时钟是录制当天，下面几处都换成演示日
  .replace(/ (hover|focus|focus-visible|focus-within|active|disabled:hover|group-hover|motion-safe|dark):[^\s"]+/g, '')
  .replace(/下次 [\d-]{10} 21:00/g, '下次 2026-12-20 21:00').replace(/上次 [\d-]{10} 21:00/g, '上次 2026-12-19 21:00').replace(/下次 [\d-]{10} 20:00/g, '下次 2026-12-27 20:00')
  .replace(/[\d-]{10} \d\d:\d\d(?=　每晚)/g, '2026-12-19 21:00').replace(/[\d-]{10} \d\d:\d\d(?=　这个应用)/g, '2026-12-20 20:00')
  .replace(/允许到 [\d-]{10} \d\d:\d\d/g, '允许到 2027-05-22 20:00')
  .replace(/ (href|tabindex|data-testid|data-state)="[^"]*"/g, '')                 // 产品内部链接和编号不带出来
  .replace(/ (data-)?value="wiki_[^"]*"/g, '')
  .replace(/ id="(?!cockpit-card-)[^"]*"/g, '');
const tree = (n) => parseFragment(tidy(snaps[n].html));
const swap = (base, id, variants) => { // 同一张卡的不同状态并排放，靠外层 data-now 切换
  const node = byId(base, id), up = node.parentNode, at = up.childNodes.indexOf(node);
  const made = variants.map(([key, n]) => { set(n, 'data-when', key); n.parentNode = up; return n; });
  up.childNodes.splice(at, 1, ...made);
};
// 改版输入条在页面最上面，取景时往下滚过它
const skip = (t) => { const grid = byId(t, 'cockpit-card-today').parentNode, kids = grid.parentNode.childNodes.filter((c) => c.tagName), form = kids[kids.indexOf(grid) - 1]; if (form && /说说你想怎么改版面/.test(serialize(form))) set(form, 'data-skip', ''); set(walk(t, (n) => n.tagName === 'aside'), 'data-nav', ''); set(walk(t, (n) => n.tagName === 'header' && /知识主页/.test(serialize(n))), 'data-head', ''); };
// 产品按卡片宽度算曲线的横坐标，窄窗口换宽度时照同样的算法重排
const widen = (t, extra) => walk(t, (n) => {
  if (n.tagName !== 'svg' || attr(n, 'viewBox') !== '0 0 338 238') return false;
  const k = (338 - 64 + extra) / (338 - 64), X = (x) => (+x > 47 ? 48 + (+x - 48) * k : +x).toFixed(1);
  set(n, 'viewBox', `0 0 ${338 + extra} 238`);
  walk(n, (c) => { for (const a of c.attrs ?? []) { if (/^(x|x1|x2|cx)$/.test(a.name)) a.value = X(a.value); else if (a.name === 'width' && c.tagName === 'rect') a.value = (a.value * k).toFixed(1); else if (a.name === 'd') a.value = a.value.replace(/([ML])([\d.]+),/g, (_, m, x) => `${m}${X(x)},`); } return false; });
  return false;
});
// 去掉几行复盘记录，连同外面的列表项一起去，不留空行
const drop = (t, gone) => { walk(t, (n) => { if (n.childNodes) n.childNodes = n.childNodes.filter((c) => !(c.tagName === 'details' && gone(serialize(c)))); return false; }); walk(t, (n) => { if (n.childNodes) n.childNodes = n.childNodes.filter((c) => !(c.tagName === 'li' && !c.childNodes.length)); return false; }); };
const unscroll = (t) => walk(t, (n) => { const st = attr(n, 'style'); if (st && /margin-top:-\d/.test(st)) set(n, 'style', st.replace(/;?margin-top:-[\d.]+px/, '')); return false; });
const save = (name, frag) => { const h = serialize(frag); fs.writeFileSync(`${to}/${name}.html`, h); console.log(name, h.length); };
for (const w of ['wide', 'slim']) {
  const base = tree(`${w}-b`), a = tree(`${w}-a`), today = 'cockpit-card-today', trend = 'cockpit-card-weight-trend', rev = 'cockpit-card-reviews';
  const receipt = byId(tree('receipt-today'), today);
  // 收据是单卡取的，位置沿用整页里的
  set(receipt, 'style', attr(byId(base, today), 'style') ?? '');
  swap(base, today, [['before', byId(a, today)], ['after', receipt]]);
  swap(base, trend, [['before', byId(a, trend)], ['after', byId(base, trend)]]);
  swap(base, rev, [['before', byId(a, rev)], ['after', byId(base, rev)]]);
  const bar = walk(base, (n) => /(^| )h-10 /.test(attr(n, 'class') ?? '')); set(bar, 'data-bar', '');
  // 前一状态里没有滚动偏移，后一状态带着录制时的滚动，去掉
  walk(base, (n) => { const st = attr(n, 'style'); if (st && /margin-top:-\d/.test(st)) set(n, 'style', st.replace(/;?margin-top:-[\d.]+px/, '')); return false; });
  // 每日日志那一行是录制机当天自动生成的，不属于演示的一周
  drop(base, (html) => /([\d-]{10}) 每日日志/.exec(html)?.[1] > '2026-12-20');
  if (w === 'wide') { skip(base); save('weight', base); }
  else {
    const grid = byId(base, today).parentNode, wrap = parseFragment('<div data-cards><div></div></div>');
    const inner = wrap.childNodes[0].childNodes[0]; inner.childNodes = [grid]; grid.parentNode = inner; widen(grid, 80);
    const shell = parseFragment('<div style="height:100%"></div>'); shell.childNodes[0].childNodes = [bar, wrap.childNodes[0]]; save('cards', shell);
  }
}
{ // 设置是弹窗：去掉定位与遮罩，滚动高度放开
  const t = tree('settings-wide');
  // 只留勾选框和“用过几次”可以操作，点了没有反应的按钮不接收操作
  walk(t, (n) => { if (n.tagName === 'button') set(n, 'inert', ''); return false; });
  save('settings', t);
  // 单张卡片，给小秘书详情页用
  const one = (id, name, extra) => { const t = tree('slim-b'), card = byId(t, id); drop(card, (html) => /每日日志/.test(html)); widen(card, extra); const box = parseFragment('<div style="height:100%"></div>'); box.childNodes[0].childNodes = [card]; save(name, box); };
  one('cockpit-card-weight-trend', 'trend', 180); one('cockpit-card-reviews', 'summary', 0);
}
for (const n of names.filter((x) => x.startsWith('app-'))) { const t = tree(n); set(walk(t, (k) => /(^| )h-10 /.test(attr(k, 'class') ?? '')), 'data-bar', ''); unscroll(t); skip(t); walk(t, (c) => { if (/^cockpit-card-/.test(attr(c, 'id') ?? '') && walk(c, (g) => g.tagName === 'svg' && +(attr(g, 'viewBox') ?? '0 0 0').split(' ')[2] > 300)) set(c, 'data-chart', ''); return false; }); save(n.slice(4), t); }
