/* ---- Zombívaktin: reglur ---- */
const Z_ = CFG.zombi, WKEYS = Object.keys(Z_.weapons), IKEYS = Object.keys(Z_.items);
const PERSON_WEAPON = ['kaffi', 'ljos', 'snudur', 'skofla', 'salt', 'fiskur', 'eldar', 'hundur']; // upphafsvopn, sama röð og stjórarnir í Útrásinni
// Bærinn er endalaus: hver reitur á 180 × 180 svæði fær hús, tré, bíl eða ekkert eftir föstu mynstri
const CELL = 180, hash2 = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const onRoad = (x, y) => { const m = v => ((v % 720) + 720) % 720; return Math.abs(m(x) - 360) < 46 || Math.abs(m(y) - 360) < 46; };
function thingAt(cx, cy) { const h = hash2(cx, cy); if (h > 0.62 || (Math.abs(cx) < 1 && Math.abs(cy) < 1)) return null; const x = (cx + 0.25 + hash2(cx + 91, cy) * 0.5) * CELL, y = (cy + 0.25 + hash2(cx, cy + 57) * 0.5) * CELL; if (onRoad(x, y)) return h < 0.3 ? { k: 'ljosastaur', x, y, r: 5 } : null; return h < 0.2 ? { k: 'hus', i: Math.floor(h * 20) % 4, x, y, r: 30 } : h < 0.42 ? { k: 'tre', x, y, r: 9 } : h < 0.52 ? { k: 'snjokarl', x, y, r: 11 } : { k: 'steinn', x, y, r: 12 }; }
const things = new Map();
function nearThings(x, y, d = 1) { const out = [], a = Math.floor(x / CELL), b = Math.floor(y / CELL); for (let i = a - d; i <= a + d; i++) for (let j = b - d; j <= b + d; j++) { const k = i + ',' + j; if (!things.has(k)) { if (things.size > 3000) things.clear(); things.set(k, thingAt(i, j)); } const t = things.get(k); if (t) out.push(t); } return out; }
const flat = new Map();
function pushOut(o, r) { const a = Math.floor(o.x / CELL), b = Math.floor(o.y / CELL); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const k = i * 65536 + j; let t = flat.get(k); if (t === undefined) { if (flat.size > 4000) flat.clear(); flat.set(k, t = thingAt(i, j)); } if (!t) continue; const dx = o.x - t.x, dy = o.y - t.y, m = t.r + r, d = dx * dx + dy * dy; if (d < m * m) { const l = Math.sqrt(d) || 1; o.x = t.x + dx / l * m; o.y = t.y + dy / l * m; } } }

function newZombi(night, who, shed = {}, friend = 0) {
  const n = Z_.nights[night - 1], z = { night, who, n, endless: false, t: 0, x: 0, y: 40, fx: [], foes: [], shots: [], bad: [], gems: [], dogs: [], pools: [], w: {}, it: {}, evo: {}, cd: {}, lvl: 1, xp: 0, kills: 0, coins: 0, redo: 1 + (friend ? Z_.friend.redo : 0), coinMul: friend ? Z_.friend.coins : 1, up: 0, acc: 0, rush: 5, bossN: 0, hurtT: 0, face: 1, mx: 0, my: 0, aim: 0, spin: 0, over: 0, shed, revived: 0 };
  z.w[PERSON_WEAPON[who]] = 1; tuneZ(z); z.hp = z.s.hp; return z;
}
function tuneZ(z) {
  const i = k => z.it[k] || 0, I = Z_.items, h = k => (z.shed[k] || 0) * Z_.shed[k].add;
  z.s = { hp: Z_.hp + h('hp') + i('lysi') * I.lysi.hp, regen: i('lysi') * I.lysi.regen, speed: Z_.speed * (1 + h('speed') + i('skor') * I.skor.speed), cd: Math.max(0.35, 1 - h('cd') - i('brusi') * I.brusi.cd), dmg: 1 + h('dmg') + i('throska') * I.throska.dmg, area: 1 + i('gler') * I.gler.area, armor: i('peysa') * I.peysa.armor, reach: Z_.reach * (1 + i('vettir') * I.vettir.reach), coins: (1 + h('coins') + i('lotto') * I.lotto.coins) * z.coinMul, luck: i('lotto') * I.lotto.luck };
}
function wStat(z, k) { const b = Z_.weapons[k], l = z.w[k], e = z.evo[k] ? Z_.evolve : { dmg: 1, cd: 1, area: 1, n: 0 }; return { ...b, dmg: b.dmg * Z_.grow ** (l - 1) * z.s.dmg * e.dmg, cd: b.cd * z.s.cd * e.cd, area: b.area * (1 + (l - 1) * 0.045) * z.s.area * e.area, n: b.n + b.more.filter(m => l >= m).length + e.n, pierce: (b.pierce || 0) + Math.floor(l / 3) + (e.n ? 2 : 0) }; }

/* Val á nýju stigi: þrír kostir */
function offers(z) {
  const p = [], nw = Object.keys(z.w).length, ni = Object.keys(z.it).length;
  for (const k of WKEYS) { const l = z.w[k]; if (l === Z_.maxLevel && !z.evo[k] && z.it[Z_.weapons[k].with]) p.push([k, 'evo', 9]); else if (l && l < Z_.maxLevel) p.push([k, 'w', 3]); else if (!l && nw < Z_.slots) p.push([k, 'w', nw < 3 ? 2.6 : 1.4]); }
  for (const k of IKEYS) { const l = z.it[k]; if (l ? l < 5 : ni < Z_.slots) p.push([k, 'i', l ? 2 : 1.3]); }
  const out = []; while (out.length < 3 && p.length) { let x = Math.random() * p.reduce((a, b) => a + b[2], 0), i = 0; while ((x -= p[i][2]) > 0 && i < p.length - 1) i++; out.push(p.splice(i, 1)[0].slice(0, 2)); }
  while (out.length < 3) out.push(out.some(o => o[0] === 'pylsa') ? ['kronur', 'x'] : ['pylsa', 'x']); return out;
}
function choose3(z, [k, type]) {
  if (type === 'w') { z.w[k] = (z.w[k] || 0) + 1; } else if (type === 'evo') z.evo[k] = 1; else if (type === 'i') { const h = z.s.hp; z.it[k] = (z.it[k] || 0) + 1; tuneZ(z); z.hp += Math.max(0, z.s.hp - h); } else if (k === 'pylsa') z.hp = Math.min(z.s.hp, z.hp + z.s.hp * 0.35); else z.coins += 20;
  tuneZ(z); z.up--; if (z.up > 0) z.need = true;
}

function addFoe(z, k, x, y) { const b = Z_.foes[k], min = z.t / 60, hp = b.hp * z.n.hp * (b.boss ? 1 + min * 0.1 : 1 + min * Z_.spawn.hpPerMin); const f = { k, x, y, hp, max: hp, v: b.v * z.n.v * (b.boss ? 1 : rnd(0.88, 1.14)), r: b.r, dmg: b.dmg * (1 + (z.n.hp - 1) * 0.35), hit: 0, slow: 0, kx: 0, ky: 0, cd: b.shoot || b.call || b.ring || b.dash || 0, cd2: b.dash || 0, ph: Math.random() * 6, last: {} }; z.foes.push(f); return f; }
function ringSpot(z, d = 0) { const a = Math.random() * 6.283, R = 300 + d; return [z.x + Math.cos(a) * R * 0.86, z.y + Math.sin(a) * R * 1.35]; }
const frac = z => z.endless ? 1 : Math.min(1, z.t / z.n.len);
function pickFoe(z) { const f = frac(z), l = Object.entries(Z_.foes).filter(([, b]) => !b.boss && b.from <= f); let x = Math.random() * l.reduce((a, [, b]) => a + b.w, 0); for (const [k, b] of l) if ((x -= b.w) <= 0) return k; return 'gestur'; }
function harm(z, f, d, px = 0, py = 0) {
  if (f.hp <= 0) return; f.hp -= d; f.hit = 0.1; const m = Z_.foes[f.k].boss ? 0.1 : 1; f.kx += px * m; f.ky += py * m; if (f.hp > 0) return;
  const b = Z_.foes[f.k]; z.kills++; z.fx.push({ k: 'down', foe: f.k, x: f.x, y: f.y, boss: b.boss });
  z.gems.push({ x: f.x, y: f.y, v: b.xp, k: 'xp' }); if (b.boss) { for (let i = 0; i < 6; i++) z.gems.push({ x: f.x + rnd(-30, 30), y: f.y + rnd(-30, 30), v: Z_.coinBoss / 6, k: 'kr' }); z.gems.push({ x: f.x, y: f.y + 16, v: 30, k: 'pylsa' }); if (f.last_) z.over = 1; }
  else if (Math.random() < Z_.coin) z.gems.push({ x: f.x + 8, y: f.y, v: 1, k: 'kr' }); else if (Math.random() < 0.006 + z.s.luck * 0.006) z.gems.push({ x: f.x - 8, y: f.y, v: 18, k: 'pylsa' });
  if (b.gas) z.pools.push({ x: f.x, y: f.y, r: b.gas, t: 3.2 });
}
function wound(z, d) { if (z.over) return; d = Math.max(1, d - z.s.armor); z.hp -= d; z.fx.push({ k: 'ouch', d }); if (z.hp <= 0) { z.hp = 0; z.over = -1; } }

const near = (z, n, R = 330) => { const l = []; for (const f of z.foes) { const d = (f.x - z.x) ** 2 + (f.y - z.y) ** 2; if (d < R * R && f.hp > 0) l.push([d, f]); } return l.sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]); };
function fire(z, k, s) {
  if (k === 'kaffi') { const t = near(z, s.n); if (!t.length) return 0; for (let i = 0; i < s.n; i++) { const f = t[i % t.length], a = Math.atan2(f.y - z.y, f.x - z.x) + (i >= t.length ? rnd(-0.3, 0.3) : 0); z.shots.push({ k, x: z.x, y: z.y, vx: Math.cos(a) * s.v, vy: Math.sin(a) * s.v, t: 1.05, r: s.area, dmg: s.dmg, left: s.pierce, seen: new Set() }); } }
  else if (k === 'skofla') { const f = near(z, 1, 150)[0]; if (!f) return 0; const a0 = Math.atan2(f.y - z.y, f.x - z.x); for (let i = 0; i < s.n; i++) { const a = a0 + i * 6.283 / s.n; z.fx.push({ k: 'swing', x: z.x, y: z.y, a, r: s.area }); for (const e of z.foes) { const dx = e.x - z.x, dy = e.y - z.y, d = Math.hypot(dx, dy); if (d < s.area + e.r) { let q = Math.atan2(dy, dx) - a; q = Math.abs(Math.atan2(Math.sin(q), Math.cos(q))); if (q < 1.15) harm(z, e, s.dmg, dx / d * s.push * 9, dy / d * s.push * 9); } } } }
  else if (k === 'eldar') { const l = near(z, 14, 270); if (!l.length) return 0; for (let i = 0; i < s.n; i++) { const f = pickOne(l), d = Math.hypot(f.x - z.x, f.y - z.y) || 1; z.shots.push({ k, x: z.x, y: z.y, vx: (f.x - z.x) / d * s.v, vy: (f.y - z.y) / d * s.v, t: d / s.v, r: 8, boom: s.area, dmg: s.dmg }); } }
  else if (k === 'snudur') { const t = near(z, s.n, 260); if (!t.length) return 0; for (let i = 0; i < s.n; i++) { const f = t[i % t.length], a = Math.atan2(f.y - z.y, f.x - z.x) + (i >= t.length ? i : 0); z.shots.push({ k, x: z.x, y: z.y, vx: Math.cos(a) * s.v, vy: Math.sin(a) * s.v, t: 2.4, out: 0.62, r: s.area, dmg: s.dmg, left: 99, seen: new Set() }); } }
  else if (k === 'ljos') { const f = near(z, 1, 300)[0]; if (!f) return 0; const a0 = Math.atan2(f.y - z.y, f.x - z.x); for (let i = 0; i < s.n; i++) { const a = a0 + i * 6.283 / s.n, c = Math.cos(a), n = Math.sin(a); z.fx.push({ k: 'beam', x: z.x, y: z.y, a, w: s.area }); for (const e of z.foes) { const dx = e.x - z.x, dy = e.y - z.y, al = dx * c + dy * n; if (al > 0 && al < 420 && Math.abs(-dx * n + dy * c) < s.area + e.r) harm(z, e, s.dmg); } } }
  else if (k === 'salt') { for (const e of z.foes) if ((e.x - z.x) ** 2 + (e.y - z.y) ** 2 < (s.area + e.r) ** 2) { harm(z, e, s.dmg); e.slow = 0.6; } }
  return 1;
}

// mx, my: stefna stýripinnans, lengd mest 1
function stepZombi(z, dt, mx, my) {
  if (z.over || z.need) return; z.t += dt; const s = z.s;
  z.x += mx * s.speed * dt; z.y += my * s.speed * dt; if (Math.abs(mx) > 0.1) z.face = Math.sign(mx); z.mx = mx; z.my = my; pushOut(z, 11); z.hp = Math.min(s.hp, z.hp + s.regen * dt);
  // Nýir uppvakningar
  const S_ = Z_.spawn, last = z.n.bosses.length - 1, final = z.foes.some(f => f.last_);
  z.acc += dt * (S_.base + z.t / 60 * S_.perMin) * z.n.n * (final ? 0.45 : 1); while (z.acc >= 1) { z.acc--; if (z.foes.length < S_.max) addFoe(z, pickFoe(z), ...ringSpot(z)); }
  if ((z.rush -= dt) <= 0) { z.rush = S_.rushEvery; const n = Math.round(S_.rush * z.n.n * (1 + z.t / 240)), a0 = Math.random() * 6.283, k = z.t > 100 ? 'hlaupari' : 'gestur'; for (let i = 0; i < n && z.foes.length < S_.max + 30; i++) { const a = a0 + (i / n) * 6.283; addFoe(z, k, z.x + Math.cos(a) * 270, z.y + Math.sin(a) * 380); } z.fx.push({ k: 'rush' }); }
  if (!z.endless) { const b = z.n.bosses[z.bossN]; if (b && z.t >= b[0] * z.n.len) { const f = addFoe(z, b[1], ...ringSpot(z, 20)); if (z.bossN === last) f.last_ = true; z.bossN++; z.fx.push({ k: 'boss', foe: b[1], last: f.last_ }); } }
  else if (z.t > (z.nextBoss ||= z.t + 60)) { z.nextBoss = z.t + 70; const k = pickOne(['stjori', 'kor', 'baejar']); addFoe(z, k, ...ringSpot(z, 20)); z.fx.push({ k: 'boss', foe: k }); }
  // Uppvakningar ganga, ýta hver öðrum frá og gera sínar hundakúnstir
  const grid = new Map(), key = (x, y) => (Math.floor(x / 40) + 5000) * 10007 + Math.floor(y / 40); for (const f of z.foes) { const k = key(f.x, f.y); (grid.get(k) || grid.set(k, []).get(k)).push(f); }
  let touch = 0, most = 0;
  for (const f of z.foes) {
    const b = Z_.foes[f.k], dx = z.x - f.x, dy = z.y - f.y, d = Math.hypot(dx, dy) || 1; f.hit = Math.max(0, f.hit - dt); f.slow = Math.max(0, f.slow - dt); f.dir = Math.sign(dx) || 1;
    let v = f.v * (f.slow ? 0.72 : 1); if (b.shoot && d < 170) v *= 0.15; if (f.dash > 0) { f.dash -= dt; f.x += f.dx * 300 * dt; f.y += f.dy * 300 * dt; v = 0; } else if (f.wind > 0) { f.wind -= dt; v = 0; if (f.wind <= 0) { f.dash = 0.62; f.dx = dx / d; f.dy = dy / d; } }
    const sway = b.ghost ? Math.sin(z.t * 3 + f.ph) * 0.9 : 0; f.x += (dx / d - dy / d * sway) * v * dt + f.kx * dt; f.y += (dy / d + dx / d * sway) * v * dt + f.ky * dt; f.kx *= 1 - Math.min(1, dt * 9); f.ky *= 1 - Math.min(1, dt * 9);
    for (let i = -1; i < 2; i++) for (const o of grid.get(key(f.x + i * 40, f.y)) || []) if (o !== f) { const ox = f.x - o.x, oy = f.y - o.y, m = (f.r + o.r) * 0.85, q = ox * ox + oy * oy; if (q < m * m && q > 0.01) { const l = Math.sqrt(q), p = (m - l) * (b.boss ? 0.05 : 0.35); f.x += ox / l * p; f.y += oy / l * p; } }
    if (!b.ghost && !b.boss) pushOut(f, f.r * 0.7);
    if (d < f.r + 11) { touch++; most = Math.max(most, f.dmg); }
    if (d > 620 && !b.boss) [f.x, f.y] = ringSpot(z);
    f.cd -= dt; if (b.shoot && f.cd <= 0 && d < 230) { f.cd = b.shoot; z.bad.push({ x: f.x, y: f.y - 8, vx: dx / d * 120, vy: dy / d * 120, t: 3, dmg: f.dmg }); }
    if (b.call && f.cd <= 0) { f.cd = b.call; for (let i = 0; i < 5; i++) addFoe(z, 'gestur', f.x + rnd(-40, 40), f.y + rnd(-40, 40)); z.fx.push({ k: 'call', x: f.x, y: f.y }); }
    if (b.ring && f.cd <= 0 && d < 380) { f.cd = b.ring; const n = 11; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + f.ph; z.bad.push({ x: f.x, y: f.y, vx: Math.cos(a) * 95, vy: Math.sin(a) * 95, t: 3.6, dmg: f.dmg * 0.6, note: f.k === 'kor' }); } z.fx.push({ k: 'call', x: f.x, y: f.y }); }
    if (b.dash) { f.cd2 -= dt; if (f.cd2 <= 0 && d < 330) { f.cd2 = b.dash; f.wind = 0.6; } }
  }
  z.hurtT -= dt; if (touch && z.hurtT <= 0) { z.hurtT = 0.4; wound(z, most * (1 + Math.min(4, touch - 1) * 0.22)); }
  for (const p of z.pools) { p.t -= dt; if ((p.x - z.x) ** 2 + (p.y - z.y) ** 2 < p.r ** 2 && (p.tick = (p.tick || 0) - dt) <= 0) { p.tick = 0.5; wound(z, 6 * z.n.hp ** 0.4); } } z.pools = z.pools.filter(p => p.t > 0);
  for (const b of z.bad) { b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; if ((b.x - z.x) ** 2 + (b.y - z.y) ** 2 < 260) { b.t = 0; wound(z, b.dmg); } } z.bad = z.bad.filter(b => b.t > 0);
  // Vopnin
  for (const k in z.w) {
    const w = wStat(z, k);
    if (k === 'fiskur') { z.spin += dt * 3.1; z.ring = { n: w.n, r: w.area }; for (let i = 0; i < w.n; i++) { const a = z.spin + i / w.n * 6.283, x = z.x + Math.cos(a) * w.area, y = z.y + Math.sin(a) * w.area; for (let q = -1; q < 2; q++) for (const f of grid.get(key(x + q * 40, y)) || []) if (f.hp > 0 && (f.x - x) ** 2 + (f.y - y) ** 2 < (f.r + 12) ** 2 && !(f.last.fiskur > z.t)) { f.last.fiskur = z.t + w.cd; harm(z, f, w.dmg, (f.x - z.x) * 1.4, (f.y - z.y) * 1.4); } } continue; }
    if (k === 'hundur') { while (z.dogs.length < w.n) z.dogs.push({ x: z.x + rnd(-20, 20), y: z.y + 20, cd: 0 }); for (const [i, g] of z.dogs.entries()) { g.cd -= dt; if (!g.f || g.f.hp <= 0 || Math.hypot(g.f.x - z.x, g.f.y - z.y) > 260) g.f = near(z, 5 + i, 220)[i * 2] || near(z, 1, 220)[0]; const tx = g.f ? g.f.x : z.x - 24 * z.face, ty = g.f ? g.f.y : z.y + 14 + i * 12, dx = tx - g.x, dy = ty - g.y, d = Math.hypot(dx, dy) || 1; if (d > (g.f ? 14 : 8)) { const v = Math.min(d / dt, w.v * (d > 300 ? 3 : 1)); g.x += dx / d * v * dt; g.y += dy / d * v * dt; g.dir = Math.sign(dx) || 1; g.run = 1; } else g.run = 0; if (g.f && d < w.area + g.f.r && g.cd <= 0) { g.cd = w.cd; harm(z, g.f, w.dmg, dx / d * 120, dy / d * 120); z.fx.push({ k: 'bite' }); } } continue; }
    z.cd[k] = (z.cd[k] ?? 0.4) - dt; if (z.cd[k] <= 0) z.cd[k] = fire(z, k, w) ? w.cd : 0.1;
  }
  for (const p of z.shots) {
    p.t -= dt; if (p.k === 'snudur') { if ((p.out -= dt) <= 0) { const dx = z.x - p.x, dy = z.y - p.y, d = Math.hypot(dx, dy) || 1, v = Math.hypot(p.vx, p.vy); if (!p.back) { p.back = 1; p.seen.clear(); } p.vx = dx / d * 310; p.vy = dy / d * 310; if (d < 16) p.t = 0; } }
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.boom) { if (p.t <= 0) { z.fx.push({ k: 'boom', x: p.x, y: p.y, r: p.boom }); for (const f of z.foes) if ((f.x - p.x) ** 2 + (f.y - p.y) ** 2 < (p.boom + f.r) ** 2) harm(z, f, p.dmg, (f.x - p.x) * 3, (f.y - p.y) * 3); } continue; }
    for (let q = -1; q < 2 && p.t > 0; q++) for (let j = -1; j < 2; j++) for (const f of grid.get(key(p.x + q * 40, p.y + j * 40)) || []) if (p.left > 0 && f.hp > 0 && !p.seen.has(f) && (f.x - p.x) ** 2 + (f.y - p.y) ** 2 < (p.r + f.r) ** 2) { p.seen.add(f); p.left--; harm(z, f, p.dmg, p.vx * 0.22, p.vy * 0.22); if (p.left <= 0) p.t = 0; }
  }
  z.shots = z.shots.filter(p => p.t > 0); z.foes = z.foes.filter(f => f.hp > 0);
  // Tína upp
  if (z.gems.length > 260) { const g = z.gems.filter(g => g.k === 'xp'), a = g[0]; for (const x of g.slice(1, 60)) { a.v += x.v; x.v = 0; } z.gems = z.gems.filter(g => g.v); }
  for (const g of z.gems) { const dx = z.x - g.x, dy = z.y - g.y, d = Math.hypot(dx, dy); if (d < s.reach || g.go) { g.go = (g.go || 120) + dt * 500; g.x += dx / d * Math.min(d, g.go * dt); g.y += dy / d * Math.min(d, g.go * dt); if (d < 14) { if (g.k === 'xp') { z.xp += g.v; z.fx.push({ k: 'xp' }); } else if (g.k === 'kr') { z.coins += g.v * s.coins; z.fx.push({ k: 'kr' }); } else { z.hp = Math.min(s.hp, z.hp + g.v); z.fx.push({ k: 'eat', v: g.v }); } g.v = 0; } } } z.gems = z.gems.filter(g => g.v);
  while (z.xp >= Z_.xp(z.lvl)) { z.xp -= Z_.xp(z.lvl); z.lvl++; z.up++; } if (z.up > 0) z.need = true;
}
