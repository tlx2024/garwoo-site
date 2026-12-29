// 随个人版提供的小秘书模板。只写模板里真实存在的记录项；界面里它们在“领域工坊 → 市场 → 个人应用”。
export type Secretary = { slug: string; title: string; icon: string; line: string; records: string; sample: string; keywords: string; page?: string };

export const SECRETARIES: Secretary[] = [
  { slug: 'weight-loss', title: '减重', icon: 'wave', line: '每天记一句，看体重怎么变。', records: '体重、运动、吃了什么', sample: '“体重 72.4 公斤，快走 30 分钟”', keywords: '小秘书 个人应用 健康 体重 运动 饮食', page: '/packs/weight-loss/' },
  { slug: 'exam-prep', title: '备考', icon: 'book', line: '每天学了多久，一周加起来看。', records: '学习时长、模考成绩', sample: '“学习 英语 45 分钟”', keywords: '小秘书 个人应用 学习 考试 模考' },
  { slug: 'household-expense', title: '家庭开支', icon: 'chart', line: '这个月花在哪儿，月底一看就知道。', records: '每笔支出和类别', sample: '“午饭花了 35 元”', keywords: '小秘书 个人应用 记账 支出 预算' },
  { slug: 'pet-care', title: '宠物照护', icon: 'shield', line: '下次疫苗和驱虫是哪天，提前列出来。', records: '护理、就诊、到期日', sample: '“豆包昨天做了驱虫”', keywords: '小秘书 个人应用 宠物 疫苗 驱虫' },
  { slug: 'job-search', title: '求职', icon: 'users', line: '每家公司走到哪一步，该跟进谁。', records: '投递、面试、跟进日期', sample: '“投了 云帆科技”', keywords: '小秘书 个人应用 求职 面试 投递' },
  { slug: 'homework', title: '作业', icon: 'edit', line: '各科截止日排在一起，先看快到期的。', records: '作业、截止日、交了没有', sample: '“高数作业 第三章习题 12 月 28 日交”', keywords: '小秘书 个人应用 作业 截止日 课程' },
];

/** 0.3.0 随客户端提供的每日活动与记录应用（内容由 AI 起草、未经专业人员核对）。 */
export const DAILY_APPS: Secretary[] = [
  { slug: 'home-fitness', title: '家庭健身', icon: 'wave', line: '按动作展开计时，记下时长与感受，看连续坚持天数。', records: '动作、时长、感受、连续天数', sample: '“做了 15 分钟肩颈拉伸”', keywords: '小秘书 个人应用 健康 健身 运动 计时 打卡' },
  { slug: 'vocab-daily', title: '背单词', icon: 'book', line: '每天翻卡背一组词，支持本机朗读，也可以换成小游戏。', records: '词表、掌握情况、每日进度', sample: '“改成每天 15 个单词”', keywords: '小秘书 个人应用 学习 英语 背单词 翻卡' },
  { slug: 'blood-pressure', title: '量血压', icon: 'shield', line: '一句话记高压、低压和心率，超出常规范围会先问你。', records: '高压、低压、心率、测量时间', sample: '“高压 128 低压 82 心率 72”', keywords: '小秘书 个人应用 健康 血压 心率 记录' },
  { slug: 'primary-math', title: '小学数学每日闯关', icon: 'edit', line: '每天玩一组算术题，可切点气泡或闯关小路；算术题由程序验算。', records: '闯关进度、错题复习、连续天数', sample: '“今天练 10 道两位数加减”', keywords: '小秘书 个人应用 学习 数学 小学 闯关 小游戏' },
];
