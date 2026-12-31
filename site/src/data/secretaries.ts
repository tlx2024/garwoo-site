// 随个人版提供的个人应用模板。只写模板里真实存在的记录项。
export type Secretary = { slug: string; title: string; icon: string; line: string; records: string; sample: string; keywords: string; page?: string };

export const SECRETARIES: Secretary[] = [
  { slug: 'weight-loss', title: '减重记录', icon: 'wave', line: '记录体重、运动与饮食，自动生成变化曲线与周报。', records: '体重、运动、饮食', sample: '“体重 72.4 公斤，快走 30 分钟”', keywords: '小秘书 个人应用 健康 体重 运动 饮食', page: '/packs/weight-loss/' },
  { slug: 'exam-prep', title: '备考进度', icon: 'book', line: '汇总每日学习时长与模考成绩，掌握每周复习节奏。', records: '学习时长、模考成绩', sample: '“学习 英语 45 分钟”', keywords: '小秘书 个人应用 学习 考试 模考' },
  { slug: 'household-expense', title: '家庭开支', icon: 'chart', line: '随手记下每笔消费，按分类自动汇总月度支出。', records: '支出金额、分类', sample: '“午饭花了 35 元”', keywords: '小秘书 个人应用 记账 支出 预算' },
  { slug: 'pet-care', title: '宠物照护', icon: 'shield', line: '记录疫苗、驱虫与就诊历史，提前列出下一次到期日。', records: '护理、就诊、到期日', sample: '“豆包昨天做了驱虫”', keywords: '小秘书 个人应用 宠物 疫苗 驱虫' },
  { slug: 'job-search', title: '求职跟进', icon: 'users', line: '统一管理投递公司、面试轮次与后续跟进节点。', records: '投递、面试、跟进日期', sample: '“投了 云帆科技”', keywords: '小秘书 个人应用 求职 面试 投递' },
  { slug: 'homework', title: '课程作业', icon: 'edit', line: '按截止日期排序各科任务，优先聚焦即将到期的作业。', records: '作业、截止日、完成状态', sample: '“高数作业 第三章习题 12 月 28 日交”', keywords: '小秘书 个人应用 作业 截止日 课程' },
];

/** 0.3.0 随客户端提供的每日活动与记录应用（内容由 AI 起草、未经专业人员核对）。 */
export const DAILY_APPS: Secretary[] = [
  { slug: 'home-fitness', title: '家庭健身', icon: 'wave', line: '按动作展开计时，记录训练时长、感受与连续坚持天数。', records: '动作、时长、感受、连续天数', sample: '“做了 15 分钟肩颈拉伸”', keywords: '小秘书 个人应用 健康 健身 运动 计时 打卡' },
  { slug: 'vocab-daily', title: '每日背单词', icon: 'book', line: '翻卡记忆每日词表，支持本机朗读，也可随时切换互动玩法。', records: '词表、掌握情况、每日进度', sample: '“改成每天 15 个单词”', keywords: '小秘书 个人应用 学习 英语 背单词 翻卡' },
  { slug: 'blood-pressure', title: '血压记录', icon: 'shield', line: '一句话记录高压、低压与心率，读数超出常规范围时先确认。', records: '高压、低压、心率、测量时间', sample: '“高压 128 低压 82 心率 72”', keywords: '小秘书 个人应用 健康 血压 心率 记录' },
  { slug: 'primary-math', title: '小学数学闯关', icon: 'edit', line: '每日练习算术题，可切换点气泡或闯关模式，题目由程序验算。', records: '闯关进度、错题复习、连续天数', sample: '“今天练 10 道两位数加减”', keywords: '小秘书 个人应用 学习 数学 小学 闯关 小游戏' },
];
