/* Hero terminal teaser: animated demo + shortcuts into the real terminal */
(() => {
  const hero = document.querySelector('#panel-0 .hero-desc'); if (!hero) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const titles = [...document.querySelectorAll('#panel-3 .project-title')].map(e => e.textContent.trim());
  const demos = [
    ['whoami', 'CSE @ IIT Indore · full-stack · competitive programmer'],
    ['projects', titles.length ? titles.slice(0, 3).map((x, i) => (i + 1) + '. ' + x).join('\n') : 'Real-time AI voice agent · Campus Flow · Transit DB'],
    ['goto contact', 'warping to contact…'],
    ['sudo hire ashu', 'Permission granted ✔']
  ];
  const card = document.createElement('div');
  card.className = 'hero-term'; card.tabIndex = 0; card.setAttribute('role', 'group'); card.setAttribute('aria-label', 'Interactive terminal teaser');
  card.innerHTML = '<div class="ht-bar"><i></i><i></i><i></i><span>ashu@infinity-castle:~$</span><b>press <kbd>`</kbd> anywhere</b></div>' +
    '<div class="ht-body" aria-hidden="true"><p><span class="ht-prompt">&gt;</span> <span class="ht-type"></span><span class="ht-caret"></span></p><p class="ht-res"></p></div>' +
    '<div class="ht-chips"><button type="button" data-c="help">help</button><button type="button" data-c="projects">projects</button><button type="button" data-c="skills">skills</button><button type="button" data-c="contact">contact</button><button type="button" class="ht-open" data-c="">&gt;_ Open terminal</button></div>';
  hero.insertAdjacentElement('afterend', card);
  const typ = card.querySelector('.ht-type'), res = card.querySelector('.ht-res');
  const launch = c => { if (typeof window.runCastleTerminal === 'function') window.runCastleTerminal(c); else if (window.openCastleTerminal) window.openCastleTerminal(); };
  card.addEventListener('click', e => { const b = e.target.closest('button'); launch(b ? b.dataset.c : ''); });
  card.addEventListener('keydown', e => { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); launch(''); } });
  if (still) { typ.textContent = demos[0][0]; res.textContent = demos[0][1]; return; }
  let i = 0, alive = true;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  (async function loop() {
    while (alive) {
      const [cmd, ans] = demos[i++ % demos.length];
      res.textContent = ''; res.classList.remove('ok'); typ.textContent = '';
      for (const ch of cmd) { typ.textContent += ch; await wait(70 + Math.random() * 60); }
      await wait(350); res.textContent = ans; res.classList.toggle('ok', /granted|warping/.test(ans));
      await wait(2600);
    }
  })();
})();
