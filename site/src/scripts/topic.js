// 专题页和产品页：随滚动换步的段落，图谱。
import { $, chapters } from './stage.js';
import { graph } from './graph.js';
import { moving } from './room.js';

chapters();
const net = $('[data-graph]');
if (net && $('.graph-say')) graph(net, $('.graph-say'), moving).play();
