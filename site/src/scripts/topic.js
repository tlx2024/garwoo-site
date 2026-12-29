// 专题页：五句话那一段，滚到哪一句，右边换成哪一处界面。
import { $, $$ } from './stage.js';

const talk = $('[data-talk]');
if (talk) {
  const says = $$('.say-step', talk), views = $$('.talk-v .view', talk);
  const watch = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      says.forEach((el) => el.classList.toggle('on', el === target));
      views.forEach((el, i) => el.classList.toggle('on', says[i] === target));
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  says.forEach((el) => watch.observe(el));
}
