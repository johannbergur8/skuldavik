/* ======================================================================
   8. TEIKNIBORÐ – sameiginlegt fyrir Bolludag, Mávavaktina og Álfhólinn
   ====================================================================== */
const IMGS = {};
function pic(key, inner, vb = '0 0 64 64') { // SVG-teikning sem mynd fyrir canvas
  if (IMGS[key]) return IMGS[key];
  const [, , w, h] = vb.split(' ').map(Number), i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w * 4}" height="${h * 4}">${inner}</svg>`); i.ar = h / w; return IMGS[key] = i;
}
let PX = 1; // skjápunktar á einingu, stillt í hverjum ramma
function spr(c, img, x, y, w, { flip, rot = 0, sx = 1, sy = 1, a = 1 } = {}) { // miðjuð mynd, geymd tilbúin í réttri stærð
  if (!img.complete || !img.naturalWidth) return;
  const px = Math.max(8, Math.ceil(w * PX / 6) * 6); let v = (img.ready_ ||= {})[px];
  if (!v) { v = img.ready_[px] = document.createElement('canvas'); v.width = px; v.height = Math.max(1, Math.round(px * img.ar)); const q = v.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(img, 0, 0, v.width, v.height); }
  if (a !== 1) c.globalAlpha = Math.max(0, a); const h = w * img.ar;
  if (!rot && !flip && sx === 1 && sy === 1) c.drawImage(v, x - w / 2, y - h / 2, w, h); else { c.translate(x, y); if (rot) c.rotate(rot); c.scale(flip ? -sx : sx, sy); c.drawImage(v, -w / 2, -h / 2, w, h); c.scale(flip ? -1 / sx : 1 / sx, 1 / sy); if (rot) c.rotate(-rot); c.translate(-x, -y); }
  if (a !== 1) c.globalAlpha = 1;
}
function kit(id, o) { // o: enter, step(dt), draw(c, H), down/move/up(x, y), quit
  const root = $(id); root.innerHTML = `<div class="ghud"><button class="ico" data-k="home"><span>${ICON.home}</span></button><div class="gstat"><b></b><span></span></div><div class="gstat r"><b></b><span></span></div><button class="ico" data-k="pause"><span>${ICON.pause}</span></button></div><div class="cwrap"><canvas></canvas></div><div class="gbar"></div>`;
  const cv = root.querySelector('canvas'), c = cv.getContext('2d'), st = root.querySelectorAll('.gstat'), K = { bar: root.querySelector('.gbar'), H: 640, s: 1, ox: 0, parts: [], t: 0, shake: 0, root };
  K.size = () => { const r = cv.parentNode.getBoundingClientRect(); if (!r.width) return; const d = Math.min(o.maxDpr || 3, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d); K.s = Math.min(w / 400, h / 480); K.H = Math.min(o.maxH || 760, h / K.s); K.ox = (w - 400 * K.s) / 2; K.oy = h - K.H * K.s; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  K.stat = (a, b, x, y) => { set(st[0].children[0], a); set(st[0].children[1], b); set(st[1].children[0], x); set(st[1].children[1], y); };
  K.puff = (x, y, n, col, v = 90) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (0.4 + Math.random()); K.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * 0.4, g: 260, t: 0, life: 0.5 + Math.random() * 0.3, col, r: 2 + Math.random() * 3.5 }); } };
  K.text = (x, y, txt, col = '#fff', size = 20) => K.parts.push({ x: Math.min(350, Math.max(50, x)), y, vx: 0, vy: -46, g: 0, t: 0, life: 0.95, txt, col, size });
  K.fly = p => K.parts.push({ g: 0, t: 0, life: 1, ...p });
  K.say = (txt) => { K.banner = { txt, t: 2.2 }; };
  const pos = K.pos = e => { const r = cv.getBoundingClientRect(), d = cv.width / r.width; return [((e.clientX - r.left) * d - K.ox) / K.s, ((e.clientY - r.top) * d - K.oy) / K.s]; };
  for (const [ev, f] of [['pointerdown', 'down'], ['pointermove', 'move'], ['pointerup', 'up'], ['pointercancel', 'cancel']]) cv.addEventListener(ev, e => { if (ev === 'pointerdown') try { cv.setPointerCapture(e.pointerId); } catch (x) { /* í lagi */ } if (!$('sheet').open) o[f]?.(...pos(e), e); });
  root.addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (!k) return; if (k.dataset.k === 'home' && !o.live()) return go('hub'); pauseSheet(null, () => { o.quit?.(); go('hub'); }); });
  addEventListener('resize', () => here === id && K.size());
  const text = (txt, x, y, size, col) => { c.font = `400 ${size}px "Lilita One",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = size * 0.24; c.lineJoin = 'round'; c.strokeStyle = INK; c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); };
  K.write = text;
  GAMES[id] = { enter() { K.size(); K.parts = []; K.banner = null; root.querySelector('[data-k=home]').setAttribute('aria-label', L().hub.home); root.querySelector('[data-k=pause]').setAttribute('aria-label', L().common.pause); o.enter(); }, leave: o.leave,
    frame(dt) {
      if (!$('sheet').open) { K.t += dt; o.step(dt); for (const p of K.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; } K.parts = K.parts.filter(p => p.t < p.life); K.shake = Math.max(0, K.shake - dt * 3); if (K.banner && (K.banner.t -= dt) <= 0) K.banner = null; }
      const h0 = K.H; K.size(); if (Math.abs(K.H - h0) > 0.5) o.resize?.(K.H);
      c.setTransform(1, 0, 0, 1, 0, 0); const j = K.shake * 7 * K.s; c.setTransform(K.s, 0, 0, K.s, K.ox + (Math.random() - 0.5) * j, K.oy + (Math.random() - 0.5) * j);
      PX = K.s; o.draw(c, K.H);
      for (const p of K.parts) { const a = Math.min(1, (p.life - p.t) * 4); if (p.txt) { c.globalAlpha = a; text(p.txt, p.x, p.y, p.size, p.col); c.globalAlpha = 1; } else if (p.img) spr(c, p.img, p.x, p.y, p.w, { rot: (p.vr || 0) * p.t, a, flip: p.flip }); else { c.globalAlpha = a; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); c.globalAlpha = 1; } }
      if (K.banner) { const q = Math.min(1, (2.2 - K.banner.t) * 5, K.banner.t * 4); c.globalAlpha = q; c.fillStyle = INK; const by = o.bannerY || K.H * 0.4; c.fillRect(-300, by - 30, 1000, 60); text(K.banner.txt, 200, by + 1, Math.min(28, 640 / K.banner.txt.length + 8), '#ffc83d'); c.globalAlpha = 1; }
    } };
  return K;
}
const gameSheet = (art, h, body, btns, acts) => sheet(`<div class="pic ypic">${art}</div><div class="sheet"><h2>${h}</h2>${body}${btns}</div>`, { home: () => go('hub'), ...acts }, true);
const howList = l => `<ul class="how">${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
const homeBtn = () => `<button class="txt" data-s="home">${L().hub.home}</button>`;
const shopHome = () => `<div class="two"><button class="btn wht" data-s="shop">${L().shop.title}</button><button class="btn wht" data-s="home">${L().hub.home}</button></div>`;

/* ======================================================================
   9. BOLLUDAGUR
   ====================================================================== */
let B = null, bAim = null;
const bunImg = i => pic('bun' + i, bunG(i)), bombImg = () => pic('bomb', BOMB);
const bakerImg = () => pic('baker', FACE[2][3] + `<path d="M8 66c0-14 10-18 24-18s24 4 24 18z" fill="#fff"/><path d="M26 42h12v9c-3 4-9 4-12 0z" fill="#e9b48c"/><path d="M17 26c0-6 30-6 30 0 0 12-6 21-15 21S17 38 17 26z" fill="#e9b48c"/><circle cx="26" cy="30" r="2" fill="${INK}"/><circle cx="38" cy="30" r="2" fill="${INK}"/><path d="M26 38c4 4 8 4 12 0" stroke="#8a3b2a" stroke-width="2.200" fill="none" stroke-linecap="round"/>`);
const KB = kit('bollur', {
  enter: () => { B = newBollur(P.bollur.level, KB.H, P.bollur.score); barB(); introB(); }, leave: () => { bAim = null; }, live: () => B && !B.over && allBuns(B).length > 0,
  step(dt) {
    if (!B || B.over === 2) return; const was = B.last; B.last = 0; stepBollur(B, dt);
    for (const f of B.fx) {
      if (f.k === 'pop') { KB.puff(f.x, f.y, 6, BUNS[f.bun][0]); KB.puff(f.x, f.y, 3, '#fff'); } else if (f.k === 'fall') KB.fly({ img: bunImg(f.bun), w: 40, x: f.x, y: f.y, vx: rnd(-40, 40), vy: rnd(-60, 0), g: 900, vr: rnd(-6, 6), life: 0.9 });
      else if (f.k === 'boom') { KB.shake = 1; KB.puff(f.x, f.y, 34, '#fff', 210); noise(0.4, 0.4); } else if (f.k === 'stick') tone(200, 0.06, { to: 150 }); else if (f.k === 'sink') { KB.shake = 0.6; tone(130, 0.25, { type: 'square', v: 0.06, to: 90 }); }
    }
    const n = B.fx.filter(f => f.k === 'pop' || f.k === 'fall').length; if (B.last) { [0, 1, 2, 3].slice(0, Math.min(4, n - 1)).forEach(i => tone(520 + i * 130, 0.09, { at: i * 0.05 })); KB.text(200, B.gun[1] - 90, (n >= 6 ? pickOne(L().bollur.pops) + ' ' : '') + '+' + B.last, '#ffc83d', n >= 6 ? 30 : 22); }
    if (B.fx.length || was !== B.last) barB(); B.fx = [];
    if (B.over) endB();
  },
  draw(c, H) {
    c.fillStyle = '#f7a9c6'; c.fillRect(-300, -400, 1000, H + 500); c.fillStyle = '#f9bcd2'; for (let x = -4; x < 14; x++) c.fillRect(x * 50, -400, 25, H + 400);
    c.fillStyle = '#8e4a68'; c.fillRect(-300, H - 100, 1000, 200); c.fillStyle = '#b5668a'; c.fillRect(-300, H - 104, 1000, 14); if (!B) return;
    c.setLineDash([10, 8]); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, B.line); c.lineTo(400, B.line); c.stroke(); c.setLineDash([]);
    const low = B.allow - B.miss === 1 ? Math.sin(KB.t * 30) * 1.2 : 0;
    for (const [r, q, k] of allBuns(B)) { const [x, y] = cellXY(B, r, q); spr(c, bunImg(k), x + low, y, 41); }
    const [gx, gy] = B.gun; spr(c, bakerImg(), 58, H - 78, 92); c.fillStyle = '#6b3350'; c.beginPath(); c.ellipse(gx, gy + 20, 46, 14, 0, 0, 7); c.fill();
    if (bAim != null && !B.shot) { const t = trace(B, bAim, S.friend ? 1e9 : CFG.bollur.aim); c.fillStyle = '#fff'; let d = 26; const L_ = t.len; while (d < L_ - 8) { const [x, y] = shotXY({ pts: t.pts, d }); c.globalAlpha = 0.95; c.beginPath(); c.arc(x, y, 3.600, 0, 7); c.fill(); d += 19; } c.globalAlpha = 1; if (t.cell) { const [x, y] = cellXY(B, ...t.cell); spr(c, B.bomb ? bombImg() : bunImg(B.cur), x, y, 41, { a: 0.45 }); } }
    if (B.shot) { const [x, y] = shotXY(B.shot); spr(c, B.shot.bomb ? bombImg() : bunImg(B.shot.bun), x, y, 41, { rot: B.shot.d / 60 }); } if (B.over !== 1) { spr(c, B.bomb ? bombImg() : bunImg(B.cur), gx, gy, B.shot ? 34 : 46); spr(c, bunImg(B.next), gx + 74, gy + 12, 30); }
  },
  down: (x, y) => { if (B && !B.over && Math.hypot(x - B.gun[0] - 74, y - B.gun[1] - 12) < 34) return swapB(); aimB(x, y); }, move: (x, y, e) => { if (bAim != null || (e.pointerType === 'mouse')) aimB(x, y); }, cancel: () => { bAim = null; },
  resize: H => { if (B) { B.H = H; B.line = H - 118; B.gun = [200, H - 46]; } },
  up: () => { if (bAim != null && B && !B.over && shoot(B, bAim)) { SFX.tap(); barB(); } bAim = null; }, quit: () => {}
});
function aimB(x, y) { if (!B || B.over) return; const a = Math.atan2(y - B.gun[1], x - B.gun[0]); bAim = y > B.gun[1] - 12 ? null : Math.max(-Math.PI + 0.14, Math.min(-0.14, a)); }
function swapB() { if (B.shot || B.bomb) return; [B.cur, B.next] = [B.next, B.cur]; SFX.tap(); }
function barB() {
  const t = L().bollur, left = B.allow - B.miss; KB.stat(num(B.score, 0), L().common.score, L().hub.level + ' ' + B.level, '');
  KB.bar.innerHTML = `<div class="two"><div class="misses"><span>${[...Array(B.allow)].map((_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('')}</span><small>${t.misses}</small></div><button class="btn ${B.charge >= CFG.bollur.bombAt && !B.bomb ? '' : 'off'}" data-b="bomb" style="--p:${B.charge / CFG.bollur.bombAt}">${t.bomb}<small>${B.charge}/${CFG.bollur.bombAt}</small></button></div>`;
}
KB.bar.addEventListener('click', e => { if (e.target.closest('[data-b=bomb]')) { if (B && B.charge >= CFG.bollur.bombAt && !B.bomb && !B.shot && !B.over) { B.charge = 0; B.bomb = true; SFX.big(); barB(); } else SFX.no(); } });
const artOf = g => svg('0 0 200 110', HUB_ART[g]).replace('<svg', '<svg preserveAspectRatio="xMidYMax slice"');
const B_ART = artOf('bollur');
function introB() { const t = L().bollur; gameSheet(B_ART, t.title, howList(t.how), `<button class="btn" data-s="go">${L().hub.level} ${B.level}</button>${shopHome()}`, { go: () => {}, shop: () => shop('bollur', introB) }); }
function endB() {
  const won = B.over > 0, t = L().bollur, p = P.bollur, s = B.score; B.over = B.over > 0 ? 1 : -1; if (B.done) return; B.done = 1; p.best = Math.max(p.best, s);
  if (won) { p.level++; p.score = s; SFX.big(); for (let i = 0; i < 5; i++) KB.puff(60 + i * 70, KB.H * 0.35, 9, BUNS[i][0], 170); } else { p.score = 0; noise(0.7, 0.5); KB.shake = 1; } saveP();
  setTimeout(() => here === 'bollur' && gameSheet(B_ART, won ? t.win : t.lose, `<p>${won ? pickOne(t.winText) : t.loseText}</p><div class="sum">${num(s, 0)} ${L().hub.points}</div><p class="q">${L().common.best}: ${num(p.best, 0)}</p>`, `<button class="btn" data-s="go">${won ? L().hub.level + ' ' + p.level : L().common.again}</button>${homeBtn()}`, { go: () => { B = newBollur(p.level, KB.H, p.score); barB(); } }), 900);
}

/* ======================================================================
   11. ÁLFHÓLLINN
   ====================================================================== */
let E = null, ePick = 'alfur', eNight = 1;
const elfImg = k => pic('elf' + k, ELF[k]), foeImg = k => pic('foe' + k, FOE[k]);
const eGeo = H => ({ x0: 10, w: 76, y0: 26, h: (H - 26 - 74) / CFG.alfar.rows }), eXY = (r, c, H) => { const g = eGeo(H); return [g.x0 + (c + 0.5) * g.w, g.y0 + (r + 0.5) * g.h]; };
const KE = kit('alfar', {
  enter: () => { E = null; eNight = P.alfar.night; ePick = 'alfur'; barE(); introE(); }, live: () => E && !E.over,
  step(dt) {
    if (!E || E.over) return; stepAlfar(E, dt); const H = KE.H, g = eGeo(H);
    for (const f of E.fx) {
      const x = g.x0 + ((f.c ?? 2) + 0.5) * g.w, y = g.y0 + ((f.r ?? f.y ?? 0) + 0.5) * g.h;
      if (f.k === 'light') { KE.text(x, y - 20, '+' + CFG.alfar.units.hulda.gives, '#fff6a8', 20); KE.puff(x, y - 10, 6, '#fff2a0', 50); tone(1200, 0.09, { v: 0.04, to: 1500 }); } else if (f.k === 'flee') { KE.fly({ img: foeImg(f.foe), w: FOE_SIZE[f.foe], x, y, vx: rnd(-30, 30), vy: -200, g: -120, life: 0.8 }); KE.text(x, y, '?!', '#fff', 26); tone(300, 0.15, { type: 'square', v: 0.05, to: 160 }); }
      else if (f.k === 'geyser') { KE.fly({ geyser: 1, x, y, vx: 0, vy: 0, life: 0.01, r: 0, col: '#fff' }); KE.spouts = [...(KE.spouts || []), { x, y, t: 0 }]; noise(0.35, 0.25); } else if (f.k === 'lost') { KE.puff(x, y, 12, '#c9d6f2'); tone(400, 0.2, { to: 150 }); } else if (f.k === 'in') { KE.shake = 1; SFX.crash(); KE.text(200, H - 120, '−1', '#ff7a66', 34); } else if (f.k === 'throw') tone(500, 0.04, { v: 0.025, to: 380 });
    }
    E.fx = []; for (const s of KE.spouts || []) s.t += dt; KE.spouts = (KE.spouts || []).filter(s => s.t < 0.5);
    if (!E.told && E.t > E.len * 0.9) { E.told = 1; KE.say(L().alfar.big); SFX.event(); }
    upE(); if (E.over) endE();
  },
  draw(c, H) {
    const g = eGeo(H); c.fillStyle = '#7a8a94'; c.fillRect(-300, -400, 1000, 426); c.fillStyle = '#5c6670'; c.fillRect(-300, 0, 1000, 26); c.fillStyle = '#ffc83d'; for (let i = -8; i < 24; i++) { c.beginPath(); c.moveTo(i * 28, 26); c.lineTo(i * 28 + 14, 26); c.lineTo(i * 28 + 24, 14); c.lineTo(i * 28 + 10, 14); c.fill(); }
    c.fillStyle = '#5a9150'; c.fillRect(-300, 26, 1000, H); const lit = E && ePick && !E.wait[ePick] && E.light >= CFG.alfar.units[ePick].cost;
    for (let r = 0; r < CFG.alfar.rows; r++) for (let q = 0; q < CFG.alfar.cols; q++) { const x = g.x0 + q * g.w, y = g.y0 + r * g.h; c.fillStyle = r === 0 ? ((q % 2) ? '#a08a62' : '#ac966e') : (r + q) % 2 ? '#74ad62' : '#68a158'; c.fillRect(x, y, g.w, g.h); if (r && !(E?.grid[r][q])) { c.fillStyle = lit ? '#ffffff30' : '#00000010'; c.beginPath(); c.roundRect(x + 5, y + 5, g.w - 10, g.h - 10, 10); c.fill(); if ((r * 7 + q * 3) % 5 === 0) { c.fillStyle = '#ffe98a'; c.beginPath(); c.arc(x + 18, y + g.h - 16, 2.500, 0, 7); c.arc(x + 56, y + 18, 2.500, 0, 7); c.fill(); } } }
    c.fillStyle = '#3f7440'; c.beginPath(); c.moveTo(-40, H + 20); c.quadraticCurveTo(200, H - 156, 440, H + 20); c.fill(); c.fillStyle = '#5a9150'; c.beginPath(); c.moveTo(-40, H + 20); c.quadraticCurveTo(170, H - 146, 380, H + 20); c.fill();
    for (let i = 0; i < 3; i++) { const x = 128 + i * 72, on = E ? i < E.lives : true; c.fillStyle = '#5b4325'; c.beginPath(); c.roundRect(x - 17, H - 48, 34, 48, [17, 17, 0, 0]); c.fill(); c.fillStyle = on ? '#ffe08a' : '#24341f'; c.beginPath(); c.roundRect(x - 12, H - 43, 24, 43, [12, 12, 0, 0]); c.fill(); c.strokeStyle = '#5b4325'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, H - 43); c.lineTo(x, H); c.moveTo(x - 12, H - 22); c.lineTo(x + 12, H - 22); c.stroke(); }
    if (!E) return; const D = []; E.grid.forEach((row, r) => row.forEach((u, q) => u && D.push([r, () => { const [x, y] = eXY(r, q, H), b = CFG.alfar.units[u.k], w = u.k === 'steinn' ? 66 : 58, a = u.a * 0.5; spr(c, elfImg(u.k), x + (u.hit ? Math.sin(KE.t * 60) * 2 : 0), y, w, { sx: 1 + a * 0.3, sy: 1 - a * 0.25 + Math.sin(KE.t * 2.500 + q) * 0.015, a: u.k === 'dis' ? 0.92 : 1 }); if (u.hp < b.hp) { c.fillStyle = INK; c.fillRect(x - 20, y + 31, 40, 5); c.fillStyle = '#9be27a'; c.fillRect(x - 19, y + 32, 38 * Math.max(0, u.hp / b.hp), 3); } }])));
    for (const f of E.foes) D.push([f.y + 0.02, () => { const [x, y] = eXY(f.y, f.c, H), w = FOE_SIZE[f.k], b = Math.sin(KE.t * (f.eat ? 18 : 8) + f.ph); if (f.slow > 0) { c.fillStyle = '#c9b8f080'; c.beginPath(); c.arc(x, y, w * 0.56, 0, 7); c.fill(); } spr(c, foeImg(f.k), x, y + b * (f.eat ? 3 : 1.500), w, { rot: f.k === 'valtari' ? 0 : b * 0.04, sx: f.hit ? 1.08 : 1, sy: f.hit ? 0.93 : 1 }); if (f.hp < f.max) { c.fillStyle = INK; c.fillRect(x - 20, y - w * 0.58, 40, 6); c.fillStyle = '#ffc83d'; c.fillRect(x - 19, y - w * 0.58 + 1, 38 * f.hp / f.max, 4); } }]);
    D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
    for (const s of E.shots) { const [x, y] = eXY(s.y, s.c, H); c.fillStyle = s.slow ? '#d8c9f7' : '#8b959c'; c.strokeStyle = s.slow ? '#fff' : INK; c.lineWidth = 1.500; c.beginPath(); c.arc(x, y - 14, s.slow ? 8 : 6, 0, 7); c.fill(); c.stroke(); }
    for (const s of KE.spouts || []) { const h = g.h * 2.300 * Math.sin(s.t / 0.5 * Math.PI); c.globalAlpha = 0.85; c.fillStyle = '#e9fbff'; c.beginPath(); c.moveTo(s.x - 9, s.y); c.lineTo(s.x - 20, s.y - h); c.quadraticCurveTo(s.x, s.y - h - 26, s.x + 20, s.y - h); c.lineTo(s.x + 9, s.y); c.fill(); c.globalAlpha = 1; }
  },
  down(x, y) { if (!E || E.over) return; const g = eGeo(KE.H), c = Math.floor((x - g.x0) / g.w), r = Math.floor((y - g.y0) / g.h); if (place(E, ePick, r, c)) { SFX.buy(); KE.puff(...eXY(r, c, KE.H), 8, '#fff2a0', 60); upE(); } else { SFX.no(); KE.root.querySelector('.light')?.classList.add('no'); setTimeout(() => KE.root.querySelector('.light')?.classList.remove('no'), 300); } }
});
function barE() { const t = L().alfar, un = unitsAt(E ? E.night : eNight); KE.bar.innerHTML = `<div class="picks elves">${un.map(k => `<button data-e="${k}">${svg('0 0 64 64', ELF[k])}<b>${t.units[k][0]}</b><i>${CFG.alfar.units[k].cost}</i><u></u></button>`).join('')}</div>`; upE(); }
function upE() {
  const t = L().alfar; if (!E) { KE.stat('', '', '', ''); } else KE.stat(num(E.light, 0), t.light, fill(t.night, { n: E.night }), Math.round((1 - E.plan.length / E.total) * 100) + '%'); KE.root.querySelector('.gstat').classList.add('light');
  KE.bar.querySelectorAll('[data-e]').forEach(b => { const u = CFG.alfar.units[b.dataset.e]; cls(b, 'sel', b.dataset.e === ePick); cls(b, 'off', E && E.light < u.cost); b.lastChild.style.transform = `scaleY(${E ? (E.wait[b.dataset.e] || 0) / u.wait : 0})`; });
}
KE.bar.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) { ePick = b.dataset.e; SFX.tap(); upE(); } });
const E_ART = artOf('alfar');
function introE() {
  const t = L().alfar, A = CFG.alfar, nu = Object.keys(A.units).find(k => A.units[k].from === eNight && eNight > 1), nf = Object.keys(A.foes).find(k => A.foes[k].from === eNight);
  gameSheet(E_ART, t.title, `${eNight === 1 ? howList(t.how) : ''}<div class="nights">${A.nights.map((_, i) => `<button data-s="n${i + 1}" class="${i + 1 === eNight ? 'sel' : ''}" ${i + 1 > P.alfar.night ? 'disabled' : ''} aria-label="${fill(t.night, { n: i + 1 })}"><b>${i + 1}</b><i>${[1, 2, 3].map(k => `<s class="${(P.alfar.stars[i + 1] || 0) >= k ? 'on' : ''}"></s>`).join('')}</i></button>`).join('')}</div>${nu ? `<div class="good"><span class="gic">${svg('0 0 64 64', ELF[nu])}</span><div><b>${fill(t.fresh, { u: t.units[nu][0] })}</b><span>${t.units[nu][1]}</span></div></div>` : ''}${nf ? `<div class="good"><span class="gic">${svg('0 0 64 64', FOE[nf])}</span><div><b>${t.newFoe}</b><span>${t.foes[nf]}</span></div></div>` : ''}`,
    `<button class="btn" data-s="go">${fill(t.night, { n: eNight })}</button>${shopHome()}`, { go: startE, shop: () => shop('alfar', introE), ...Object.fromEntries(A.nights.map((_, i) => ['n' + (i + 1), () => { eNight = i + 1; introE(); }])) });
}
function startE() { E = newAlfar(eNight, S.friend); KE.parts = []; KE.spouts = []; if (!unitsAt(eNight).includes(ePick)) ePick = 'alfur'; barE(); }
function endE() {
  const t = L().alfar, won = E.over > 0, n = E.night, p = P.alfar, last = n === CFG.alfar.nights.length; if (won) { p.stars[n] = Math.max(p.stars[n] || 0, E.lives); p.night = Math.max(p.night, Math.min(CFG.alfar.nights.length, n + 1)); eNight = Math.min(CFG.alfar.nights.length, n + 1); } saveP(); won ? SFX.big() : SFX.crash(); const lv = E.lives;
  setTimeout(() => here === 'alfar' && gameSheet(E_ART, won ? t.win : t.lose, `<p>${won ? last ? t.all : pickOne(t.winText) : t.loseText}</p>${won ? `<div class="nights one"><i>${[1, 2, 3].map(k => `<s class="${lv >= k ? 'on' : ''}"></s>`).join('')}</i></div>` : ''}`, `<button class="btn" data-s="go">${won && !last ? fill(t.night, { n: n + 1 }) : L().common.again}</button>${homeBtn()}`, { go: won ? introE : startE }), 800);
}

