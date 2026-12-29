// 专题页和产品页：页首的珠子、随滚动换幕的几句话。
import { chapters } from './stage.js';

chapters({ talk: { move: (before, next) => (before === 'talk:3' && next === 'talk:4' ? { drop: [15, 16, 17, 18, 19], spread: 9 } : {}) } });
