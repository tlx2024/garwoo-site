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
    '> 装在电脑上的个人秘书。每天记一句，它存好、画成曲线，每周起草小结。记录和资料存在本机，可以接自己的模型。', '',
    '## 产品', '',
    link('首页', '/zh/', '一件事一个小秘书'),
    link('桌面端', '/zh/desktop/', '个人助理、项目、智能体与驾驶舱'),
    link('本体工坊', '/zh/packs/', '小秘书模板与专业起步包'),
    link('专业用法', '/zh/pro/', '用本体组织资料、智能体和流程'),
    link('下载', '/zh/download/', '各平台的当前状态与安装说明'),
    link('价格', '/zh/pricing/', '免费内容与示例价格'),
    link('出网清单', '/zh/egress/', '哪些内容会发出去'), '',
    '## 文档', '',
    link('快速开始', '/zh/docs/quickstart/', '建第一个项目'),
    link('核心概念', '/zh/docs/concepts/', '项目、本体、起步包、智能体和出处'),
    link('常见问题', '/zh/docs/faq/', '费用、联网与数据位置'), '',
    '## 本体动态', '',
    ...posts.map((p) => link(p.data.title, `/zh/insights/${p.id}/`, p.data.description)), '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
