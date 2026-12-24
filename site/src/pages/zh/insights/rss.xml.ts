import type { APIRoute } from 'astro';
import { publishedInsights } from '../../../lib/insights';
import { ENDPOINTS } from '../../../lib/target';
import { href } from '../../../lib/url';

const esc = (text: string) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export const GET: APIRoute = async () => {
  const origin = new URL(ENDPOINTS.site).origin;
  const list = origin + href('/zh/insights/');
  const items = (await publishedInsights()).map(({ id, data }) => {
    const url = `${list}${id}/`;
    return `<item><title>${esc(data.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${data.date.toUTCString()}</pubDate><description>${esc(data.description)}</description></item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>格物 · 本体动态</title><link>${list}</link><description>本体、知识图谱和语义层的概念、实践与新消息。</description><language>zh-CN</language>${items.join('')}</channel></rss>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
