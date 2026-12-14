/* Recruiter Tour — a ~1-minute guided walk through the castle with captions.
   Start: hero "60-sec tour" button, Connect menu, or terminal command `tour`. */
(() => {
  const stops = [
    { i: 0, name: 'Hero', text: 'Meet Ashu — CSE undergraduate at IIT Indore, full-stack developer and competitive programmer.' },
    { i: 1, name: 'Who Am I', text: 'The person behind the code: background, interests and how he approaches hard problems.' },
    { i: 2, name: 'Skills', text: 'The toolbox — languages, frameworks, databases and the tools used to ship real products.' },
    { i: 3, name: 'Projects', text: 'Featured builds, from real-time AI voice tools to database-backed apps. Open any door for the full story.' },
    { i: 4, name: 'Achievements', text: 'Highlights and milestones, including a Codeforces peak rating of 1655.' },
    { i: 5, name: 'Contact', text: 'Say hello — email, GitHub or a resume request. Ashu is open to internships and building opportunities.', last: true }
  ];
  const DWELL = 9000, TICK = 100;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const email = document.getElementById('copy-email')?.dataset.email || 'cse250001011@iiti.ac.in';
  const resume = document.querySelector('.hero-resume-link')?.getAttribute('href') || ('mailto:' + email + '?subject=Resume%20Request');
  const toast = m => window.showToast?.(m, 2600);
  const dialogOpen = () => !!document.querySelector('.castle-map-backdrop.open,.quick-find-backdrop.open,.help-backdrop.open,#castle-term.open');

  let idx = -1, elapsed = 0, paused = false, hover = false, timer = null, card = null;

  function build() {
    card = document.createElement('section');
    card.id = 'castle-tour'; card.setAttribute('role', 'region'); card.setAttribute('aria-label', 'Guided tour');
    card.innerHTML =
      '<div class="tour-bar"><i></i></div>' +
      '<div class="tour-head"><span class="tour-step"></span><button type="button" class="tour-x" aria-label="End tour">✕</button></div>' +
      '<p class="tour-text" aria-live="polite"></p>' +
      '<div class="tour-cta"><a class="tour-link" href="mailto:' + email + '?subject=Portfolio%20Enquiry">✉ Email Ashu</a><a class="tour-link" href="' + resume + '">⇩ Resume</a><button type="button" class="tour-link" data-act="replay">↺ Replay</button></div>' +
      '<div class="tour-ctl"><button type="button" data-act="prev" aria-label="Previous stop">◀</button><button type="button" data-act="pause" aria-label="Pause tour">❚❚</button><button type="button" data-act="next" aria-label="Next stop">▶</button></div>';
    document.body.appendChild(card);
    card.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('tour-x')) return stop();
      const a = b.dataset.act;
      if (a === 'prev') go(idx - 1); else if (a === 'next') go(idx + 1); else if (a === 'replay') go(0);
      else if (a === 'pause') { paused = !paused; syncPause(); }
    });
    card.addEventListener('pointerenter', () => hover = true);
    card.addEventListener('pointerleave', () => hover = false);
  }
  function syncPause() {
    const b = card.querySelector('[data-act="pause"]');
    b.textContent = paused ? '▶' : '❚❚'; b.setAttribute('aria-label', paused ? 'Resume tour' : 'Pause tour');
    card.querySelector('[data-act="next"]').textContent = '⏭';
  }
  function go(n) {
    if (n < 0) n = 0;
    if (n >= stops.length) return stop(true);
    idx = n; elapsed = 0;
    const s = stops[n];
    card.querySelector('.tour-step').textContent = 'Guided tour · ' + (n + 1) + '/' + stops.length + ' · ' + s.name;
    card.querySelector('.tour-text').textContent = s.text;
    card.classList.toggle('is-last', !!s.last);
    card.querySelector('.tour-bar i').style.width = '0%';
    if (typeof window.warpToSection === 'function') window.warpToSection(s.i);
    card.querySelector('[data-act="prev"]').disabled = n === 0;
  }
  function tick() {
    if (dialogOpen()) return stop();
    if (paused || hover || document.hidden || stops[idx]?.last) { if (stops[idx]?.last) card.querySelector('.tour-bar i').style.width = '100%'; return; }
    elapsed += TICK;
    card.querySelector('.tour-bar i').style.width = Math.min(100, elapsed / DWELL * 100) + '%';
    if (elapsed >= DWELL) go(idx + 1);
  }
  function start() {
    if (!document.body.classList.contains('entered')) return toast('Enter the castle first, then start the tour.');
    if (dialogOpen()) return toast('Close the open dialog to start the tour.');
    if (!card) build();
    paused = still; hover = false; syncPause();
    document.body.classList.add('tour-on'); card.classList.add('open');
    clearInterval(timer); timer = setInterval(tick, TICK);
    go(0);
  }
  function stop(done) {
    clearInterval(timer); timer = null;
    card?.classList.remove('open'); document.body.classList.remove('tour-on'); idx = -1;
    if (done) toast('Tour complete — thanks for visiting!');
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && card?.classList.contains('open')) stop(); });

  // launch points
  document.getElementById('tour-start')?.addEventListener('click', start);
  const items = document.querySelector('#connect-dial .cd-items');
  if (items) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cd-item'; b.innerHTML = '<i>▶</i>60-SEC TOUR';
    b.onclick = () => { document.getElementById('connect-dial')?.classList.remove('open'); start(); };
    items.insertBefore(b, items.firstChild);
  }
  window.startCastleTour = start; window.stopCastleTour = () => stop();
})();
