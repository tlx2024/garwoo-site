import { getCollection } from 'astro:content';

/** 已放行的文章，新的在前。draft: true 的不进列表、不生成页面。 */
export async function publishedInsights() {
  const posts = await getCollection('insights', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
}

export const day = (date: Date) => date.toISOString().slice(0, 10);
