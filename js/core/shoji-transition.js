(() => {
  const transition = document.getElementById('shoji-transition');
  if (!transition || typeof window.warpToSection !== 'function' || document.documentElement.classList.contains('no-webgl')) return;
  const baseWarp = window.warpToSection;
  let transitioning = false;
  window.warpToSection = function (index) {
    if (transitioning) return;
    if (typeof window.stopAutoScroll === 'function') window.stopAutoScroll();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return baseWarp.call(this, index);
    transitioning = true;
    transition.classList.remove('active');
    void transition.offsetWidth;
    transition.classList.add('active');
    window.setTimeout(() => {
      try { baseWarp.call(window, index); }
      finally {
        window.setTimeout(() => {
          transition.classList.remove('active');
          window.setTimeout(() => { transitioning = false; }, 120);
        }, 570);
      }
    }, 380);
  };
})();
