import type { APIRoute } from 'astro';
import { publishedInsights } from '../lib/insights';
import { ENDPOINTS } from '../lib/target';
import { href } from '../lib/url';

export const GET: APIRoute = async () => {
  const origin = new URL(ENDPOINTS.site).origin;
  const link = (title: string, path: string, note: string) => `- [${title}](${origin}${href(path)}): ${note}`;
  const posts = await publishedInsights();
  const body = [
    '# 格物 Garwoo', '',
    '> 个人本体与智能体软件：用本体整理个人资料，由个人助理调度各类 AI，做出贴合习惯的专属应用，跑通的做法还能打包复用。', '',
    '## 产品', '',
    link('首页', '/', '知识、AI 与应用，合为一处'),
    link('桌面端', '/desktop/', '本体沉淀、助理调度、专属应用与领域包'),
    link('领域工坊', '/packs/', '个人应用模板与专业起步包'),
    link('专业项目', '/pro/', '面向研发、咨询与一人公司的本体与智能体闭环'),
    link('手机伴侣', '/mobile/', '随时查看项目进展、确认写入与发送资料'),
    link('下载', '/download/', 'macOS、Windows 与 Android 客户端下载与校验'),
    link('价格', '/pricing/', '免费版、会员与积分计费说明'),
    link('企业版', '/enterprise/', 'IAI 智能工厂中枢私有化部署方案'),
    link('出网清单', '/egress/', '所有网络请求与数据边界说明'), '',
    '## 文档', '',
    link('快速开始', '/docs/quickstart/', '创建第一个项目'),
    link('核心概念', '/docs/concepts/', '项目、本体、起步包、智能体与出处'),
    link('常见问题', '/docs/faq/', '费用、联网与数据位置'), '',
    '## 本体动态', '',
    ...posts.map((p) => link(p.data.title, `/insights/${p.id}/`, p.data.description)), '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
