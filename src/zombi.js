/* ======================================================================
   10b. ZOMBÍVAKTIN – viðmót
   ====================================================================== */
let Z = null, zJoy = null, zKeys = {}, zSave = 0, zTap = 0;
const zImg = k => pic('z' + k, FOE_ART[k], ZF_BOX[k] || '0 0 64 64'), wImg = k => pic('w' + k, WART[k]), heroImg = i => pic('hetja' + i, faceIn(i)), thingImg = t => t.k === 'hus' ? SMALL_HOUSE(t.i) : pic('th' + t.k, TOWN_ART[t.k]);
const ZF_BOX = { kor: '-12 0 88 70' }, personName = i => L().biz[i][1];

function groundTile() { // snjóug jörð sem endurtekur sig á 360 eininga fresti
  if (KZ.gkey === KZ.s) return KZ.ground; KZ.gkey = KZ.s; const cv = KZ.ground = document.createElement('canvas'), q = KZ.s; cv.width = cv.height = Math.round(360 * q); const c = cv.getContext('2d'); c.scale(cv.width / 360, cv.width / 360); c.fillStyle = '#3d5082'; c.fillRect(0, 0, 360, 360);
  for (let i = 0; i < 34; i++) { const x = 30 + hash2(i, 3) * 300, y = 20 + hash2(i, 9) * 320; c.fillStyle = i % 2 ? '#475c92' : '#354674'; c.beginPath(); c.ellipse(x, y, 10 + hash2(i, 5) * 22, 5 + hash2(i, 6) * 7, 0, 0, 7); c.fill(); } c.fillStyle = '#5268a0'; for (let i = 0; i < 40; i++) c.fillRect(hash2(i, 12) * 356, hash2(i, 14) * 356, 2.5, 2.5); return cv;
}
function nightShade(H) { const k = KZ.s + '|' + H; if (KZ.nkey === k) return KZ.shade; KZ.nkey = k; const cv = KZ.shade = document.createElement('canvas'); cv.width = Math.round(400 * KZ.s); cv.height = Math.round(H * KZ.s); const c = cv.getContext('2d'); c.scale(KZ.s, KZ.s); const g = c.createRadialGradient(200, H / 2, 60, 200, H / 2, 370); g.addColorStop(0, 'rgba(255,214,130,.13)'); g.addColorStop(0.28, 'rgba(20,20,60,.05)'); g.addColorStop(0.62, 'rgba(8,10,34,.3)'); g.addColorStop(1, 'rgba(4,6,24,.68)'); c.fillStyle = g; c.fillRect(0, 0, 400, H); return cv; }

const KZ = kit('zombi', {
  maxDpr: 2, maxH: 980, bannerY: 116,
  enter: () => { Z = null; hudZ(); introZ(); }, live: () => Z && !Z.over, leave: keepZ, quit: keepZ,
  step(dt) {
    if (!Z || Z.over || Z.need) return; const st = stick(); stepZombi(Z, dt, st[0], st[1]);
    for (const f of Z.fx) {
      if (f.k === 'down') { if (KZ.parts.length < 150) { KZ.fly({ img: zImg(f.foe), w: ZSIZE[f.foe], x: f.x - Z.x + 200, y: f.y - Z.y + KZ.H / 2 - 8, vx: rnd(-20, 20), vy: -20, vr: Math.random() < 0.5 ? 5 : -5, life: 0.32 }); KZ.puff(f.x - Z.x + 200, f.y - Z.y + KZ.H / 2, f.boss ? 30 : 3, '#a9cf4e', f.boss ? 200 : 60); } if (f.boss) { KZ.shake = 1; SFX.big(); } else if (KZ.t - zTap > 0.05) { zTap = KZ.t; tone(180 + Math.random() * 90, 0.09, { type: 'square', v: 0.028, to: 70 }); } }
      else if (f.k === 'ouch') { KZ.shake = Math.max(KZ.shake, 0.45); KZ.red = 0.3; tone(150, 0.14, { type: 'sawtooth', v: 0.09, to: 80 }); KZ.text(200 + rnd(-10, 10), KZ.H / 2 - 34, '−' + Math.round(f.d), '#ff8a7a', 17); } else if (f.k === 'xp') { if (KZ.t - (KZ.xpT || 0) > 0.06) { KZ.xpT = KZ.t; tone(900 + Math.random() * 200, 0.05, { v: 0.03 }); } } else if (f.k === 'kr') SFX.coin(); else if (f.k === 'eat') { KZ.text(200, KZ.H / 2 - 34, '+' + Math.round(f.v), '#7de0a8', 20); SFX.coin(); }
      else if (f.k === 'boom') { KZ.fxs.push({ ...f, t: 0 }); noise(0.25, 0.14); } else if (f.k === 'swing' || f.k === 'beam' || f.k === 'call') { KZ.fxs.push({ ...f, t: 0 }); if (f.k === 'beam') tone(660, 0.25, { type: 'sine', v: 0.05, to: 990 }); if (f.k === 'call') tone(130, 0.5, { type: 'sawtooth', v: 0.06, to: 90 }); }
      else if (f.k === 'boss') { KZ.say(f.last ? fill(L().zombi.last, { b: L().zombi.boss[f.foe] }) : L().zombi.boss[f.foe] + '!'); KZ.shake = 0.8; [196, 185, 174].forEach((q, i) => tone(q, 0.4, { type: 'sawtooth', v: 0.07, at: i * 0.25 })); } else if (f.k === 'rush') { KZ.say(L().zombi.rush); SFX.event(); }
    }
    Z.fx = []; for (const f of KZ.fxs) f.t += dt; KZ.fxs = KZ.fxs.filter(f => f.t < 0.28); KZ.red = Math.max(0, (KZ.red || 0) - dt); hudZ();
    if ((zSave += dt) > CFG.autosave) { zSave = 0; keepZ(); saveP(); }
    if (Z.over) endZ(); else if (Z.need) { zJoy = null; levelZ(); }
  },
  draw(c, H) {
    const z = Z || (KZ.demo ||= newZombi(1, P.zombi.who)), px = z.x, py = z.y, ox = 200 - px, oy = H / 2 - py, g = groundTile();
    for (let x = Math.floor((px - 260) / 360) * 360; x < px + 260; x += 360) for (let y = Math.floor((py - H / 2 - 20) / 360) * 360; y < py + H / 2 + 20; y += 360) c.drawImage(g, Math.round((x + ox) * KZ.s) / KZ.s, Math.round((y + oy) * KZ.s) / KZ.s, g.width / KZ.s, g.height / KZ.s);
    c.fillStyle = '#2a3660'; for (let x = Math.floor((px - 260) / 720) * 720 + 360; x < px + 300; x += 720) c.fillRect(x - 42 + ox, -20, 84, H + 40); for (let y = Math.floor((py - 460) / 720) * 720 + 360; y < py + 460; y += 720) c.fillRect(-120, y - 42 + oy, 640, 84);
    c.fillStyle = '#7d8bb5'; for (let x = Math.floor((px - 260) / 720) * 720 + 360; x < px + 300; x += 720) for (let y = Math.floor((py - 420) / 48) * 48; y < py + 420; y += 48) if (!onRoad(x + 999999 * 0 + 60, y)) c.fillRect(x - 2 + ox, y + oy, 4, 22); for (let y = Math.floor((py - 460) / 720) * 720 + 360; y < py + 460; y += 720) for (let x = Math.floor((px - 260) / 48) * 48; x < px + 260; x += 48) if (!onRoad(x, y + 60)) c.fillRect(x + ox, y - 2 + oy, 22, 4);
    for (const p of z.pools) { const q = Math.min(1, p.t * 2); c.globalAlpha = 0.4 * q; c.fillStyle = '#a9cf4e'; c.beginPath(); c.arc(p.x + ox, p.y + oy, p.r, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (z.w.salt) { const r = wStat(z, 'salt').area; c.fillStyle = '#e8f1f622'; c.beginPath(); c.arc(200, H / 2, r, 0, 7); c.fill(); c.strokeStyle = '#ffffff60'; c.lineWidth = 2; c.setLineDash([3, 9]); c.lineDashOffset = -KZ.t * 20; c.stroke(); c.setLineDash([]); }
    for (const m of z.gems) { const b = Math.sin(KZ.t * 5 + m.x) * 1.5; if (Math.abs(m.x - px) < 230 && Math.abs(m.y - py) < H / 2 + 20) spr(c, m.k === 'xp' ? pic('baun', baunG) : wImg(m.k === 'kr' ? 'kronur' : 'pylsa'), m.x + ox, m.y + oy + b, m.k === 'xp' ? (m.v > 9 ? 22 : m.v > 2 ? 17 : 13) : m.k === 'kr' ? 17 : 28); }
    // Allt sem stendur upp úr jörðinni, aftast fyrst
    const D = []; for (const t of nearThings(px, py, 3)) if (Math.abs(t.x - px) < 260 && Math.abs(t.y - py) < H / 2 + 60) D.push([t.y, () => { const w = { hus: 80, ljosastaur: 58, tre: 62, snjokarl: 40, steinn: 40 }[t.k]; if (t.k === 'ljosastaur') { c.fillStyle = '#ffe08a2e'; c.beginPath(); c.ellipse(t.x + 10 + ox, t.y + 6 + oy, 58, 40, 0, 0, 7); c.fill(); } spr(c, thingImg(t), t.x + ox + (t.k === 'ljosastaur' ? 2 : 0), t.y + oy - (t.k === 'hus' ? 14 : w * 0.38), w); }]);
    for (const f of z.foes) if (Math.abs(f.x - px) < 260 && Math.abs(f.y - py) < H / 2 + 60) D.push([f.y, () => { const b = Z_.foes[f.k], w = ZSIZE[f.k], s = Math.sin(z.t * (f.v / 9) + f.ph), x = f.x + ox, y = f.y + oy; if (f.k !== 'vofa') { c.fillStyle = '#0a0f2350'; c.beginPath(); c.ellipse(x, y + w * 0.1, w * 0.3, w * 0.1, 0, 0, 7); c.fill(); } const wind = f.wind > 0 ? Math.sin(z.t * 50) * 3 : 0; spr(c, zImg(f.k), x + wind, y - w * 0.36 - Math.abs(s) * 2, w, { flip: f.dir < 0, rot: s * 0.09, sx: f.hit ? 1.12 : 1, sy: f.hit ? 0.9 : 1, a: f.hit ? 0.75 : 1 }); if (b.boss) { c.fillStyle = INK; c.fillRect(x - 34, y - w * 0.92, 68, 7); c.fillStyle = '#e2432f'; c.fillRect(x - 33, y - w * 0.92 + 1, 66 * Math.max(0, f.hp / f.max), 5); } }]);
    for (const q of z.dogs) D.push([q.y, () => spr(c, wImg('hundur'), q.x + ox, q.y + oy - 9 - (q.run ? Math.abs(Math.sin(KZ.t * 14)) * 3 : 0), 40, { flip: q.dir > 0 })]);
    D.push([py, () => { const mv = Math.hypot(z.mx, z.my) > 0.1, s = mv ? Math.sin(KZ.t * 13) : 0, x = 200, y = H / 2; c.fillStyle = '#0a0f2360'; c.beginPath(); c.ellipse(x, y + 4, 13, 5, 0, 0, 7); c.fill(); c.strokeStyle = '#2c3040'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 5, y - 8); c.lineTo(x - 5 + s * 4, y + 2); c.moveTo(x + 5, y - 8); c.lineTo(x + 5 - s * 4, y + 2); c.stroke(); spr(c, heroImg(z.who), x, y - 23 - Math.abs(s) * 2, 38, { flip: z.face < 0, rot: s * 0.04, a: KZ.red > 0 && Math.sin(KZ.t * 60) > 0 ? 0.5 : 1 }); }]);
    D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
    if (z.w.fiskur && z.ring) for (let i = 0; i < z.ring.n; i++) { const a = z.spin + i / z.ring.n * 6.283; spr(c, wImg('fiskur'), 200 + Math.cos(a) * z.ring.r, H / 2 - 8 + Math.sin(a) * z.ring.r, z.evo.fiskur ? 40 : 32, { rot: a + 1.57 }); }
    for (const p of z.shots) { const x = p.x + ox, y = p.y + oy - 8; if (p.k === 'eldar') spr(c, wImg('eldar'), x, y, 26, { rot: Math.atan2(p.vy, p.vx) + 0.9 }); else spr(c, wImg(p.k), x, y, p.k === 'kaffi' ? 20 : p.r * 2, { rot: KZ.t * (p.k === 'kaffi' ? 9 : 14) }); }
    for (const b of z.bad) { const x = b.x + ox, y = b.y + oy; c.strokeStyle = INK; c.lineWidth = 2; c.fillStyle = b.note ? '#c08bf0' : '#c9b04a'; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); c.stroke(); if (b.note) { c.fillStyle = '#fff'; c.fillRect(x + 4, y - 14, 2.5, 13); c.fillRect(x + 4, y - 14, 7, 3); } }
    for (const f of KZ.fxs) { const q = f.t / 0.28, x = f.x + ox, y = f.y + oy - 8; c.globalAlpha = 1 - q; if (f.k === 'boom') { c.fillStyle = '#ffb347'; c.beginPath(); c.arc(x, y + 8, f.r * (0.5 + 0.5 * q), 0, 7); c.fill(); c.fillStyle = '#fff2b0'; c.beginPath(); c.arc(x, y + 8, f.r * 0.5 * (1 - q), 0, 7); c.fill(); } else if (f.k === 'swing') { c.strokeStyle = '#dff1ff'; c.lineWidth = 15 * (1 - q); c.beginPath(); c.arc(200, H / 2 - 4, f.r * 0.82, f.a - 1.1, f.a - 1.1 + 2.2 * Math.min(1, q * 2)); c.stroke(); } else if (f.k === 'beam') { c.save(); c.translate(200, H / 2 - 8); c.rotate(f.a); c.fillStyle = '#7de0a8'; c.fillRect(8, -f.w * (1 - q), 420, f.w * 2 * (1 - q)); c.fillStyle = '#e6fff1'; c.fillRect(8, -f.w * 0.4 * (1 - q), 420, f.w * 0.8 * (1 - q)); c.restore(); } else { c.strokeStyle = '#c08bf0'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 20 + q * 80, 0, 7); c.stroke(); } c.globalAlpha = 1; }
    c.fillStyle = '#dfe9ff'; for (let i = 0; i < 34; i++) { const x = ((hash2(i, 1) * 440 + Math.sin(KZ.t + i) * 12 - px * 0.6) % 440 + 440) % 440 - 20, y = ((hash2(i, 2) * (H + 40) + KZ.t * (28 + hash2(i, 4) * 26) - py * 0.6) % (H + 40) + H + 40) % (H + 40) - 20; c.globalAlpha = 0.35 + hash2(i, 5) * 0.4; c.fillRect(x, y, 2.4, 2.4); } c.globalAlpha = 1;
    c.drawImage(nightShade(H), 0, 0, 400, H); if (KZ.red > 0) { c.fillStyle = `rgba(226,50,40,${KZ.red * 0.7})`; c.fillRect(-300, -20, 1000, H + 40); }
    if (!Z) return;
    c.fillStyle = INK; c.fillRect(177, H / 2 + 11, 46, 7); c.fillStyle = z.hp < z.s.hp * 0.3 ? '#ff5a45' : '#7de0a8'; c.fillRect(178, H / 2 + 12, 44 * Math.max(0, z.hp / z.s.hp), 5);
    c.fillStyle = '#0a0f23c0'; c.fillRect(0, 0, 400, 16); c.fillStyle = '#46b57a'; c.fillRect(0, 0, 400 * Math.min(1, z.xp / Z_.xp(z.lvl)), 16); KZ.write(fill(L().zombi.lvl, { n: z.lvl }), 200, 9, 14, '#fff');
    [...Object.keys(z.w).map(k => [k, z.w[k], z.evo[k]]), ...Object.keys(z.it).map(k => [k, z.it[k], 0])].forEach(([k, l, e], i) => { const row = i < Object.keys(z.w).length ? 0 : 1, n = row ? i - Object.keys(z.w).length : i, x = 20 + n * 32, y = 36 + row * 32; c.fillStyle = e ? '#ffc83dd0' : row ? '#33485ecc' : '#14263acc'; c.beginPath(); c.roundRect(x - 14, y - 14, 28, 28, 7); c.fill(); spr(c, wImg(k), x, y - 1, 21); KZ.write(String(l), x + 9, y + 9, 11, '#fff'); });
    if (zJoy) { c.fillStyle = '#ffffff24'; c.beginPath(); c.arc(zJoy.x0, zJoy.y0, 46, 0, 7); c.fill(); c.strokeStyle = '#ffffff70'; c.lineWidth = 2; c.stroke(); const [a, b] = stick(); c.fillStyle = '#ffffffb0'; c.beginPath(); c.arc(zJoy.x0 + a * 38, zJoy.y0 + b * 38, 19, 0, 7); c.fill(); }
  },
  down: (x, y) => { if (Z && !Z.over) zJoy = { x0: x, y0: y, x, y }; }, move: (x, y) => { if (zJoy) { zJoy.x = x; zJoy.y = y; const dx = x - zJoy.x0, dy = y - zJoy.y0, d = Math.hypot(dx, dy); if (d > 60) { zJoy.x0 += dx / d * (d - 60); zJoy.y0 += dy / d * (d - 60); } } }, up: () => { zJoy = null; }, cancel: () => { zJoy = null; }
});
KZ.fxs = [];
function stick() { let x = 0, y = 0; if (zJoy) { x = (zJoy.x - zJoy.x0) / 38; y = (zJoy.y - zJoy.y0) / 38; if (Math.hypot(x, y) < 0.18) x = y = 0; } else { x = (zKeys.ArrowRight || zKeys.d ? 1 : 0) - (zKeys.ArrowLeft || zKeys.a ? 1 : 0); y = (zKeys.ArrowDown || zKeys.s ? 1 : 0) - (zKeys.ArrowUp || zKeys.w ? 1 : 0); } const d = Math.hypot(x, y); return d > 1 ? [x / d, y / d] : [x, y]; }
addEventListener('keydown', e => { if (here === 'zombi') { zKeys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = 1; if (e.key.startsWith('Arrow') && !$('sheet').open) e.preventDefault(); } }); addEventListener('keyup', e => { zKeys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = 0; }); addEventListener('blur', () => { zKeys = {}; zJoy = null; });
function hudZ() { if (!Z) return KZ.stat('', '', '', ''); const left = Z.endless ? Z.t : Math.max(0, Z.n.len - Z.t); KZ.stat(`${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`, fill(L().zombi.night, { n: Z.night }), num(Z.kills, 0), num(Z.coins, 0) + ' kr.'); }

/* ---- Nýtt stig ---- */
function levelZ(list) {
  const t = L().zombi, z = Z, l = list || offers(z);
  sheet(`<div class="sheet lvl"><h2>${fill(t.lvl, { n: z.lvl - z.up + 1 })}</h2><p>${t.pick}</p>${l.map(([k, type], i) => {
    const w = type === 'w' || type === 'evo', n = w ? t.weapons[k] : type === 'i' ? t.items[k] : t[k], lv = (w ? z.w[k] : z.it[k]) || 0, tag = type === 'evo' ? t.evo : type === 'x' ? '' : lv ? fill(t.toLvl, { n: lv + 1 }) : t.isNew;
    const text = type === 'evo' ? n[1] : w && lv ? `+${Math.round((Z_.grow - 1) * 100)}% ${t.dmgUp}${Z_.weapons[k].more.includes(lv + 1) ? ' · ' + t.more : ''}` : n[1], need = w && type !== 'evo' ? `<i>${fill(t.needs, { i: t.items[Z_.weapons[k].with][0] })}</i>` : '';
    return `<button class="lv ${type}" data-s="c${i}"><span class="gic">${svg('0 0 64 64', WART[k])}</span><span><b>${type === 'evo' ? n[2] : n[0]}</b><span>${text}</span>${need}</span><em>${tag}</em></button>`; }).join('')}${z.redo > 0 ? `<button class="btn wht" data-s="redo">${fill(t.redo, { n: z.redo })}</button>` : ''}</div>`,
    { ...Object.fromEntries(l.map((o, i) => ['c' + i, () => { z.need = false; choose3(z, o); (o[1] === 'evo' ? SFX.big : SFX.buy)(); if (z.need) levelZ(); }])), redo: () => { z.redo--; levelZ(); } }, true);
}

/* ---- Vistun, upphaf, skúrinn og endir ---- */
function keepZ() { if (Z && !Z.over) { const z = Z; P.zombi.run = { night: z.night, who: z.who, endless: z.endless, t: z.t, hp: z.hp, lvl: z.lvl, xp: z.xp, kills: z.kills, coins: z.coins, w: { ...z.w }, it: { ...z.it }, evo: { ...z.evo }, redo: z.redo, up: z.up, bossN: z.bossN, revived: z.revived }; } }
function resumeZ() {
  const r = P.zombi.run, z = newZombi(r.night, PERSON_WEAPON[r.who] ? r.who : 0, P.zombi.shed, S.friend), ok = (o, keys, m) => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => keys.includes(k) && v > 0).map(([k, v]) => [k, Math.min(m, Math.floor(v))]));
  z.w = ok(r.w, WKEYS, Z_.maxLevel); if (!Object.keys(z.w).length) z.w = { kaffi: 1 }; z.it = ok(r.it, IKEYS, 5); z.evo = ok(r.evo, WKEYS, 1); for (const k of ['t', 'lvl', 'xp', 'kills', 'coins', 'redo', 'up', 'bossN', 'revived']) if (Number.isFinite(r[k])) z[k] = r[k]; z.endless = !!r.endless; if (!z.endless) z.bossN = Math.min(z.bossN, z.n.bosses.length - 1);
  tuneZ(z); z.hp = Math.min(z.s.hp, r.hp); z.need = z.up > 0; beginZ(z); if (z.need) levelZ();
}
function beginZ(z) { Z = z; zJoy = null; KZ.fxs = []; KZ.parts = []; KZ.red = 0; zSave = 0; hudZ(); }
const Z_ART = svg('0 0 400 130', HUB_ART.zombi).replace('<svg', '<svg preserveAspectRatio="xMidYMax slice"');
let zNight = 0;
function introZ() {
  const t = L().zombi, p = P.zombi, r = p.run; zNight = Math.min(p.night, zNight || p.night); const own = p.own[p.who];
  gameSheet(Z_ART, t.title, `${p.best ? '' : howList(t.how)}<div class="nights znights">${Z_.nights.map((_, i) => `<button data-s="n${i + 1}" class="${i + 1 === zNight ? 'sel' : ''}" ${i + 1 > p.night ? 'disabled' : ''} aria-label="${fill(t.night, { n: i + 1 })}"><b>${i + 1}</b><i><s class="${p.won[i + 1] ? 'on' : ''}"></s></i></button>`).join('')}</div><p class="q">${fill(t.meta, { m: Z_.nights[zNight - 1].len / 60 })} · ${fill(t.have, { n: num(p.coins, 0) })}</p>
    <div class="folk" role="group" aria-label="${t.who}">${Z_.people.map((c, i) => `<button data-s="p${i}" aria-pressed="${p.who === i}" class="${p.own[i] ? '' : 'shut'}">${face(i)}<b>${personName(i).split(' ').slice(personName(i).startsWith('Kapteinn') || personName(i).startsWith('Captain') ? 1 : 0)[0]}</b><i>${p.own[i] ? t.weapons[PERSON_WEAPON[i]][0] : fill(t.cost, { n: num(c, 0) })}</i></button>`).join('')}</div>`,
    `${r ? `<button class="btn" data-s="cont">${fill(t.cont, { n: r.night, t: clock(r.t) })}</button>` : ''}<button class="btn ${r ? 'wht' : ''}" data-s="go">${t.go}</button><button class="btn wht" data-s="shed">${t.shed}<small>${t.shedSub}</small></button>${shopHome()}`,
    { go: () => { p.run = null; KZ.demo = null; beginZ(newZombi(zNight, p.who, p.shed, S.friend)); saveP(); }, cont: resumeZ, shed: () => shedZ(), shop: () => shop('zombi', introZ), ...Object.fromEntries(Z_.nights.map((_, i) => ['n' + (i + 1), () => { zNight = i + 1; introZ(); }])), ...Object.fromEntries(Z_.people.map((c, i) => ['p' + i, () => { if (p.own[i]) p.who = i; else if (p.coins >= c) { p.coins -= c; p.own[i] = 1; p.who = i; SFX.big(); saveP(); } else SFX.no(); KZ.demo = null; keepScroll(introZ); }])) });
}
function keepScroll(f) { const d = $('sheet'), a = d.scrollTop, q = d.querySelector('.folk')?.scrollLeft || 0; f(); d.scrollTop = a; const e = d.querySelector('.folk'); if (e) e.scrollLeft = q; }
const shedCost = k => Z_.shed[k].cost * (P.zombi.shed[k] + 1) ** 2;
function shedZ() {
  const t = L().zombi, p = P.zombi;
  sheet(`<div class="sheet"><h2>${t.shed}</h2><p class="q">${t.shedSub}. ${fill(t.have, { n: num(p.coins, 0) })}</p>${Object.keys(Z_.shed).map(k => { const l = p.shed[k], full = l >= Z_.shedMax, c = shedCost(k); return `<div class="good"><span class="gic">${svg('0 0 64 64', WART[k])}</span><div><b>${t.shedN[k][0]}</b><span>${t.shedN[k][1]}</span><i class="pips">${[...Array(Z_.shedMax)].map((_, i) => `<s class="${i < l ? 'on' : ''}"></s>`).join('')}</i></div><button class="btn ${full || p.coins < c ? 'off' : ''}" data-s="${k}">${full ? '✓' : num(c, 0) + ' kr.'}</button></div>`; }).join('')}<button class="btn wht" data-s="x">${L().close}</button></div>`,
    { x: introZ, ...Object.fromEntries(Object.keys(Z_.shed).map(k => [k, () => { const c = shedCost(k); if (p.shed[k] < Z_.shedMax && p.coins >= c) { p.coins -= c; p.shed[k]++; SFX.big(); saveP(); } else SFX.no(); shedZ(); }])) }, true);
}
function endZ() {
  const t = L().zombi, z = Z, p = P.zombi, won = z.over > 0, last = z.night === Z_.nights.length; let coins = Math.round(z.coins - (z.paid || 0));
  if (won) { coins += Math.round(Z_.winBonus * z.night * z.s.coins); p.won[z.night] = 1; p.night = Math.max(p.night, Math.min(Z_.nights.length, z.night + 1)); } p.coins += coins; z.paid = z.coins; p.best = Math.max(p.best, Math.floor(z.t)); p.run = null; saveP(); (won ? SFX.big : SFX.crash)(); zJoy = null;
  const cup = !won && P.espresso > 0 && !z.revived;
  setTimeout(() => here === 'zombi' && Z === z && gameSheet(Z_ART, won ? t.win : t.lose, `<p>${won ? last ? t.all : pickOne(t.winText) : pickOne(t.loseText)}</p><div class="sum">${fill(t.lasted, { t: clock(z.t) })}</div><dl>${[num(z.kills, 0), z.lvl, '+' + num(coins, 0)].map((x, i) => `<dt>${t.stats[i]}</dt><dd>${x}</dd>`).join('')}</dl>`,
    `${cup ? `<button class="btn" data-s="cup">${t.revive}<small>${P.espresso} ${L().shop.left}</small></button>` : ''}<button class="btn ${cup ? 'wht' : ''}" data-s="go">${won && !last ? fill(t.night, { n: z.night + 1 }) : L().common.again}</button>${won ? `<button class="btn wht" data-s="on">${t.endless}</button>` : ''}<button class="btn wht" data-s="shed">${t.shed}<small>${fill(t.have, { n: num(p.coins, 0) })}</small></button>${homeBtn()}`,
    { go: () => { zNight = won ? p.night : z.night; introZ(); }, shed: () => { zNight = z.night; shedZ(); }, on: () => { z.over = 0; z.endless = true; z.hp = z.s.hp; }, cup: () => { P.espresso--; saveP(); z.over = 0; z.revived = 1; z.hp = z.s.hp * 0.6; z.bad = []; z.pools = []; for (const f of z.foes) if (!Z_.foes[f.k].boss && Math.hypot(f.x - z.x, f.y - z.y) < 230) f.hp = 0; z.foes = z.foes.filter(f => f.hp > 0); z.hurtT = 1.5; KZ.puff(200, KZ.H / 2, 40, '#fff', 260); SFX.big(); } }), won ? 700 : 1000);
}
