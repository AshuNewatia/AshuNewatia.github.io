# Ashu Newatia — Infinity Castle Portfolio

```
index.html                  page markup only (no inline CSS/JS except JSON-LD + three.js CDN tag)
image.jpeg                  ← keep at the site root (favicon + og:image use this URL)
css/
  main.css                  base design system, panels, HUD, castle map, dialogs
  mobile.css                phone dock, HUD overflow sheet, Connect speed-dial
  player.css                compact music-player orb on small screens
  terminal.css              castle terminal
  hero-terminal.css         terminal teaser on the hero
  reading-time-audio.css    read-time chips + "silence all" button
  overlays.css              hides floating controls while a dialog is open
  tour.css                  Recruiter Tour card
js/
  core/      webgl-fallback · castle-engine (3D scene, warpToSection) · shoji-transition
  audio/     player · themes · player-memory (saved volume, fades, silence-all)
  ui/        castle-map · navigation-search · help-shortcuts · embers-tilt · project-doors · alive-effects · count-up
  scene/     atmosphere · moon-sky · day-night
  features/  connect-dial · player-expand · terminal · hero-terminal · reading-time · overlay-coordinator · tour
assets/audio/
  biwa-pluck.mp3            (extracted from the old inline base64 string)
  infinity-castle-theme.mp3     ← move your existing file here
  infinity-castle-theme-2.mp3   ← move here (optional)
```

Scripts and stylesheets load in the same order the old single file ran them, so behaviour is unchanged.
Serve over http(s) or open index.html directly. Put `image.jpeg` next to `index.html`.
