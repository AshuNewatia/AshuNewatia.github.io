/* Two Infinity Castle themes: Theme I (default) and Theme II */
(() => {
  const audio = document.getElementById('castleAudio'); if (!audio) return;
  const chips = [...document.querySelectorAll('.castle-track')], title = document.querySelector('.castle-title');
  // Theme II: put the file next to index.html. Optional: add "accents: [seconds…]" to sync castle shifts to its beats.
  const tracks = [
    { name: 'Infinity Castle Theme', src: 'assets/audio/infinity-castle-theme.mp3' },
    { name: 'Infinity Castle Theme II', src: 'assets/audio/infinity-castle-theme-2.mp3', accents: null, shiftEvery: 7 }
  ];
  let cur = 0;
  window.themeTrack = { index: 0, ...tracks[0] };
  function select(i) {
    if (i === cur || !tracks[i]) return;
    const wasPlaying = !audio.paused;
    cur = i;
    audio.src = tracks[i].src; audio.load();
    if (title) title.textContent = tracks[i].name;
    chips.forEach((c, k) => { c.classList.toggle('active', k === i); c.setAttribute('aria-pressed', String(k === i)); });
    window.themeTrack = { index: i, ...tracks[i] };
    try { previousThemeTime = -1; } catch {}
    if (wasPlaying) audio.play().catch(() => {});
    window.showToast?.('Now selected: ' + tracks[i].name, 2200);
  }
  chips.forEach((c, k) => c.addEventListener('click', () => select(k)));
  audio.addEventListener('error', () => {
    if (cur === 0) return;
    select(0);
    window.showToast?.('Theme II file not found — add assets/audio/infinity-castle-theme-2.mp3. Back to Theme I.', 5000);
  });
})();
