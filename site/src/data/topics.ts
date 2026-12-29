// “能做什么”的四件事：页头下拉、页脚和 llms.txt 共用。
import type { Feature } from './features';
export const TOPICS: { page: string; to: string; name: string; note: string; soon?: Feature }[] = [
  { page: 'apps', to: '/apps/', name: '做自己的应用', note: '说一句就起草，想改随时改' },
  { page: 'team', to: '/team/', name: '组一支 AI 团队', note: '各家模型按步分工', soon: 'relay' },
  { page: 'your-data', to: '/your-data/', name: '攒自己的资料库', note: '随手记，越用越顺手' },
  { page: 'creators', to: '/creators/', name: '把方法打包分享', note: '做成别人也能装的领域包' },
];
