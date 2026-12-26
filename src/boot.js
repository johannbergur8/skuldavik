/* ======================================================================
   12. RÆSING
   ====================================================================== */
let tick0 = performance.now();
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(0.05, Math.max(0, (now - tick0) / 1000)); tick0 = now;
  if (here !== 'hub' && here !== 'utrasin') GAMES[here].frame(dt);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { keepZ(); saveP(); const live = here === 'rettir' ? R : here === 'alfar' ? E && !E.over : here === 'mavar' ? V && V.busy : here === 'zombi' ? Z && !Z.over : 0; if (live && !$('sheet').open) pauseSheet(null, () => { R = null; go('hub'); }); } });
addEventListener('pagehide', () => { keepZ(); saveP(); });
function boot() {
  $('sky').insertAdjacentHTML('afterbegin', townSvg()); $('gear').firstChild.innerHTML = ICON.gear; $('home').firstChild.innerHTML = ICON.home; $('bag').firstChild.innerHTML = ICON.bag; $('trustP').insertAdjacentHTML('afterbegin', ICON.trust);
  S = load(); P = loadP(); shown = S.money; wall = S.savedAt && S.savedAt <= Date.now() ? S.savedAt : Date.now();
  buildRettir(); nextNews(); label(); save(); saveP(); if (!saveWorks) { /* sýnt í stillingum */ }
  requestAnimationFrame(frame); requestAnimationFrame(loop);
}
window.claude?.hot?.snapshot?.(() => S);
boot();
