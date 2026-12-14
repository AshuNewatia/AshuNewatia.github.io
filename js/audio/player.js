    (() => {
      const audio = document.getElementById("castleAudio");
      const player = document.getElementById("castlePlayer");
      const btn = document.getElementById("castleToggleBtn");
      const status = document.getElementById("castleStatus");
      const bars = Array.from(document.querySelectorAll("#castleBassWaves span"));
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (!audio || !player || !btn || !status) return;

      audio.loop = true;

      let ctx = null;
      let analyser = null;
      let freqData = null;
      let sourceConnected = false;
      let analyzerFailed = false;
      let rafId = null;

      // Center-weighted profile so middle/inner bars react strongest to sub-bass & kick
      const weights = [0.55, 0.72, 0.88, 1.0, 1.0, 0.88, 0.72, 0.55];

      function setupAnalyser() {
        if (sourceConnected || analyzerFailed) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          analyzerFailed = true;
          return;
        }
        try {
          if (!ctx) ctx = new AudioCtx();
          if (ctx.state === "suspended") ctx.resume().catch(() => {});
          analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.72;
          const source = ctx.createMediaElementSource(audio);
          source.connect(analyser);
          analyser.connect(ctx.destination);
          freqData = new Uint8Array(analyser.frequencyBinCount);
          sourceConnected = true;
        } catch {
          analyzerFailed = true;
        }
      }

      function resetBars() {
        player.classList.remove("bass-hit");
        btn.style.setProperty("--beat-scale", "1");
        btn.style.setProperty("--beat-glow", "0");
        bars.forEach((bar) => {
          bar.style.height = "3px";
        });
      }

      function updateBassWaves(now) {
        if (audio.paused || reduceMotion) {
          resetBars();
          rafId = null;
          return;
        }

        let bassEnergy = 0;

        if (sourceConnected && analyser && freqData) {
          analyser.getByteFrequencyData(freqData);
          // At 44.1kHz / 256 FFT (~172 Hz per bin), bins 0..4 cover ~0–860 Hz with heavy sub/bass weight
          const lowBins = [
            freqData[0] || 0,
            freqData[1] || 0,
            freqData[2] || 0,
            freqData[3] || 0,
            freqData[4] || 0
          ];
          const weightedSum =
            lowBins[0] * 1.2 +
            lowBins[1] * 1.15 +
            lowBins[2] * 1.0 +
            lowBins[3] * 0.75 +
            lowBins[4] * 0.5;
          bassEnergy = Math.min(1, (weightedSum / 4.6) / 220);
        } else {
          // Fallback rhythmic bass pulse if Web Audio source cannot be attached
          const beat = 0.5 + 0.5 * Math.sin((now / 1000) * Math.PI * 2.2);
          bassEnergy = Math.pow(beat, 2.2) * 0.78;
        }

        player.classList.toggle("bass-hit", bassEnergy > 0.45);
        // Drive the Biwa pulse beat ring & subtle scale on the play/pause button
        const beatIntensity = Math.min(1, Math.max(0, (bassEnergy - 0.05) / 0.55));
        const beatScale = 1 + Math.pow(beatIntensity, 1.15) * 0.18;
        btn.style.setProperty("--beat-scale", beatScale.toFixed(3));
        btn.style.setProperty("--beat-glow", beatIntensity.toFixed(3));

        const maxHeight = 20;
        const minHeight = 3;

        bars.forEach((bar, idx) => {
          const w = weights[idx % weights.length];
          const ripple = 0.82 + 0.18 * Math.sin((now / 1000) * 14 + idx * 0.85);
          const level = Math.min(1, bassEnergy * w * ripple * 1.22);
          const px = Math.round(minHeight + level * (maxHeight - minHeight));
          bar.style.height = `${px}px`;
        });

        rafId = requestAnimationFrame(updateBassWaves);
      }

      function syncUI(isPlaying) {
        player.classList.toggle("playing", isPlaying);
        btn.textContent = isPlaying ? "❚❚" : "▶";
        status.textContent = isPlaying ? "Loop • Playing" : "Loop • Paused";
        if (isPlaying && !reduceMotion && !rafId) {
          rafId = requestAnimationFrame(updateBassWaves);
        } else if (!isPlaying) {
          resetBars();
        }
      }

      btn.addEventListener("click", async () => {
        if (!audio.paused) {
          audio.pause();
          return;
        }
        setupAnalyser();
        if (ctx && ctx.state === "suspended") {
          await ctx.resume().catch(() => {});
        }
        try {
          await audio.play();
        } catch {
          status.textContent = "Playback interrupted • Press play to retry";
        }
      });

      const muteBtn = document.getElementById("castleMuteBtn");
      const volSlider = document.getElementById("castleVolumeSlider");
      let lastNonZeroVolume = 0.8;

      audio.volume = lastNonZeroVolume;
      if (volSlider) volSlider.value = String(Math.round(lastNonZeroVolume * 100));

      function syncVolumeUI() {
        const isMuted = audio.muted || audio.volume === 0;
        if (muteBtn) {
          muteBtn.textContent = isMuted ? "🔇" : audio.volume < 0.45 ? "🔉" : "🔊";
          muteBtn.setAttribute("aria-pressed", String(isMuted));
        }
        if (volSlider) {
          volSlider.value = String(isMuted ? 0 : Math.round(audio.volume * 100));
        }
      }

      volSlider?.addEventListener("input", () => {
        const val = Math.max(0, Math.min(1, Number(volSlider.value) / 100));
        audio.volume = val;
        if (val > 0) {
          lastNonZeroVolume = val;
          audio.muted = false;
        } else {
          audio.muted = true;
        }
        syncVolumeUI();
      });

      muteBtn?.addEventListener("click", () => {
        if (audio.muted || audio.volume === 0) {
          audio.muted = false;
          audio.volume = lastNonZeroVolume > 0 ? lastNonZeroVolume : 0.8;
        } else {
          lastNonZeroVolume = audio.volume;
          audio.muted = true;
        }
        syncVolumeUI();
      });

      audio.addEventListener("volumechange", syncVolumeUI);
      syncVolumeUI();

      audio.addEventListener("play", () => syncUI(true));
      audio.addEventListener("pause", () => syncUI(false));
      audio.addEventListener("error", () => {
        syncUI(false);
        status.textContent = "Theme playback unavailable";
      });
    })();
  
