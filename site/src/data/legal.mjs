// 法律文本的待定项只在这里填。全部填完并经运营主体或法务审定后，把 draft 改为 false 再发布。
export const LEGAL = {
  draft: false,
  version: '2026.12.24',
  updated: '2026-12-24',
  /** 生效日期，YYYY-MM-DD */
  effective: '2026-12-24',
  operator: '田立勋（tlx，独立开发者）',
  /** 个人运营者填可公开的联系地址，不必是住址 */
  address: '北京市石景山区',
  email: 'tianlixun@gmail.com',
  /** 查阅、复制、更正与注销请求的受理渠道 */
  requestChannel: 'tianlixun@gmail.com',
  /** 运维日志保存天数；须与服务器日志轮转设置一致 */
  logDays: '190',
  /** 注销完成后安全审计记录的保存天数；须与云端 IAI_CLOUD_PRIVACY_AUDIT_RETENTION_DAYS 一致 */
  auditDays: '190',
  /** 注销完成后积分、订单等账务记录的最短保存天数，期满转人工归档；须与 IAI_CLOUD_PRIVACY_FACTS_RETENTION_DAYS 一致 */
  factsDays: '1096',
  /** 责任限制、适用法律与争议解决，每项一段。2026-12-23 起草，2026-12-24 由运营者确定 */
  disputes: [
    '测试期间，格物按当时的状态免费提供。我们会尽合理努力修复问题，但不保证服务不中断、没有错误，也不保证适合某个特定用途。',
    '在法律允许的范围内，我们不对以下原因造成的损失承担责任：你自行删除、覆盖或没有备份本地资料；未经复核就采用 AI 输出；你自行配置的第三方模型或服务；不可抗力，以及不能归责于我们的网络或设备故障。',
    '需要由我们赔偿时，以你受到的直接损失为限，总额不超过损失发生前 12 个月内你向我们实际支付的费用；没有付费的，不超过人民币 100 元。',
    '以上限制不适用于：造成人身损害，因故意或重大过失造成财产损失，违法处理个人信息造成损害，以及法律规定不得免除或限制的其他责任。',
    '本协议适用中华人民共和国法律。发生争议时，请先通过上面的邮箱联系我们协商；协商不成的，任何一方可以向有管辖权的人民法院起诉。',
  ],
};

const REQUIRED = ['effective', 'operator', 'address', 'email', 'requestChannel', 'logDays', 'auditDays', 'factsDays', 'disputes'];

export function legalProblems(legal) {
  const problems = [];
  if (legal.draft) {
    if (!/draft/.test(legal.version)) problems.push('draft legal text needs a draft version');
    return problems;
  }
  for (const key of REQUIRED) if (!String(legal[key] ?? '').trim()) problems.push(`legal text is final but ${key} is empty`);
  if (!/^[A-Za-z0-9._-]{1,64}$/.test(legal.version) || /draft/i.test(legal.version)) problems.push('final legal text needs a non-draft version');
  if (legal.effective && !/^\d{4}-\d{2}-\d{2}$/.test(legal.effective)) problems.push('effective must be YYYY-MM-DD');
  if (legal.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(legal.email)) problems.push('email is not an address');
  for (const key of ['logDays', 'auditDays', 'factsDays'])
    if (legal[key] && !/^[1-9]\d*$/.test(String(legal[key]))) problems.push(`${key} must be a whole number of days`);
  return problems;
}

/** 构建产物里的残留占位：正式文本不允许出现【】或未决说明。 */
export function legalPagePlaceholders(legal, text) {
  if (legal.draft) return [];
  const found = [];
  if (/【[^】]*】/.test(text)) found.push('placeholder 【】 in final legal text');
  if (/待核|待定稿|待审定/.test(text)) found.push('unresolved note in final legal text');
  return found;
}

export const fill = (value, label) => value || `【${label}】`;
