/* Overlay coordinator: only one dialog at a time (newest wins) + focus returns to where you were */
(() => {
  const term = document.getElementById('castle-term');
  const isOpen = el => el === term ? term.classList.contains('open') : el.classList.contains('open');
  const closeEl = el => { if (el === term) term.querySelector('.ct-x')?.click(); else el.click(); }; // backdrop click = existing close path
  const watched = new Set(), lastFocus = new WeakMap();
  const sel = '.castle-map-backdrop,.quick-find-backdrop,.help-backdrop';
  const onChange = el => {
    if (isOpen(el)) {
      if (el !== term && !lastFocus.has(el)) lastFocus.set(el, document.activeElement);
      watched.forEach(o => { if (o !== el && isOpen(o)) closeEl(o); });
    } else if (el === term && lastFocus.get(term)?.isConnected) { try { lastFocus.get(term).focus({ preventScroll: true }); } catch {} lastFocus.delete(term); }
  };
  const mo = new MutationObserver(ms => ms.forEach(m => onChange(m.target)));
  const watch = el => { if (!el || watched.has(el)) return; watched.add(el); mo.observe(el, { attributes: true, attributeFilter: ['class'] }); };
  const scan = () => { document.querySelectorAll(sel).forEach(watch); watch(term); };
  if (term) new MutationObserver(() => { if (term.classList.contains('open') && !lastFocus.has(term)) lastFocus.set(term, document.activeElement); }).observe(term, { attributes: true, attributeFilter: ['class'] });
  scan();
  // project dialog backdrop is created lazily
  new MutationObserver(scan).observe(document.body, { childList: true });
})();
