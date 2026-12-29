// 知识图谱：指到一个名字，亮出它的线，说出关系；play() 时整张图像影片里那样慢慢转。
export function graph(root, say, moving) {
  const nodes = [...root.querySelectorAll('.n')], lines = [...root.querySelectorAll('line')];
  const home = nodes.map((n, i) => { const [x, y] = n.getAttribute('transform').match(/[\d.]+/g).map(Number); return { x: x - 500, y: y - 310, z: Math.sin(i * 12.9898) * 0.5 + Math.sin(i * 4.1) * 0.5 }; });
  let frame = 0, start = 0;
  const draw = (time) => {
    start ||= time;
    const turn = Math.sin((time - start) / 4200) * 0.22, c = Math.cos(turn), s = Math.sin(turn);
    const at = home.map(({ x, y, z }) => { const X = x * c + z * 130 * s, Z = z * 130 * c - x * s, f = 1100 / (1100 - Z * 0.6); return { x: 500 + X * f, y: 310 + y * f, f }; });
    nodes.forEach((n, i) => n.setAttribute('transform', `translate(${at[i].x.toFixed(1)} ${at[i].y.toFixed(1)}) scale(${at[i].f.toFixed(3)})`));
    lines.forEach((l) => { const a = at[l.dataset.a], b = at[l.dataset.b]; l.setAttribute('x1', a.x.toFixed(1)); l.setAttribute('y1', a.y.toFixed(1)); l.setAttribute('x2', b.x.toFixed(1)); l.setAttribute('y2', b.y.toFixed(1)); });
    frame = requestAnimationFrame(draw);
  };
  const tell = (i) => {
    const mine = lines.filter((l) => l.dataset.a === String(i) || l.dataset.b === String(i)), keep = new Set([i, ...mine.flatMap((l) => [Number(l.dataset.a), Number(l.dataset.b)])]);
    root.classList.add('pick');
    nodes.forEach((n, k) => { n.classList.toggle('on', keep.has(k)); n.classList.toggle('me', k === i); });
    lines.forEach((l) => l.classList.toggle('on', mine.includes(l)));
    say.textContent = nodes[i].dataset.label;
  };
  nodes.forEach((n, i) => { for (const type of ['pointerenter', 'focus', 'click']) n.addEventListener(type, () => tell(i)); });
  tell(nodes.findIndex((n) => n.dataset.label === say.textContent));
  return { play() { if (moving && !frame) frame = requestAnimationFrame(draw); }, stop() { cancelAnimationFrame(frame); frame = 0; } };
}
