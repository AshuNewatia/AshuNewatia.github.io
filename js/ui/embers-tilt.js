/* Cooler UI: floating embers + card spotlight/tilt */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  const e = document.createElement('div'); e.id = 'embers'; e.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 16; i++) {
    const d = document.createElement('i');
    d.style.cssText = `left:${Math.random() * 100}%;--dx:${(Math.random() - .5) * 120}px;animation-duration:${9 + Math.random() * 9}s;animation-delay:${-Math.random() * 14}s;width:${2 + Math.random() * 3}px;height:${2 + Math.random() * 3}px`;
    e.appendChild(d);
  }
  document.body.appendChild(e);
  const fine = matchMedia('(pointer: fine)').matches;
  document.querySelectorAll('.lantern-card, .ema-plaque, .gate-link').forEach(c => {
    c.insertAdjacentHTML('beforeend', '<i class="card-spot" aria-hidden="true"></i>');
    if (!fine) return;
    c.addEventListener('pointermove', ev => {
      const r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
      if (c.classList.contains('lantern-card')) { c.style.setProperty('--ry', ((x - .5) * 6) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 5) + 'deg'); }
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
})();
