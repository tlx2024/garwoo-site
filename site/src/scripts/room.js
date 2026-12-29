// 首页和几个产品页共用：补影子 DOM、换着看的标签、夜里那面墙上的页头。

// 不认识声明式 Shadow DOM 的浏览器在这里补上，一层套一层的也补
function shadows(from) {
  for (const t of from.querySelectorAll('template[shadowrootmode]')) {
    const root = t.parentNode.attachShadow({ mode: 'open' });
    root.append(t.content);
    t.remove();
    shadows(root);
  }
}
shadows(document);

// 换着看
const tabs = [...document.querySelectorAll('.gd-pick button')];
const pick = (tab) => {
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  }
};
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => pick(tab));
  tab.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length];
    pick(next);
    next.focus();
  });
});

// 页首的墙总是暗的（企业版）：页头用浅字，滚过这一屏再恢复
const bar = document.getElementById('hdr');
const wall = document.querySelector('.gd-hero');
if (bar?.dataset.night !== undefined && wall && !wall.dataset.wall) {
  const tone = () => { const on = wall.getBoundingClientRect().bottom > 60; bar.classList.toggle('in-day', on); bar.classList.toggle('night', on); };
  addEventListener('scroll', tone, { passive: true });
  tone();
}
