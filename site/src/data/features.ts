// 还没放进公开或内测安装包的能力。发布以后把对应的一项改成 true，页面上的“即将开放”随之消失。
// 依据是产品仓的主张—证据台账；改动要先改台账。
export const SHIPPED = {
  /** 几个 AI 按步骤分工 */
  relay: false,
  /** 按记录、字段和日期授权 */
  grants: false,
  /** 工坊市场与订阅分成 */
  market: false,
};
export type Feature = keyof typeof SHIPPED;
export const SOON = '即将开放';

/** 页面上提到这些能力的地方，前后 60 个字以内要有“即将开放”。影片文字稿在段首统一说明，不逐句查。 */
const CLAIMS: [Feature, RegExp][] = [
  ['relay', /各家模型按步分工|让最擅长的 AI，(?:各干各的活|按你的分工干活)|出了问题，就停在那一步(?!等你)/g],
  ['grants', /只给一项，从某天起/g],
  ['market', /工坊市场与订阅分成/g],
];
export function featureProblems(text: string, shipped: Record<Feature, boolean> = SHIPPED): string[] {
  const copy = text.replace(/\s+/g, ' '), out: string[] = [];
  for (const [feature, claim] of CLAIMS) {
    if (shipped[feature]) continue;
    for (const { 0: said, index } of copy.matchAll(claim))
      if (!copy.slice(Math.max(0, index - 60), index + said.length + 60).includes(SOON)) out.push(`“${said}”旁边没有写“${SOON}”`);
  }
  return out;
}
