# garwoo-site

格物 Garwoo 官网（个人版）。公开仓。产品代码、方案文档和出网清单契约在产品仓 `industrial-ai`（私有）；本仓只放官网。

状态：原型的 16 页已全部迁入，文字与原型逐行一致，门禁通过；预览站构建可用。迁移计划见产品仓 `docs/plans/2026-10-31-格物官网独立仓-garwoo-site初始化与原型迁移计划.md`。

## 构建

Node 22，进入 `site/` 后执行 `npm ci`、`npm test`、`npm run check`。Windows 上可以直接双击 `run.bat`。

- `npm run build:pages`：GitHub Pages 预览，子路径 `/garwoo-site/`，产物 `dist/pages/`。`robots.txt` 为 `Disallow: /`。
- `SITE_PREVIEW=true WWW_ORIGIN=https://www.garwoo.example npm run build:www`：生产形态（根路径 `/`），占位域名只允许用于评审；产物 `dist/www/`。
- `WWW_ORIGIN=https://garwoo.com npm run build:www`：正式域名构建。域名与 ICP 备案（品牌迁移方案 G0）完成前不要上线。
- PowerShell：先设置 `$env:SITE_MODE='www'` 和 `$env:WWW_ORIGIN='…'`，再执行命令。

`ACCOUNT_ORIGIN`、`DOWNLOAD_ORIGIN` 只接受 HTTPS 源地址，尚未开放时留空。所有站内链接用部署无关的根路径：Astro 里调用 `href()`，Markdown 链接由构建插件补当前 base。

正式构建默认生成英文页面，简体中文使用 `/zh/` 前缀。官网 Astro 页面维护中文原文，英文用 `site/src/data/translations.ts` 的词条在构建时生成。Starlight 指南分别维护在 `site/src/content/docs/docs/` 和 `site/src/content/docs/zh/docs/`，两份文档使用相同文件名。修改文案后用 `build:www` 和 `build:pages` 检查双语产物。

英文统一使用 `credits`、`ontology pack`、`starter pack` 和 `Invite-only beta`。企业版产品称为 `IAI Smart Factory Hub`。审核隐私与出网文案时，对照中文原文确认数据范围、处理方、保存位置和保留期限。`generate-translations.mjs` 只补充新词条，保留已有译文。

## 门禁

`npm run build:*` 依次执行：Astro 构建 → 字体子集（按站内实际用字）→ 去敏与链接检查（`check-sensitive`）→ 产物检查（`check-site`：过期宣称、死链、本地端点、`robots.txt` 策略）。`npm test` 覆盖站点目标与产物策略的反例。

本仓是公开仓：不要放内网地址、本机路径、私有仓名、口令或密钥，也不要把产品仓方案文档的原文拷进来。

## 文案与本体动态

- 页面以中文为源。英文写在 `site/src/data/copy-en.ts`（人工写，优先）和 `translations.ts`；英文页残留中文会让构建失败。
- 本体动态是 `site/src/content/insights/<网址名>.md`，只有中文，发布在 `/zh/insights/`。`draft: true` 的不生成页面；网址名发布后不改。只在中文页出现的链接加 `data-zh-only`。
- 全站背景是影片里的同一间屋子（`Room.astro`，样式 `room-world.css`），固定在页面最底层，页面不要另铺底色。光影图在 `site/src/assets/room/`，由 `node scripts/room/render.mjs <工作目录>` 渲染，颜色和明暗在 `scripts/room/look.json`；
- 镜头引擎是 `src/scripts/room.js`：`shoot()` 给出下一个镜头，带 `data-lock` 的界面会贴在屋里的屏幕或手机上。首页每一步的镜头在 `home.js`，其他页面在 `camera.js`；
- 首页是一个长镜头：`.film` 里每个 `.cut` 是一幕，`data-steps` 是这一幕有几步，样式在 `film.css`。没有脚本、要求减少动态或屏幕太矮时，各幕依次排开，改样式时两种都要看；
- 起草、答题、曲线、图谱和领域包的画面首页与专题页共用（`Draft`、`Play`、`Trend`、`FitnessGraph`、`Stack`，样式 `parts.css`），其余小场景在 `Scene.astro` 和 `story.css`，白卡片、标题和页尾在 `room.css`；
- 界面画面按产品的实际功能重画，数据虚构，页面上要写明是绘制的。只画已有的功能，没发布的标“即将开放”；画里的字和正文一样要有英文；
- 能写哪些能力，以已公开的安装包为准。旧的原样取景（`AppUi.astro`、`data/app-ui/`、`public/ui/`、`pack-app-ui.mjs`、`pack-desk-ui.mjs`）页面已不再使用。

## 与产品仓的关系

起步包的版本、体积、计数、许可、最低客户端和权限来自产品目录的公开字段副本 `site/src/data/pack-catalog.json`。更新时核对产品目录及目标制品，正文把目录版本与当前可获取的客户端内置版本分开说明。构建会检查包详情展示的目录版本与副本一致。

- 产品仓不依赖本仓，也不读本仓源码；它只在 `repos.json` 里钉版本。
- 出网清单由产品仓拥有（`contracts/personal-egress.json`），本仓的 `site/src/data/personal-egress.json` 是副本，由产品仓 `scripts/repos/repos.py check` 校验一致。
- 术语、禁用词和口吻以产品仓的统一话术总表为准。本仓的禁用词表是它的副本，话术总表变化时手动同步。

## 发布

`deploy/deploy.ps1` 与 `deploy/remote-install.sh` 是从 `iai-pages` 改来的，尚未在真实主机上验证，G5 之前不使用。吉祥物与字标素材（设计稿 v2）不授权复用。

官网主域名为 `https://garwoo.com`。`www.garwoo.com`、`garwoo.cn` 和 `www.garwoo.cn` 跳转到同一主站，保留路径及查询参数。部署时确认 TLS 证书覆盖这四个主机名。

安装包放在下载域 `https://download.garwoo.com`：`/<平台>/<版本>/<文件>` 是安装包，`/releases/<平台>.json` 是当前清单。站点配置是 `deploy/download.conf`，首次或修改后执行 `deploy/setup-download.ps1`（证书沿用 `garwoo-cloud`）。安装包与清单由产品仓的 `release_tool.py publish-server` 上传，清单里下载域地址在前、GitHub Release 在后。构建时先读下载域的清单，404 再查 GitHub Releases，所以发布新版本后要重新构建并部署官网。

## 上线前必须完成

当前站点是预览形态（`robots.txt` 与 `<meta name="robots">` 都不让收录），以下事项没做完之前不要用正式域名构建发布：

- **画面。** 全站界面都是按实际功能重画的，不是截图。产品界面变化时，对照着改 `Scene.astro` 等组件。
- **品牌规范。** 吉祥物与字标已换成设计稿 v2；最小尺寸、安全边距、禁用示例等规范还没定稿，品牌页上的色值是从素材里取样的近似值。
- **域名与备案。** 核对 `garwoo.com` 的 ICP 备案与页脚备案信息。
- **预约演示、注册与购买。** 目前没有提交端点，企业页的预约表单是禁用状态，不放登录入口。
- **联系方式与运营主体。** 关于页写“备案完成后公布”。

更新品牌图：在 `site/` 下执行 `node scripts/make-brand.mjs "<设计稿目录>"`（生成 `public/brand/` 与 favicon 位图），再执行 `node scripts/make-og.mjs` 重绘 OG 图（需要系统里有中文黑体）。
