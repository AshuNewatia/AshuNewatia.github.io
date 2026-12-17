    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // ==========================================
    // HIDE / SHOW ALL CARDS (BACKGROUND-ONLY VIEW)
    // ==========================================
    let cardsHidden = false;
    const cardsToggleBtn = document.getElementById('cards-toggle-btn');
    const cardsToggleIcon = document.getElementById('cards-toggle-icon');
    const cardsToggleLabel = document.getElementById('cards-toggle-label');

    function setCardsHidden(hidden) {
      cardsHidden = Boolean(hidden);
      document.body.classList.toggle('cards-hidden', cardsHidden);

      if (cardsToggleBtn) {
        cardsToggleBtn.classList.toggle('cards-off', cardsHidden);
        cardsToggleBtn.setAttribute('aria-pressed', String(cardsHidden));
      }
      if (cardsToggleIcon) cardsToggleIcon.textContent = cardsHidden ? '👁️' : '🏯';
      if (cardsToggleLabel) cardsToggleLabel.textContent = cardsHidden ? 'CARDS: OFF' : 'CARDS: ON';

      if (cardsHidden) {
        releaseReading();
        panels.forEach((panel) => {
          if (!panel) return;
          panel.style.pointerEvents = 'none';
          panel.inert = true;
          if (typeof panelCache !== 'undefined') { const pc = panelCache[panels.indexOf(panel)]; if (pc) pc.pe = 'none'; }
        });
      }
    }

    cardsToggleBtn?.addEventListener('click', () => {
      setCardsHidden(!cardsHidden);
    });

    // ==========================================
    // 1. WEB AUDIO: BIWA + AMBIENT ABYSSAL DRONE
    // ==========================================
    let audioEnabled = false;
    let audioCtx = null;
    let droneGain = null;
    let droneStarted = false;
    const biwaClip = new Audio('assets/audio/biwa-pluck.mp3');
    biwaClip.preload = 'auto';
    biwaClip.volume = 0.78;

    const audioToggleBtn = document.getElementById('audio-toggle');
    const audioIcon = document.getElementById('audio-icon');
    const audioLabel = document.getElementById('audio-label');

    function ensureAudioContext() {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    }

    function setAmbientDrone(active) {
      if (!audioCtx) return;
      const now = audioCtx.currentTime;

      if (active && !droneStarted) {
        droneStarted = true;
        droneGain = audioCtx.createGain();
        droneGain.gain.setValueAtTime(0.0001, now);

        const droneFilter = audioCtx.createBiquadFilter();
        droneFilter.type = 'lowpass';
        droneFilter.frequency.setValueAtTime(145, now);

        const d1 = audioCtx.createOscillator();
        const a1 = audioCtx.createOscillator();
        d1.type = 'sawtooth';
        a1.type = 'triangle';
        d1.frequency.setValueAtTime(36.71, now);
        a1.frequency.setValueAtTime(55.0, now);

        d1.connect(droneFilter);
        a1.connect(droneFilter);
        droneFilter.connect(droneGain);
        droneGain.connect(audioCtx.destination);

        d1.start(now);
        a1.start(now);
      }

      if (droneGain) {
        droneGain.gain.cancelScheduledValues(now);
        droneGain.gain.setValueAtTime(Math.max(0.0001, droneGain.gain.value), now);
        droneGain.gain.linearRampToValueAtTime(active ? 0.014 : 0.0001, now + 0.65);
      }
    }

    function setAudioState(enabled, playPluck = false) {
      audioEnabled = enabled;
      if (audioEnabled) {
        ensureAudioContext();
        audioIcon.textContent = '🔊';
        audioLabel.textContent = 'SFX: ON';
        setAmbientDrone(true);
        if (playPluck) pulseBiwa();
      } else {
        audioIcon.textContent = '🔇';
        audioLabel.textContent = 'SFX: OFF';
        setAmbientDrone(false);
        biwaClip.pause();
        biwaClip.currentTime = 0;
      }
    }

    audioToggleBtn.addEventListener('click', () => setAudioState(!audioEnabled, !audioEnabled));

    function playBiwaPluck() {
      if (!audioEnabled) return;
      biwaClip.currentTime = 0;
      biwaClip.play().catch(() => {});
    }

    let autoScrollEnabled = false;

const autoScrollBtn = document.getElementById('auto-scroll-btn');
const autoScrollIcon = document.getElementById('auto-scroll-icon');
const autoScrollLabel = document.getElementById('auto-scroll-label');

const BASE_AUTO_SCROLL_SPEED = 0.14; // 1x = 0.14 … 5x = 0.70 (fractions of a section per second)
const AUTO_SPEED_MULTIPLIERS = [1, 2, 3, 4, 5];
let speedIndex = 0;

const autoSpeedBtn = document.getElementById('auto-speed-btn');
const autoSpeedLabel = document.getElementById('auto-speed-label');

function getEffectiveAutoScrollSpeed() {
  return BASE_AUTO_SCROLL_SPEED * AUTO_SPEED_MULTIPLIERS[speedIndex];
}

function syncSpeedUI() {
  const mult = AUTO_SPEED_MULTIPLIERS[speedIndex];
  if (autoSpeedLabel) autoSpeedLabel.textContent = `${mult}x`;
  if (autoSpeedBtn) {
    autoSpeedBtn.classList.toggle('speed-boosted', mult > 1);
    autoSpeedBtn.setAttribute('aria-label', `Auto scroll speed ${mult}x`);
  }
}

autoSpeedBtn?.addEventListener('click', () => {
  speedIndex = (speedIndex + 1) % AUTO_SPEED_MULTIPLIERS.length;
  syncSpeedUI();
  // Changing speed also starts auto-scroll if it was off
  if (!autoScrollEnabled) setAutoScroll(true);
});

syncSpeedUI();

function setAutoScroll(state) {
  autoScrollEnabled = state;
  if (!autoScrollBtn) return;

  autoScrollBtn.classList.toggle('auto-scrolling', autoScrollEnabled);
  autoScrollBtn.setAttribute('aria-pressed', String(autoScrollEnabled));

  if (autoScrollIcon) autoScrollIcon.textContent = autoScrollEnabled ? '⏸' : '⏬';
  if (autoScrollLabel) autoScrollLabel.textContent = autoScrollEnabled ? 'AUTO: ON' : 'AUTO: OFF';
}

autoScrollBtn?.addEventListener('click', () => {
  setAutoScroll(!autoScrollEnabled);
});

// Manual input (wheel, touch, keys) and chamber jumps pause auto-scroll — see scrollByInput() and warpToSection().
window.stopAutoScroll = () => { if (autoScrollEnabled) setAutoScroll(false); };

// True while the destination map dialog is open (the 3D scene must not react underneath it)
const mapBackdropEl = document.getElementById('castle-map-backdrop');
function isMapOpen() {
  return mapBackdropEl?.classList.contains('open') === true || !!document.querySelector('.quick-find-backdrop.open, .help-backdrop.open');
}
const simpleOn = () => document.documentElement.classList.contains('simple-view');

    // ==========================================
    // 2. SLIDING SHOJI GATE PRELOADER
    // ==========================================
    const preloader = document.getElementById('shoji-preloader');
    const preloaderBar = document.getElementById('preloader-bar');
    const preloaderHint = document.getElementById('preloader-hint');
    let preloaderOpened = false;
    let entranceStart = null; // set when the gates open; drives the camera dolly-in
    let entranceStartElapsed = null;

    function openShojiPreloader(userClicked = false) {
      if (preloaderOpened) return;
      preloaderOpened = true;
      preloaderBar.style.width = '100%';
      preloaderHint.textContent = 'GATES OPENING...';

      
if (userClicked) {
  // Enable castle sound effects
  setAudioState(true, false);

  lastBiwaPulseElapsed = clock.elapsedTime;
  playBiwaPluck();

  // Automatically start Infinity Castle background music
  const castleAudioEl = document.getElementById('castleAudio');

  if (castleAudioEl && castleAudioEl.paused) {
    castleAudioEl.volume = 0.8;
    castleAudioEl.muted = false;

    castleAudioEl.play().catch(error => {
      console.warn('Music autoplay was blocked:', error);
      window.showToast?.(
        'Tap the music button to start the theme.',
        3000
      );
    });
  }
}


      preloader.classList.add('opened');
      document.body.classList.add('entered');
      if (!prefersReducedMotion) {
        entranceStart = performance.now();
        entranceStartElapsed = clock.elapsedTime;
        document.body.classList.add('cine');
        setTimeout(() => document.body.classList.remove('cine'), 4000);
        setTimeout(() => document.body.classList.add('settled'), 6500);
      } else {
        document.body.classList.add('settled');
      }
      if (!prefersReducedMotion) {
        const flash = document.getElementById('biwa-flash');
        flash.classList.add('active');
        setTimeout(() => flash.classList.remove('active'), 140);
      }
    }

    preloader.addEventListener('click', (e) => {
      if (e.target.closest('[data-simple]')) return;
      openShojiPreloader(e.target.closest('[data-enter]')?.dataset.enter === 'sound');
    });
    function skipCinematicIntro() {
      if (!preloaderOpened || !document.body.classList.contains('cine')) return;
      document.body.classList.remove('cine');
      document.body.classList.add('settled');
      entranceStart = performance.now() - 4000;
      entranceStartElapsed = clock.elapsedTime - 4;
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') skipCinematicIntro();
    });
    document.getElementById('enter-sound')?.focus({ preventScroll: true });

    requestAnimationFrame(() => { preloaderBar.style.width = '82%'; });
window.addEventListener('load', () => {
  preloaderBar.style.width = '100%';
  preloaderHint.textContent = 'READY — CHOOSE HOW TO ENTER';
});

    // ==========================================
    // 3. GLOWING BIWA-STRING CURSOR TRAIL
    // ==========================================
    const cursorCanvas = document.getElementById('cursor-canvas');
    const cursorCtx = cursorCanvas.getContext('2d');
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const enableCursorTrail = !isCoarsePointer && !prefersReducedMotion;

    let cw = window.innerWidth;
    let ch = window.innerHeight;
    function resizeCursorCanvas() {
      cw = window.innerWidth;
      ch = window.innerHeight;
      cursorCanvas.width = cw;
      cursorCanvas.height = ch;
    }
    resizeCursorCanvas();

    const trailPoints = [];
    const MAX_TRAIL = 26;
    const cursorRipples = [];
    let pointerActive = false;
    let pointerX = cw / 2;
    let pointerY = ch / 2;
    let lastPointerX = pointerX;
    let lastPointerY = pointerY;
    let stringVibration = 0;

    if (enableCursorTrail) {
      window.addEventListener('mousemove', (e) => {
        pointerActive = true;
        pointerX = e.clientX;
        pointerY = e.clientY;
        const speed = Math.hypot(pointerX - lastPointerX, pointerY - lastPointerY);
        stringVibration = Math.min(18, stringVibration + speed * 0.14);
        lastPointerX = pointerX;
        lastPointerY = pointerY;
        trailPoints.unshift({ x: pointerX, y: pointerY, age: 0 });
        if (trailPoints.length > MAX_TRAIL) trailPoints.pop();
      }, { passive: true });

      window.addEventListener('mousedown', (e) => {
        stringVibration = 22;
        cursorRipples.push({ x: e.clientX, y: e.clientY, radius: 4, maxRadius: 68, alpha: 0.95 });
      }, { passive: true });
    }

    let drawnPointerX = -1, drawnPointerY = -1;
    function renderCursorTrail(timeSec) {
      if (!enableCursorTrail) return;
      // Nothing moving and nothing fading: the canvas already shows the right pixels, so skip the work.
      if (!trailPoints.length && !cursorRipples.length && pointerX === drawnPointerX && pointerY === drawnPointerY && stringVibration < 0.05) return;
      drawnPointerX = pointerX; drawnPointerY = pointerY;
      cursorCtx.clearRect(0, 0, cw, ch);

      stringVibration *= 0.9;
      for (let i = trailPoints.length - 1; i >= 0; i--) {
        trailPoints[i].age += 0.065;
        if (trailPoints[i].age >= 1) trailPoints.splice(i, 1);
      }

      if (trailPoints.length > 2) {
        cursorCtx.save();
        cursorCtx.lineCap = 'round';
        cursorCtx.lineJoin = 'round';

        for (let i = 0; i < trailPoints.length - 1; i++) {
          const p0 = trailPoints[i];
          const p1 = trailPoints[i + 1];
          const progress = 1 - i / trailPoints.length;
          const fade = Math.max(0, 1 - p0.age) * progress;

          const dx = p1.x - p0.x;
          const dy = p1.y - p0.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const wave = Math.sin(timeSec * 36 + i * 0.9) * stringVibration * 0.18 * (1 - progress);

          cursorCtx.beginPath();
          cursorCtx.moveTo(p0.x + nx * wave, p0.y + ny * wave);
          cursorCtx.lineTo(p1.x - nx * wave, p1.y - ny * wave);

          cursorCtx.strokeStyle = `rgba(255, 148, 46, ${(fade * 0.45).toFixed(3)})`;
          cursorCtx.lineWidth = Math.max(1, fade * 7.5);
          cursorCtx.stroke();

          cursorCtx.strokeStyle = `rgba(255, 240, 195, ${(fade * 0.92).toFixed(3)})`;
          cursorCtx.lineWidth = Math.max(0.6, fade * 2.1);
          cursorCtx.stroke();
        }
        cursorCtx.restore();
      }

      if (pointerActive) {
        const tipGrad = cursorCtx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, 13);
        tipGrad.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
        tipGrad.addColorStop(0.35, 'rgba(255, 170, 68, 0.65)');
        tipGrad.addColorStop(1, 'rgba(194, 29, 36, 0)');
        cursorCtx.fillStyle = tipGrad;
        cursorCtx.beginPath();
        cursorCtx.arc(pointerX, pointerY, 13, 0, Math.PI * 2);
        cursorCtx.fill();
      }

      for (let i = cursorRipples.length - 1; i >= 0; i--) {
        const r = cursorRipples[i];
        r.radius += (r.maxRadius - r.radius) * 0.14;
        r.alpha *= 0.91;

        cursorCtx.save();
        cursorCtx.beginPath();
        cursorCtx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        cursorCtx.strokeStyle = `rgba(255, 180, 76, ${r.alpha.toFixed(3)})`;
        cursorCtx.lineWidth = 1.8;
        cursorCtx.stroke();

        cursorCtx.beginPath();
        cursorCtx.arc(r.x, r.y, r.radius * 0.68, 0, Math.PI * 2);
        cursorCtx.strokeStyle = `rgba(194, 29, 36, ${(r.alpha * 0.8).toFixed(3)})`;
        cursorCtx.lineWidth = 1.1;
        cursorCtx.stroke();
        cursorCtx.restore();

        if (r.alpha < 0.03) cursorRipples.splice(i, 1);
      }
    }

    // ==========================================
    // 4. PROCEDURAL JAPANESE TEXTURES
    // ==========================================
    function createShojiTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');

      const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 185);
      grad.addColorStop(0, '#ffe3a8');
      grad.addColorStop(0.5, '#ff9d3b');
      grad.addColorStop(1, '#6e2809');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      ctx.strokeStyle = '#180b05';
      ctx.lineWidth = 12;
      ctx.strokeRect(0, 0, 256, 256);

      ctx.lineWidth = 4;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo((256 / 4) * i, 0);
        ctx.lineTo((256 / 4) * i, 256);
        ctx.stroke();
      }
      for (let j = 1; j < 6; j++) {
        ctx.beginPath();
        ctx.moveTo(0, (256 / 6) * j);
        ctx.lineTo(256, (256 / 6) * j);
        ctx.stroke();
      }
      return new THREE.CanvasTexture(c);
    }

    function createFusumaDoorTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 512;
      const ctx = c.getContext('2d');

      const grad = ctx.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, '#2a140a');
      grad.addColorStop(0.5, '#1e0e07');
      grad.addColorStop(1, '#120804');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 512);

      const paperGrad = ctx.createRadialGradient(128, 160, 10, 128, 160, 140);
      paperGrad.addColorStop(0, '#ffd88c');
      paperGrad.addColorStop(0.6, '#eb862a');
      paperGrad.addColorStop(1, '#5e2108');
      ctx.fillStyle = paperGrad;
      ctx.fillRect(24, 28, 208, 270);

      ctx.strokeStyle = '#140904';
      ctx.lineWidth = 5;
      for (let x = 24; x <= 232; x += 52) {
        ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x, 298); ctx.stroke();
      }
      for (let y = 28; y <= 298; y += 45) {
        ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(232, y); ctx.stroke();
      }

      ctx.strokeStyle = '#d48d3b';
      ctx.lineWidth = 4;
      ctx.strokeRect(12, 12, 232, 488);

      ctx.fillStyle = '#0c0503';
      ctx.beginPath();
      ctx.arc(48, 355, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffaa44';
      ctx.lineWidth = 3;
      ctx.stroke();

      return new THREE.CanvasTexture(c);
    }

    function createLanternGlowTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 128;
      const ctx = canvas.getContext('2d');
      const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      glow.addColorStop(0, '#fff8dd');
      glow.addColorStop(0.16, 'rgba(255, 205, 116, .95)');
      glow.addColorStop(0.44, 'rgba(255, 135, 48, .30)');
      glow.addColorStop(1, 'rgba(255, 94, 20, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(canvas);
    }

    // ==========================================
    // 5. THREE.JS INFINITY CASTLE SCENE
    // ==========================================
    const canvas = document.getElementById('castle-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !prefersReducedMotion && window.devicePixelRatio < 2, powerPreference: 'high-performance' });
    let pixelRatioCap = prefersReducedMotion ? 1.25 : 1.5;   // adaptive quality lowers this if frames run slow
    const applyPixelRatio = () => renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioCap));
    applyPixelRatio();
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2a1714);
    scene.fog = new THREE.FogExp2(scene.background, 0.0060);
    const camera = new THREE.PerspectiveCamera(
      window.innerWidth < 768 ? 75 : 73, window.innerWidth / window.innerHeight, 0.1, 420
    );
    const castleRoot = new THREE.Group();
    scene.add(castleRoot);

    let isMobile = window.innerWidth < 768;
    const NUM_SECTIONS = 6;
    const SECTION_STEP = 1100;
    const CARD_SPACING = 3 * SECTION_STEP;
    const LOOP_HEIGHT = NUM_SECTIONS * CARD_SPACING;
    const BAY = 82;
    const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
    const DIRECTIONS = [...AXES, ...AXES.map(axis => axis.clone().negate())];
    const wrapped = THREE.MathUtils.euclideanModulo;
    const mix = THREE.MathUtils.lerp;
    const smooth = THREE.MathUtils.smoothstep;
    const randomBetween = (min, max) => mix(min, max, Math.random());
    const cellKey = ({ x, y, z }) => `${x},${y},${z}`;
    const worldPoint = cell => cell.clone().multiplyScalar(BAY);
    const seed = Math.floor(Math.random() * 65536);

    // Each bay has a gate on its positive X, Y and Z faces. Adjacent bays share
    // these gates, so the same door can be approached from either side.
    const shojiTexture = createShojiTexture();
    const fusumaTexture = createFusumaDoorTexture();
    const lanternGlow = createLanternGlowTexture();
    const timber = new THREE.MeshBasicMaterial({ color: 0x412519 });
    const cedar = new THREE.MeshBasicMaterial({ color: 0x74432a });
    const roof = new THREE.MeshBasicMaterial({ color: 0x302020 });
    const trim = new THREE.MeshBasicMaterial({ color: 0xae6638 });
    const paper = new THREE.MeshBasicMaterial({ map: shojiTexture, side: THREE.DoubleSide, color: 0xc59162 });
    const distantPaper = new THREE.MeshBasicMaterial({ map: shojiTexture, side: THREE.DoubleSide, color: 0xa26442 });
    const fusuma = new THREE.MeshBasicMaterial({ map: fusumaTexture, color: 0xf3b981 });
    const lantern = new THREE.MeshBasicMaterial({ color: 0xffb962 });
    // Castle decoration materials: vermilion torii, red paper lanterns, kanji banners
    const vermilion = new THREE.MeshBasicMaterial({ color: 0xb02a1f });
    const lacquer = new THREE.MeshBasicMaterial({ color: 0x1b0f0c });
    const redLantern = new THREE.MeshBasicMaterial({ color: 0xe0402e });
    const cord = new THREE.MeshBasicMaterial({ color: 0x2b1a12 });
    function createBannerTexture() {
      const c = document.createElement('canvas'); c.width = 180; c.height = 400;
      const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#9a1f22'); g.addColorStop(1, '#4a0c0e');
      x.fillStyle = g; x.fillRect(0, 0, 180, 400);
      x.strokeStyle = '#e0a850'; x.lineWidth = 6; x.strokeRect(9, 9, 162, 382);
      x.lineWidth = 2; x.strokeRect(20, 20, 140, 360);
      x.fillStyle = '#f3c978'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '700 84px "Noto Serif JP","Yu Mincho","Hiragino Mincho ProN","MS Mincho",serif';
      ['無', '限', '城'].forEach((ch, i) => x.fillText(ch, 90, 96 + i * 104));
      return new THREE.CanvasTexture(c);
    }
    const banner = new THREE.MeshBasicMaterial({ map: createBannerTexture(), side: THREE.DoubleSide, color: 0xdca58e });
    const box = new THREE.BoxGeometry(1, 1, 1);
    const plane = new THREE.PlaneGeometry(1, 1);
    const pose = new THREE.Object3D();
    const localForward = new THREE.Vector3(0, 0, 1);
    const gateOrientations = AXES.map(axis => new THREE.Quaternion().setFromUnitVectors(localForward, axis));
    const GATE_SCALE = 1.48;
    const CLOSED_LEAF = 1.34;
    const OPEN_LEAF = CLOSED_LEAF + 3.36;
    const gateLeaf = new THREE.BoxGeometry(2.66, 7.4, 0.23);
    const lightPosition = new THREE.Vector3();
    const movingPieces = [];
    const movingLights = [];
    const galleryTransforms = [new THREE.Matrix4(), new THREE.Matrix4()];
    const shiftedPosition = new THREE.Vector3();
    const shiftedMatrix = new THREE.Matrix4();
    let reshapeStep = 0;
    let reshapePosition = 1;
    let shiftFrom = 0;
    let shiftTo = 0;

    function buildBay(variant) {
      const group = new THREE.Group();
      const batches = new Map();
      const lights = [];
      const frames = [];
      let movingTier = -1;

      function part(material, x, y, z, width, height, depth, angle = 0, face = null) {
        const geometry = depth ? box : plane;
        pose.position.set(x, y, z);
        pose.scale.set(width, height, depth || 1);
        pose.rotation.set(0, angle, 0);
        if (face) {
          pose.position.multiplyScalar(GATE_SCALE).applyQuaternion(face.rotation).add(face.center);
          pose.quaternion.premultiply(face.rotation);
          pose.scale.multiplyScalar(GATE_SCALE);
        }
        pose.updateMatrix();
        if (!batches.has(material)) batches.set(material, { geometry, matrices: [] });
        batches.get(material).matrices.push({ matrix: pose.matrix.clone(), tier: movingTier });
      }

      function lamp(x, y, z, face = null) {
        part(lantern, x, y, z, 0.65, 0.92, 0.65, 0, face);
        lightPosition.set(x, y, z);
        if (face) lightPosition.multiplyScalar(GATE_SCALE).applyQuaternion(face.rotation).add(face.center);
        lights.push({ position: lightPosition.clone(), tier: movingTier });
      }

      // Broad perimeter walks frame an unobstructed atrium. Shorter galleries
      // hang at different heights from the same continuous timber piers.
      const pier = 29;
      const span = 60.8;
      for (const x of [-pier, pier]) {
        for (const z of [-pier, pier]) {
          part(timber, x, 0, z, 1.8, BAY + 0.05, 1.8);
          part(cedar, x, 0, z, 0.42, BAY, 1.87);
          for (const y of [-24, 19, 39]) {
            part(roof, x, y, z, 2.32, 0.72, 2.32);
            part(trim, x, y + 0.38, z, 2.37, 0.12, 2.37);
          }
        }
      }

      function spanPart(alongX, material, along, y, across, length, height, thickness) {
        if (alongX) part(material, along, y, across, length, height, thickness);
        else part(material, across, y, along, thickness, height, length);
      }

      for (let tier = 0; tier < 2; tier++) {
        movingTier = tier;
        const y = tier === 0 ? -21 : 22;
        const length = tier === 0 ? span : span - 1.4;
        const upperRunsAlongX = variant !== 1;
        for (const alongX of [true, false]) {
          if (tier === 1 && alongX !== upperRunsAlongX) continue;
          for (const side of [-1, 1]) {
            if (tier === 1 && side === (variant === 2 ? -1 : 1)) continue;
            const across = side * pier;
            const inside = side * (pier - 2.45);
            const back = side * (pier + 2.35);
            const beam = (material, along, height, across, beamLength, tall, thick) =>
              spanPart(alongX, material, along, y + height, across, beamLength, tall, thick);

            beam(cedar, 0, 0, across, length, 0.76, 5.65);
            beam(timber, 0, -0.58, inside, length, 0.62, 0.62);
            beam(trim, 0, -0.24, inside, length, 0.13, 0.15);
            beam(cedar, 0, 1.41, inside, length, 0.18, 0.25);
            for (const along of [-27, -18, -9, 0, 9, 18, 27]) {
              beam(cedar, along, 0.89, inside, 0.19, 1.25, 0.21);
            }

            // Shoji pavilions sit at the ends of the bridges, with long open spans between them.
            for (const end of [-1, 1]) {
              const at = end * 22;
              beam(roof, at, 7.2, across, 13.8, 0.5, 7.15);
              beam(trim, at, 6.92, side * (pier - 3.42), 13.8, 0.15, 0.18);
              for (const post of [-6.1, 0, 6.1]) {
                beam(timber, at + post, 3.65, back, 0.37, 6.75, 0.39);
              }
              if (alongX) {
                part(distantPaper, at, y + 3.64, back, 11.9, 6.4, 0);
                lamp(at, y + 4.94, inside);
              } else {
                part(paper, back, y + 3.64, at, 11.9, 6.4, 0, Math.PI / 2);
                lamp(inside, y + 4.94, at);
              }
            }
          }
        }

        for (const x of [-pier, pier]) {
          for (const z of [-pier, pier]) {
            if (tier === 1 && Math.sign(upperRunsAlongX ? z : x) === (variant === 2 ? -1 : 1)) continue;
            part(cedar, x, y - 0.38, z, 2.65, 1.01, 2.65);
            part(trim, x, y + 0.19, z, 2.72, 0.12, 2.72);
          }
        }
      }

      movingTier = 0;
      const stairX = variant === 1 ? -24 : 24;
      const stairZ = variant === 2 ? -1 : 1;
      for (let i = 0; i < 11; i++) {
        const distance = i * 0.82;
        part(cedar, stairX, -20.55 + i * 0.44, stairZ * (27 - distance), 3.4, 0.37, 1);
        part(timber, stairX, -21.05 + i * 0.22, stairZ * (27 - distance), 0.91, 0.86 + i * 0.44, 0.93);
      }
      part(cedar, stairX, -16.15, stairZ * 17.55, 3.7, 0.48, 2.15);
      part(timber, stairX, -21.1, stairZ * 22.1, 1.26, 0.62, 11.4);
      part(timber, stairX, -18.52, stairZ * 17.55, 0.94, 4.45, 0.94);

      // A sideways pavilion hangs off an outer pier. Its eaves, screens and
      // stair share a local orientation and ride the upper gallery together.
      movingTier = 1;
      const wingSide = variant === 2 ? 1 : -1;
      const wingX = variant === 1 ? wingSide * pier : pier;
      const wingZ = variant === 1 ? pier : wingSide * pier;
      function wing(material, x, y, z, width, height, depth) {
        // Quarter-turn around the pavilion's Z axis swaps height and width.
        part(material, wingX - y, 20 + x, wingZ + z, height, width, depth);
      }
      wing(timber, 0, 0, 0, 23, 0.8, 13);
      wing(roof, 0, 6.9, 0, 25, 0.55, 15);
      wing(trim, 0, 6.5, 6.8, 24, 0.16, 0.24);
      wing(cedar, 0, 1.55, 5.6, 22, 0.24, 0.28);
      for (const post of [-10, -5, 0, 5, 10]) {
        wing(cedar, post, 3.45, -3.8, 0.37, 6.9, 0.48);
        wing(cedar, post, 0.88, 5.6, 0.22, 1.65, 0.22);
      }
      for (const pane of [-7.5, -2.5, 2.5, 7.5]) {
        wing(paper, pane, 3.4, -3.7, 4.55, 5.85, 0.18);
      }
      for (let step = 0; step < 9; step++) {
        wing(cedar, -10 - step * 0.82, -step * 0.46, 2.4, 1.0, 0.34, 3.2);
      }
      lamp(wingX - 4.8, 20, wingZ + 4.6);

      movingTier = -1;
      // ---- Decorations: strings of red paper lanterns under the top frame, kanji banners on the piers ----
      const sr = n => { const v = Math.sin((variant * 31 + n) * 12.9898) * 43758.5453; return v - Math.floor(v); };
      function redLamp(x, y, z) {
        part(redLantern, x, y, z, 1.5, 2.1, 1.5);
        part(trim, x, y + 1.15, z, 1.0, 0.18, 1.0);
        part(trim, x, y - 1.15, z, 1.0, 0.18, 1.0);
        lights.push({ position: new THREE.Vector3(x, y, z), tier: -1 });
      }
      for (const side of [-1, 1]) {
        for (let k = -2; k <= 2; k++) {
          const along = k * 11 + (sr(k + side * 7) - 0.5) * 3;
          const lenA = 5 + sr(k * 3 + side) * 8;
          part(cord, along, BAY / 2 - lenA / 2, side * pier, 0.1, lenA, 0.1);
          redLamp(along, BAY / 2 - lenA - 1.0, side * pier);
          const lenB = 5 + sr(k * 5 + side + 9) * 8;
          part(cord, side * pier, BAY / 2 - lenB / 2, along, 0.1, lenB, 0.1);
          redLamp(side * pier, BAY / 2 - lenB - 1.0, along);
        }
      }
      for (const px of [-pier, pier]) {
        for (const pz of [-pier, pier]) {
          part(banner, px - Math.sign(px) * 1.25, 33.5, pz, 3.6, 8, 0, Math.PI / 2);
          part(banner, px, 33.5, pz - Math.sign(pz) * 1.25, 3.6, 8, 0);
        }
      }
      for (const side of [-1, 1]) {
        part(timber, side * pier, 0, BAY / 2, 1.32, BAY, 1.32);
        part(timber, BAY / 2, 0, side * pier, 1.32, BAY, 1.32);
        part(timber, side * pier, BAY / 2, 0, 1.32, 1.32, span);
        part(timber, 0, BAY / 2, side * pier, span, 1.32, 1.32);
        part(timber, BAY / 2, -28, side * pier, BAY, 0.82, 1.10);
        part(timber, side * pier, -28, BAY / 2, 1.10, 0.82, BAY);
      }

      for (let axis = 0; axis < AXES.length; axis++) {
        const face = {
          center: AXES[axis].clone().multiplyScalar(BAY / 2),
          rotation: gateOrientations[axis]
        };
        for (const side of [-1, 1]) {
          part(timber, side * 12.9, -3.88, 0, 14.6, 0.68, 1.0, 0, face);
          part(cedar, side * 12.9, 4.25, 0, 14.6, 0.53, 0.89, 0, face);
          part(cedar, side * 3.12, 0, 0, 0.72, 8.8, 1.18, 0, face);
          part(timber, side * 6.68, 0, 0, 0.55, 8.2, 1.18, 0, face);
          part(paper, side * 5.05, 0, 0, 3.06, 7.08, 0, 0, face);
          part(trim, side * 3.12, 0, 0.61, 0.14, 7.9, 0.12, 0, face);
          part(trim, side * 3.12, 0, -0.61, 0.14, 7.9, 0.12, 0, face);
          lamp(side * 4.1, 2.98, 1.45, face);
          lamp(side * 4.1, 2.98, -1.45, face);
        }
        part(timber, 0, -3.85, 0, 14, 0.68, 2.3, 0, face);
        part(roof, 0, 4.28, 0, 15.4, 0.58, 3.0, 0, face);
        part(trim, 0, 3.87, 1.44, 14.2, 0.16, 0.16, 0, face);
        part(trim, 0, 3.87, -1.44, 14.2, 0.16, 0.16, 0, face);
        // Vermilion torii arch standing just beyond each gate
        for (const side of [-1, 1]) {
          part(vermilion, side * 22.5, 3.0, 3.4, 1.9, 16, 1.9, 0, face);
          part(lacquer, side * 22.5, -4.6, 3.4, 2.5, 1.0, 2.5, 0, face);
        }
        part(vermilion, 0, 7.4, 3.4, 47, 0.85, 1.0, 0, face);
        part(vermilion, 0, 11.3, 3.4, 54, 1.3, 3.0, 0, face);
        part(lacquer, 0, 12.2, 3.4, 57, 0.55, 3.5, 0, face);
        part(trim, 0, 9.35, 3.4, 4.2, 2.6, 0.35, 0, face);
        for (const side of [-1, 1]) {
          part(cord, side * 14, 10.0, 3.4, 0.12, 1.3, 0.12, 0, face);
          part(trim, side * 14, 8.9, 3.4, 1.5, 1.7, 1.5, 0, face);
          part(lacquer, side * 14, 7.95, 3.4, 1.0, 0.2, 1.0, 0, face);
        }

        const doorFrame = new THREE.Group();
        doorFrame.position.copy(face.center);
        doorFrame.quaternion.copy(face.rotation);
        doorFrame.scale.setScalar(GATE_SCALE);
        const left = new THREE.Mesh(gateLeaf, fusuma);
        const right = new THREE.Mesh(gateLeaf, fusuma);
        left.position.x = -CLOSED_LEAF;
        right.position.x = CLOSED_LEAF;
        right.rotation.y = Math.PI;
        doorFrame.add(left, right);
        group.add(doorFrame);
        frames.push(doorFrame);
      }

      for (const [material, batch] of batches) {
        const mesh = new THREE.InstancedMesh(batch.geometry, material, batch.matrices.length);
        batch.matrices.forEach(({ matrix, tier }, i) => {
          mesh.setMatrixAt(i, matrix);
          if (tier !== -1) movingPieces.push({ mesh, matrix, tier, i });
        });
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        mesh.frustumCulled = false;
        group.add(mesh);
      }
      const glowGeometry = new THREE.BufferGeometry();
      const glowPositions = new THREE.Float32BufferAttribute(new Float32Array(lights.length * 3), 3);
      glowPositions.setUsage(THREE.DynamicDrawUsage);
      lights.forEach(({ position, tier }, i) => {
        glowPositions.setXYZ(i, position.x, position.y, position.z);
        if (tier !== -1) movingLights.push({ glowPositions, position, tier, i });
      });
      glowGeometry.setAttribute('position', glowPositions);
      const glows = new THREE.Points(glowGeometry, new THREE.PointsMaterial({
        map: lanternGlow, size: 4.8, transparent: true, opacity: 0.68,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      glows.frustumCulled = false;
      group.add(glows);

      return { fixtures: group.children.filter(child => !child.isGroup), frames };
    }

    const bayVariants = Array.from({ length: 3 }, (_, variant) => buildBay(variant));
    const bays = new Map();
    let visibleCenter = '';
    const renderRadius = 2;
    const bayBounds = new THREE.Sphere(new THREE.Vector3(), BAY * 1.03);
    const viewFrustum = new THREE.Frustum();
    const viewProjection = new THREE.Matrix4();

    const themeAudio = document.getElementById('castleAudio');
    const lanternBase = lantern.color.clone();
    // Accent timestamps and 40 ms bass samples measured from the embedded theme.
    const themeAccents = [2.6, 8.22, 14.78, 20.84, 29.74, 35.86, 42.9];
    const bassEnvelope = Uint8Array.from(atob('AGnAjnNQsP9unLLAZ5KPd8NnnsuYnqKZ9f/NdJpVhoZn3KWG/9f/gZHBXLyQp7Pw3NaFum/r/////pH///zXmn/5/5mPm5mVcoNdk1rT/6aVj6SJblmCXIHJ/355jmR2n1Wrj5Pob4W4q5SGX01bQuSslWtjbnZ1d5eSTHzVv8ZkmUZphcnGaGGfYYdptNiLz4R82LdUYpmYgd5xfIJr/+nWlG57dKKQeY2d/7nNvnhvZ0h6jJzW3q2KtIl+faJgjITkxpS+t6uhZWeWhUCJl8hgq3eesYGcZnvEyZRiuWtsd3TP/89Yi4pdcfCUyF2laKrZpavBRGx2ZGKHRdD/s2otoX5qklVWjrXsbWyjbGlZWV1Jxa2Len1wbW55SXxnqrttm36FuXCCYoFeks2DmTuMjH5cbixvwI6JbNl/e2ufaKHqroVaOGm1/3SKg1zJcby2rWKiP0FvanTm3Jyfa5SCbl0uLbV154Rukl1raaBFYLRmnLOZaGWgemg1e6pQdcKRa7ZAL32Djrpto9xW5Ld/eF0vhH53eUZRQExLeqG6lnp1fH+akF5MX7T/ZN+Cyo1yUF5mzJ2/qqGNdppnt2eciv/BlZ3/gp1jU22STYv/uqpuTZmLZH99e9jdb2avamBFWYZbfal1o4ppWndwdGlM35y5sZFbU1BzxpBRg1ReeFpw/4hcYmi6/rh9gqKLq1tuXktXrpxhcnB1tnVqUGTftXN4llVvaWhbeoCzy3TdP5aOfDqBeYjNsohyu2VFb3WQhqmHcHNxmYeJZq5qUtfFS2Z6b0V0YcGmiWtvf5nJuGRrWU5mlfiKgnl+m1piQZNNo8J3ZkCXX4+Dc19xXuRFZH5QcFhObFNpgbRvYWVxWGo9emXxqHWapm9gTW2NWlRKpo9+PHdddFJjZob/nlNUcZaMf3SLZ46LuFVKjnlQkk9oNZqbiGJrTU5dWGZhWrK+d5JDf1eceYR3iETrff+Tq8bO/7i0/66Qxp5H/7qtxI+3/9Lgz//Kxqfv5P+70v+R//7H5I/DoM+G83+o/7fE7P+0sLDPd5py7FlWf2PMdI3l/03fp56AnJ7/XlGt0GRmiYz/yLeJiFVfl2jUkoj///u1rcVdqGzCxN3+p7uJof///6L/i7r4zP+5YJz/rsBXdF6GuNl7jfj/an7GfEmFcGJS0qisochyYktebJSls5d2db59jXlegIZrx7yQt6GsfoBpmHR54P9tgIthYWy7pNybfJtpllXGl4meolayarWor4xtmnWEaJq9/7zETq2ch5+GjMmpp62nv32NgnfDnNrNzpfKZpaob31ncviQqLOBoGKKe3KiW15hv5qDbJrNco9Tr2z/ZGLLWYNrrbTku2K+gF9cwOCXhmdr3pGArL5HeGY6coeJyvNkgk51dHJ4XDuwf+KAcpFuclNNOl6UzHOKQFdKekx3kHqlXnWfpHd8VGRFbsirc3qhb26CpmtpNXyvbKtUkHWDV6JjZ72cuG1KqA=='), c => c.charCodeAt(0));
    let previousThemeTime = -1;
    let lightLevel = 0;

    function followTheme(dt) {
      let level = 0;
      if (!themeAudio.paused && !themeAudio.muted && themeAudio.volume > 0 && !prefersReducedMotion) {
        const t = themeAudio.currentTime;
        // Theme I uses the measured cues; Theme II uses its own cue list (window.themeTrack.accents) or a steady pulse.
        const alt = (window.themeTrack?.index || 0) > 0;
        const sample = alt ? 0 : Math.min(t * 25, bassEnvelope.length - 1);
        const i = Math.floor(sample);
        level = alt
          ? (0.28 + 0.22 * Math.pow(0.5 + 0.5 * Math.sin(t * 13.8), 2)) * themeAudio.volume
          : mix(bassEnvelope[i], bassEnvelope[Math.min(i + 1, bassEnvelope.length - 1)], sample - i) * themeAudio.volume / 255;
        const start = previousThemeTime >= 0 && previousThemeTime <= t ? previousThemeTime : t - dt;
        const every = window.themeTrack?.shiftEvery || 7;
        const cueHit = alt
          ? (window.themeTrack.accents?.length ? window.themeTrack.accents.some(c => start < c && c <= t) : Math.floor(start / every) !== Math.floor(t / every))
          : themeAccents.some(cue => start < cue && cue <= t);
        if (t - start < 0.5 && cueHit) {
          rollFrom = currentCameraRoll;
          autoRollFrom = autoRoll;
          reshapeCastle();
        }
        previousThemeTime = t;
      } else {
        previousThemeTime = -1;
      }
      lightLevel = mix(lightLevel, level, 1 - Math.exp(-dt * 14));
      lantern.color.copy(lanternBase).multiplyScalar(1 + lightLevel * 0.48);
    }

    function galleryShift() {
      return mix(shiftFrom, shiftTo, 1 - Math.pow(1 - reshapePosition, 3));
    }

    function reshapeCastle() {
      shiftFrom = galleryShift();
      shiftTo = [0, 1, -0.8, 0.35, -1][++reshapeStep % 5];
      reshapePosition = 0;
    }

    function updateGalleries(dt) {
      if (reshapePosition >= 1) return;
      reshapePosition = prefersReducedMotion ? 1 : Math.min(1, reshapePosition + dt / 0.85);

      const rise = galleryShift() * 4.8;
      galleryTransforms[0].makeTranslation(0, rise, 0);
      galleryTransforms[1].makeTranslation(0, -rise, 0);

      for (const { mesh, matrix, tier, i } of movingPieces) {
        shiftedMatrix.multiplyMatrices(galleryTransforms[tier], matrix);
        mesh.setMatrixAt(i, shiftedMatrix);
      }
      for (const { fixtures } of bayVariants) {
        for (const mesh of fixtures) {
          if (mesh.isInstancedMesh) mesh.instanceMatrix.needsUpdate = true;
        }
      }
      for (const { glowPositions, position, tier, i } of movingLights) {
        shiftedPosition.copy(position).applyMatrix4(galleryTransforms[tier]);
        glowPositions.setXYZ(i, shiftedPosition.x, shiftedPosition.y, shiftedPosition.z);
      }
      for (const { fixtures } of bayVariants) {
        fixtures.find(mesh => mesh.isPoints).geometry.attributes.position.needsUpdate = true;
      }
    }

    // Open terraces alternate with pavilion rows. Their offset openings let
    // the route turn sideways or vertically between two room crossings.
    const processionAxis = seed % 2 === 0 ? 0 : 2;
    const forward = AXES[processionAxis].clone().multiplyScalar(seed % 4 < 2 ? 1 : -1);
    function roomAxis(cell) {
      const row = cell.dot(forward);
      if (wrapped(row, 2) === 0) return -1;
      const parity = wrapped(cell.y + cell.getComponent(2 - processionAxis), 2);
      const rowParity = (Math.imul(row, 1664525) ^ seed ^ (row >> 2)) >>> 2;
      return parity === (rowParity & 1) ? processionAxis : -1;
    }

    function buildRoom() {
      const room = new THREE.Group();
      const mats = new THREE.MeshBasicMaterial({ color: 0xa99162 });
      const plaster = new THREE.MeshBasicMaterial({ color: 0x59432e });
      const batches = new Map();
      function block(material, x, y, z, width, height, depth) {
        pose.position.set(x, y, z);
        pose.rotation.set(0, 0, 0);
        pose.scale.set(width, height, depth);
        pose.updateMatrix();
        if (!batches.has(material)) batches.set(material, []);
        batches.get(material).push(pose.matrix.clone());
      }

      const half = BAY / 2;
      block(timber, 0, -5.94, 0, 21, 0.82, BAY);
      block(roof, 0, 6.45, 0, 21.2, 0.62, BAY);
      for (let row = 0; row < 12; row++) {
        const z = -half + (row + 0.5) * BAY / 12;
        for (const x of [-7.65, -2.55, 2.55, 7.65]) {
          block(mats, x, -5.51, z, 5.02, 0.12, BAY / 12 - 0.09);
        }
      }

      for (const side of [-1, 1]) {
        block(plaster, side * 10.35, 0.25, 0, 0.65, 12.0, BAY);
        block(cedar, side * 9.94, -3.95, 0, 0.28, 2.9, BAY);
        for (let i = 0; i < 8; i++) {
          const z = -half + (i + 0.5) * BAY / 8;
          block(i % 3 === 0 ? fusuma : distantPaper, side * 9.99, 0.9, z, 0.18, 6.3, 9.5);
          block(timber, side * 9.77, 0.23, z - 5, 0.54, 11.95, 0.55);
          if (i % 2 === 0) {
            block(timber, side * 8.7, 4.84, z, 2.5, 0.22, 0.25);
            block(lantern, side * 7.85, 3.92, z, 0.86, 1.65, 0.86);
            block(roof, side * 7.85, 3.04, z, 1.02, 0.14, 1.02);
          }
        }
        // The end walls meet the gate's wing panels, outside the moving leaves.
        block(plaster, 0, 5.93, side * (half - 0.45), 20.5, 0.65, 0.6);
        for (const x of [-8.23, 8.23]) {
          block(timber, x, 0.3, side * (half - 0.45), 4.2, 11.75, 0.6);
        }
      }
      for (let i = 0; i <= 8; i++) {
        block(cedar, 0, 5.94, -half + i * BAY / 8, 20.8, 0.58, 0.65);
      }
      for (const [material, matrices] of batches) {
        const mesh = new THREE.InstancedMesh(box, material, matrices.length);
        matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
        mesh.frustumCulled = false;
        room.add(mesh);
      }
      return room;
    }
    const roomTemplate = buildRoom();

    function streamCastle(center) {
      const key = cellKey(center);
      if (key === visibleCenter) return;
      visibleCenter = key;

      for (const [id, bay] of bays) {
        if (bay.cell.distanceToSquared(center) <= (renderRadius + 0.68) ** 2) continue;
        castleRoot.remove(bay.group);
        bays.delete(id);
      }

      for (let x = -renderRadius; x <= renderRadius; x++) {
        for (let y = -renderRadius; y <= renderRadius; y++) {
          for (let z = -renderRadius; z <= renderRadius; z++) {
            if (x * x + y * y + z * z > (renderRadius + 0.68) ** 2) continue;
            scratchCell.set(center.x + x, center.y + y, center.z + z);
            const id = cellKey(scratchCell);
            if (bays.has(id)) continue;
            const cell = scratchCell.clone();
            const variant = bayVariants[wrapped(cell.x * 31 + cell.y * 17 + cell.z * 23 + seed, bayVariants.length)];
            const group = new THREE.Group();
            group.position.copy(worldPoint(cell));
            const doors = variant.frames.map((template, axis) => {
              const frame = template.clone();
              const open = wrapped(cell.x * 7 + cell.y * 11 + cell.z * 17 + axis * 3 + seed, 7) < 4;
              const idleSlide = open ? mix(CLOSED_LEAF, OPEN_LEAF, 0.73) : CLOSED_LEAF;
              const [left, right] = frame.children;
              left.position.x = -idleSlide;
              right.position.x = idleSlide;
              group.add(frame);
              return { left, right, idleSlide };
            });
            // Instance transforms are shared across bays of the same style.
            variant.fixtures.forEach(mesh => {
              if (mesh.isInstancedMesh) {
                const copy = new THREE.InstancedMesh(mesh.geometry, mesh.material, mesh.count);
                copy.instanceMatrix = mesh.instanceMatrix;
                copy.frustumCulled = false;
                group.add(copy);
              } else {
                group.add(mesh.clone());
              }
            });
            const axis = roomAxis(cell);
            if (axis !== -1) {
              const pavilion = new THREE.Group();
              pavilion.rotation.y = axis === 0 ? Math.PI / 2 : 0;
              for (const batch of roomTemplate.children) {
                const mesh = new THREE.InstancedMesh(box, batch.material, batch.count);
                mesh.instanceMatrix = batch.instanceMatrix;
                mesh.frustumCulled = false;
                pavilion.add(mesh);
              }
              group.add(pavilion);
            }
            castleRoot.add(group);
            bays.set(id, { cell, group, gates: doors });
          }
        }
      }
    }

    function cullBays() {
      camera.updateMatrixWorld();
      viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      viewFrustum.setFromProjectionMatrix(viewProjection);
      for (const { group } of bays.values()) {
        bayBounds.center.copy(group.position);
        group.visible = viewFrustum.intersectsSphere(bayBounds);
      }
    }

    const junctions = new Map([[0, new THREE.Vector3()]]);
    const legs = new Map();
    const recentGates = [];
    let firstJunction = 0;
    let lastJunction = 0;
    const startingDirection = forward;

    function gateBetween(from, to) {
      const axis = AXES.findIndex(vector => to.dot(vector) !== from.dot(vector));
      const owner = to.getComponent(axis) > from.getComponent(axis) ? from : to;
      return { axis, owner: cellKey(owner) };
    }

    function extendRoute(endIndex, sign) {
      const from = junctions.get(endIndex);
      const previous = junctions.get(endIndex - sign);
      const advance = from.clone().addScaledVector(forward, sign);
      const row = from.dot(forward);
      const justMovedAcross = previous && previous.dot(forward) === row;
      const firstApproach = row === 0;
      const ready = firstApproach ? Math.abs(endIndex) >= 2 : justMovedAcross;
      let destination = advance;
      if (roomAxis(from) === -1 && !(ready && roomAxis(advance) !== -1)) {
        const lateral = DIRECTIONS.filter(direction => direction.dot(forward) === 0);
        const exits = lateral.map(direction => from.clone().add(direction))
          .filter(cell => !previous || !cell.equals(previous));
        const fresh = exits.filter(cell => {
          const { axis, owner } = gateBetween(from, cell);
          return !recentGates.includes(`${owner}:${axis}`);
        });
        const pool = fresh.length ? fresh : exits;
        destination = pool[Math.floor(Math.random() * pool.length)];
      }
      junctions.set(endIndex + sign, destination);

      const startIndex = Math.min(endIndex, endIndex + sign);
      const startCell = junctions.get(startIndex);
      const endCell = junctions.get(startIndex + 1);
      const start = worldPoint(startCell);
      const end = worldPoint(endCell);
      const direction = endCell.clone().sub(startCell);
      const midpoint = start.clone().lerp(end, 0.5);
      const atStart = legs.get(startIndex - 1)?.departure.getTangent(1) ?? direction;
      const atEnd = legs.get(startIndex + 1)?.approach.getTangent(0) ?? direction;
      const easeDistance = BAY * 0.10;
      const gate = gateBetween(startCell, endCell);
      legs.set(startIndex, {
        gate, midpoint,
        approach: new THREE.CubicBezierCurve3(
          start, start.clone().addScaledVector(atStart, easeDistance), midpoint.clone().addScaledVector(direction, -easeDistance), midpoint
        ),
        departure: new THREE.CubicBezierCurve3(
          midpoint, midpoint.clone().addScaledVector(direction, easeDistance), end.clone().addScaledVector(atEnd, -easeDistance), end
        ),
        roll: [0, 0, -Math.PI / 2, Math.PI / 2, -Math.PI / 3, Math.PI / 3][Math.floor(Math.random() * 6)]
      });
      recentGates.push(`${gate.owner}:${gate.axis}`);
      if (recentGates.length > 13) recentGates.shift();
    }

    function routeAt(index) {
      while (index >= lastJunction) {
        extendRoute(lastJunction, 1);
        lastJunction++;
      }
      while (index < firstJunction) {
        extendRoute(firstJunction, -1);
        firstJunction--;
      }
      return legs.get(index);
    }

    function pruneRoute(index) {
      // A nearby reversal retraces the same gates. Further travel can discover
      // a new path through regions that have fallen outside the history window.
      while (lastJunction > index + 64) {
        junctions.delete(lastJunction);
        legs.delete(--lastJunction);
      }
      while (firstJunction < index - 64) {
        junctions.delete(firstJunction);
        legs.delete(firstJunction++);
      }
    }

    // ==========================================
    // 6. CHAMBER NAVIGATION
    // ==========================================
    let warpTarget = null;
    let scrollInput = 0;
    let currentScroll = 0;
    let activeSectionIndex = 0;

    let gravityStep = 0;
    let targetCameraRoll = 0;
    let currentCameraRoll = 0;
    let flashTimeout;
    let autoRoll = 0;
    let autoRollTarget = 0;
    let rollFrom = 0;
    let autoRollFrom = 0;
    let activeDoor = null;

    const panels = [
  document.getElementById('panel-0'),
  document.getElementById('panel-1'),
  document.getElementById('panel-2'),
  document.getElementById('panel-3'),
  document.getElementById('panel-4'),
  document.getElementById('panel-5')
];
    const navItems = document.querySelectorAll('.nav-item');
    const depthMeter = document.getElementById('depth-meter');
    const gravityMeter = document.getElementById('gravity-meter');
    const biwaFlash = document.getElementById('biwa-flash');
    const biwaShiftBtn = document.getElementById('biwa-shift-btn');

    let reading = null;

    function releaseReading() {
      if (!reading) return;
      reading.button.textContent = 'Lock to read';
      reading.button.setAttribute('aria-pressed', 'false');
      reading = null;
    }

    window.toggleReading = function (index, button) {
      const alreadyPinned = reading?.index === index;
      releaseReading();
      if (alreadyPinned) return;
      warpTarget = null;
      scrollInput = 0;
      reading = { index, button };
      button.textContent = 'Unlock';
      button.setAttribute('aria-pressed', 'true');
    };

    function scrollByInput(target, delta) {
      if (!delta || isMapOpen()) return;
      window.stopAutoScroll();
      warpTarget = null;
      const panel = target?.closest?.('.shoji-panel');
      if (panel && panel.style.pointerEvents !== 'none') {
        const oldTop = panel.scrollTop;
        const maxTop = Math.max(0, panel.scrollHeight - panel.clientHeight);
        const nextTop = THREE.MathUtils.clamp(oldTop + delta, 0, maxTop);
        panel.scrollTop = nextTop;
        delta -= nextTop - oldTop;
      }
      if (!reading) scrollInput += delta;
    }

    // The castle shifts at the exact moment the Biwa pluck starts playing (falls back to instant when SFX is off).
    function pulseBiwa(extra) {
      const fire = () => {
        rollFrom = currentCameraRoll;
        autoRollFrom = autoRoll;
        if (extra) extra();
        reshapeCastle();
        if (prefersReducedMotion) return;
        biwaFlash.classList.add('active');
        clearTimeout(flashTimeout);
        flashTimeout = setTimeout(() => biwaFlash.classList.remove('active'), 115);
        stringVibration = 24;
      };
      if (!audioEnabled) { fire(); return; }
      let done = false;
      // The clip's loud strum lands ~240 ms after playback starts, so the castle moves on that hit.
      const go = () => { if (done) return; done = true; biwaClip.removeEventListener('playing', go); setTimeout(fire, 240); };
      biwaClip.currentTime = 0;
      biwaClip.addEventListener('playing', go);
      biwaClip.play().then(go).catch(go);
      setTimeout(go, 300);
    }

    window.triggerBiwaShift = function (forceAudio = false) {
      if (forceAudio && !audioEnabled) setAudioState(true, false);
      pulseBiwa(() => {
        if (!prefersReducedMotion) {
          gravityStep++;
          targetCameraRoll = gravityStep * (Math.PI / 2);
        }
      });
    };

    biwaShiftBtn.addEventListener('click', () => triggerBiwaShift(true));

    window.addEventListener('wheel', (event) => {
      if (!preloaderOpened || event.ctrlKey || event.deltaY === 0 || isMapOpen() || simpleOn()) return;
      if (event.cancelable) event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const delta = THREE.MathUtils.clamp(event.deltaY * unit, -320, 320);
      scrollByInput(event.target, delta * 1.65);
    }, { passive: false });

    let lookYaw = 0;
    let lookPitch = 0;
    let dragPointer = null;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchAxis = null;
    let touchTarget = null;
    window.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchAxis = null;
        touchTarget = e.target;
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!preloaderOpened || e.touches.length !== 1 || isMapOpen() || simpleOn()) return;
      const { clientX, clientY } = e.touches[0];
      const deltaX = clientX - touchStartX;
      const deltaY = clientY - touchStartY;

      if (touchTarget === canvas) {
        if (!touchAxis && Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 6) return;
        touchAxis ??= Math.abs(deltaX) > Math.abs(deltaY) * 1.25 ? 'look' : 'travel';
      }

      touchStartX = clientX;
      touchStartY = clientY;
      if (touchAxis === 'look') {
        if (e.cancelable) e.preventDefault();
        lookYaw -= deltaX * 0.009;
      } else if (deltaY && (touchTarget === canvas || touchTarget?.closest?.('.shoji-panel'))) {
        if (e.cancelable) e.preventDefault();
        scrollByInput(touchTarget, -deltaY * 2.25);
      }
    }, { passive: false });

    window.addEventListener('touchcancel', () => { touchTarget = null; }, { passive: true });

    window.addEventListener('keydown', (e) => {
      if (!preloaderOpened || isMapOpen() || simpleOn()) return;
      if (e.key === 'Escape') releaseReading();
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        scrollByInput(e.target, 250);
      }
      if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        scrollByInput(e.target, -250);
      }
      if (e.code === 'Space' && !e.repeat && !e.target?.closest?.('button, a, input, textarea, select')) {
        e.preventDefault();
        triggerBiwaShift(false);
      }
    });

    window.warpToSection = function (index) {
      window.stopAutoScroll();
      releaseReading();
      const desired = index * CARD_SPACING;
      const nearestLoop = Math.round((currentScroll - desired) / LOOP_HEIGHT);
      scrollInput = 0;
      warpTarget = nearestLoop * LOOP_HEIGHT + desired;
      // Land directly on the chosen chamber instead of travelling through the castle
      currentScroll = warpTarget;
      warpTarget = null;
    };

    let mouseX = 0;
    let mouseY = 0;
    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    canvas.addEventListener('pointerdown', (event) => {
      if (!preloaderOpened || event.pointerType === 'touch' || event.button !== 0) return;
      dragPointer = event.pointerId;
      canvas.setPointerCapture(dragPointer);
    });

    canvas.addEventListener('pointermove', (event) => {
      if (event.pointerId !== dragPointer) return;
      lookYaw -= event.movementX * 0.006;
      lookPitch = THREE.MathUtils.clamp(lookPitch + event.movementY * 0.005, -1.1, 1.1);
    });

    canvas.addEventListener('lostpointercapture', () => { dragPointer = null; });

    window.addEventListener('resize', () => {
      isMobile = window.innerWidth < 768;
      applyPixelRatio();
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.fov = window.innerWidth < 768 ? 75 : 73;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      resizeCursorCanvas();
    });

    // ==========================================
    // 7. MAIN ANIMATION LOOP
    // ==========================================
    const clock = new THREE.Clock();
    const routeTangent = new THREE.Vector3();
    const viewDirection = new THREE.Vector3();
    const gateSightline = new THREE.Vector3();
    const cameraCell = new THREE.Vector3();
    const scratchCell = new THREE.Vector3();
    let travelDirection = 1;
    let viewYaw;
    let viewPitch = 0;
    let wasMoving = false;
    let lastBiwaPulseElapsed = -Infinity;

    const scrollRailFill = document.getElementById('scroll-rail-fill');
    const panelCache = panels.map(() => ({ o: '', t: '', pe: '', v: '' }));
    let lastRailHeight = '';

    // ---- Adaptive quality: if frames stay slow, step the render cost down (one-way, per session) ----
    let perfLevel = 0, slowFrames = 0, frameEma = 16;
    function stepQualityDown() {
      perfLevel++;
      if (perfLevel === 1) document.documentElement.classList.add('perf-lite');        // drop CSS blur/shadows
      if (perfLevel === 2) { pixelRatioCap = Math.min(pixelRatioCap, 1.0); applyPixelRatio(); renderer.setSize(window.innerWidth, window.innerHeight); }
      if (perfLevel === 3) { pixelRatioCap = 0.75; applyPixelRatio(); renderer.setSize(window.innerWidth, window.innerHeight); }
    }
    function watchFrameTime(frameMs, entering) {
      if (entering || document.hidden) { slowFrames = 0; return; }
      frameEma += (frameMs - frameEma) * 0.08;
      slowFrames = frameEma > 26 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
      if (slowFrames > 90 && perfLevel < 3) { slowFrames = 0; frameEma = 16; stepQualityDown(); }
    }
    let lastFrameTs = performance.now();

    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      if (simpleOn()) { lastFrameTs = performance.now(); return; }
      if (autoScrollEnabled && preloaderOpened && !isMapOpen()) {
        scrollInput += getEffectiveAutoScrollSpeed() * dt * SECTION_STEP;
      }

      renderCursorTrail(elapsed);

      const previousScroll = currentScroll;
      if (scrollInput) {
        currentScroll += THREE.MathUtils.clamp(scrollInput, -SECTION_STEP * 0.45, SECTION_STEP * 0.45);
      } else if (warpTarget !== null) {
        const remaining = warpTarget - currentScroll;
        const maxStep = SECTION_STEP * 1.65 * dt;
        if (Math.abs(remaining) <= maxStep) {
          currentScroll = warpTarget;
          warpTarget = null;
        } else {
          currentScroll += Math.sign(remaining) * maxStep;
        }
      }
      scrollInput = 0;
      const moving = currentScroll !== previousScroll;
      if (moving) travelDirection = Math.sign(currentScroll - previousScroll);

      // Give the doorway the center of the frame when travel resumes.
      if (moving && !wasMoving) lookYaw = wrapped(lookYaw + Math.PI, Math.PI * 2) - Math.PI;
      if (moving && dragPointer === null) {
        const returnToRoute = Math.exp(-dt * 9);
        lookYaw *= returnToRoute;
        lookPitch *= returnToRoute;
      }
      wasMoving = moving;


      const progress = currentScroll / SECTION_STEP;
      // When reversing at a junction, look through the gate on the leg we
      // are entering. The gate remains fixed in world space on both passes.
      const index = travelDirection < 0 ? Math.ceil(progress) - 1 : Math.floor(progress);
      const local = progress - index;
      const leg = routeAt(index);
      pruneRoute(index);
      const curve = local < 0.5 ? leg.approach : leg.departure;
      const curveT = local < 0.5 ? local * 2 : (local - 0.5) * 2;
      curve.getPoint(curveT, camera.position);
      curve.getTangent(curveT, routeTangent).multiplyScalar(travelDirection);
      cameraCell.copy(camera.position).divideScalar(BAY).round();
      streamCastle(cameraCell);

      const gateDistance = Math.abs(local - 0.5);
      viewDirection.copy(routeTangent);
      if ((local - 0.5) * travelDirection < 0) {
        const guideWeight = smooth(gateDistance, 0.025, 0.13) * (1 - smooth(gateDistance, 0.2, 0.49)) * 0.9;
        gateSightline.copy(leg.midpoint).sub(camera.position).normalize();
        viewDirection.lerp(gateSightline, guideWeight).normalize();
      }

      if (Math.floor(previousScroll / SECTION_STEP + 0.5) !== Math.floor(progress + 0.5)) {
        autoRollTarget = prefersReducedMotion ? 0 : leg.roll * travelDirection * 0.44;
        if (elapsed - lastBiwaPulseElapsed > 2.2) {
          lastBiwaPulseElapsed = elapsed;
          pulseBiwa();
        }
      }
      followTheme(dt);
      updateGalleries(dt);
      const rollEase = 1 - Math.pow(1 - reshapePosition, 3);
      currentCameraRoll = mix(rollFrom, targetCameraRoll, rollEase);
      // Damp toward the target every frame so a new roll target (or a throttled
      // pulse that never re-anchors autoRollFrom) can never snap the camera.
      autoRoll += (autoRollTarget - autoRoll) * (1 - Math.exp(-dt * (prefersReducedMotion ? 20 : 1.6)));
      const totalRoll = currentCameraRoll + autoRoll;
      const rollLabel = `GRAVITY: ${wrapped(Math.round(THREE.MathUtils.radToDeg(totalRoll)), 360)}°`;
      if (gravityMeter.textContent !== rollLabel) gravityMeter.textContent = rollLabel;

      const mouseWeight = prefersReducedMotion || isMobile ? 0 : smooth(gateDistance, 0.08, 0.38);
      const horizontal = Math.hypot(viewDirection.x, viewDirection.z);
      const wantedYaw = horizontal < 0.06 ? (viewYaw ?? (startingDirection.y > 0 ? Math.PI / 2 : -Math.PI / 2))
        : Math.atan2(-viewDirection.x, -viewDirection.z) - mouseX * 0.055 * mouseWeight;
      // Level out the view a little so tall roofs and the next chamber stay visible.
      const wantedPitch = Math.asin(THREE.MathUtils.clamp(viewDirection.y, -1, 1)) * mix(1, 0.86, mouseWeight) - mouseY * 0.04 * mouseWeight;
      if (viewYaw === undefined) {
        viewYaw = wantedYaw;
        viewPitch = wantedPitch;
      }
      const steering = 1 - Math.exp(-dt * (prefersReducedMotion ? 20 : 11));
      viewYaw += (wrapped(wantedYaw - viewYaw + Math.PI, 2 * Math.PI) - Math.PI) * steering;
      viewPitch = mix(viewPitch, wantedPitch, steering);
      const bank = prefersReducedMotion ? 0 : Math.sin(wantedYaw - viewYaw) * 0.18;
      // Cinematic entrance: start wide and tilted, ease into the normal view
      const entT = prefersReducedMotion ? 1 : (!preloaderOpened || entranceStartElapsed === null) ? 0 : Math.min(1, (elapsed - entranceStartElapsed) / 3.8);
      const entEase = 1 - Math.pow(1 - entT, 3);
      const wantFov = (window.innerWidth < 768 ? 75 : 73) + (1 - entEase) * 34;
      if (Math.abs(camera.fov - wantFov) > 0.02) { camera.fov = wantFov; camera.updateProjectionMatrix(); }
      const entRoll = (1 - entEase) * 0.22;
      camera.rotation.set(
        THREE.MathUtils.clamp(viewPitch + lookPitch, -1.565, 1.565),
        viewYaw + lookYaw,
        totalRoll + bank + entRoll,
        'YXZ'
      );

      const altitude = Math.round(camera.position.y);
      const altitudeLabel = `LEVEL: ${altitude > 0 ? '+' : ''}${altitude}m`;
      if (depthMeter.textContent !== altitudeLabel) depthMeter.textContent = altitudeLabel;

      const door = bays.get(leg.gate.owner)?.gates[leg.gate.axis];
      if (activeDoor && activeDoor !== door) {
        activeDoor.left.position.x = -activeDoor.idleSlide;
        activeDoor.right.position.x = activeDoor.idleSlide;
      }
      if (door) {
        const slide = mix(OPEN_LEAF, door.idleSlide, smooth(gateDistance, 0.13, 0.42));
        door.left.position.x = -slide;
        door.right.position.x = slide;
      }
      activeDoor = door;
      cullBays();

      const phase = ((currentScroll % LOOP_HEIGHT) + LOOP_HEIGHT) % LOOP_HEIGHT;
      if (scrollRailFill) {
        const railHeight = `${((phase / LOOP_HEIGHT) * 100).toFixed(1)}%`;
        if (railHeight !== lastRailHeight) { lastRailHeight = railHeight; scrollRailFill.style.height = railHeight; }
      }
      let closestIdx = 0;
      let minAbsDiff = Infinity;

      for (let i = 0; i < NUM_SECTIONS; i++) {
        const sectionPos = i * CARD_SPACING;
        let diff = phase - sectionPos;

        if (diff > LOOP_HEIGHT / 2) diff -= LOOP_HEIGHT;
        if (diff < -LOOP_HEIGHT / 2) diff += LOOP_HEIGHT;

        const absDiff = Math.abs(diff);
        if (absDiff < minAbsDiff) {
          minAbsDiff = absDiff;
          closestIdx = i;
        }

        const panel = panels[i];
        const distance = absDiff / CARD_SPACING;
        const fade = smooth(distance, 0.32, 0.46);
        const opacity = reading ? Number(reading.index === i) : 1 - fade;
        const offset = prefersReducedMotion || reading ? 0 : -Math.sign(diff) * fade * 14;
        const interactive = !cardsHidden && opacity > 0.4;
        const c = panelCache[i];
        const o = cardsHidden ? '0' : opacity.toFixed(3);
        if (c.o !== o) {
          c.o = o; panel.style.opacity = o;
          // Fully transparent panels are not painted at all (their backdrop blur is the costly part)
          const v = Number(o) > 0.005 ? 'visible' : 'hidden';
          if (c.v !== v) { c.v = v; panel.style.visibility = v; }
        }
        const t = `translate3d(-50%, calc(-50% + ${offset.toFixed(1)}px), 0)`;
        if (c.t !== t) { c.t = t; panel.style.transform = t; }
        const pe = interactive ? 'auto' : 'none';
        if (c.pe !== pe) { c.pe = pe; panel.style.pointerEvents = pe; panel.inert = !interactive; }
      }

      for (let i = 0; i < NUM_SECTIONS; i++) panels[i].classList.toggle('is-active', i === closestIdx && !cardsHidden && preloaderOpened);

      if (closestIdx !== activeSectionIndex) {
        activeSectionIndex = closestIdx;
        navItems.forEach((btn, idx) => {
          btn.classList.toggle('active', idx === activeSectionIndex);
        });
      }

      renderer.render(scene, camera);

      const now = performance.now();
      watchFrameTime(now - lastFrameTs, entT < 1 || document.body.classList.contains('cine'));
      lastFrameTs = now;
    }

    animate();
  
