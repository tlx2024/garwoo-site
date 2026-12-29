// 二十八天的体重，null 是没记的日子。虚构数据：从 73.6 到 72.1。
export const DAYS: (number | null)[] = [73.6, 73.5, 73.6, 73.3, 73.4, null, null, 73.2, 73.3, 73.0, 73.1, 72.9, 73.0, 72.8, null, 72.9, 72.7, 72.8, 72.6, 72.6, 72.7, null, 72.5, 72.4, 72.5, 72.3, 72.2, 72.1];
const LOW = 71.9, HIGH = 73.8;
export const spots = DAYS.map((kg, day) => ({ day, kg, x: ((day + 0.5) / DAYS.length) * 100, y: kg === null ? null : ((HIGH - kg) / (HIGH - LOW)) * 100 }));
/** 连续记的日子连成线，没记的地方断开。 */
export const line = spots.reduce((d, s, i) => (s.y === null ? d : `${d}${i && spots[i - 1].y !== null ? 'L' : 'M'}${(s.x * 10).toFixed(1)} ${(s.y * 4).toFixed(1)}`), '');
