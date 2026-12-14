/* Castle terminal — press ` (backtick) or ~, or use the >_ item in the Connect menu */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const names = ['hero', 'about', 'skills', 'projects', 'achievements', 'contact'];
  const alias = { who: 1, whoami: 1, me: 1, skill: 2, project: 3, work: 3, awards: 4, achievement: 4, start: 0, home: 0, mail: 5, email: 5 };
  const email = $('#copy-email')?.dataset.email || 'cse250001011@iiti.ac.in';
  const resume = $('.hero-resume-link')?.getAttribute('href') || ('mailto:' + email + '?subject=Resume%20Request');
  const t = document.createElement('section');
  t.id = 'castle-term'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-label', 'Castle terminal');
  t.innerHTML = '<div class="ct-bar"><i></i><i></i><i></i><span>ashu@infinity-castle:~$</span><button class="ct-x" type="button" aria-label="Close terminal">esc</button></div>' +
    '<div class="ct-out" id="ct-out" aria-live="polite"></div>' +
    '<div class="ct-chips" id="ct-chips"></div>' +
    '<label class="ct-row"><span aria-hidden="true">&gt;</span><input id="ct-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="Terminal command" placeholder="type help"></label>';
  document.body.appendChild(t);
  const out = $('#ct-out'), inp = $('#ct-in'), chips = $('#ct-chips');
  const hist = []; let hi = 0;
  const say = (txt, cls) => { const p = document.createElement('p'); if (cls) p.className = cls; p.textContent = txt; out.appendChild(p); out.scrollTop = out.scrollHeight; };
  const lines = (arr, cls) => arr.forEach(l => say(l, cls));
  const toast = m => { const s = $('#site-toast'); if (!s) return; s.textContent = m; s.classList.add('show'); setTimeout(() => s.classList.remove('show'), 2200); };
  const texts = sel => [...document.querySelectorAll(sel)].map(e => e.textContent.trim().replace(/\s+/g, ' ')).filter(Boolean);
  const open = () => { t.classList.add('open'); if (!out.children.length) boot(); setTimeout(() => inp.focus(), 60); };
  const close = () => { t.classList.remove('open'); inp.blur(); };
  const go = i => { if (typeof window.warpToSection === 'function') { say('warping to ' + names[i] + '…', 'ok'); setTimeout(() => { close(); window.warpToSection(i); }, 450); } else say('navigation unavailable', 'err'); };
  function boot() {
    lines(['Infinity Castle shell v1.0', 'Type "help" for commands. Tab completes, ↑/↓ recalls history.', '']);
    ['help', 'projects', 'skills', 'contact', 'resume'].forEach(c => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.onclick = () => { run(c); inp.focus(); }; chips.appendChild(b); });
  }
  const cmds = {
    help: () => lines(['  about         who I am', '  skills        tech I work with', '  projects      featured builds', '  achievements  highlights', '  contact       how to reach me', '  resume        request my resume', '  goto <name>   hero|about|skills|projects|achievements|contact', '  tour          60-second guided walkthrough', '  copy email    copy my email address', '  neofetch      system info', '  clear · exit']),
    about: () => { say('Ashu Newatia — CSE @ IIT Indore'); say('Full-stack developer · competitive programmer · systems tinkerer.', 'dim'); },
    skills: () => { const s = texts('#panel-2 .ema-tags > *'); s.length ? say(s.join(' · ')) : say('Open the Skills chamber: goto skills', 'dim'); },
    projects: () => { const p = texts('#panel-3 .project-title'); p.forEach((x, i) => say((i + 1) + '. ' + x)); say('goto projects  → open the chamber', 'dim'); },
    achievements: () => { const a = texts('#panel-4 h3, #panel-4 h4').slice(0, 6); a.length ? a.forEach(x => say('★ ' + x)) : say('Codeforces peak 1655 · 3 featured projects', ''); say('goto achievements  → open the chamber', 'dim'); },
    contact: () => { say('email   ' + email); say('github  github.com/AshuNewatia'); say('tip: "copy email" or "goto contact"', 'dim'); },
    resume: () => { say('Opening resume request…', 'ok'); setTimeout(() => { location.href = resume; }, 400); },
    tour: () => { close(); window.startCastleTour ? window.startCastleTour() : say('tour unavailable', 'err'); },
    neofetch: () => lines(['   ⛩  ashu@infinity-castle', '   ─────────────────────', '   OS      Castle 3D (three.js)', '   Host    IIT Indore · CSE', '   Shell   castle-sh 1.0', '   Theme   Amber & Crimson', '   Status  open to internships']),
    whoami: () => cmds.about(), ls: () => say(names.join('  ')), pwd: () => say('/castle/' + (document.querySelector('.nav-item.active')?.getAttribute('aria-label') || 'hero').toLowerCase().replace(/[^a-z ]/g, '').trim().replace(/\s+/g, '-')),
    date: () => say(new Date().toString()), echo: a => say(a.join(' ')),
    clear: () => { out.textContent = ''; }, exit: () => close(), quit: () => close(),
    goto: a => { const k = (a[0] || '').toLowerCase(); let i = names.indexOf(k); if (i < 0 && k in alias) i = alias[k]; if (i < 0 && /^[1-6]$/.test(k)) i = Number(k) - 1; i >= 0 ? go(i) : say('usage: goto <' + names.join('|') + '>', 'err'); },
    copy: async a => { if ((a[0] || '') !== 'email') return say('usage: copy email', 'err'); try { await navigator.clipboard.writeText(email); say('copied ' + email, 'ok'); toast('Email copied'); } catch { say(email); } },
    sudo: a => { const s = a.join(' ').toLowerCase(); s.includes('hire') ? lines(['[sudo] password for recruiter: ********', 'Permission granted ✔', 'Drafting offer letter… just kidding — send an email first:', email], 'ok') : say('nice try. this castle has no root.', 'err'); }
  };
  function run(raw) {
    const line = raw.trim(); if (!line) return;
    say('> ' + line, 'cmd'); hist.push(line); hi = hist.length;
    const [c, ...a] = line.split(/\s+/); const k = c.toLowerCase();
    if (cmds[k]) cmds[k](a);
    else if (names.includes(k) || k in alias) cmds.goto([k]);
    else say('command not found: ' + k + ' — try "help"', 'err');
  }
  inp.addEventListener('keydown', e => {
    e.stopPropagation(); // keep castle hotkeys (Space, C, ?) from firing while typing
    if (e.key === 'Enter') { run(inp.value); inp.value = ''; }
    else if (e.key === 'Escape') close();
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) inp.value = hist[--hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); inp.value = hi < hist.length - 1 ? hist[++hi] : (hi = hist.length, ''); }
    else if (e.key === 'Tab') { e.preventDefault(); const v = inp.value.toLowerCase(); const m = Object.keys(cmds).concat(names).find(x => v && x.startsWith(v)); if (m) inp.value = m; }
  });
  inp.addEventListener('keyup', e => e.stopPropagation());
  $('.ct-x', t).onclick = close;
  document.addEventListener('pointerdown', e => { if (t.classList.contains('open') && !t.contains(e.target) && !e.target.closest('.term-launch')) close(); });
  addEventListener('keydown', e => {
    if ((e.key === '`' || e.key === '~') && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); t.classList.contains('open') ? close() : open(); }
  });
  // launcher: first item of the Connect menu (plus a window hook)
  const items = $('#connect-dial .cd-items');
  if (items) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cd-item term-launch'; b.innerHTML = '<i>&gt;_</i>TERMINAL';
    b.onclick = () => { $('#connect-dial')?.classList.remove('open'); open(); };
    items.insertBefore(b, items.firstChild);
  }
  window.openCastleTerminal = open; window.runCastleTerminal = c => { open(); if (c) setTimeout(() => run(c), 160); };
})();
