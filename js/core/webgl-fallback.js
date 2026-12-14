    // Graceful fallback: if three.js or WebGL is unavailable, show the cards as a normal scrolling page.
    (function () {
      var ok = typeof THREE !== 'undefined';
      if (ok) {
        try {
          var c = document.createElement('canvas');
          ok = !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
        } catch (e) { ok = false; }
      }
      if (ok) return;
      document.documentElement.classList.add('no-webgl');
      window.warpToSection = function (i) {
        var p = document.getElementById('panel-' + i);
        if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      window.toggleReading = function () {};
      window.triggerBiwaShift = function () {};
    })();
  
