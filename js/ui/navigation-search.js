/* UX additions: searchable navigation, project filters, and return-to-top */
(() => {
  const backdrop = document.getElementById('quick-find-backdrop');
  const dialog = document.getElementById('quick-find-dialog');
  const openBtn = document.getElementById('quick-find-open');
  const closeBtn = document.getElementById('quick-find-close');
  const search = document.getElementById('quick-find-input');
  const results = [...document.querySelectorAll('.quick-result')];
  const backTop = document.getElementById('back-to-top');
  const toast = document.getElementById('site-toast');
  if (!backdrop || !dialog || !openBtn || !closeBtn || !search) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let previousFocus = null;

  function openPalette() {
    previousFocus = document.activeElement;
    backdrop.inert = false;
    backdrop.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('open');
    window.setTimeout(() => search.focus(), reduceMotion ? 0 : 90);
  }
  function closePalette() {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.inert = true;
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
  }
  function jump(index) {
    closePalette();
    if (typeof window.warpToSection === 'function') window.warpToSection(index);
  }
  openBtn.addEventListener('click', openPalette);
  closeBtn.addEventListener('click', closePalette);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closePalette(); });
  results.forEach(item => item.addEventListener('click', () => jump(Number(item.dataset.jump))));
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    results.forEach(item => { item.hidden = !(item.textContent + ' ' + (item.dataset.search || '')).toLowerCase().includes(q); });
  });
  search.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = results.find(item => !item.hidden);
      if (first) { e.preventDefault(); first.click(); }
    }
    if (e.key === 'ArrowDown') {
      const first = results.find(item => !item.hidden);
      if (first) { e.preventDefault(); first.focus(); }
    }
  });
  results.forEach((item, i) => item.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const visible = results.filter(x => !x.hidden);
      const at = visible.indexOf(item);
      visible[(at + (e.key === 'ArrowDown' ? 1 : visible.length - 1)) % visible.length]?.focus();
    }
    if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
  }));
  dialog.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const focusables = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled])')].filter(x => !x.hidden);
    if (!focusables.length) return;
    if (e.shiftKey && document.activeElement === focusables[0]) { e.preventDefault(); focusables.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === focusables.at(-1)) { e.preventDefault(); focusables[0].focus(); }
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      backdrop.classList.contains('open') ? closePalette() : openPalette();
    } else if (e.key === 'Escape' && backdrop.classList.contains('open')) closePalette();
  });

  // Focus filters make the projects section easier to scan.
  const filterButtons = [...document.querySelectorAll('.project-filter')];
  const projectCards = [...document.querySelectorAll('.projects-grid [data-project-category]')];
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(b => {
      const active = b === button;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    projectCards.forEach(card => card.classList.toggle('is-filtered-out', filter !== 'all' && card.dataset.projectCategory !== filter));
  }));

  function updateBackTop() {
    const shouldShow = window.scrollY > 420 || document.documentElement.scrollTop > 420;
    backTop?.classList.toggle('visible', shouldShow);
  }
  window.addEventListener('scroll', updateBackTop, { passive: true });
  updateBackTop();
  backTop?.addEventListener('click', () => {
    if (typeof window.warpToSection === 'function') window.warpToSection(0);
    else window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // Improve copy feedback with a small consistent toast.
  const copyStatus = document.getElementById('copy-status');
  const copyButton = document.getElementById('copy-email');
  copyButton?.addEventListener('click', () => {
    const observer = new MutationObserver(() => {
      if (!copyStatus?.textContent.trim()) return;
      toast.textContent = copyStatus.textContent;
      toast.classList.add('show');
      window.setTimeout(() => toast.classList.remove('show'), 2200);
      observer.disconnect();
    });
    if (copyStatus) observer.observe(copyStatus, { childList: true, characterData: true, subtree: true });
  });
})();
