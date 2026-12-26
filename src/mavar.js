/* ======================================================================
   10. MÁVAVAKTIN – viðmót
   ====================================================================== */
let V = null, vSel = null, vFast = 1, vNew = null, vWarn = 0; // vNew: vörn sem verið er að setja niður { k, x, y, ok }
const gullImg = k => CARS[k] ? pic('gull' + k, CARS[k], '0 -14 96 80') : pic('gull' + k, GULL[k], '0 -4 64 68'), towImg = k => pic('tow' + k, TOWER[k] || ITEM[k]), feather = () => pic('fjodur', '<path d="M8 56C14 28 34 10 56 8 54 32 38 50 16 52z" fill="#fff"/><path d="M8 56L48 16" stroke="#b9c7d1" stroke-width="3"/>');
const TOWER_KEYS = Object.keys(M.towers), openT = k => P.mavar.xp >= M.towers[k].xp;
let popAt = 0;

/* ---- Kortið er teiknað einu sinni og geymt ---- */
function mapBg(g) {
  const key = [g.map, Math.round(g.H), KV.s.toFixed(2), [0, 1, 2, 3].filter(i => SMALL_HOUSE(i).complete).length].join(); if (KV.bgKey === key) return KV.bg; KV.bgKey = key;
  const cv = KV.bg = document.createElement('canvas'), z = KV.s; cv.width = 480 * z; cv.height = (g.H + 80) * z; const c = cv.getContext('2d'); c.scale(z, z); c.translate(40, 40);
  const id = MAPS[g.map].id, line = (w, col, dash) => { c.beginPath(); g.path.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
  const R = (i, n) => ((Math.sin(i * 91.7 + n * 13.3) * 43758.5) % 1 + 1) % 1; c.lineJoin = 'round'; c.lineCap = 'round';
  if (id === 'bryggja') {
    c.fillStyle = '#59b7c9'; c.fillRect(-40, -40, 480, g.H + 80); c.strokeStyle = '#8fd3df'; c.lineWidth = 3; for (let i = 0; i < 46; i++) { const x = R(i, 1) * 420 - 20, y = R(i, 2) * (g.H + 40) - 10; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 6, x + 16, y); c.stroke(); }
    c.lineCap = 'butt'; c.save(); c.translate(0, 7); line(44, '#2d7f93'); c.restore(); line(44, '#94693c'); line(37, '#d9b07a'); line(37, '#b98d57', [2.5, 12]);
  } else if (id === 'gata') {
    c.fillStyle = '#7bb765'; c.fillRect(-40, -40, 480, g.H + 80); for (let i = 0; i < 70; i++) { c.fillStyle = i % 3 ? '#6aa656' : '#ffe98a'; c.beginPath(); c.arc(R(i, 3) * 400, R(i, 4) * g.H, i % 3 ? 5 : 2, 0, 7); c.fill(); }
    line(50, '#d8dcd6'); line(40, '#5c6670'); line(2.5, '#ffe08a', [12, 12]);
  } else {
    c.fillStyle = '#eaf2f6'; c.fillRect(-40, -40, 480, g.H + 80); for (let i = 0; i < 34; i++) { c.fillStyle = i % 2 ? '#d5e3eb' : '#fff'; c.beginPath(); c.ellipse(R(i, 5) * 400, R(i, 6) * g.H, 24 + R(i, 7) * 22, 9, 0, 0, 7); c.fill(); }
    line(46, '#b9cbd6'); line(38, '#8a7a6c'); c.save(); c.translate(-8, 0); line(3, '#6d5f53', [16, 7]); c.restore(); c.save(); c.translate(8, 0); line(3, '#6d5f53', [16, 7]); c.restore();
  }
  g.blocks.forEach(([x, y, r], i) => { if (id === 'fjall') { c.fillStyle = '#4b7a86'; c.beginPath(); c.ellipse(x, y + 4, r + 4, r * 0.7, 0, 0, 7); c.fill(); c.fillStyle = '#7fd3e0'; c.beginPath(); c.ellipse(x, y + 1, r, r * 0.58, 0, 0, 7); c.fill(); c.fillStyle = '#d6f5f8'; c.beginPath(); c.ellipse(x - 4, y - 2, r * 0.45, r * 0.2, 0, 0, 7); c.fill(); } else PX = KV.s, spr(c, SMALL_HOUSE(i), x, y - 4, r * 2.3); });
  return cv;
}
function SMALL_HOUSE(i = 0) { const h = [0, 36, 26, ['#e2432f', '#ffc83d', '#2f7fb8', '#f4f1ea'][i % 4], ['#2c4f7c', '#1d3859', '#8e2a1d', '#c23423'][i % 4], 1]; return pic('hus' + i % 4, houseSvg(h, i).replaceAll('var(--lit)', '#ffe08a'), `-5 ${GROUND - 48} 46 50`); }

const KV = kit('mavar', {
  enter: () => { V = null; vSel = vNew = null; KV.bgKey = ''; barV(); introV(); }, live: () => V && !V.over && (V.wave > 0 || V.towers.length),
  leave: () => { keepV(); vNew = null; }, quit: keepV,
  resize: H => { if (!V) return; const q = H / V.H, l0 = V.len; V.towers.forEach(t => t.y *= q); V.items.forEach(t => t.y *= q); setPath(V, H); V.foes.forEach(f => f.d *= V.len / l0); tuneAll(V); },
  step(dt) {
    if (!V || V.over) return; const xp0 = V.chased; for (let i = 0; i < vFast; i++) stepMavar(V, dt); let bar = false;
    if (V.chased !== xp0) { const was = TOWER_KEYS.filter(openT); P.mavar.xp += V.chased - xp0; for (const k of TOWER_KEYS) if (openT(k) && !was.includes(k)) { KV.say(fill(L().mavar.newTower, { t: L().mavar.towers[k][0] })); SFX.big(); KV.strip = ''; bar = true; } }
    for (const f of V.fx) {
      if (f.k === 'pop') {
        if (KV.parts.length < 160) { for (let i = 0; i < (f.big ? 16 : 2); i++) KV.fly({ img: feather(), w: 9 + Math.random() * 7, x: f.x, y: f.y - 8, vx: rnd(-80, 80), vy: rnd(-110, -20), g: 190, vr: rnd(-6, 6), life: 0.6 }); if (f.gull === 'ungi') KV.fly({ img: gullImg('ungi'), w: 24, x: f.x, y: f.y - 8, vx: rnd(-110, 110), vy: -230, g: -160, life: 0.6, flip: Math.random() < 0.5 }); }
        if (f.big) { KV.shake = 1; noise(0.5, 0.4); } else if (KV.t - popAt > 0.045) { popAt = KV.t; tone(620 + Math.random() * 420, 0.045, { v: 0.045, to: 380 }); }
      } else if (f.k === 'steal') { KV.shake = Math.min(1, 0.3 + f.n / 20); KV.text(V.path.at(-1)[0], V.path.at(-1)[1] - 50, '−' + f.n, '#ff7a66', 26); SFX.no(); } else if (f.k === 'splash') { KV.rings.push({ ...f, t: 0, col: f.t === 'eldar' ? '#ffb347' : '#e2f7fd', full: 1 }); if (f.t === 'eldar') { KV.puff(f.x, f.y, 9, pickOne(['#ffc83d', '#ff7fb0', '#7de0a8', '#e2432f']), 130); noise(0.25, 0.12); } }
      else if (f.k === 'horn') { KV.rings.push({ ...f, t: 0, col: '#ffe08a' }); tone(110, 0.3, { type: 'sawtooth', v: 0.03, to: 100 }); } else if (f.k === 'swipe') KV.rings.push({ ...f, t: 0, claw: 1, tw: f.t });
      else if (f.k === 'clear') { SFX.coin(); KV.text(200, V.H * 0.45, '+' + f.inc + ' kr.' + (f.dogs ? ' · +' + f.dogs + ' ' + L().mavar.dogs : ''), '#ffc83d', 22); bar = true; keepV(); KV.wait = 1; }
    }
    V.fx = []; for (const r of KV.rings) r.t += dt; KV.rings = KV.rings.filter(r => r.t < 0.32); if (KV.rings.length > 40) KV.rings.splice(0, KV.rings.length - 40);
    if (P.mavar.auto && !V.busy && V.wave && !V.over && !vNew && (KV.wait -= dt) <= 0) callWave();
    if (bar) barV(); hudV(); if (V.over) endV();
  },
  draw(c, H) {
    const g = V || (KV.demo?.H === H && KV.demo.map === P.mavar.map ? KV.demo : KV.demo = newMavar(H, 0, P.mavar.map)); c.fillStyle = ['#59b7c9', '#7bb765', '#eaf2f6'][g.map]; c.fillRect(-300, -400, 1000, H + 500); c.drawImage(mapBg(g), -40, -40, 480, H + 80);
    for (const i of g.items) { spr(c, towImg(i.k), i.x, i.y, 40, { a: 0.55 + 0.45 * i.left / M.items[i.k].hits }); }
    const [cx, cy] = g.path.at(-1); spr(c, pic('cart', BIZ_ART[0]), cx, cy, 78);
    const ring = (x, y, r, ok) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = ok ? '#ffffff42' : '#e2432f55'; c.fill(); c.strokeStyle = ok ? '#fff' : '#e2432f'; c.lineWidth = 2; c.stroke(); };
    if (vSel) ring(vSel.x, vSel.y, vSel.f.range, true);
    for (const f of [...g.foes].sort((a, b) => a.y - b.y)) {
      const w = GULL_SIZE[f.k], big = M.gulls[f.k].big, b = f.stun > 0 ? 0 : Math.sin(f.d * 0.3 + f.ph), y = f.y - w * (big ? 0.22 : 0.32); if (f.slow) { c.fillStyle = '#7db4ff80'; c.beginPath(); c.ellipse(f.x, f.y + 5, w * 0.36, 6, 0, 0, 7); c.fill(); }
      if (f.fog) { c.fillStyle = '#ffffffa0'; c.beginPath(); c.arc(f.x - 7, y + 4, 10, 0, 7); c.arc(f.x + 7, y, 12, 0, 7); c.fill(); }
      spr(c, gullImg(f.k), f.x, y - Math.abs(b) * (big ? 0.8 : 2), w, { flip: f.dir < 0, rot: b * (big ? 0.012 : 0.09), sx: f.hit && !big ? 1.12 : 1, sy: f.hit ? 0.94 : 1, a: f.fog ? 0.5 : 1 });
      if (big) { c.fillStyle = INK; c.fillRect(f.x - 26, y - w * 0.46, 52, 6); c.fillStyle = '#ffc83d'; c.fillRect(f.x - 25, y - w * 0.46 + 1, 50 * Math.max(0, f.hp / f.max), 4); }
    }
    for (const t of [...g.towers].sort((a, b) => a.y - b.y)) { const q = t.a / 0.16, l = t.up[0] + t.up[1]; c.fillStyle = '#14263a30'; c.beginPath(); c.ellipse(t.x, t.y + 11, 17, 6, 0, 0, 7); c.fill(); spr(c, towImg(t.k), t.x, t.y - 7, 40 + l * 1.6 + (t.k === 'jola' ? 8 : 0), { flip: t.dir < 0, sx: 1 + q * 0.12, sy: 1 - q * 0.1 }); for (let p = 0; p < 2; p++) for (let i = 0; i < t.up[p]; i++) { c.fillStyle = p ? '#ff7fb0' : '#ffc83d'; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(t.x + (p ? 1 : -1) * (6 + i * 7), t.y + 15, 3, 0, 7); c.fill(); c.stroke(); } }
    for (const s of g.shots) { const a = Math.atan2(s.vy, s.vx); if (s.k === 'amma') { c.fillStyle = '#e8b765'; c.strokeStyle = '#9b6a24'; c.lineWidth = 2; c.beginPath(); c.ellipse(s.x, s.y, 9, 5, KV.t * 14, 0, 7); c.fill(); c.stroke(); } else if (s.k === 'nikka') { c.fillStyle = INK; c.beginPath(); c.ellipse(s.x, s.y, 4.5, 3.5, -0.4, 0, 7); c.fill(); c.fillRect(s.x + 3, s.y - 11, 2, 11); c.fillRect(s.x + 3, s.y - 11, 6, 3); } else if (s.k === 'eldar') { c.save(); c.translate(s.x, s.y); c.rotate(a); c.fillStyle = '#ffc83d'; c.beginPath(); c.moveTo(-9, -3); c.lineTo(-19 - Math.random() * 7, 0); c.lineTo(-9, 3); c.fill(); c.fillStyle = '#e2432f'; c.fillRect(-9, -4, 14, 8); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(5, -4); c.lineTo(12, 0); c.lineTo(5, 4); c.fill(); c.restore(); } else { c.fillStyle = s.k === 'krakki' ? '#fff' : '#c9edf7'; c.strokeStyle = '#7fa4b8'; c.lineWidth = 1.2; c.beginPath(); c.arc(s.x, s.y, s.k === 'krakki' ? 5 : 6.5, 0, 7); c.fill(); c.stroke(); } }
    for (const r of KV.rings) { const q = r.t / 0.32; c.globalAlpha = 1 - q; if (r.claw) { c.save(); c.translate(r.tx, r.ty - 8); c.rotate(r.tx > r.x ? 0.5 : -0.5); c.strokeStyle = r.tw === 'viti' ? '#ffe98a' : '#fff'; c.lineWidth = 3; for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(i * 7, -13 + q * 8); c.lineTo(i * 7, 13); c.stroke(); } c.restore(); } else { c.beginPath(); c.arc(r.x, r.y, (r.full ? 0.5 : 0.25) * r.r + r.r * (r.full ? 0.5 : 0.75) * q, 0, 7); if (r.full) { c.fillStyle = r.col; c.globalAlpha *= 0.6; c.fill(); } else { c.strokeStyle = r.col; c.lineWidth = 5; c.stroke(); } } c.globalAlpha = 1; }
    if (vNew?.x != null) { const it = isItem(vNew.k); ring(vNew.x, vNew.y, it ? 16 : statOf({ k: vNew.k, up: [0, 0] }).range, vNew.ok); spr(c, towImg(vNew.k), vNew.x, vNew.y - (it ? 0 : 7), 42, { a: vNew.ok ? 1 : 0.6 }); }
  },
  down(x, y, e) {
    if (!V || V.over) return; if (vNew) { vNew.drag = true; return ghost(x, y, e); }
    let b = null, d = 26; V.towers.forEach(t => { const q = Math.hypot(t.x - x, t.y - 5 - y); if (q < d) { d = q; b = t; } }); if (b !== vSel) { vSel = b; if (b) SFX.tap(); barV(); }
  },
  move: (x, y, e) => { if (vNew && (vNew.drag || e.pointerType === 'mouse')) ghost(x, y, e); }, up: () => { if (vNew?.drag) dropV(); }, cancel: () => { if (vNew) { vNew.drag = false; vNew.x = null; } }
});
KV.rings = []; KV.wait = 1;
function ghost(x, y, e) { const up = e.pointerType === 'touch' ? 46 : 0; vNew.x = x; vNew.y = y - up; vNew.ok = canPlace(V, vNew.k, vNew.x, vNew.y); }
function dropV() {
  const n = vNew; n.drag = false; if (n.x == null) return; if (!n.ok) { SFX.no(); KV.text(n.x, n.y, L().mavar[isItem(n.k) ? 'onPath' : 'cant'], '#ff9a8a', 17); n.x = null; return; }
  const t = putDown(V, n.k, n.x, n.y); if (!t) { SFX.no(); vNew = null; return barV(); } SFX.buy(); KV.puff(n.x, n.y, 8, '#fff', 70); if (!isItem(n.k)) vSel = null; vNew = isItem(n.k) && V.money >= priceOf(V, n.k) ? { k: n.k } : null; if (!V.busy) keepV(); barV();
}
// Draga beint úr kaupröndinni og út á kortið
KV.bar.addEventListener('pointerdown', e => { const b = e.target.closest('[data-t]'); if (b && !b.classList.contains('locked') && V && !V.over) KV.pull = { k: b.dataset.t, id: e.pointerId, y: e.clientY }; });
addEventListener('pointermove', e => { const q = KV.pull; if (!q || e.pointerId !== q.id || here !== 'mavar' || !V) return; if (!q.on) { if (q.y - e.clientY < 14) return; if (V.money < priceOf(V, q.k)) { KV.pull = null; return SFX.no(); } q.on = true; vNew = { k: q.k, drag: true }; vSel = null; barV(); } ghost(...KV.pos(e), e); });
addEventListener('pointerup', e => { const q = KV.pull; KV.pull = null; if (q?.on && vNew) { KV.pulled = Date.now(); if (e.clientY < KV.bar.getBoundingClientRect().top) dropV(); else { vNew = null; barV(); } } });
addEventListener('pointercancel', () => { if (KV.pull?.on) { vNew = null; barV(); } KV.pull = null; });

const effects = u => { const e = L().mavar.eff, pct = x => '+' + Math.round((x - 1) * 100) + '%', o = []; for (const k in u) if (k !== 'c') o.push(k === 'rate' || k === 'range' ? `${pct(u[k])} ${e[k]}` : ['dmg', 'pierce', 'n', 'dogs'].includes(k) ? `+${u[k]} ${e[k]}` : k === 'income' ? `+${u[k]} kr. ${e[k]}` : e[k]); return o.join(' · '); };
function hudV() { if (V) KV.stat(kr(V.money), `${L().hub.wave} ${V.wave}${V.endless ? '' : ' ' + L().hub.of + ' ' + V.last}`, String(V.lives), L().mavar.dogs); else KV.stat('', '', '', ''); affordV(); }
function affordV() { if (!V) return; KV.bar.querySelectorAll('[data-p]').forEach(b => cls(b, 'off', V.money < +b.dataset.p)); const p = KV.bar.querySelector('.pops'); if (p && vSel) set(p, `${num(vSel.pops, 0)} ${L().mavar.pops}`); }
function barV() {
  const t = L().mavar, bar = KV.bar; if (!V) { bar.innerHTML = ''; return hudV(); } const old = bar.querySelector('.strip')?.scrollLeft ?? KV.scroll ?? 0; KV.scroll = old;
  let top; if (vSel && !V.towers.includes(vSel)) vSel = null;
  if (vNew) { const it = isItem(vNew.k), n = it ? t.items[vNew.k] : t.towers[vNew.k]; top = `<div class="held"><span>${svg('0 0 64 64', TOWER[vNew.k] || ITEM[vNew.k])}</span><div><b>${n[0]}</b><small>${n[1]}. ${it ? t.onPath : t.place}.</small></div><button class="btn wht" data-v="cancel">${t.cancel}</button></div>`; }
  else if (vSel) { const s = vSel, n = t.towers[s.k]; top = `<div class="pick2"><div class="who2"><b>${n[0]}</b><span class="pops"></span>${s.s.type === 'shop' || s.s.type === 'pulse' || s.s.type === 'ring' ? '<i></i>' : `<button data-v="aim">${t.aimT}<b>${t.aim[s.aim]}</b></button>`}<button data-v="sell">${t.sell}<b>+${num(sellFor(s), 0)}</b></button></div>${[0, 1].map(p => { const u = upNext(V, s, p), l = s.up[p], pips = `<i class="pips">${[0, 1, 2].map(i => `<s class="${i < l ? 'on' : ''}"></s>`).join('')}</i>`; return `<button class="upb p${p}" data-v="up${p}" ${u ? `data-p="${u.c}"` : 'disabled'}><span class="uph">${pips}${u ? `<em>${num(u.c, 0)} kr.</em>` : ''}</span><b>${n[2][p][Math.min(2, l)]}</b><small>${u ? effects(u) : l >= 3 ? t.full : t.shut}</small></button>`; }).join('')}</div>`; }
  else top = `<div class="strip">${[...TOWER_KEYS, ...Object.keys(M.items)].map(k => { const it = isItem(k), op = it || openT(k), n = (it ? t.items : t.towers)[k]; return `<button data-t="${k}" class="${op ? '' : 'locked'}" ${op ? `data-p="${priceOf(V, k)}"` : ''} aria-label="${n[0]}">${svg('0 0 64 64', TOWER[k] || ITEM[k])}<b>${op ? n[0].split(' ')[0] : '?'}</b><i>${op ? num(priceOf(V, k), 0) : num(M.towers[k].xp, 0)}</i></button>`; }).join('')}</div>`;
  bar.innerHTML = `${top}<div class="wrow"><button class="btn ${V.busy ? 'off' : 'red'}" data-v="wave">${fill(V.busy ? t.busy : t.wave, { n: V.wave + (V.busy ? 0 : 1) })}</button><button class="btn ${P.mavar.auto ? '' : 'wht'}" data-v="auto" aria-pressed="${!!P.mavar.auto}">${t.auto}</button><button class="btn wht" data-v="fast">×${vFast}</button></div>`;
  const st = bar.querySelector('.strip'); if (st) st.scrollLeft = KV.scroll; hudV();
}
function callWave() { if (!startWave(V)) return SFX.no(); const n = L().mavar.news[V.wave]; if (n) KV.say(n); SFX.event(); vSel = null; barV(); }
KV.bar.addEventListener('click', e => {
  const b = e.target.closest('[data-v],[data-t]'); if (!b || !V || V.over || Date.now() - (KV.pulled || 0) < 80) return; const t = L().mavar;
  if (b.dataset.t) { const k = b.dataset.t; if (!isItem(k) && !openT(k)) { SFX.no(); return KV.say(fill(t.nextAt, { t: t.towers[k][0], n: num(M.towers[k].xp - P.mavar.xp, 0) })); } if (V.money < priceOf(V, k)) { SFX.no(); return KV.say(t.poor); } vNew = { k }; SFX.tap(); return barV(); }
  const a = b.dataset.v; let ok = true;
  if (a === 'cancel') vNew = null; else if (a === 'wave') return callWave(); else if (a === 'auto') P.mavar.auto = P.mavar.auto ? 0 : 1; else if (a === 'fast') vFast = vFast % 3 + 1; else if (a === 'aim') vSel.aim = (vSel.aim + 1) % 3; else if (a === 'sell') { sellTower(V, vSel); vSel = null; } else ok = upTower(V, vSel, +a[2]);
  ok ? (a[0] === 'u' ? SFX.big : SFX.tap)() : SFX.no(); if (!V.busy) keepV(); barV();
});

/* ---- Vistun milli bylgna, upphaf og endir ---- */
function keepV() {
  if (V && !V.over && !V.busy && (V.wave || V.towers.length)) P.mavar.run = { map: V.map, diff: V.diff, wave: V.wave, money: V.money, lives: V.lives, endless: V.endless, towers: V.towers.map(t => [t.k, t.x, t.y / V.k, t.up[0], t.up[1], t.aim, t.spent, t.pops]), items: V.items.map(i => [i.k, i.x, i.y / V.k, i.left]) }; saveP();
}
function resumeV() {
  const r = P.mavar.run; V = newMavar(KV.H, S.friend, MAPS[r.map] ? r.map : 0, M.diff[r.diff] ? r.diff : 1); Object.assign(V, { wave: r.wave, money: r.money, lives: r.lives, endless: !!r.endless || r.wave >= V.last });
  for (const x of r.towers) if (Array.isArray(x) && M.towers[x[0]] && Number.isFinite(x[1] + x[2])) V.towers.push({ k: x[0], x: x[1], y: x[2] * V.k, up: [Math.min(3, x[3] | 0), Math.min(3, x[4] | 0)], aim: x[5] % 3 || 0, spent: +x[6] || 0, pops: +x[7] || 0, cd: 0.2, a: 0 });
  for (const x of r.items || []) if (Array.isArray(x) && M.items[x[0]] && x[3] > 0) V.items.push({ k: x[0], x: x[1], y: x[2] * V.k, left: x[3], seen: new Set() }); tuneAll(V); vSel = vNew = null; KV.rings = []; barV();
}
const V_ART = artOf('mavar'); function freshV() { P.mavar.run = null; V = newMavar(KV.H, S.friend, P.mavar.map, P.mavar.diff); vSel = vNew = null; KV.rings = []; KV.scroll = 0; barV(); }
function mapThumb(i) { const m = MAPS[i], bg = ['#59b7c9', '#7bb765', '#eaf2f6'][i], ro = [['#94693c', '#d9b07a'], ['#d8dcd6', '#5c6670'], ['#b9cbd6', '#8a7a6c']][i], d = 'M' + m.path.map(p => p.join(' ')).join('L'); return svg('0 0 400 640', `<path d="M-600 0h1600v640H-600z" fill="${bg}"/><path d="${d}" stroke="${ro[0]}" stroke-width="56" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${ro[1]}" stroke-width="42" fill="none" stroke-linejoin="round"/><circle cx="${m.path.at(-1)[0]}" cy="${m.path.at(-1)[1]}" r="34" fill="#e2432f" stroke="#fff" stroke-width="8"/>`); }
function introV() {
  const t = L().mavar, p = P.mavar, r = p.run, d = M.diff[p.diff], nx = TOWER_KEYS.find(k => !openT(k));
  gameSheet(V_ART, t.title, `${p.xp ? '' : howList(t.how)}<div class="maps" role="group" aria-label="${t.chooseMap}">${MAPS.map((m, i) => `<button data-s="m${i}" aria-pressed="${p.map === i}">${mapThumb(i)}<b>${t.maps[m.id][0]}</b><i>${[0, 1, 2].map(q => `<s class="${p.done[m.id + q] ? 'on' : ''}"></s>`).join('')}</i></button>`).join('')}</div>
    <div class="seg" role="group" aria-label="${t.chooseDiff}">${t.diff.map((x, i) => `<button data-s="d${i}" aria-pressed="${p.diff === i}">${x}</button>`).join('')}</div><p class="q">${t.maps[MAPS[p.map].id][1]} · ${fill(t.meta, { w: d.waves, l: d.lives })}<br>${nx ? fill(t.nextAt, { t: t.towers[nx][0], n: num(M.towers[nx].xp - p.xp, 0) }) : t.allOpen}</p>`,
    `${r ? `<button class="btn" data-s="cont">${fill(t.cont, { m: t.maps[MAPS[r.map]?.id || 'bryggja'][0], n: r.wave + 1 })}</button>` : ''}<button class="btn ${r ? 'wht' : ''}" data-s="go">${t.fresh}</button>${shopHome()}`,
    { go: freshV, cont: resumeV, shop: () => shop('mavar', introV), ...Object.fromEntries([0, 1, 2].flatMap(i => [['m' + i, () => { p.map = i; introV(); }], ['d' + i, () => { p.diff = i; introV(); }]])) });
}
function endV() {
  const t = L().mavar, won = V.over > 0, p = P.mavar, v = V, n = won ? V.wave : V.wave - 1; p.best = Math.max(p.best, n); if (won) { p.won++; p.done[MAPS[V.map].id + V.diff] = 1; } p.run = null; saveP(); (won ? SFX.big : SFX.crash)(); vSel = vNew = null; if (won) for (let i = 0; i < 6; i++) KV.puff(50 + i * 60, V.H * 0.4, 9, pickOne(['#ffc83d', '#ff7fb0', '#7de0a8', '#fff']), 180);
  const more = () => { V.over = 0; vNew = null; }, crate = !won && P.crates > 0;
  setTimeout(() => here === 'mavar' && V === v && gameSheet(V_ART, won ? t.win : t.lose, `<p>${won ? t.winText : t.loseText}</p><div class="sum">${fill(t.reached, { n })}</div><p class="q">${num(v.chased, 0)} ${t.pops} · ${L().common.best}: ${p.best}</p>`,
    `${won ? `<button class="btn" data-s="on">${t.endless}</button>` : crate ? `<button class="btn" data-s="crate">${fill(t.crate, { n: M.crate })}<small>${fill(t.left, { n: P.crates })}</small></button>` : ''}<button class="btn ${won || crate ? 'wht' : ''}" data-s="go">${t.fresh}</button>${homeBtn()}`,
    { go: introV, on: () => { more(); V.endless = true; keepV(); barV(); }, crate: () => { P.crates--; more(); V.lives = M.crate; V.foes = V.foes.filter(f => f.d < V.len * 0.6); saveP(); barV(); } }), 800);
}
