(() => {
  const p = document.getElementById('castlePlayer'); if (!p) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'cp-expand'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Open music controls'); b.textContent = '♪';
  p.appendChild(b);
  const set = on => { p.classList.toggle('expanded', on); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Close music controls' : 'Open music controls'); b.textContent = on ? '✕' : '♪'; };
  b.addEventListener('click', e => { e.stopPropagation(); set(!p.classList.contains('expanded')); });
  document.addEventListener('pointerdown', e => { if (!p.contains(e.target)) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
})();
