/* Count-up numbers + stagger indexes for the new animations */
(() => {
  document.querySelectorAll('.ema-tags, .timeline').forEach(g => [...g.children].forEach((t, i) => t.style.setProperty('--i', i)));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const nums = [...document.querySelectorAll('.hero-proof b, .achievement-ribbon > span')].filter(e => /^\d+$/.test(e.textContent.trim()));
  nums.forEach(e => { e.dataset.final = e.textContent.trim(); });
  function count(el) {
    const end = Number(el.dataset.final), t0 = performance.now();
    (function f(n) { const p = Math.min(1, (n - t0) / 1300); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0);
  }
  document.querySelectorAll('.shoji-panel').forEach(panel => {
    const mine = nums.filter(n => panel.contains(n)); if (!mine.length) return;
    let was = false;
    new MutationObserver(() => { const on = panel.classList.contains('is-active'); if (on && !was) mine.forEach(count); was = on; })
      .observe(panel, { attributes: true, attributeFilter: ['class'] });
  });
})();
