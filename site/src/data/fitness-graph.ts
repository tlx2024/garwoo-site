// “家庭健身”应用里的真实对象和关系：动作练哪里、要用什么器械。坐标是预先排好的，画布 1000×620。
export const NODES: [name: string, en: string, kind: string, x: number, y: number][] = [
  ["弹力带", "Resistance band", "器械", 199, 470],
  ["单杠", "Pull-up bar", "器械", 461, 505],
  ["椅子", "Chair", "器械", 838, 71],
  ["哑铃", "Dumbbells", "器械", 389, 105],
  ["瑜伽垫", "Yoga mat", "器械", 707, 469],
  ["手臂绕环", "Arm circles", "动作", 85, 382],
  ["弹力带侧平举", "Band lateral raise", "动作", 126, 421],
  ["弹力带划船", "Band row", "动作", 338, 427],
  ["鸟狗式", "Bird dog", "动作", 551, 535],
  ["提踵", "Calf raise", "动作", 278, 37],
  ["椅子臂屈伸", "Chair dip", "动作", 708, 94],
  ["椅子踏步", "Chair step-up", "动作", 849, 145],
  ["死虫式", "Dead bug", "动作", 734, 570],
  ["哑铃弯举", "Dumbbell curl", "动作", 380, 64],
  ["哑铃卧推", "Dumbbell press", "动作", 527, 180],
  ["哑铃划船", "Dumbbell row", "动作", 367, 234],
  ["臀桥", "Glute bridge", "动作", 804, 392],
  ["开合跳", "Jumping jacks", "动作", 138, 172],
  ["跪姿俯卧撑", "Knee push-up", "动作", 673, 311],
  ["箭步蹲", "Lunge", "动作", 835, 201],
  ["登山跑", "Mountain climbers", "动作", 659, 431],
  ["折刀俯卧撑", "Pike push-up", "动作", 228, 204],
  ["平板支撑", "Plank", "动作", 597, 573],
  ["引体向上", "Pull-up", "动作", 479, 421],
  ["俯卧撑", "Push-up", "动作", 536, 305],
  ["深蹲", "Squat", "动作", 870, 352],
  ["俯卧两头起", "Superman", "动作", 799, 439],
  ["靠墙俯卧撑", "Wall push-up", "动作", 582, 138],
  ["靠墙静蹲", "Wall sit", "动作", 716, 236],
  ["手臂", "Arms", "肌群", 496, 220],
  ["背", "Back", "肌群", 508, 461],
  ["小腿", "Calves", "肌群", 204, 92],
  ["胸", "Chest", "肌群", 661, 171],
  ["核心", "Core", "肌群", 614, 499],
  ["臀", "Glutes", "肌群", 870, 306],
  ["肩", "Shoulders", "肌群", 122, 290],
  ["大腿", "Thighs", "肌群", 776, 283],
 ];
/** 起点、终点、关系（NODES 的下标） */
export const EDGES: [from: number, to: number, kind: string][] = [[0, 6, "needs"], [0, 7, "needs"], [1, 23, "needs"], [2, 10, "needs"], [2, 11, "needs"], [3, 13, "needs"], [3, 14, "needs"], [3, 15, "needs"], [4, 8, "needs"], [4, 12, "needs"], [4, 14, "needs"], [4, 16, "needs"], [4, 18, "needs"], [4, 22, "needs"], [4, 26, "needs"], [5, 35, "trains"], [6, 35, "trains"], [7, 29, "trains"], [7, 30, "trains"], [8, 30, "trains"], [8, 33, "trains"], [9, 31, "trains"], [10, 29, "trains"], [10, 32, "trains"], [11, 34, "trains"], [11, 36, "trains"], [12, 33, "trains"], [13, 29, "trains"], [14, 29, "trains"], [14, 32, "trains"], [15, 29, "trains"], [15, 30, "trains"], [16, 34, "trains"], [16, 36, "trains"], [17, 31, "trains"], [17, 35, "trains"], [18, 29, "trains"], [18, 32, "trains"], [19, 34, "trains"], [19, 36, "trains"], [20, 33, "trains"], [20, 36, "trains"], [21, 29, "trains"], [21, 35, "trains"], [22, 33, "trains"], [23, 29, "trains"], [23, 30, "trains"], [24, 29, "trains"], [24, 32, "trains"], [24, 33, "trains"], [25, 34, "trains"], [25, 36, "trains"], [26, 30, "trains"], [26, 34, "trains"], [27, 29, "trains"], [27, 32, "trains"], [28, 36, "trains"]];

const CAPS = 4;
/** 点到一个名字时说的那句话，按图上的连线写出来。 */
export function sayings(english = false): string[] {
  const name = (i: number) => (english ? NODES[i][1] : NODES[i][0]);
  return NODES.map(([, , kind], i) => {
    const linked = (rel: string) => EDGES.filter(([a, b, r]) => r === rel && (a === i || b === i)).map(([a, b]) => name(a === i ? b : a));
    const join = (list: string[]) => list.slice(0, CAPS).join(english ? ', ' : '、');
    const lower = (s: string) => s.toLowerCase();
    if (kind === '动作') {
      const [trains, needs] = [join(linked('trains')), join(linked('needs'))];
      return english ? `${name(i)} works the ${lower(trains)}${needs ? ` and uses: ${lower(needs)}` : ', no equipment needed'}.` : `${name(i)}，练${trains}${needs ? `，要用${needs}` : '，不用器械'}。`;
    }
    const moves = join(linked(kind === '肌群' ? 'trains' : 'needs'));
    if (kind === '肌群') return english ? `To train ${lower(name(i))}: ${lower(moves)}.` : `想练${name(i)}，可以做${moves}。`;
    return english ? `With ${lower(name(i))}: ${lower(moves)}.` : `有${name(i)}，可以做${moves}。`;
  });
}

/** 英文页用：名字、读屏说明和句子的对照。 */
export function graphEn(): Record<string, string> {
  const zh = sayings(), en = sayings(true), kinds: Record<string, string> = { 动作: 'Exercise', 肌群: 'Muscle group', 器械: 'Equipment' };
  return Object.fromEntries(NODES.flatMap(([name, english, kind], i) => [[name, english], [`${kind}：${name}`, `${kinds[kind]}: ${english}`], [zh[i], en[i]]]));
}
