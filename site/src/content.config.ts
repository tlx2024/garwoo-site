import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
  // Starlight 文档：src/content/docs/docs/** → /docs/**
  docs: defineCollection({ loader: docsLoader(), schema: docsSchema() }),
  // 本体动态：src/content/insights/<网址名>.md → /zh/insights/<网址名>/，只有中文。
  insights: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/insights' }),
    schema: z.object({
      title: z.string(),
      description: z.string().max(80),
      section: z.enum(['本体日报', '周报专题', '实践', '概念']),
      tags: z.array(z.string()).default([]),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      relation: z.string(),
      related: z.array(z.string()).default([]),
      wechat: z.url().optional(),
      draft: z.boolean().default(false),
    }),
  }),
};
