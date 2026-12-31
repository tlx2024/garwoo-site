// Check actual build artifacts: stale product claims, endpoints, local links and robots policy.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { walk } from './lib.mjs';
import { siteTarget } from '../site-target.mjs';
import { artifactProblems } from './artifact-policy.mjs';
import { STALE, toneProblems, typographyProblems, visibleText } from './tone.mjs';
import { manifestProblems } from '../src/lib/manifest.mjs';
import { LEGAL, legalPagePlaceholders, legalProblems } from '../src/data/legal.mjs';

const target = siteTarget(process.env);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(root, target.outDir);
const htmlFiles = walk(dist).filter((file) => file.endsWith('.html'));
if (!htmlFiles.length) throw new Error('No built HTML found');
const problems = [];
for (const file of walk(dist).filter(file => /\.(html|js|mjs|css|json|xml|txt|svg)$/i.test(file))) {
  const text = fs.readFileSync(path.join(dist, file), 'utf8');
  for (const problem of artifactProblems(text, target)) problems.push(`${file}: ${problem}`);
}
problems.push(...legalProblems(LEGAL).map((problem) => `src/data/legal.mjs: ${problem}`));
const titles = new Map();
const knownMistranslations = [
  [/^legal\/(?:privacy|terms)\//, /mobile phone passwords|only press when/i],
  [/^egress\//, /placed on the market|not be saved outside these platforms/i],
  [/^mobile\//, /F-03 is resistant to scrubbing/i],
  [/^packs\//, /make your body into a package|what is this bag|what['’]s in the bag|starter kit|starting package|starter package/i],
  [/^pricing\//, /\d\s+points?\b|points refill|deduct points|member points/i],
  [/^download\//, /invite internal beta|invite closed beta/i],
  [/^(?:docs|enterprise|pricing)\//, /Garwoo Enterprise(?: Edition)?/i],
];
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(dist, file), 'utf8');
  const copy = visibleText(html);
  if (/了解内测|邀请内测|申请内测|invite-only beta|closed beta/i.test(copy))
    problems.push(`${file}: obsolete invitation-only desktop access`);
  const sourcePath = file.replace(/^en\//, '');
  const chinese = !file.startsWith('en/');
  // 本体动态没有英文对应页，语言切换回英文首页。文章正文只查过期数字，不查口吻和排版。
  const chineseOnly = /^insights\//.test(sourcePath);
  const article = /^insights\/[^/]+\//.test(sourcePath);
  if (chineseOnly && !chinese) problems.push(`${file}: insights are Chinese only`);
  const alternate = chineseOnly ? 'en/index.html' : chinese ? `en/${file}` : sourcePath;
  const language = chinese ? 'zh-CN' : 'en';
  if (!html.includes(`<html lang="${language}"`)) problems.push(`${file}: wrong document language`);
  if (!fs.existsSync(path.join(dist, alternate))) problems.push(`${file}: missing alternate language page`);
  const alternateUrl = `${target.base}/${alternate.replace(/index\.html$/, '')}`;
  if (!html.match(/<a\b[^>]+data-language-switch[^>]*>/g)?.some(link => link.includes(`href="${alternateUrl}"`)))
    problems.push(`${file}: missing language switch to ${alternateUrl}`);
  // 出网清单的正文按契约原文照搬，术语不查；其余规则照常。
  // Starlight 文档页自带界面文字（搜索、目录），只查口吻与过期说法。
  if (article) {
    const stale = copy.match(STALE);
    if (stale) problems.push(`${file}: 过期或错误说法：“${stale[0]}”`);
  } else for (const problem of toneProblems(copy, { terms: !/^egress\//.test(sourcePath) && !/^docs\/./.test(sourcePath) }))
    problems.push(`${file}: ${problem}`);
  if (!chinese) {
    // 英文页不该剩中文；语言切换和品牌字除外。文档页由 Starlight 管。
    const left = !/^docs\//.test(sourcePath) && copy.replace(/中文|“格物”/g, '').match(/[\u3400-\u9fff][^\n]{0,40}/);
    if (left) problems.push(`${file}: untranslated text: ${left[0]}`);
    // 英文页上的产品界面是中文，要说清楚
    if (html.includes('<template shadowrootmode') && !copy.includes('app interface is currently in Chinese')) problems.push(`${file}: product UI without a note that the app is in Chinese`);
    for (const [route, phrase] of knownMistranslations) {
      const match = route.test(sourcePath) && copy.match(phrase);
      if (match) problems.push(`${file}: mistranslation: ${match[0]}`);
    }
  }
  if (!article) for (const problem of typographyProblems(html)) problems.push(`${file}: ${problem}`);
  if (chinese && /^legal\//.test(sourcePath))
    for (const problem of legalPagePlaceholders(LEGAL, copy)) problems.push(`${file}: ${problem}`);
  {
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    if (!title) problems.push(`${file}: missing <title>`);
    else if (titles.has(`${language}:${title}`)) problems.push(`${file}: duplicate <title> (${titles.get(`${language}:${title}`)})`);
    else titles.set(`${language}:${title}`, file);
    if (!description) problems.push(`${file}: missing meta description`);
    else if ([...description].length > (chinese ? 80 : 160)) problems.push(`${file}: description is too long`);
    if (!/<link rel="canonical" href="https?:\/\//.test(html)) problems.push(`${file}: missing canonical`);
    for (const prop of ['og:title', 'og:description', 'og:image', 'og:locale']) {
      if (!html.includes(`property="${prop}"`)) problems.push(`${file}: missing ${prop}`);
    }
    const image = html.match(/property="og:image" content="[^"]*?(\/og\/[\w-]+\.png)"/)?.[1];
    if (image && !fs.existsSync(path.join(dist, image.slice(1)))) problems.push(`${file}: og image ${image} not built`);
  }
  if (target.mode === 'www' && /(?:href|src|poster)="\/garwoo-site\//.test(html))
    problems.push(`${file}: Pages base leaked into www`);
  for (const match of html.matchAll(/\s(?:href|src|poster)="(\/[^"\s]*)"/g)) {
    const url = match[1];
    if (url.startsWith('//')) { problems.push(`${file}: protocol-relative URL`); continue; }
    const pathname = decodeURIComponent(url.split(/[?#]/)[0]);
    if (target.base && pathname !== target.base && !pathname.startsWith(`${target.base}/`)) {
      problems.push(`${file}: missing base: ${url}`); continue;
    }
    const rel = pathname.slice(target.base.length).replace(/^\//, '');
    if (!fs.existsSync(path.join(dist, rel)) && !fs.existsSync(path.join(dist, rel, 'index.html')))
      problems.push(`${file}: missing local target: ${url}`);
  }
}
// The Pages preview must not be indexed; the production build must be.
const robotsFile = path.join(dist, 'robots.txt');
if (!fs.existsSync(robotsFile)) problems.push('robots.txt missing');
else {
  const robots = fs.readFileSync(robotsFile, 'utf8');
  const blocked = /^Disallow:\s*\/\s*$/m.test(robots);
  if (target.mode === 'pages' && !blocked) problems.push('robots.txt: the Pages preview must disallow everything');
  if (target.mode === 'www' && blocked) problems.push('robots.txt: the production build must not disallow everything');
}
// Published release manifests must be valid and public, and the pages must agree with them: once a public
// Windows release exists nothing may still say the beta is invitation-only, and an unsigned build must say so.
const releasesDir = path.join(dist, 'releases');
const published = fs.existsSync(releasesDir) ? fs.readdirSync(releasesDir).filter((f) => f.endsWith('.json')) : [];
const downloadPage = fs.readFileSync(path.join(dist, 'download', 'index.html'), 'utf8');
const changelogPage = fs.readFileSync(path.join(dist, 'changelog', 'index.html'), 'utf8');
const manifests = {};
for (const file of published) {
  const manifest = JSON.parse(fs.readFileSync(path.join(releasesDir, file), 'utf8'));
  for (const problem of manifestProblems(manifest)) problems.push(`releases/${file}: ${problem}`);
  if (manifest.public !== true) problems.push(`releases/${file}: only public manifests are published`);
  if (file !== `${manifest.platform}.json`) problems.push(`releases/${file}: name does not match platform ${manifest.platform}`);
  manifests[manifest.platform] = manifest;
  const anchor = { android: 'android-v', macos: 'macos-v' }[manifest.platform] ?? 'v';
  if (!changelogPage.includes(`id="${anchor}${manifest.version}"`))
    problems.push(`releases/${file}: published version is missing from the changelog`);
}
for (const [prefix, label, beta] of [['', '下载页面', '公测'], ['en/', 'Downloads', 'Public beta']]) {
  const home = fs.readFileSync(path.join(dist, prefix, 'index.html'), 'utf8');
  const page = fs.readFileSync(path.join(dist, prefix, 'download/index.html'), 'utf8');
  if (!home.includes(`href="${target.base}/${prefix}download/">${label}</a>`))
    problems.push(`${prefix}home: missing desktop download link`);
  for (const release of [manifests.windows, manifests.macos, manifests.android].filter(Boolean)) {
    if (release.channel === 'beta' && !visibleText(page).includes(beta))
      problems.push(`${prefix}download: missing public beta label`);
    for (const item of [release, ...(release.alternates ?? [])]) {
      if (!page.includes(`href="${item.urls[0]}"`) || !page.includes(item.sha256))
        problems.push(`${prefix}download: missing link or checksum for ${item.file}`);
    }
  }
}
if (manifests.windows) {
  if (!downloadPage.includes(manifests.windows.sha256)) problems.push('download: the Windows SHA-256 is not shown');
  if (manifests.windows.signature.status === 'NotSigned' && !visibleText(downloadPage).includes('没有代码签名')) problems.push('download: an unsigned build must say it has no code signature');
} else if (!downloadPage.includes(`href="${target.base}/docs/trial/"`)) {
  problems.push('download: link to platform availability instructions is missing');
}
if (manifests.macos) {
  for (const { sha256, urls, min_os } of [manifests.macos, ...(manifests.macos.alternates ?? [])]) {
    if (!downloadPage.includes(sha256)) problems.push(`download: macOS SHA-256 ${sha256.slice(0, 12)} is not shown`);
    if (!downloadPage.includes(min_os)) problems.push(`download: system requirement ${min_os} is not shown`);
    if (!downloadPage.includes(`href="${urls[0]}"`)) problems.push(`download: ${urls[0]} is not linked`);
  }
  if (manifests.macos.signature.status === 'NotSigned' && !visibleText(downloadPage).includes('没有经过 Apple 公证')) problems.push('download: an unsigned macOS build must say it is not signed or notarized');
  for (const page of ['about', 'desktop', 'download'])
    if (/(?:Mac|macOS)(?: 桌面端)?[\s：]*规划中/.test(visibleText(fs.readFileSync(path.join(dist, page, 'index.html'), 'utf8')))) problems.push(`${page}: still says macOS is planned although a public release is published`);
}
if (manifests.android && !downloadPage.includes(manifests.android.cert_sha256))
  problems.push('download: the Android signing certificate fingerprint is not shown');
const sitemapXml = fs.readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8');
if (sitemapXml.includes(`${target.site}${target.base}/en/insights/`)) problems.push('sitemap: insights must not be listed under /en/');
for (const file of htmlFiles.filter((name) => /^insights\/[^/]+\//.test(name))) {
  const url = `${target.site}${target.base}/${file.replace(/index\.html$/, '')}`;
  if (!sitemapXml.includes(`<loc>${url}</loc><lastmod>`)) problems.push(`${file}: missing from the sitemap or has no lastmod`);
}
const packCatalog = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'pack-catalog.json'), 'utf8'));
for (const [slug, { version }] of Object.entries(packCatalog.packs)) {
  const page = path.join(dist, 'packs', slug, 'index.html');
  if (!fs.existsSync(page) || !visibleText(fs.readFileSync(page, 'utf8')).includes(`官方精选 · ${version}`))
    problems.push(`packs/${slug}: the page does not show catalog version ${version}`);
}
if (problems.length) throw new Error([...new Set(problems)].join('\n'));
console.log(`[site] ${target.mode}: ${htmlFiles.length} pages; product claims, links and robots passed`);
