/* Loads the non-essential extras once the browser is idle, so the first paint and
   scene start-up are not delayed. Order matters (dial -> terminal -> tour), so scripts
   are inserted with async=false, which keeps execution in insertion order. */
(() => {
  const files = ['js/features/connect-dial.js', 'js/features/player-expand.js', 'js/features/terminal.js', 'js/features/hero-terminal.js', 'js/features/reading-time.js', 'js/audio/player-memory.js', 'js/features/overlay-coordinator.js', 'js/features/tour.js'];
  let started = false;
  const load = () => {
    if (started) return; started = true;
    files.forEach(src => { const s = document.createElement('script'); s.src = src; s.async = false; document.body.appendChild(s); });
  };
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2500 }); else setTimeout(load, 1200);
  // if the visitor acts before idle (e.g. presses a key or taps), don't make them wait
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, load, { once: true, passive: true }));
})();
