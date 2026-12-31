export type Locale = 'en' | 'zh';

export const chrome = {
  en: { products: 'Product', desktop: 'Desktop', mobile: 'Mobile', wechat: 'WeChat mini program', packs: 'Domain Studio', pro: 'Projects', insights: 'Ontology notes', enterprise: 'Enterprise', pricing: 'Pricing', how: 'How it works', docs: 'Docs', account: 'Account', menu: 'Menu', download: 'Download', switchTo: '中文', slogan: 'Start with a goal. Finish with proof.', product: 'Product', resources: 'Resources', legal: 'Legal & Company', personal: 'Personal', credits: 'Credits', changelog: 'Changelog', about: 'About', brand: 'Brand', privacy: 'Privacy policy', terms: 'Terms of use', egress: 'Network & privacy', contact: 'Enterprise sales' },
  zh: { products: '产品', desktop: '桌面端', mobile: '手机伴侣', wechat: '微信小程序', packs: '领域工坊', pro: '专业项目', insights: '本体动态', enterprise: '企业版', pricing: '价格', how: '工作方式', docs: '文档', account: '账号', menu: '菜单', download: '免费下载', switchTo: 'English', slogan: '从目标开始，做到有结果。', product: '产品', resources: '资源', legal: '合规与关于', personal: '个人版', credits: '积分计费', changelog: '更新日志', about: '关于格物', brand: '品牌素材', privacy: '隐私政策', terms: '用户协议', egress: '资料与出网', contact: '部署与咨询' },
} as const;

export function t(locale: Locale) { return chrome[locale]; }
