/* Day → night: the sky and fog shift from dawn to deep night as you travel chamber to chamber */
(() => {
  if (typeof THREE === 'undefined' || typeof scene === 'undefined' || prefersReducedMotion) return;
  const keys = [0x2a1714, 0x5e3a24, 0x6a2d1c, 0x351626, 0x120a1c, 0x0a0612].map(h => new THREE.Color(h)); // dawn, day, golden hour, dusk, night, deep night
  const moonOpacity = [0.45, 0.35, 0.6, 0.85, 1, 1];
  const cur = scene.background.clone();
  const sun = new THREE.Color(1, 0.88, 0.62), night = new THREE.Color(1, 0.72, 0.7), tint = new THREE.Color();
  let last = performance.now(), mo = 0.45;
  const draw = renderer.render.bind(renderer);
  renderer.render = (sc, cam) => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    const i = Math.min(5, Number(document.querySelector('.nav-item.active')?.dataset.index || 0));
    const k = 1 - Math.pow(0.35, dt); // eases over ~2s
    cur.lerp(keys[i], k);
    scene.background.copy(cur); scene.fog.color.copy(cur);
    const m = window.__castleMoon;
    if (m) {
      mo += (moonOpacity[i] - mo) * k; m.material.opacity = mo;
      tint.copy(sun).lerp(night, Math.min(1, (mo - 0.35) / 0.65)); m.material.color.copy(tint);
    }
    draw(sc, cam);
  };
})();
