/* Alive: door sound + light, chamber titles, cursor lantern, HUD pulses on every Biwa shift */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement, body = document.body;

  // 1. Door light beam + slide sound (sound only when SFX is on)
  let ac;
  function slideSound() {
    if (typeof audioEnabled === 'undefined' || !audioEnabled) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime, len = Math.floor(ac.sampleRate * 0.5), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      const src = ac.createBufferSource(); src.buffer = buf;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(1400, t + 0.45);
      const g = ac.createGain(); g.gain.value = 0.22;
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t);
      const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(110, t + 0.38); o.frequency.exponentialRampToValueAtTime(48, t + 0.65);
      og.gain.setValueAtTime(0.0001, t + 0.36); og.gain.exponentialRampToValueAtTime(0.32, t + 0.41); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
      o.connect(og); og.connect(ac.destination); o.start(t + 0.36); o.stop(t + 0.75);
    } catch {}
  }
  document.querySelectorAll('.door-tile').forEach(tile => {
    tile.insertAdjacentHTML('beforeend', '<i class="door-beam" aria-hidden="true"></i>');
    let was = false;
    new MutationObserver(() => { const on = tile.classList.contains('open'); if (on && !was) slideSound(); was = on; })
      .observe(tile, { attributes: true, attributeFilter: ['class'] });
  });

  // 3. Cursor lantern
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    const L = document.createElement('div'); L.id = 'cursor-light'; L.setAttribute('aria-hidden', 'true'); body.appendChild(L);
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; L.style.opacity = 1; }, { passive: true });
    document.addEventListener('mouseleave', () => { L.style.opacity = 0; });
    (function loop() {
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      L.style.transform = `translate(${(x - 200).toFixed(1)}px,${(y - 200).toFixed(1)}px)`;
      requestAnimationFrame(loop);
    })();
  }

  // 4. HUD + nav pulse on every castle shift (sound pluck or music beat)
  if (!reduce && typeof reshapeCastle === 'function') {
    const orig = reshapeCastle;
    window.reshapeCastle = function () {
      const r = orig.apply(this, arguments);
      body.classList.remove('biwa-beat'); void body.offsetWidth; body.classList.add('biwa-beat');
      clearTimeout(window.__beatT); window.__beatT = setTimeout(() => body.classList.remove('biwa-beat'), 750);
      return r;
    };
  }
})();
