(() => {
  const backdrop = document.getElementById('castle-map-backdrop');
  const dialog = document.getElementById('castle-map-dialog');
  const openButton = document.getElementById('control-room-open');
  const closeButton = document.getElementById('control-room-close');
  const preloader = document.getElementById('shoji-preloader');
  if (!backdrop || !openButton || !dialog) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entered = () => !preloader || preloader.classList.contains('opened');

  const closeMap = (restoreFocus = true) => {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.inert = true;
    openButton.setAttribute('aria-expanded', 'false');
    if (restoreFocus) openButton.focus();
  };
  const openMap = () => {
    if (!entered()) return;
    backdrop.inert = false;
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    openButton.setAttribute('aria-expanded', 'true');
    closeButton.focus();
  };
  openButton.setAttribute('aria-expanded', 'false');
  openButton.addEventListener('click', openMap);
  closeButton.addEventListener('click', () => closeMap());
  backdrop.addEventListener('click', e => { if (e.target === backdrop) closeMap(); });

  // Keep Tab focus inside the dialog while it is open
  dialog.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const items = [...dialog.querySelectorAll('button:not([disabled])')];
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  const travel = index => {
    if (backdrop.classList.contains('open')) closeMap(false);
    if (typeof window.triggerBiwaShift === 'function') window.triggerBiwaShift(false);
    if (typeof window.warpToSection === 'function') window.warpToSection(index);
  };

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) { closeMap(); return; }
    if (!entered() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target?.closest?.('input, textarea, select')) return;
    if (/^[1-6]$/.test(e.key)) { e.preventDefault(); travel(Number(e.key) - 1); }
    else if (e.key === 'm' || e.key === 'M') { e.preventDefault(); backdrop.classList.contains('open') ? closeMap() : openMap(); }
  });

  backdrop.querySelectorAll('[data-destination]').forEach(button => button.addEventListener('click', () => travel(Number(button.dataset.destination))));
  backdrop.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => {
    const projectIndex = Number(button.dataset.project);
    travel(3);
    // Wait until the Projects card has actually arrived (instead of a fixed guess), then open the case study.
    const panel = document.getElementById('panel-3');
    let tries = 0;
    const timer = window.setInterval(() => {
      tries++;
      const arrived = panel && !panel.inert && parseFloat(panel.style.opacity || '0') > 0.9;
      if (!arrived && tries < 80) return;
      window.clearInterval(timer);
      const target = document.querySelectorAll('#panel-3 .project-details')[projectIndex];
      if (target) { target.open = true; target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
    }, 100);
  }));

  // Chamber identity: floor glow + side indicator
  const nav = document.querySelector('.chamber-nav');
  const floorNames = ['entrance', 'entrance', 'skills', 'projects', 'achievements', 'contact'];
  const chamberNames = ['Hero', 'Who Am I', 'Skills', 'Projects', 'Achievements', 'Contact'];
  const ciNum = document.getElementById('ci-num');
  const ciName = document.getElementById('ci-name');
  const indicator = document.getElementById('chamber-indicator');
  let lastIndex = -1;
  const updateFloor = () => {
    const active = nav?.querySelector('.nav-item.active');
    const index = Number(active?.dataset.index || 0);
    document.body.dataset.floor = floorNames[index] || 'entrance';
    if (index === lastIndex) return;
    lastIndex = index;
    if (ciNum) ciNum.textContent = String(index + 1).padStart(2, '0');
    if (ciName) ciName.textContent = chamberNames[index] || '';
    if (indicator && !reduce) { indicator.classList.remove('flash'); void indicator.offsetWidth; indicator.classList.add('flash'); }
  };
  if (nav) {
    nav.querySelectorAll('.nav-item').forEach(btn => {
      const label = btn.querySelector('.nav-text')?.textContent.trim();
      if (label) { btn.title = label + ' (' + (Number(btn.dataset.index) + 1) + ')'; }
    });
    new MutationObserver(updateFloor).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
    updateFloor();
  }

  // Copy-email helper
  const copyBtn = document.getElementById('copy-email');
  const copyStatus = document.getElementById('copy-status');
  copyBtn?.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    let ok = false;
    try { await navigator.clipboard.writeText(email); ok = true; }
    catch {
      const t = document.createElement('textarea');
      t.value = email; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      t.remove();
    }
    if (copyStatus) copyStatus.textContent = ok ? 'Copied ✓' : 'Copy failed — ' + email;
    window.setTimeout(() => { if (copyStatus) copyStatus.textContent = ''; }, 2400);
  });
})();
