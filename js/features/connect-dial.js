
/* Mobile quick-settings menu + Connect speed dial */
(() => {
  const $ = s => document.querySelector(s);

  const email =
    $('#copy-email')?.dataset.email ||
    'cse250001011@iiti.ac.in';

  const toast = msg => {
    const t = $('#site-toast');
    if (!t) return;

    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('show'), 2200);
  };

  // 1. Mobile quick settings menu
  const hc = $('.hud-controls');

  if (hc) {
    const menu = document.createElement('button');

    menu.id = 'hud-more';
    menu.type = 'button';
    menu.className = 'hud-pill hud-btn hud-menu-trigger';
    menu.setAttribute('aria-label', 'Open quick settings');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-controls', 'hud-sheet');
    menu.title = 'Quick Settings';
    menu.innerHTML = '<span aria-hidden="true">☰</span>';

    const sheet = document.createElement('div');
    sheet.id = 'hud-sheet';
    sheet.className = 'hud-sheet';
    sheet.setAttribute('aria-label', 'Quick settings');

    [...hc.children].forEach(child => {
      if (
        !child.classList.contains('biwa-btn') &&
        !child.classList.contains('hud-meter')
      ) {
        sheet.appendChild(child);
      }
    });

    hc.append(menu, sheet);

    const style = document.createElement('style');
    style.textContent = `
      @media(max-width:760px) {
        .hud-controls > .hud-sheet .hud-btn,
        .hud-controls > .hud-sheet .hud-group {
          display:flex !important;
        }

        .hud-menu-trigger {
          display:flex;
          align-items:center;
          justify-content:center;
          gap:6px;
          min-width:66px;
          padding:0 12px;
          font-size:12px;
          letter-spacing:1px;
        }

        .hud-menu-trigger > span:first-child {
          font-size:17px;
        }

        .hud-controls.open .hud-menu-trigger {
          border-color:var(--amber, #e9a45c);
        }

        .hud-sheet {
          z-index:100;
        }
      }
    `;
    document.head.appendChild(style);

    const setMenu = open => {
      hc.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute(
        'aria-label',
        open ? 'Close quick settings' : 'Open quick settings'
      );

      menu.innerHTML = open
        ? '<span aria-hidden="true">✕</span>'
        : '<span aria-hidden="true">☰</span>';
    };

    menu.addEventListener('click', e => {
      e.stopPropagation();
      setMenu(!hc.classList.contains('open'));
    });

    sheet.addEventListener('click', e => {
      if (e.target.closest('#simple-view-btn,#help-open')) {
        setMenu(false);
      }
    });

    document.addEventListener('click', e => {
      if (!hc.contains(e.target)) setMenu(false);
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  // 2. Connect speed dial
  const resume =
    document.querySelector('.hero-resume-link')?.getAttribute('href') ||
    ('mailto:' + email + '?subject=Resume%20Request');

  const dial = document.createElement('div');
  dial.className = 'connect-dial';
  dial.id = 'connect-dial';

  dial.innerHTML = `
    <div class="cd-items">
      <a class="cd-item"
         href="mailto:${email}?subject=Portfolio%20Enquiry">
        <i>✉</i> EMAIL
      </a>

      <a class="cd-item"
         href="https://github.com/AshuNewatia"
         target="_blank" rel="noopener">
        <i>⌘</i> GITHUB
      </a>

      <a class="cd-item" href="${resume}">
        <i>⇩</i> RESUME
      </a>

      <button type="button" class="cd-item" data-copy>
        <i>❐</i> COPY EMAIL
      </button>
    </div>

    <button type="button"
      class="cd-fab"
      aria-expanded="false"
      aria-label="Connect with Ashu">
      ✦
    </button>
  `;

  document.body.appendChild(dial);

  const fab = dial.querySelector('.cd-fab');

  const setDial = open => {
    dial.classList.toggle('open', open);
    fab.setAttribute('aria-expanded', String(open));
  };

  fab.addEventListener('click', e => {
    e.stopPropagation();
    setDial(!dial.classList.contains('open'));
  });

  dial.querySelector('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      toast('Email copied — ' + email);
    } catch {
      toast(email);
    }

    setDial(false);
  });

  dial.addEventListener('click', e => {
    if (e.target.closest('a')) setDial(false);
  });

  document.addEventListener('click', e => {
    if (!dial.contains(e.target)) setDial(false);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') setDial(false);
  });
})();
