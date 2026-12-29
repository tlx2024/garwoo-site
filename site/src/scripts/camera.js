// 除首页以外各页的镜头：页首看得见桌面，往下读时抬到墙上，结尾回到台灯和嘎呜旁边。首页的镜头在 home.js。
import { moving, onSize, shoot, view } from './room.js';

if (moving) {
  document.documentElement.classList.add('moving');
  if (document.body.dataset.page !== 'home') {
    const end = document.querySelector('.gd-end, .next');
    const place = (cut) => {
      const y = scrollY, p = y / Math.max(1, document.body.scrollHeight - innerHeight), wide = view.wide;
      if (end && end.getBoundingClientRect().top < innerHeight * 0.55) shoot(wide ? { x: 1100, y: 760, s: 1.12, fy: 0.62, guide: 1 } : { x: 1250, y: 760, s: 1, fy: 0.64, guide: 1 }, cut);
      else { const near = Math.max(0, 1 - y / (innerHeight * 0.7)); shoot({ x: (wide ? 860 : 700) + p * 160, y: 400 + near * 190, s: 1.5 - near * 0.34 }, cut); }
    };
    let queued = false;
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; place(); }); } }, { passive: true });
    onSize(() => place(true));
    place(true);
  }
}
