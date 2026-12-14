/* #13 Music player: remembers volume/track/mute, fades in & out, one-tap "silence all" */
(() => {
  const audio = document.getElementById('castleAudio'); if (!audio) return;
  const slider = document.getElementById('castleVolumeSlider'), muteBtn = document.getElementById('castleMuteBtn');
  const chips = [...document.querySelectorAll('.castle-track')];
  const S = { get: k => { try { return localStorage.getItem('castle:' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('castle:' + k, v); } catch {} } };

  // --- restore saved settings
  let userVol = Number(S.get('vol')); if (!(userVol >= 0 && userVol <= 1) || S.get('vol') === null) userVol = 0.8;
  audio.volume = userVol; audio.muted = S.get('muted') === '1';
  if (S.get('track') === '1' && chips[1]) chips[1].click();

  // --- persist
  audio.addEventListener('volumechange', () => { S.set('muted', audio.muted ? '1' : '0'); });
  slider?.addEventListener('input', () => { cancelFade(); userVol = Number(slider.value) / 100; S.set('vol', userVol); });
  muteBtn?.addEventListener('click', () => cancelFade(), true);
  muteBtn?.addEventListener('click', () => {
    if (audio.muted) return;
    if (userVol === 0) userVol = audio.volume; else if (Math.abs(audio.volume - userVol) > 0.01) audio.volume = userVol;
    S.set('vol', userVol);
  });
  chips.forEach(c => c.addEventListener('click', () => setTimeout(() => S.set('track', window.themeTrack?.index ?? 0), 0)));
  audio.addEventListener('error', () => setTimeout(() => S.set('track', window.themeTrack?.index ?? 0), 0));

  // --- fades
  let fade = null, fadingOut = false;
  function cancelFade() { if (fade) { clearTimeout(fade.id); fade = null; } fadingOut = false; }
  function fadeTo(target, ms, done) {
    cancelFade(); const from = audio.volume, t0 = performance.now(), f = {}; fade = f;
    (function step() {
      if (fade !== f) return;
      const p = Math.min(1, (performance.now() - t0) / ms);
      audio.volume = Math.max(0, Math.min(1, from + (target - from) * p));
      if (p < 1) f.id = setTimeout(step, 30); else { fade = null; done && done(); }
    })();
  }
  const origPlay = audio.play.bind(audio), origPause = audio.pause.bind(audio);
  audio.play = function () {
    if (fadingOut) { cancelFade(); fadeTo(userVol, 600); return Promise.resolve(); }
    const fadeIt = audio.paused && !audio.muted && userVol > 0;
    if (fadeIt) { cancelFade(); audio.volume = 0; }
    const p = origPlay();
    if (fadeIt) { fadeTo(userVol, 1200); p && p.catch && p.catch(() => { cancelFade(); audio.volume = userVol; }); }
    return p;
  };
  audio.pause = function () {
    if (audio.paused) return origPause();
    if (fadingOut) { cancelFade(); origPause(); audio.volume = userVol; return; }
    if (audio.muted || userVol === 0 || audio.volume === 0) return origPause();
    fadingOut = true;
    fadeTo(0, 500, () => { fadingOut = false; origPause(); audio.volume = userVol; });
  };

  // --- silence everything (music + sound effects)
  const group = document.querySelector('.castle-vol-group'), sfxBtn = document.getElementById('audio-toggle');
  if (group) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cp-silence'; b.textContent = '🔕'; b.setAttribute('aria-pressed', 'false');
    b.title = 'Silence everything (music + sound effects)'; b.setAttribute('aria-label', 'Silence all sound');
    group.appendChild(b);
    let on = false, wasMusicMuted = false, sfxWasOn = false;
    const sfxOn = () => typeof audioEnabled !== 'undefined' && !!audioEnabled;
    b.addEventListener('click', () => {
      if (!on) {
        wasMusicMuted = audio.muted; sfxWasOn = sfxOn();
        audio.muted = true; if (sfxWasOn) sfxBtn?.click();
        window.showToast?.('All sound off', 1800);
      } else {
        audio.muted = wasMusicMuted; if (sfxWasOn && !sfxOn()) sfxBtn?.click();
        window.showToast?.('Sound restored', 1800);
      }
      on = !on; b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Restore sound' : 'Silence all sound');
    });
    muteBtn?.addEventListener('click', () => { if (on && !audio.muted) { on = false; b.setAttribute('aria-pressed', 'false'); } });
  }
})();
