// 把桌面端页面用的产品界面整理成片段：项目文件（两份）、市场、个人助理。
// 用法：node scripts/pack-desk-ui.mjs <取景输出目录>。和 pack-app-ui.mjs 一样，这里只读取景脚本输出的 JSON。
// 产物写入 src/data/app-ui/desk-*.html 和 public/ui/desk-ui.css，提交进仓，构建不依赖本脚本。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFragment, serialize } from 'parse5';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (!process.argv[2]) throw new Error('用法：node scripts/pack-desk-ui.mjs <取景输出目录>');
const dir = path.resolve(process.argv[2]), read = (n) => JSON.parse(fs.readFileSync(path.join(dir, `${n}.json`), 'utf8'));
const names = ['files', 'contract', 'market', 'assistant'];

const { css, vars } = read('css');
const site = new Set(fs.readFileSync(path.join(root, 'src/styles/site.css'), 'utf8').match(/--[\w-]+(?=:)/g));
const host = Object.entries(vars).filter(([k]) => !site.has(k)).map(([k, v]) => `${k}:${v}`).join(';');
fs.writeFileSync(path.join(root, 'public/ui/desk-ui.css'), `/* 由产品界面取出，勿手改。见 README“页面里的产品界面”。 */
:host{display:block;${host};color:var(--ink);font-family:"Garwoo Noto Sans SC","Noto Sans SC","PingFang SC","Microsoft YaHei",ui-sans-serif,system-ui,sans-serif;font-size:15px;line-height:1.5;font-weight:400;letter-spacing:normal;text-align:left}
` + css.replace(/^::backdrop.*$/gm, '').replace('::placeholder{color:currentcolor}', '::placeholder{color:color-mix(in oklab,currentcolor 50%,transparent)}') + `
/* 以下是官网补的：按容器宽度排版、画出 Mac 系统按钮、窄处收起侧栏和文件树 */
:host{height:100%;container-type:inline-size}
[data-bar]{position:relative;padding-left:84px!important}
[data-bar]::before{content:"";position:absolute;left:14px;top:50%;width:12px;height:12px;margin-top:-6px;border-radius:50%;background:#ff5f57;box-shadow:20px 0 #febc2e,40px 0 #28c840}
[data-logo]{content:var(--ui-logo)}
@container (width < 57rem){[data-tree]{display:none!important}}
@container (width < 48rem){[data-nav],[data-wide]{display:none!important}button{white-space:nowrap}}
`);

const attr = (n, k) => n.attrs?.find((a) => a.name === k)?.value;
const set = (n, k, v) => { const a = n.attrs.find((x) => x.name === k); if (a) a.value = v; else n.attrs.push({ name: k, value: v }); };
const walk = (n, f) => { if (f(n)) return n; for (const c of n.childNodes ?? []) { const r = walk(c, f); if (r) return r; } return null; };
const tidy = (html) => html
  .replace(/^<body/, '<div').replace(/<\/body>$/, '</div>')
  .replace(/\/[^<>"]*\/folders\//g, '~/Documents/')                     // 录制用的临时目录换成常见位置
  .replaceAll('UI测试本人', '我').replace(/ · synthetic[\w-]*/g, '').replace(/synthetic[\w-]*/g, 'local')
  .replace(/ (hover|focus|focus-visible|focus-within|active|disabled:hover|group-hover|motion-safe|dark):[^\s"]+/g, '')
  .replace(/ (href|tabindex|data-testid|data-state)="[^"]*"/g, '')
  .replace(/ (data-)?value="[a-z]+[_-][0-9a-f]{12,}"/g, '')
  .replace(/ id="[^"]*"/g, '')
  .replace(/<(\/?)h1\b/g, '<$1div');                                    // 页面自己的标题只有一个
for (const n of names) {
  const t = parseFragment(tidy(read(n).html));
  set(walk(t, (k) => /(^| )h-10 /.test(attr(k, 'class') ?? '')), 'data-bar', '');
  const nav = walk(t, (k) => k.tagName === 'aside' || k.tagName === 'nav'); if (nav) set(nav, 'data-nav', '');
  walk(t, (k) => { if (k.tagName === 'img') { const wide = +attr(k, 'width') > 40; set(k, 'src', wide ? '/brand/wordmark-light.webp' : '/brand/head-light.webp'); if (wide) set(k, 'data-logo', ''); } return false; });
  // 窄处不够宽：收起文件树和次要按钮
  walk(t, (k) => {
    if (k.tagName === 'aside' && k !== nav) set(k, 'data-tree', '');
    if (k.tagName === 'button' && /收进资料库|导入文件|和外部 AI 聊|导入包文件/.test(serialize(k))) set(k, 'data-wide', '');
    return false;
  });
  const html = serialize(t);
  if (/\/Users\/|run-[A-Za-z0-9]{6}|127\.0\.0\.1/.test(html)) throw new Error(`${n} 里还有本机路径`);
  fs.writeFileSync(path.join(root, `src/data/app-ui/desk-${n}.html`), html);
  console.log(`desk-${n}`, html.length);
}
