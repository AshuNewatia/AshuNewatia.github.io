/* Castle atmosphere: drifting embers + sakura petals around the camera */
(() => {
  if (typeof THREE === 'undefined' || typeof scene === 'undefined' || prefersReducedMotion) return;
  const small = matchMedia('(max-width: 768px)').matches, R = 64;
  const root = document.documentElement;
  function system(count, color, size, rise, sway) {
    const pos = new Float32Array(count * 3), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() * 2 - 1) * R; pos[i * 3 + 1] = (Math.random() * 2 - 1) * R; pos[i * 3 + 2] = (Math.random() * 2 - 1) * R;
      seed[i] = Math.random() * 6.28;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: lanternGlow, color, size, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    pts.frustumCulled = false; scene.add(pts);
    return { pts, pos, seed, count, rise, sway };
  }
  const systems = [
    system(small ? 90 : 190, 0xffa447, 2.4, 3.2, 1.6),   // rising embers
    system(small ? 40 : 80, 0xffc3d0, 1.9, -2.4, 3.2)     // falling sakura petals
  ];
  let last = performance.now();
  const draw = renderer.render.bind(renderer);
  renderer.render = (sc, cam) => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!root.classList.contains('perf-lite') && !root.classList.contains('simple-view')) {
      const t = now / 1000;
      for (const s of systems) {
        const a = s.pos;
        for (let i = 0; i < s.count; i++) {
          const k = i * 3;
          a[k] += Math.sin(t * 0.7 + s.seed[i]) * s.sway * dt;
          a[k + 1] += s.rise * dt;
          a[k + 2] += Math.cos(t * 0.6 + s.seed[i] * 1.7) * s.sway * dt;
          if (a[k + 1] > R) a[k + 1] -= 2 * R; else if (a[k + 1] < -R) a[k + 1] += 2 * R;
        }
        s.pts.geometry.attributes.position.needsUpdate = true;
        s.pts.position.copy(cam.position);
      }
    }
    draw(sc, cam);
  };
})();
