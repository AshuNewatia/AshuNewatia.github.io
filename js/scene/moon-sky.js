/* Castle extras: a crimson moon that stays in view + drifting red sky lanterns */
(() => {
  if (typeof THREE === 'undefined' || typeof scene === 'undefined' || prefersReducedMotion) return;
  const root = document.documentElement, small = matchMedia('(max-width: 768px)').matches;
  // Moon: pinned to the camera's view (upper-left, far away) so it is always visible through the castle's gaps
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,236,200,1)'); g.addColorStop(0.3, 'rgba(255,200,140,1)'); g.addColorStop(0.36, 'rgba(255,120,80,.55)');
  g.addColorStop(0.65, 'rgba(200,40,45,.18)'); g.addColorStop(1, 'rgba(120,20,30,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), fog: false, transparent: true, depthWrite: false, opacity: 1 }));
  moon.scale.set(120, 120, 1); scene.add(moon); window.__castleMoon = moon;
  const fwd = new THREE.Vector3(), up = new THREE.Vector3(), right = new THREE.Vector3();
  // Red sky lanterns drifting upward
  const R = 80, count = small ? 10 : 22, pos = new Float32Array(count * 3), seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    do { pos[i * 3] = (Math.random() * 2 - 1) * R; pos[i * 3 + 1] = (Math.random() * 2 - 1) * R; pos[i * 3 + 2] = (Math.random() * 2 - 1) * R; }
    while (Math.hypot(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]) < 22);
    seed[i] = Math.random() * 6.28;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sky = new THREE.Points(geo, new THREE.PointsMaterial({ map: lanternGlow, color: 0xff5a3a, size: 8, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  sky.frustumCulled = false; scene.add(sky);
  let last = performance.now();
  const draw = renderer.render.bind(renderer);
  renderer.render = (sc, cam) => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    cam.updateMatrixWorld();
    const e = cam.matrixWorld.elements;
    right.set(e[0], e[1], e[2]); up.set(e[4], e[5], e[6]); fwd.set(-e[8], -e[9], -e[10]);
    moon.position.copy(cam.position).addScaledVector(fwd, 330).addScaledVector(up, 105).addScaledVector(right, -150);
    const on = !root.classList.contains('perf-lite') && !root.classList.contains('simple-view');
    sky.visible = on;
    if (on) {
      const t = now / 1000;
      for (let i = 0; i < count; i++) {
        const k = i * 3;
        pos[k] += Math.sin(t * 0.4 + seed[i]) * 1.2 * dt; pos[k + 1] += 1.6 * dt; pos[k + 2] += Math.cos(t * 0.35 + seed[i]) * 1.2 * dt;
        if (pos[k + 1] > R) pos[k + 1] -= 2 * R;
      }
      geo.attributes.position.needsUpdate = true;
      sky.position.copy(cam.position);
    }
    draw(sc, cam);
  };
})();
