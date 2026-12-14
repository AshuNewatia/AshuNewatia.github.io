/* Mobile overflow menu + "Connect" speed-dial */
(() => {
  const $ = s => document.querySelector(s);
  const email = $('#copy-email')?.dataset.email || 'cse250001011@iiti.ac.in';
  const toast = msg => { const t = $('#site-toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); };

  // 1. HUD overflow sheet (visible only ≤760px via CSS)
  const hc = $('.hud-controls');
  if (hc) {
    const more = document.createElement('button');
    more.id = 'hud-more'; more.type = 'button'; more.className = 'hud-pill hud-btn';
    more.setAttribute('aria-label', 'More controls'); more.setAttribute('aria-expanded', 'false'); more.textContent = '⋯';
    const sheet = document.createElement('div'); sheet.className = 'hud-sheet';
    [...hc.children].forEach(c => { if (!c.classList.contains('biwa-btn') && !c.classList.contains('hud-meter')) sheet.appendChild(c); });
    hc.append(more, sheet);
    // sheet children were hidden by the generic rule; they live inside .hud-sheet now, so re-allow them there
    const st = document.createElement('style');
    st.textContent = '@media(max-width:760px){.hud-controls>.hud-sheet .hud-btn,.hud-controls>.hud-sheet .hud-group{display:flex!important}}';
    document.head.appendChild(st);
    const set = on => { hc.classList.toggle('open', on); more.setAttribute('aria-expanded', on); more.textContent = on ? '✕' : '⋯'; };
    more.addEventListener('click', e => { e.stopPropagation(); set(!hc.classList.contains('open')); });
    sheet.addEventListener('click', e => { if (e.target.closest('#simple-view-btn,#help-open')) set(false); });
    document.addEventListener('click', e => { if (!hc.contains(e.target)) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  // 2. Connect speed-dial
  const resume = document.querySelector('.hero-resume-link')?.getAttribute('href') || ('mailto:' + email + '?subject=Resume%20Request');
  const dial = document.createElement('div'); dial.className = 'connect-dial'; dial.id = 'connect-dial';
  dial.innerHTML = '<div class="cd-items">' +
    '<a class="cd-item" href="mailto:' + email + '?subject=Portfolio%20Enquiry"><i>✉</i>EMAIL</a>' +
    '<a class="cd-item" href="https://github.com/AshuNewatia" target="_blank" rel="noopener"><i>⌘</i>GITHUB</a>' +
    '<a class="cd-item" href="' + resume + '"><i>⇩</i>RESUME</a>' +
    '<button type="button" class="cd-item" data-copy><i>❐</i>COPY EMAIL</button></div>' +
    '<button type="button" class="cd-fab" aria-expanded="false" aria-label="Connect with Ashu">✦</button>';
  document.body.appendChild(dial);
  const fab = dial.querySelector('.cd-fab');
  const setDial = on => { dial.classList.toggle('open', on); fab.setAttribute('aria-expanded', on); };
  fab.addEventListener('click', e => { e.stopPropagation(); setDial(!dial.classList.contains('open')); });
  dial.querySelector('[data-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(email); toast('Email copied — ' + email); } catch { toast(email); }
    setDial(false);
  });
  dial.addEventListener('click', e => { if (e.target.closest('a')) setDial(false); });
  document.addEventListener('click', e => { if (!dial.contains(e.target)) setDial(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setDial(false); });
})();
