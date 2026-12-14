/* Project doors: compact door tiles open a full-detail dialog (no long card scrolling) */
(() => {
  const cards = [...document.querySelectorAll('#panel-3 .lantern-card')], bar = document.querySelector('#panel-3 .project-filter-bar');
  if (!cards.length || !bar) return;
  const grid = document.createElement('div'); grid.className = 'door-grid';
  const tiles = cards.map((c, i) => {
    const t = document.createElement('button'); t.type = 'button'; t.className = 'door-tile'; t.dataset.projectCategory = c.dataset.projectCategory;
    const title = c.querySelector('.project-title').textContent.trim();
    t.setAttribute('aria-haspopup', 'dialog'); t.setAttribute('aria-label', 'Open project: ' + title);
    t.innerHTML = `<span class="door-leaf l"></span><span class="door-leaf r"></span><span class="door-label"><span class="door-plaque"><span class="project-num">${c.querySelector('.project-num').innerHTML}</span><b>${title}</b><em>OPEN DOOR ▸</em></span></span>`;
    t.addEventListener('click', () => openProject(i)); grid.appendChild(t); return t;
  });
  bar.insertAdjacentElement('afterend', grid);
  document.querySelectorAll('.project-filter').forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter; tiles.forEach(t => t.classList.toggle('is-filtered-out', f !== 'all' && t.dataset.projectCategory !== f));
  }));

  const bd = document.createElement('div'); bd.className = 'help-backdrop'; bd.inert = true; bd.setAttribute('aria-hidden', 'true');
  bd.innerHTML = '<section class="help-dialog project-dialog" role="dialog" aria-modal="true" aria-labelledby="pd-title" tabindex="-1"><div class="help-head"><div><div class="project-num" id="pd-num"></div><h2 class="pd-title" id="pd-title"></h2></div><button type="button" class="quick-find-close" id="pd-close" aria-label="Close project">×</button></div><div id="pd-body"></div></section>';
  document.body.appendChild(bd);
  const num = bd.querySelector('#pd-num'), ttl = bd.querySelector('#pd-title'), body = bd.querySelector('#pd-body'), close = bd.querySelector('#pd-close');
  let cur = -1;
  function openProject(i) {
    const c = cards[i]; if (!c || bd.classList.contains('open')) return; cur = i;
    num.innerHTML = c.querySelector('.project-num').innerHTML; ttl.textContent = c.querySelector('.project-title').textContent;
    const q = sel => c.querySelector(sel)?.outerHTML || '';
    body.innerHTML = q('.project-desc') + q('.architecture-strip') + `<div class="project-detail-body">${c.querySelector('.project-detail-body')?.innerHTML || ''}</div><span class="stack-label">TECH STACK</span>` + q('.ema-tags') + q('.project-links');
    tiles[i].classList.add('open');
    setTimeout(() => { bd.inert = false; bd.setAttribute('aria-hidden', 'false'); bd.classList.add('open'); close.focus(); }, 480);
  }
  function closeProject() {
    bd.classList.remove('open'); bd.setAttribute('aria-hidden', 'true'); bd.inert = true;
    const t = tiles[cur]; if (t) { t.classList.remove('open'); t.focus({ preventScroll: true }); }
  }
  close.addEventListener('click', closeProject);
  bd.addEventListener('click', e => { if (e.target === bd) closeProject(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && bd.classList.contains('open')) closeProject(); });
  // Castle Map project gates: land on Projects, then open that door
  document.querySelectorAll('[data-project]').forEach(b => b.addEventListener('click', () => setTimeout(() => openProject(Number(b.dataset.project)), 1100)));
})();
