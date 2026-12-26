/* ======================================================================
   2b. REGLUR HINNA LEIKJANNA – hrein rökfræði, snertir ekki skjáinn.
   Allir vinna á velli sem er 400 einingar á breidd og H á hæð.
   ====================================================================== */
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---- Bolludagur ---- */
const BR = CFG.bollur.r, ROWH = BR * 1.732, COLS = 10;
const rowLen = (g, r) => COLS - ((r + g.shift) % 2);
const cellXY = (g, r, c) => [BR + c * 2 * BR + ((r + g.shift) % 2) * BR, g.top + BR + r * ROWH];
function newBollur(level, H, score = 0) {
  const c = CFG.bollur, k = Math.floor((level - 1) / 2);
  const g = { level, H, top: 0, shift: 0, score, rows: [], colors: Math.min(c.maxColors, c.minColors + k), miss: 0, allow: c.misses[Math.min(level, c.misses.length) - 1], charge: 0, bomb: false, shot: null, over: 0, fx: [], line: H - 118, gun: [200, H - 46] };
  const n = Math.min(c.maxRows, c.minRows + k);
  for (let r = 0; r < n; r++) { g.rows.push([]); for (let q = 0; q < rowLen(g, r); q++) {
    const near = r && Math.random() < 0.36 ? g.rows[r - 1][Math.min(q, g.rows[r - 1].length - 1)] : q && Math.random() < 0.34 ? g.rows[r][q - 1] : null;
    g.rows[r].push(r && Math.random() > c.fill ? null : near ?? Math.floor(Math.random() * g.colors)); } }
  dropLoose(g); g.fx = []; g.cur = nextBun(g); g.next = nextBun(g); return g;
}
const allBuns = g => g.rows.flatMap((row, r) => row.map((k, c) => [r, c, k])).filter(x => x[2] != null);
function nextBun(g) { const l = allBuns(g).map(x => x[2]); return l.length ? pickOne(l) : 0; }
function neigh(g, r, c) { const o = (r + g.shift) % 2; return [[r, c - 1], [r, c + 1], [r - 1, c - 1 + o], [r - 1, c + o], [r + 1, c - 1 + o], [r + 1, c + o]].filter(([a, b]) => a >= 0 && a < g.rows.length && b >= 0 && b < rowLen(g, a)); }
function flood(g, seeds, ok) { const seen = new Set(seeds.map(String)), q = [...seeds]; for (let i = 0; i < q.length; i++) for (const n of neigh(g, ...q[i])) if (!seen.has(String(n)) && g.rows[n[0]][n[1]] != null && ok(g.rows[n[0]][n[1]])) { seen.add(String(n)); q.push(n); } return [q, seen]; }
function dropLoose(g) {
  const roots = (g.rows[0] || []).map((k, c) => k != null ? [0, c] : null).filter(Boolean), [, held] = flood(g, roots, () => true), out = allBuns(g).filter(([r, c]) => !held.has(r + ',' + c));
  for (const [r, c, k] of out) { g.fx.push({ k: 'fall', bun: k, x: cellXY(g, r, c)[0], y: cellXY(g, r, c)[1] }); g.rows[r][c] = null; }
  while (g.rows.length && g.rows.at(-1).every(k => k == null)) g.rows.pop();
  return out.length;
}
// Rekur braut bollunnar: skilar brotlínu og reitnum þar sem hún festist
function trace(g, ang, max = 1e9) {
  let [x, y] = g.gun, dx = Math.cos(ang), dy = Math.sin(ang), len = 0; const pts = [[x, y]], st = 5, buns = allBuns(g).map(([r, c]) => cellXY(g, r, c));
  while (len < max && len < 3000) {
    x += dx * st; y += dy * st; len += st;
    if (x < BR) { x = 2 * BR - x; dx = -dx; pts.push([x, y]); } if (x > 400 - BR) { x = 800 - 2 * BR - x; dx = -dx; pts.push([x, y]); }
    if (y <= g.top + BR || buns.some(b => (b[0] - x) ** 2 + (b[1] - y) ** 2 < (BR * 1.72) ** 2)) {
      let best = null, bd = 1e9; for (let r = 0; r <= g.rows.length; r++) for (let c = 0; c < rowLen(g, r); c++) if (g.rows[r]?.[c] == null) { const p = cellXY(g, r, c), d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; best = [r, c]; } }
      pts.push([x, y]); return { pts, len, cell: best };
    }
  }
  pts.push([x, y]); return { pts, len, cell: null };
}
function shoot(g, ang) {
  if (g.shot || g.over) return false;
  const t = trace(g, ang); if (!t.cell) return false;
  g.shot = { ...t, d: 0, bun: g.cur, bomb: g.bomb }; if (g.bomb) g.bomb = false; else { g.cur = g.next; g.next = nextBun(g); }
  return true;
}
function shotXY(s) { let d = s.d; for (let i = 1; i < s.pts.length; i++) { const [a, b] = s.pts[i - 1], [x, y] = s.pts[i], l = Math.hypot(x - a, y - b); if (d <= l) return [a + (x - a) * d / l, b + (y - b) * d / l]; d -= l; } return s.pts.at(-1); }
function land(g) {
  const c = CFG.bollur, { cell: [r, q], bun, bomb } = g.shot; g.shot = null;
  while (g.rows.length <= r) g.rows.push(Array(rowLen(g, g.rows.length)).fill(null));
  g.rows[r][q] = bun; let hit;
  if (bomb) { const [x, y] = cellXY(g, r, q); hit = allBuns(g).filter(([a, b]) => { const p = cellXY(g, a, b); return Math.hypot(p[0] - x, p[1] - y) < BR * 4.3; }); g.fx.push({ k: 'boom', x, y }); }
  else { hit = flood(g, [[r, q]], k => k === bun)[0]; if (hit.length < 3) hit = []; }
  if (hit.length) {
    for (const [a, b] of hit) { const [x, y] = cellXY(g, a, b); g.fx.push({ k: 'pop', bun: g.rows[a][b], x, y }); g.rows[a][b] = null; }
    const f = dropLoose(g), pts = hit.length * c.pop * (1 + Math.max(0, hit.length - 3) * 0.25) + f * c.fall * (1 + f * 0.1); g.score += Math.round(pts / 5) * 5; g.last = Math.round(pts / 5) * 5;
    if (!bomb) g.charge = Math.min(c.bombAt, g.charge + hit.length + f);
  } else { g.fx.push({ k: 'stick' }); if (++g.miss >= g.allow) { g.miss = 0; g.shift ^= 1; g.rows.unshift(Array.from({ length: COLS - (g.shift % 2) }, () => nextBun(g))); g.fx.push({ k: 'sink' }); } dropLoose(g); }
  const left = allBuns(g);
  if (!left.length) { g.over = 1; g.score += c.clear; } else {
    if (Math.max(...left.map(([a, b]) => cellXY(g, a, b)[1])) + BR > g.line) g.over = -1;
    const have = new Set(left.map(x => x[2])); if (!have.has(g.cur)) g.cur = nextBun(g); if (!have.has(g.next)) g.next = nextBun(g);
  }
}
function stepBollur(g, dt) { if (g.shot) { g.shot.d += CFG.bollur.speed * dt; if (g.shot.d >= g.shot.len) land(g); } }

/* ---- Mávavaktin ---- */
const M = CFG.mavar, GK = { u: 'ungi', r: 'rita', m: 'mavur', s: 'skumur', b: 'bakur', p: 'panna', e: 'eyrna', k: 'skarfur', T: 'bill', B: 'togari' };
const GAPS = { ungi: 0.55, rita: 0.5, mavur: 0.45, skumur: 0.38, bakur: 0.6, panna: 0.8, eyrna: 0.6, skarfur: 0.75, bill: 4.5, togari: 9 };
// Kortin, teiknuð fyrir 640 á hæð. blocks: hús og annað sem ekki má byggja á [x, y, radíus]
const MAPS = [
  { id: 'bryggja', path: [[-30, 90], [340, 90], [340, 208], [62, 208], [62, 328], [340, 328], [340, 446], [150, 446], [150, 562]], blocks: [] },
  { id: 'gata', path: [[332, -30], [332, 104], [66, 104], [66, 306], [196, 306], [196, 206], [340, 206], [340, 424], [110, 424], [110, 562]], blocks: [[132, 168, 27], [268, 300, 27], [220, 510, 27], [330, 540, 27]] },
  { id: 'fjall', path: [[-30, 56], [348, 56], [348, 552], [46, 552], [46, 158], [254, 158], [254, 440], [146, 440], [146, 286]], blocks: [[300, 260, 22], [96, 220, 20]] }
];
function rbeOf(k) { const b = M.gulls[k]; return b.hp + (b.into || []).reduce((a, x) => a + rbeOf(x), 0); }
function newMavar(H, friend, map = 0, diff = 1) {
  const d = M.diff[diff], g = { H, map, diff, money: M.money + (friend ? M.friend : 0), lives: d.lives, wave: 0, last: d.waves, foes: [], shots: [], towers: [], items: [], spawn: [], t: 0, over: 0, fx: [], endless: false, chased: 0, busy: false };
  setPath(g, H); return g;
}
function setPath(g, H) { const m = MAPS[g.map]; g.H = H; g.k = H / 640; g.path = m.path.map(([x, y]) => [x, y * g.k]); g.blocks = m.blocks.map(([x, y, r]) => [x, y * g.k, r]); g.seg = g.path.slice(1).map((p, i) => Math.hypot(p[0] - g.path[i][0], p[1] - g.path[i][1])); g.len = g.seg.reduce((a, b) => a + b, 0); }
function pathXY(g, d) { for (let i = 0; i < g.seg.length; i++) { if (d <= g.seg[i]) { const [a, b] = g.path[i], [x, y] = g.path[i + 1], q = d / g.seg[i]; return [a + (x - a) * q, b + (y - b) * q, Math.sign(Math.round(x - a))]; } d -= g.seg[i]; } return [...g.path.at(-1), 0]; }
function toPath(g, x, y) { let best = 1e9; g.path.forEach((p, i) => { if (!i) return; const [a, b] = g.path[i - 1], dx = p[0] - a, dy = p[1] - b, q = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy))); best = Math.min(best, Math.hypot(x - a - q * dx, y - b - q * dy)); }); return best; }
const isItem = k => !!M.items[k], priceOf = (g, k) => Math.round((isItem(k) ? M.items[k].cost : M.towers[k].cost) * M.diff[g.diff].price / 5) * 5;
function canPlace(g, k, x, y) {
  if (x < 14 || x > 386 || y < 22 || y > g.H - 14) return false; const d = toPath(g, x, y), [cx, cy] = g.path.at(-1);
  if (isItem(k)) return d <= 15 && Math.hypot(x - cx, y - cy) > 46 && g.items.every(i => Math.hypot(i.x - x, i.y - y) > 20);
  return d >= 34 && Math.hypot(x - cx, y - cy) > 46 && g.blocks.every(b => Math.hypot(b[0] - x, b[1] - y) > b[2] + 12) && g.towers.every(t => Math.hypot(t.x - x, t.y - y) >= 31);
}
function putDown(g, k, x, y) {
  const c = priceOf(g, k); if (g.over || g.money < c || !canPlace(g, k, x, y)) return null; g.money -= c;
  if (isItem(k)) { const i = { k, x, y, left: M.items[k].hits, seen: new Set() }; g.items.push(i); return i; }
  const t = { k, x, y, up: [0, 0], cd: 0.2, a: 0, spent: c, pops: 0, aim: M.towers[k].strong ? 2 : 0 }; g.towers.push(t); tuneAll(g); return t;
}
const ADD = ['dmg', 'pierce', 'n', 'income', 'dogs'], MUL = ['rate', 'range', 'splash'];
function statOf(t) {
  const { up, cost, xp, ...s } = M.towers[t.k];
  up.forEach((path, p) => path.slice(0, t.up[p]).forEach(u => { for (const k in u) if (k !== 'c') s[k] = ADD.includes(k) ? (s[k] || 0) + u[k] : MUL.includes(k) ? s[k] * u[k] : u[k]; })); return s;
}
function tuneAll(g) { // reiknar styrk allra varna, með áhrifum frá vita og lúðri
  for (const t of g.towers) t.s = statOf(t); const help = g.towers.filter(t => t.s.light || t.s.cheer);
  for (const t of g.towers) { let far = 1, rate = 1; for (const h of help) if (h !== t && Math.hypot(h.x - t.x, h.y - t.y) <= h.s.range) { if (h.s.light) t.s.sees = 1; far = Math.max(far, h.s.far || 1); rate = Math.max(rate, h.s.cheer || 1); } t.f = { range: t.s.range * far, rate: (t.s.rate || 0) * rate }; }
}
const upNext = (g, t, p) => { const l = t.up[p]; if (l >= 3 || (l === 2 && t.up[1 - p] === 3)) return null; const u = M.towers[t.k].up[p][l]; return { ...u, c: Math.round(u.c * M.diff[g.diff].price / 5) * 5 }; };
function upTower(g, t, p) { const u = upNext(g, t, p); if (!u || g.money < u.c) return false; g.money -= u.c; t.spent += u.c; t.up[p]++; tuneAll(g); return true; }
const sellFor = t => Math.floor(t.spent * M.sell);
function sellTower(g, t) { g.money += sellFor(t); g.towers = g.towers.filter(x => x !== t); tuneAll(g); }

function waveList(w, tight = 1) { // [sekúnda, tegund, þoka]
  const base = w <= M.waves.length ? M.waves[w - 1] : `B${1 + Math.floor((w - 38) / 2)} T${3 + (w - 40) * 2} k${20 + (w - 40) * 3}${w % 3 ? '' : '~'}`, out = []; let start = 0;
  for (const part of base.split(' ')) { const fog = part.endsWith('~'), k = GK[part[0]], n = parseInt(part.slice(1)), gap = GAPS[k] * (n > 20 ? 0.75 : 1) * tight; for (let i = 0; i < n; i++) out.push([start + i * gap, k, fog]); start += Math.min(n * gap * 0.6, 7); }
  return out.sort((a, b) => a[0] - b[0]);
}
function startWave(g) { if (g.over || g.busy) return false; g.wave++; g.t = 0; g.busy = true; g.spawn = waveList(g.wave, M.diff[g.diff].gap); return true; }
function gull(g, k, d, fog) { const b = M.gulls[k], hard = g.wave > M.waves.length && b.big ? M.endless ** (g.wave - M.waves.length) : 1, hp = b.hp * hard * (b.hp > 1 ? M.diff[g.diff].big : 1); const f = { k, hp, max: hp, d, fog, slow: 0, sf: 1, stun: 0, hit: 0, ph: Math.random() * 6 };[f.x, f.y, f.dir] = pathXY(g, Math.max(0, d)); return f; }
const canHurt = (f, s) => f.hp > 0 && (!f.fog || s.sees) && !(M.gulls[f.k].ear && s.sound) && !(M.gulls[f.k].pan && !s.pan && !s.sound);
// Flettir lögum af mávi. Það sem kemur undan erfir afganginn af högginu og skotið sem hitti (svo sama skot hitti ekki tvisvar).
function peel(g, f, dmg, by, shot) {
  if (f.hp <= 0) return; f.hp -= dmg; f.hit = 0.1; if (f.hp > 0) return; const b = M.gulls[f.k], over = -f.hp;
  g.money += b.pay; g.chased++; if (by) by.pops++; g.fx.push({ k: 'pop', gull: f.k, x: f.x, y: f.y, big: b.big });
  (b.into || []).forEach((k, i) => { const c = gull(g, k, Math.max(0, f.d - i * (b.big ? 16 : 9)), false); c.slow = f.slow; c.sf = f.sf; c.stun = M.gulls[k].big ? 0 : f.stun; if (shot) shot.seen.add(c); g.foes.push(c); if (over > 0 && !(M.gulls[k].pan && by && !by.s.pan)) peel(g, c, over, by, shot); });
}
function smite(g, f, s, by, shot) {
  if (s.dmg) peel(g, f, s.dmg, by, shot); if (f.hp <= 0) return; const big = M.gulls[f.k].big;
  if (s.slow) { f.slow = 1.8; f.sf = big ? Math.max(0.8, s.slow) : s.slow; } if (s.stun && !big) f.stun = Math.max(f.stun, s.stun); if (s.push && !big) f.d = Math.max(0, f.d - s.push);
}
const AIMS = [(a, b) => b.d - a.d, (a, b) => a.d - b.d, (a, b) => rbeOf(b.k) - rbeOf(a.k) || b.d - a.d];
function stepMavar(g, dt) {
  if (g.over) return; g.t += dt;
  while (g.spawn.length && g.spawn[0][0] <= g.t) { const [, k, fog] = g.spawn.shift(); g.foes.push(gull(g, k, 0, fog)); }
  const vk = g.k ** 0.5 * M.diff[g.diff].v;
  for (const f of g.foes) {
    if (f.hp <= 0) continue; f.hit = Math.max(0, f.hit - dt); f.slow = Math.max(0, f.slow - dt); if (f.stun > 0) { f.stun -= dt; continue; }
    f.d += M.gulls[f.k].v * vk * (f.slow ? f.sf : 1) * dt; [f.x, f.y, f.dir] = pathXY(g, f.d);
    if (f.d >= g.len) { f.hp = 0; const n = M.gulls[f.k].eat || rbeOf(f.k); g.lives -= n; g.fx.push({ k: 'steal', x: f.x, y: f.y, n }); }
  }
  for (const i of g.items) { const b = M.items[i.k]; for (const f of g.foes) if (i.left > 0 && f.hp > 0 && !i.seen.has(f) && Math.abs(f.x - i.x) < 14 && Math.abs(f.y - i.y) < 14) { i.seen.add(f); i.left--; if (b.slow) { f.slow = b.t; f.sf = M.gulls[f.k].big ? 0.8 : b.slow; } else peel(g, f, b.dmg, null, i); } }
  g.items = g.items.filter(i => i.left > 0);
  for (const t of g.towers) {
    const s = t.s; t.a = Math.max(0, t.a - dt); if (s.type === 'shop' || !t.f.rate) continue; t.cd -= dt; if (t.cd > 0 || (!s.dmg && !s.slow)) continue;
    const R2 = t.f.range ** 2, near = g.foes.filter(f => f.x > -8 && f.y > -8 && canHurt(f, s) && (f.x - t.x) ** 2 + (f.y - t.y) ** 2 < R2); if (!near.length) { t.cd = 0.05; continue; }
    t.cd = 1 / t.f.rate; t.a = 0.16; near.sort(AIMS[t.aim]); const f = near[0]; t.dir = Math.sign(f.x - t.x) || 1;
    if (s.type === 'swipe') { near.slice(0, s.pierce).forEach(x => smite(g, x, s, t)); g.fx.push({ k: 'swipe', x: t.x, y: t.y, r: t.f.range, tx: f.x, ty: f.y, t: t.k }); }
    else if (s.type === 'pulse') { near.forEach(x => smite(g, x, s, t)); g.fx.push({ k: 'horn', x: t.x, y: t.y, r: t.f.range }); }
    else if (s.type === 'ring') { for (let i = 0; i < s.n; i++) { const a = i / s.n * 6.2832 + t.pops % 2 * 0.2; g.shots.push({ k: t.k, x: t.x, y: t.y, vx: Math.cos(a) * s.v, vy: Math.sin(a) * s.v, left: t.f.range * 1.15, hits: s.pierce, seen: new Set(), s, t }); } g.fx.push({ k: 'shot', t: t.k }); }
    else { const far = Math.hypot(f.x - t.x, f.y - t.y), ahead = pathXY(g, f.d + (f.stun > 0 ? 0 : M.gulls[f.k].v * vk * (f.slow ? f.sf : 1) * far / s.v)), a0 = Math.atan2(ahead[1] - t.y, ahead[0] - t.x), dist = Math.hypot(ahead[0] - t.x, ahead[1] - t.y);
      for (let i = 0; i < s.n; i++) { const a = a0 + (i - (s.n - 1) / 2) * 0.24; g.shots.push({ k: t.k, x: t.x, y: t.y, vx: Math.cos(a) * s.v, vy: Math.sin(a) * s.v, left: s.type === 'bomb' ? dist : t.f.range * 1.25, hits: s.pierce, seen: new Set(), s, t, bomb: s.type === 'bomb' }); } g.fx.push({ k: 'shot', t: t.k }); }
  }
  for (const p of g.shots) {
    const m = Math.min(p.left, Math.hypot(p.vx, p.vy) * dt), sp = Math.hypot(p.vx, p.vy); p.x += p.vx / sp * m; p.y += p.vy / sp * m; p.left -= m;
    if (p.bomb) { if (p.left <= 0) { p.done = 1; g.fx.push({ k: 'splash', t: p.k, x: p.x, y: p.y, r: p.s.splash }); let n = p.hits; for (const f of [...g.foes]) if (n > 0 && canHurt(f, p.s) && (f.x - p.x) ** 2 + (f.y - p.y) ** 2 < (p.s.splash + (M.gulls[f.k].big ? 16 : 6)) ** 2) { n--; smite(g, f, p.s, p.t, p); } } continue; }
    for (const f of [...g.foes]) { if (p.hits <= 0) break; const r = M.gulls[f.k].big ? 26 : 14; if (canHurt(f, p.s) && !p.seen.has(f) && (f.x - p.x) ** 2 + (f.y - p.y) ** 2 < r * r) { p.seen.add(f); p.hits--; smite(g, f, p.s, p.t, p); } }
    if (p.hits <= 0 || p.left <= 0) p.done = 1;
  }
  g.shots = g.shots.filter(p => !p.done); g.foes = g.foes.filter(f => f.hp > 0);
  if (g.lives <= 0) { g.lives = 0; g.over = -1; }
  else if (g.busy && !g.spawn.length && !g.foes.length) {
    g.busy = false; g.shots = []; let inc = M.bonus + g.wave, dogs = 0; for (const t of g.towers) { inc += t.s.income || 0; dogs += t.s.dogs || 0; } g.money += inc; g.lives += dogs; g.fx.push({ k: 'clear', inc, dogs });
    if (g.wave === g.last && !g.endless) g.over = 1;
  }
}

/* ---- Álfhóllinn ---- */
const A_ = CFG.alfar;
function newAlfar(night, friend) {
  const g = { night, light: A_.light + (friend ? A_.friend : 0), lives: A_.lives, grid: Array.from({ length: A_.rows }, () => Array(A_.cols).fill(null)), foes: [], shots: [], wait: {}, t: 0, drip: A_.dripEvery, over: 0, fx: [], len: A_.length[night - 1], total: 0, gone: 0 };
  // Setur nóttina saman: vægið dreifist á tímann með tveimur stórum hviðum
  let left = A_.nights[night - 1]; const kinds = Object.keys(A_.foes).filter(k => A_.foes[k].from <= night); g.plan = [];
  const newest = kinds.at(-1); if (night > 1 && A_.foes[newest].cost <= left) { g.plan.push([g.len * 0.45, newest]); left -= A_.foes[newest].cost; }
  while (left > 0) { const k = pickOne(kinds.filter(k => A_.foes[k].cost <= left)), x = Math.random(); const at = x < 0.55 ? rnd(0.2, 0.95) : x < 0.75 ? rnd(0.5, 0.55) : rnd(0.93, 1); g.plan.push([at * g.len, k]); left -= A_.foes[k].cost; }
  g.plan.push([15, 'maeling']); g.plan.sort((a, b) => a[0] - b[0]);
  for (const p of g.plan) if (A_.foes[p[1]].cost >= 4 && p[0] < g.len * 0.35) p[0] += g.len * 0.35; g.plan.sort((a, b) => a[0] - b[0]);
  g.total = g.plan.length; return g;
}
const unitsAt = night => Object.keys(A_.units).filter(k => A_.units[k].from <= night);
function place(g, k, r, c) { const u = A_.units[k]; if (g.over || r < 1 || r >= A_.rows || c < 0 || c >= A_.cols || g.grid[r][c] || g.light < u.cost || g.wait[k] > 0) return false; g.light -= u.cost; g.wait[k] = u.wait; g.grid[r][c] = { k, hp: u.hp, cd: k === 'hulda' ? u.every * 0.6 : u.every * 0.4, a: 0 }; return true; }
function stepAlfar(g, dt) {
  if (g.over) return; g.t += dt; g.drip -= dt;
  if (g.drip <= 0) { g.drip += A_.dripEvery; g.light += A_.drip; g.fx.push({ k: 'drip' }); }
  for (const k in g.wait) g.wait[k] = Math.max(0, g.wait[k] - dt);
  while (g.plan.length && g.plan[0][0] <= g.t) { const k = g.plan.shift()[1], b = A_.foes[k]; let c = Math.floor(Math.random() * A_.cols); if (c === g.lastC) c = (c + 1 + Math.floor(Math.random() * 3)) % A_.cols; g.lastC = c; g.foes.push({ k, c, y: -0.6, hp: b.hp, max: b.hp, slow: 0, hit: 0, ph: Math.random() * 6 }); g.fx.push({ k: 'come' }); }
  for (const f of g.foes) { const b = A_.foes[f.k], r = Math.floor(f.y + 0.95), u = r >= 0 && r < A_.rows ? g.grid[r][f.c] : null, m = f.slow > 0 ? 0.5 : 1; f.slow -= dt; f.hit = Math.max(0, f.hit - dt); f.eat = !!u;
    if (u) { u.hp -= b.dps * m * dt; u.hit = 0.1; if (u.hp <= 0) { g.grid[r][f.c] = null; g.fx.push({ k: 'lost', r, c: f.c }); } } else f.y += b.v * m * dt;
    if (f.y > A_.rows - 0.35) { f.hp = 0; f.in = 1; g.lives--; g.fx.push({ k: 'in', c: f.c }); } }
  g.grid.forEach((row, r) => row.forEach((u, c) => { if (!u) return; const b = A_.units[u.k]; u.a = Math.max(0, u.a - dt); u.hit = Math.max(0, (u.hit || 0) - dt); if (!b.every) return; u.cd -= dt; if (u.cd > 0) return;
    if (u.k === 'hulda') { u.cd = b.every; u.a = 0.5; g.light += b.gives; g.fx.push({ k: 'light', r, c }); return; }
    const ahead = g.foes.filter(f => f.c === c && f.hp > 0 && f.y > -0.5 && f.y < r + 0.3); if (!ahead.length) return;
    if (u.k === 'hver') { const near = ahead.filter(f => r - f.y < b.reach); if (!near.length) return; for (const f of near) smack(g, f, b.dmg); g.fx.push({ k: 'geyser', r, c }); } else { g.shots.push({ c, y: r - 0.2, dmg: b.dmg, slow: b.slow }); g.fx.push({ k: 'throw' }); }
    u.cd = b.every; u.a = 0.25; }));
  for (const s of g.shots) { const y0 = s.y; s.y -= 5.5 * dt; const f = g.foes.filter(f => f.c === s.c && f.hp > 0 && f.y <= y0 + 0.2 && f.y >= s.y - 0.25).sort((a, b) => b.y - a.y)[0]; if (f) { s.done = 1; if (s.slow) f.slow = 2.5; smack(g, f, s.dmg); } else if (s.y < -1) s.done = 1; }
  g.shots = g.shots.filter(s => !s.done); g.foes = g.foes.filter(f => f.hp > 0);
  if (g.lives <= 0) g.over = -1; else if (!g.plan.length && !g.foes.length) g.over = 1;
}
function smack(g, f, d) { if (f.hp <= 0) return; f.hp -= d; f.hit = 0.1; if (f.hp <= 0) { g.gone++; g.fx.push({ k: 'flee', foe: f.k, c: f.c, y: f.y }); } }
