/* UX pass: help, simple view, prev/next, shortcuts, onboarding tip */
(() => {
  const root = document.documentElement, $ = id => document.getElementById(id);
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const toast = $('site-toast'); let tt;
  window.showToast = (m, ms = 3400) => { if (!toast) return; toast.textContent = m; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), ms); };
  const names = ['Hero', 'Who Am I', 'Skills', 'Projects', 'Achievements', 'Contact'];
  const dialogOpen = () => !!document.querySelector('.castle-map-backdrop.open, .quick-find-backdrop.open, .help-backdrop.open');
  const current = () => Number(document.querySelector('.nav-item.active')?.dataset.index || 0);
  const go = i => window.warpToSection && window.warpToSection((i + 6) % 6);

  // Help dialog
  const hb = $('help-backdrop'), hd = $('help-dialog'), ho = $('help-open'), hc = $('help-close'); let hf = null;
  const openHelp = () => { hf = document.activeElement; hb.inert = false; hb.setAttribute('aria-hidden', 'false'); hb.classList.add('open'); setTimeout(() => hc.focus(), 60); };
  const closeHelp = () => { hb.classList.remove('open'); hb.setAttribute('aria-hidden', 'true'); hb.inert = true; hf?.focus?.(); };
  ho.addEventListener('click', openHelp); hc.addEventListener('click', closeHelp);
  hb.addEventListener('click', e => { if (e.target === hb) closeHelp(); });
  hd.addEventListener('keydown', e => { if (e.key === 'Tab') { e.preventDefault(); hc.focus(); } });

  // Prev / Next footer + tooltips on every card
  document.querySelectorAll('.shoji-panel').forEach((p, i) => {
    p.querySelector('.reading-toggle')?.setAttribute('title', 'Freeze the castle so this card stays put while you read');
    const n = document.createElement('nav'); n.className = 'panel-next'; n.setAttribute('aria-label', 'Chamber navigation');
    n.innerHTML = (i ? `<button type="button" class="btn-ghost" data-go="${i - 1}">← ${names[i - 1]}</button>` : '<span></span>') +
      `<button type="button" class="btn-primary" data-go="${(i + 1) % 6}">${i < 5 ? 'Next: ' + names[i + 1] : 'Back to start'} →</button>`;
    n.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(Number(b.dataset.go)); });
    p.appendChild(n);
  });

  // Quick-find empty state
  const qi = $('quick-find-input');
  qi?.addEventListener('input', () => { const e = $('qf-empty'); if (e) e.hidden = [...document.querySelectorAll('.quick-result')].some(x => !x.hidden); });

  // Simple (plain page) view
  const sbtn = $('simple-view-btn'), panelsEl = [...document.querySelectorAll('.shoji-panel')]; let origWarp = null;
  const jump = i => document.getElementById('panel-' + i)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  function setSimple(on, quiet) {
    if (on === root.classList.contains('simple-view')) return;
    root.classList.toggle('simple-view', on); root.classList.toggle('no-webgl', on);
    sbtn.setAttribute('aria-pressed', String(on));
    $('simple-icon').textContent = on ? '🏯' : '📄'; $('simple-label').textContent = on ? '3D VIEW' : 'SIMPLE VIEW';
    sbtn.title = on ? 'Return to the 3D castle' : 'Switch to a plain scrolling page (no 3D) — easier on slow devices';
    if (on) {
      origWarp = window.warpToSection; window.warpToSection = jump; window.stopAutoScroll?.();
      try { setCardsHidden(false); releaseReading(); panelsEl.forEach((p, i) => { p.style.cssText = ''; p.inert = false; panelCache[i] = { o: '', t: '', pe: '', v: '' }; }); } catch {}
      if (!quiet) showToast('Simple view on — scroll normally. Use “3D view” to go back.');
    } else { if (origWarp) window.warpToSection = origWarp; window.scrollTo(0, 0); }
    store.set('simpleView', on ? '1' : '0');
  }
  if (root.classList.contains('no-webgl')) { sbtn.hidden = true; }
  else {
    sbtn.addEventListener('click', () => setSimple(!root.classList.contains('simple-view')));
    $('enter-simple')?.addEventListener('click', () => setSimple(true));
    if (store.get('simpleView') === '1') setSimple(true, true);
    window.addEventListener('scroll', () => {
      if (!root.classList.contains('simple-view')) return;
      let k = 0; panelsEl.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * 0.4) k = i; });
      document.querySelectorAll('.nav-item').forEach((b, i) => b.classList.toggle('active', i === k));
    }, { passive: true });
  }

  // Shortcuts: ? help · C cards · ← → chamber
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return;
    if (e.key === 'Escape' && hb.classList.contains('open')) { closeHelp(); return; }
    const ready = document.body.classList.contains('entered') || root.classList.contains('simple-view');
    if (!ready) return;
    if (e.key === '?' || (e.key === 'h' || e.key === 'H')) { e.preventDefault(); hb.classList.contains('open') ? closeHelp() : openHelp(); return; }
    if (dialogOpen()) return;
    if ((e.key === 'c' || e.key === 'C') && !root.classList.contains('simple-view')) { $('cards-toggle-btn')?.click(); }
    else if (e.key === 'ArrowRight' && !e.target.closest?.('a')) { go(current() + 1); }
    else if (e.key === 'ArrowLeft' && !e.target.closest?.('a')) { go(current() - 1); }
  });

  $('cards-toggle-btn')?.addEventListener('click', () => { if (document.body.classList.contains('cards-hidden')) showToast('Cards hidden — press C or click Cards to bring them back.'); });

  // Welcome instructions shown when the visitor enters
  const wb = $('welcome-backdrop'), wc = $('welcome-start'), wk = $('welcome-skip');
  const closeWelcome = () => { if (wk.checked) store.set('welcomeOff', '1'); wb.classList.remove('open'); wb.setAttribute('aria-hidden', 'true'); wb.inert = true; };
  wc.addEventListener('click', closeWelcome);
  wb.addEventListener('keydown', e => { if (e.key === 'Escape') closeWelcome(); if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === wc ? wk : wc).focus(); } });
  if (store.get('welcomeOff') !== '1') {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; let shown = false;
    const show = () => { if (shown) return; shown = true; wb.inert = false; wb.setAttribute('aria-hidden', 'false'); wb.classList.add('open'); setTimeout(() => wc.focus(), 80); };
    if (root.classList.contains('simple-view')) setTimeout(show, 700);
    new MutationObserver((_, o) => { if (document.body.classList.contains('entered')) { o.disconnect(); setTimeout(show, reduce ? 500 : 4300); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
})();
