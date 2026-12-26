/* ======================================================================
   6. APPIÐ – vistun leikjanna, valmynd og Kaupfélagið
   ====================================================================== */
const P_KEY = 'skuldavik-v1';
const newP = () => ({ v: 1, whistle: 0, crates: 0, espresso: 0, zombi: { night: 1, best: 0, coins: 0, who: 0, own: { 0: 1 }, won: {}, shed: { dmg: 0, hp: 0, speed: 0, cd: 0, coins: 0 }, run: null }, rettir: { best: 0, rounds: 0, sorted: 0, book: {} }, bollur: { level: 1, best: 0, score: 0 }, mavar: { best: 0, won: 0, run: null, xp: 0, auto: 0, map: 0, diff: 1, hard: 1, done: {} }, alfar: { night: 1, stars: {} } });
let P = newP();
function saveP() { try { localStorage.setItem(P_KEY, JSON.stringify(P)); } catch (e) { saveWorks = false; } }
function loadP() {
  let raw = null; try { raw = JSON.parse(localStorage.getItem(P_KEY)); } catch (e) { /* engin eða skemmd vistun */ }
  const fix = (a, b) => { for (const k in a) { const x = b?.[k]; if (typeof a[k] === 'number') { if (Number.isFinite(x) && x >= 0) a[k] = x; } else if (k === 'book' || k === 'stars' || k === 'done' || k === 'own' || k === 'won') { if (x && typeof x === 'object') a[k] = { ...x }; } else if (a[k] && typeof a[k] === 'object') fix(a[k], x); } return a; };
  const p = fix(newP(), raw), r = raw?.mavar?.run;
  if (raw?.mavar && !raw.mavar.hard) p.mavar.diff = Math.max(1, p.mavar.diff); // leikurinn var gerður erfiðari
  const zr = raw?.zombi?.run; p.zombi.night = Math.min(CFG.zombi.nights.length, Math.max(1, Math.floor(p.zombi.night))); p.zombi.own[0] = 1; if (!p.zombi.own[p.zombi.who]) p.zombi.who = 0; if (zr && zr.hp > 0 && zr.t > 0 && zr.w && CFG.zombi.nights[zr.night - 1]) p.zombi.run = zr;
  p.mavar.map = Math.min(2, Math.floor(p.mavar.map)); p.mavar.diff = Math.min(2, Math.floor(p.mavar.diff)); if (raw?.mavar && raw.mavar.xp === undefined) p.mavar.xp = p.mavar.best * 60;
  if (r && r.lives > 0 && Number.isFinite(r.wave) && Number.isFinite(r.money)) { if (Array.isArray(r.towers)) p.mavar.run = r; else if (Array.isArray(r.pads)) p.mavar.run = oldWatch(r); }
  p.bollur.level = Math.max(1, Math.floor(p.bollur.level)); p.alfar.night = Math.min(CFG.alfar.nights.length, Math.max(1, Math.floor(p.alfar.night)));
  return p;
}
// Vakt sem var vistuð í fyrstu útgáfu leiksins, þegar varnir stóðu á föstum brettum
const OLD_PADS = [[60, 149], [128, 149], [200, 149], [274, 149], [128, 268], [200, 268], [272, 268], [302, 268], [104, 387], [152, 387], [204, 387], [276, 387], [222, 505], [290, 505], [78, 500]];
const oldWatch = r => ({ map: 0, diff: 0, wave: r.wave, money: r.money, lives: CFG.mavar.diff[0].lives, endless: false, items: [], towers: r.pads.map((x, i) => Array.isArray(x) && CFG.mavar.towers[x[0]] ? [x[0], ...OLD_PADS[i], Math.min(2, x[1]), 0, 0, x[2] || 0, 0] : 0).filter(Boolean) });
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);

/* ---- Skipta um skjá ---- */
const GAMES = {}; // leikirnir skrá sig hér: { enter, leave, frame }
function go(to) {
  if (to === here) return;
  if (here === 'utrasin') { save(); wall = Date.now(); document.documentElement.classList.remove('hot'); }
  GAMES[here]?.leave?.();
  here = to; if ($('sheet').open) $('sheet').close();
  document.querySelectorAll('.screen').forEach(e => e.hidden = e.dataset.g !== to);
  if (to === 'hub') drawHub();
  if (to === 'utrasin') { shown = S.money; build.key = ''; refresh(); if (!S.seen) { wall = Date.now(); welcome(); } }
  GAMES[to]?.enter?.(); saveP();
}

/* ---- Valmynd ---- */
const HUB_ART = {
  utrasin: `<path d="M0 0h400v130H0z" fill="#ffb45c"/><path d="M0 0h400v60H0z" fill="#ef6a45"/><path d="M150 130V54h34v76zM196 130V24h36v106zM244 130V66h30v64z" fill="#5fb0cf"/><path d="M172 130V54h12v76zM220 130V24h12v106zM264 130V66h10v64z" fill="#2f7fa6"/><path d="M156 64h10M156 78h10M156 92h10M202 36h12M202 50h12M202 64h12M202 78h12M202 92h12M250 78h9M250 92h9" stroke="#fff2b0" stroke-width="6"/><path d="M0 116h400v14H0z" fill="#6b1f33"/><circle cx="330" cy="50" r="36" fill="#ffd6e4" fill-opacity=".55" stroke="#fff" stroke-width="2"/><path d="M306 38a28 28 0 0 1 16 -15" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><g transform="translate(286 48) scale(1.24)">${BIZ_ART[0]}</g>`,
  zombi: ZOMBI_ART,
  rettir: `<path d="M0 0h200v110H0z" fill="#9fd0e6"/><path d="M0 62l40 -34 34 26 40 -40 86 54v42H0z" fill="#8a7bb0"/><path d="M0 74q60 -26 110 -10t90 -6v52H0z" fill="#d9982f"/><path d="M0 98h200v12H0z" fill="#6f7672"/><path d="M4 98h22M32 98h30M68 98h20M94 98h34M134 98h26M166 98h30" stroke="#a5aca7" stroke-width="7" stroke-linecap="round"/><g transform="translate(66 70) scale(.92)">${beastG('kind', 2)}</g><g transform="translate(146 74) scale(.72)">${beastG('svarti', 0)}</g>`,
  bollur: `<path d="M0 0h200v110H0z" fill="#f7a9c6"/><path d="M0 88h200v22H0z" fill="#8e4a68"/><g transform="translate(18 44) scale(.8)">${bunG(0)}</g><g transform="translate(74 44) scale(.8)">${bunG(1)}</g><g transform="translate(130 44) scale(.8)">${bunG(3)}</g><g transform="translate(46 2) scale(.8)">${bunG(2)}</g><g transform="translate(102 2) scale(.8)">${bunG(5)}</g>`,
  mavar: `<path d="M0 0h200v110H0z" fill="#59b7c9"/><path d="M0 22q12 -6 24 0t24 0 24 0 24 0 24 0 24 0 24 0 24 0" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/><path d="M0 76h200v34H0z" fill="#c79a68"/><path d="M0 76h200v5H0zM30 80v30M70 80v30M110 80v30M150 80v30M190 80v30" stroke="#94693c" stroke-width="2.500" fill="#e0b986"/><g transform="translate(14 22) scale(1.05)">${GULL.mavur}</g><g transform="translate(66 38) scale(.8)">${GULL.ungi}</g><g transform="translate(134 34) scale(.86)">${HOTDOG}</g>`,
  alfar: `<path d="M0 0h200v110H0z" fill="#2b4a6b"/><path d="M0 20q50 26 100 6t100 2v26q-50 -12 -100 6T0 50z" fill="#6fd6a8" opacity=".55"/><path d="M0 110q40 -56 100 -56t100 56z" fill="#5f9a4a"/><path d="M88 110V88a12 12 0 0 1 24 0v22z" fill="#ffd97a"/><g transform="translate(20 38) scale(1.05)">${ELF.alfur}</g><g transform="translate(120 40) scale(1.02)">${FOE.grafa}</g>`
};
const HUB_SCENE = `<svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="330" cy="58" r="20" fill="#fff3b8"/><circle cx="330" cy="58" r="30" fill="#fff3b8" opacity=".3"/>
<g class="cloud" style="--d:-20s" fill="#fff" opacity=".85"><path d="M20 62h46a8 8 0 0 0-3-15 12 12 0 0 0-22-5 10 10 0 0 0-16 7 7 7 0 0 0-5 13z"/></g>
<path d="M-60 190L-6 104l36 32 50 -68 46 52 28 -24 58 62 44 -46 40 34 52 -62 50 60 80 50v36H-60z" fill="#7fa9bf"/><path d="M80 68l-22 30 11 -4 9 8 9 -9 10 7 7 -4zM348 84l-21 25 10 -2 8 7 9 -8 9 5z" fill="#fff"/>
<path d="M-60 200q70 -50 150 -34t150 -10 220 26v60H-60z" fill="#6fa66a"/>${HOUSES.slice(3, 9).map((h, k) => `<g transform="translate(${k % 2 ? 24 : 18} ${k % 2 ? -12 : -5})">${houseSvg(h, k)}</g>`).join('')}
<path d="M-60 194q120 -16 230 -8t290 -8v56H-60z" fill="#4e8a57"/><path d="M196 186q40 10 10 22t-60 26h120q-10 -20 -8 -28t-40 -21z" fill="#5c6670"/><path d="M214 194l3 5M210 206l-6 6M200 218l-8 8" stroke="#ffe08a" stroke-width="3"/>
<g transform="translate(300 196) scale(.42)">${beastG('kind', null)}</g><g transform="translate(336 202) scale(.5)">${beastG('fru', null)}</g></svg>`;
const SKYLINE = '<svg viewBox="0 0 200 26" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M6 26V14l9 -8 9 8v12zM28 26V10h12v16zM44 26V15l8 -7 8 7v11zM64 26V8l5 -8 5 8v4h14v14zM92 26V12l10 -8 10 8v14zM116 26V4h14v22zM134 26V15l8 -7 8 7v11zM154 26V9h13v17zM171 26V14l9 -8 9 8v12z" fill="currentColor"/></svg>';

function hubStatus(g) {
  const t = L(), h = t.hub, p = P[g];
  if (g === 'utrasin') { if (!S.seen) return h.fresh; const w = autoRate(S, false) * Math.min(CFG.offlineMax, Math.max(0, (Date.now() - wall) / 1000)); return w >= 1 ? kr(w) + ' ' + h.waiting : S.trust ? h.trust + ' ' + num(S.trust, 0) : kr(S.money); }
  if (g === 'rettir') return p.rounds ? `${h.record} ${num(p.best, 0)} · ${Object.keys(p.book).length}/12` : h.fresh;
  if (g === 'zombi') return p.run ? `${fill(t.zombi.night, { n: p.run.night })} · ${clock(p.run.t)}` : p.best ? `${fill(t.zombi.night, { n: p.night })} · ${h.record} ${clock(p.best)}` : h.fresh;
  if (g === 'bollur') return p.best || p.level > 1 ? `${h.level} ${p.level}` : h.fresh;
  if (g === 'mavar') return p.run ? `${h.wave} ${p.run.wave} ${h.of} ${CFG.mavar.diff[p.run.diff]?.waves || 40}` : p.best ? `${h.record}: ${p.best}` : h.fresh;
  const n = Object.values(p.stars).reduce((a, b) => a + b, 0); return n ? `${h.night} ${p.night} ${h.of} ${CFG.alfar.nights.length}` : h.fresh;
}
function drawHub() {
  const t = L(), h = t.hub;
  $('hub').innerHTML = `<header class="hubsky">${HUB_SCENE}<div class="hbtn"><button class="ico" data-h="set" aria-label="${t.set.title}"><span>${ICON.gear}</span></button></div><div class="sign">${SKYLINE}<h1>${h.name}</h1></div></header><p class="tag">${h.tag}</p>
    <div class="tiles">${Object.keys(h.games).map((g, i) => `<button class="tile ${i > 1 ? '' : 'wide'}" data-h="${g}">${svg(i > 1 ? '0 0 200 110' : '0 0 400 130', HUB_ART[g]).replace('<svg', '<svg preserveAspectRatio="xMidYMax slice"')}<span class="tt"><b>${h.games[g][0]}</b><span>${h.games[g][1]}</span><em data-status="${g}"></em></span></button>`).join('')}
    <button class="tile wide coop" data-h="shop"><span class="bagic">${ICON.bag}</span><span class="tt"><b>${h.shop}</b><span>${h.shopSub}</span></span></button></div><p class="about">${h.about}</p>`;
  tickHub();
}
function tickHub() { document.querySelectorAll('#hub [data-status]').forEach(e => set(e, hubStatus(e.dataset.status))); }
setInterval(() => here === 'hub' && tickHub(), 1000);
$('hub').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (!b) return; SFX.tap(); const a = b.dataset.h; a === 'set' ? hubSettings() : a === 'shop' ? shop('all') : go(a); });
function hubSettings() {
  const t = L(), s = t.set;
  sheet(`<div class="sheet"><h2>${s.title}</h2><div class="row">${s.sound}<button class="btn wht" data-s="snd">${S.sound ? s.on : s.off}</button></div><div class="row">${s.lang}<button class="btn wht" data-s="lang">${s.langBtn}</button></div><p class="q">${saveWorks ? t.hub.about : s.saveBad}</p><button class="btn" data-s="x">${t.close}</button></div>`,
    { snd: () => { flipSound(); hubSettings(); }, lang: () => { flipLang(); hubSettings(); } });
}

/* ---- Kaupfélagið: PRUFUKAUP. Hér þarf að tengja greiðslukerfi verslananna áður en appið fer út. ---- */
const BUY = {
  friend: { games: ['all', 'utrasin', 'zombi', 'rettir', 'bollur', 'mavar', 'alfar'], on: () => S.friend, run: () => { S.friend = S.friend ? 0 : 1; } },
  valve: { games: ['all', 'utrasin'], ok: () => S.bubble >= 1, no: 'valveNo', run: () => addBubble(S, -CFG.shop.valve.drop) },
  cash: { games: ['all', 'utrasin'], ok: () => autoRate(S, false) > 0, no: 'cashNo', run: () => { S.money += autoRate(S, false) * 3600 * CFG.shop.cash.hours; } },
  whistle: { games: ['all', 'rettir'], n: () => P.whistle, run: () => { P.whistle += CFG.shop.whistle.rounds; } },
  crate: { games: ['all', 'mavar'], n: () => P.crates, run: () => { P.crates++; } },
  espresso: { games: ['all', 'zombi'], n: () => P.espresso, run: () => { P.espresso++; } }
};
const BUY_ART = { espresso: svg('0 0 64 64', WART.kaffi), crate: svg('0 0 64 64', `<g transform="translate(6 2) scale(.8)">${HOTDOG}</g><g transform="translate(10 -8) scale(.7)">${HOTDOG}</g><path d="M6 34h52v24H6z" fill="#c98d4a"/><path d="M6 34h52v5H6z" fill="#e3ab69"/><path d="M22 34v24M42 34v24" stroke="#96622a" stroke-width="2"/>`), friend: svg('-52 -46 104 82', beastG('hundur', null)), valve: svg('0 0 64 64', '<circle cx="34" cy="28" r="22" fill="#f7a3c4" stroke="#fff" stroke-width="2"/><path d="M20 20a16 16 0 0 1 9 -8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 46h9v8h-9z" fill="#8a99a5"/><path d="M22 54h25v6H22z" fill="#e2432f"/>'), cash: svg('0 0 64 64', '<path d="M12 8h30l6 24H18z" fill="#a9d8b4" stroke="#4d9a68" stroke-width="2"/><path d="M6 22h52v34H6z" fill="#e8c794"/><path d="M6 22l26 20 26 -20" stroke="#b98c4e" stroke-width="3" fill="none"/><circle cx="32" cy="42" r="6" fill="#e2432f"/>'), whistle: svg('0 0 64 64', '<path d="M20 22h38v12H42a16 16 0 1 1 -22 -12z" fill="#ffc83d"/><path d="M42 34a16 16 0 0 1 -28 10c10 4 20 0 22 -10z" fill="#d99a12"/><circle cx="26" cy="38" r="6" fill="#14263a"/><path d="M46 14l3 -8M54 16l6 -6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>') };
function shop(from, back, flash) {
  const t = L(), s = t.shop, c = CFG.shop, v = { n: 0 };
  const nums = { valve: { n: c.valve.drop }, cash: { n: c.cash.hours }, whistle: { n: c.whistle.rounds, s: c.whistle.sec }, crate: { n: CFG.mavar.crate } };
  const acts = { x: back }; const list = Object.keys(BUY).filter(k => BUY[k].games.includes(from));
  for (const k of list) acts[k] = () => { const b = BUY[k]; if (b.ok && !b.ok()) return shop(from, back); b.run(); SFX.big(); save(); saveP(); if (here === 'utrasin') refresh(); shop(from, back, k); };
  sheet(`<div class="sheet"><h2>${s.title}</h2><p class="proto">${s.note}</p>${list.map(k => { const b = BUY[k], x = s.items[k], on = b.on?.(), no = b.ok && !b.ok(), n = b.n?.();
    return `<div class="good${flash === k ? ' flash' : ''}"><span class="gic">${BUY_ART[k]}</span><div><b>${x[0]}</b><span>${fill(x[1], nums[k] || {})}</span><i>${on ? s.on : no ? s.items[b.no] : n ? n + ' ' + s.left : num(c[k].price, 0) + ' kr.'}</i></div><button class="btn ${on ? 'wht' : no ? 'off' : ''}" data-s="${k}">${on ? s.undo : flash === k ? s.got : s.try}</button></div>`; }).join('')}<button class="btn wht" data-s="x">${t.close}</button></div>`, acts);
}
