// 随个人版提供的小秘书模板。只写模板里真实存在的记录项；界面里它们在“本体工坊 → 市场 → 个人应用”。
export type Secretary = { slug: string; title: string; icon: string; line: string; records: string; sample: string; keywords: string; page?: string };

export const SECRETARIES: Secretary[] = [
  { slug: 'weight-loss', title: '减重', icon: 'wave', line: '每天记一句，看体重怎么变。', records: '体重、运动、吃了什么', sample: '“体重 72.4 公斤，快走 30 分钟”', keywords: '小秘书 个人应用 健康 体重 运动 饮食', page: '/packs/weight-loss/' },
  { slug: 'exam-prep', title: '备考', icon: 'book', line: '每天学了多久，一周加起来看。', records: '学习时长、模考成绩', sample: '“学习 英语 45 分钟”', keywords: '小秘书 个人应用 学习 考试 模考' },
  { slug: 'household-expense', title: '家庭开支', icon: 'chart', line: '这个月花在哪儿，月底一看就知道。', records: '每笔支出和类别', sample: '“午饭花了 35 元”', keywords: '小秘书 个人应用 记账 支出 预算' },
  { slug: 'pet-care', title: '宠物照护', icon: 'shield', line: '下次疫苗和驱虫是哪天，提前列出来。', records: '护理、就诊、到期日', sample: '“豆包昨天做了驱虫”', keywords: '小秘书 个人应用 宠物 疫苗 驱虫' },
  { slug: 'job-search', title: '求职', icon: 'users', line: '每家公司走到哪一步，该跟进谁。', records: '投递、面试、跟进日期', sample: '“投了 云帆科技”', keywords: '小秘书 个人应用 求职 面试 投递' },
  { slug: 'homework', title: '作业', icon: 'edit', line: '各科截止日排在一起，先看快到期的。', records: '作业、截止日、交了没有', sample: '“高数作业 第三章习题 12 月 28 日交”', keywords: '小秘书 个人应用 作业 截止日 课程' },
];
