/* #5 Reading-time chips on every chamber */
(() => {
  document.querySelectorAll('.shoji-panel').forEach(panel => {
    const tag = panel.querySelector('.level-tag'); if (!tag || tag.querySelector('.read-chip')) return;
    const c = panel.cloneNode(true);
    c.querySelectorAll('.hero-term,.read-chip,.reading-toggle,.panel-nav,button,script,style').forEach(n => n.remove());
    const words = (c.textContent.match(/\S+/g) || []).length;
    const sec = Math.max(10, Math.round(words / 3.3 / 5) * 5); // ~200 wpm
    const chip = document.createElement('span');
    chip.className = 'read-chip';
    chip.textContent = '⏱ ≈ ' + (sec < 60 ? sec + 's' : Math.round(sec / 60) + ' min') + ' read';
    chip.title = words + ' words';
    tag.appendChild(chip);
  });
})();
