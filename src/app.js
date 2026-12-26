/* ======================================================================
   5. VIÐMÓT
   ====================================================================== */
const $ = id => document.getElementById(id);
const SAVE_KEY = 'utrasin-v1';
let here = 'hub'; // hvaða skjár er opinn: hub, utrasin eða rettir
let S = newState(), tab = 0, crashing = false, arm = 0, saveWorks = true, wiped = false;
const L = () => TEXT[S.lang];

/* ---- Tölur og tími ---- */
function num(x, d, up) {
  const f = 10 ** d, v = (up ? Math.ceil(x * f - 1e-6) : Math.floor(x * f + 1e-6)) / f;
  const [a, b] = v.toFixed(d).split('.'), is = S.lang === 'is';
  const dec = b ? b.replace(/0+$/, '') : '';
  return a.replace(/\B(?=(\d{3})+(?!\d))/g, is ? '.' : ',') + (dec ? (is ? ',' : '.') + dec : '');
}
// 1.250 kr. · 3,4 m.kr. · 2,1 ma.kr.
function kr(x, up, fine) {
  const t = L();
  for (const [u, n] of t.units) if (x >= u * (up ? 0.9999999 : 1)) {
    const v = x / u;
    if (v >= 1e4) return v.toExponential(2).replace('.', S.lang === 'is' ? ',' : '.').replace('e+', '·10^') + ' ' + n + t.kr;
    const d = fine ? (v < 100 ? 2 : 1) : v < 100 ? 1 : 0;
    return S.lang === 'is' ? num(v, d, up) + ' ' + n + t.kr : num(v, d, up) + n + ' ' + t.kr;
  }
  return num(x, !up && x < 100 && x % 1 > 0.004 ? (x < 10 ? 2 : 1) : 0, up) + ' ' + t.kr;
}
function dur(s) {
  const t = L(); s = Math.max(0, Math.ceil(s - 1e-6));
  if (s < 60) return s + ' ' + t.sec;
  const m = Math.floor(s / 60);
  if (s < 3600) return m + ' ' + t.min + (s % 60 && m < 10 ? ' ' + s % 60 + ' ' + t.sec : '');
  return Math.floor(m / 60) + ' ' + t.hour + (m % 60 ? ' ' + m % 60 + ' ' + t.min : '');
}
const clock = s => s < 60 ? Math.ceil(s) + ' ' + L().sec : Math.floor(Math.ceil(s) / 60) + ':' + String(Math.ceil(s) % 60).padStart(2, '0');
const set = (el, v) => { if (el && el._v !== v) { el._v = v; el.textContent = v; } };
const cls = (el, c, on) => el && el.classList.toggle(c, !!on);

/* ---- Hljóð ---- */
let AC = null;
function tone(f, d, { type = 'triangle', v = 0.12, to = f, at = 0 } = {}) {
  if (!S.sound || !AC) return;
  try {
    const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.03);
  } catch (e) { /* hljóð má bregðast */ }
}
function noise(d, v) {
  if (!S.sound || !AC) return;
  try {
    const b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 2;
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(AC.destination); s.start();
  } catch (e) { /* hljóð má bregðast */ }
}
const SFX = {
  tap: () => tone(330, 0.07, { to: 420 }), coin: () => { tone(880, 0.08); tone(1320, 0.12, { at: 0.06 }); },
  buy: () => { tone(440, 0.07, { type: 'square', v: 0.05 }); tone(660, 0.09, { type: 'square', v: 0.05, at: 0.05 }); }, no: () => tone(170, 0.12, { type: 'square', v: 0.05, to: 130 }),
  big: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, { at: i * 0.08 })), loan: () => tone(220, 0.5, { type: 'sine', v: 0.2, to: 640 }),
  event: () => { tone(740, 0.16); tone(988, 0.24, { at: 0.15 }); },
  crash: () => { tone(1200, 0.12, { type: 'sine', v: 0.25, to: 300 }); noise(1.8, 0.7); [392, 370, 349, 311].forEach((f, i) => tone(f, i === 3 ? 0.9 : 0.3, { type: 'sawtooth', v: 0.07, at: 1.2 + i * 0.3 })); }
};
addEventListener('pointerdown', () => {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume().catch(() => {}); } catch (e) { /* ekkert hljóð */ }
}, true);

/* ---- Vistun ---- */
function save() {
  if (wiped) return;
  S.savedAt = here === 'utrasin' ? Date.now() : wall; // utan leiksins safnast tekjur upp eins og hann væri lokaður
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); saveWorks = true; } catch (e) { saveWorks = false; }
}
function load() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { /* engin eða skemmd vistun */ }
  if (!raw && window.claude?.hot?.data) raw = window.claude.hot.data; // aðeins þegar leikurinn er opnaður sem síða á claude.ai
  return reviveState(raw);
}

/* ---- Tilkynningar og spjöld ---- */
function toast(head, text, icon) {
  const d = document.createElement('div'); d.className = 'toast';
  d.innerHTML = `${icon || ''}<span><b>${head}</b>${text}</span>`;
  toasts.push(d); if (toasts.length === 1) nextToast();
}
const toasts = []; // ein tilkynning í einu
function nextToast() {
  if (!toasts.length) return;
  $('toasts').replaceChildren(toasts[0]);
  setTimeout(() => { toasts.shift().remove(); nextToast(); }, toasts.length > 2 ? 1800 : 3600);
}
// acts: { nafn: fall }. Hnappar með data-s="nafn" loka spjaldinu og keyra fallið.
let sheetActs = {}, sheetAt = 0, sheetFirm = false;
function sheet(html, acts = {}, firm = false) {
  sheetActs = acts; sheetFirm = firm; sheetAt = Date.now();
  const d = $('sheet'); d.innerHTML = html; if (!d.open) d.showModal(); d.scrollTop = 0;
}
$('sheet').addEventListener('cancel', e => { if (sheetFirm) e.preventDefault(); });
$('sheet').addEventListener('click', e => {
  if (Date.now() - sheetAt < 350) return; // kemur í veg fyrir óvart-smelli þegar spjald birtist
  if (e.target === $('sheet') && !sheetFirm) return $('sheet').close();
  const b = e.target.closest('[data-s]'); if (!b) return;
  const f = sheetActs[b.dataset.s]; $('sheet').close(); if (f) f();
});

/* ---- Bærinn ---- */
function drawTown() {
  if (crashing) return;
  const st = stageOf(S), key = st + '|' + S.n.map(n => n > 0 ? 1 : 0).join('');
  if (drawTown.key === key) return; drawTown.key = key;
  document.querySelectorAll('#town .rise').forEach(e => cls(e, 'up', st >= +e.dataset.st));
  document.querySelectorAll('#town .house').forEach(e => cls(e, 'gone', st >= +e.dataset.st));
  document.querySelectorAll('#town .pop').forEach(e => cls(e, 'up', S.n[+e.dataset.biz] > 0));
}

/* ---- Listar ---- */
const visible = () => { let k = 0; while (k < NB && S.n[k]) k++; for (let i = k; i < NB; i++) if (S.n[i]) k = i + 1; return k; };
const shopUps = () => upgradeList.filter(u => !S.up[u.id] && (u.biz < 0 || S.n[u.biz])).slice(0, 8);
const upName = u => L().ups[u.biz < 0 ? 'all' : CFG.biz[u.biz].id][u.k];
const mult = m => '×' + num(m, 2);

function build() {
  const t = L(), k = visible(); let h = '';
  if (tab === 0) {
    h = '<div class="tip" id="tip" hidden></div>';
    for (let i = 0; i < k; i++) h += `<div class="card" data-i="${i}" style="--c:${BIZ_COLOR[i]}">
      <button class="run" data-a="run" data-i="${i}" aria-label="${t.biz[i][0]}"><span class="art">${svg('0 0 64 64', BIZ_ART[i])}<span class="bossy">${face(i)}</span></span>
      <span class="mid"><span class="nm">${t.biz[i][0]}<span class="cnt"></span></span><span class="bar"><i></i><b><span class="pay"></span><span class="tm"></span></b></span><span class="ms"></span></span></button>
      <button class="btn" data-a="buy" data-i="${i}"><small></small><span class="pr"></span></button></div>`;
    if (k < NB) h += `<div class="card lock"><span class="art">${svg('0 0 64 64', BIZ_ART[k])}</span><span class="mid"><span class="nm">${t.biz[k][0]}</span><span class="ms">${kr(payOf({ ...S, n: S.n.map((n, i) => i === k ? 1 : n) }, k, false))} / ${dur(CFG.biz[k].time)}</span></span><button class="btn" data-a="buy1" data-i="${k}"><small>${t.buy} ×1</small><span>${kr(CFG.biz[k].cost, true)}</span></button></div>`;
  } else if (tab === 1) {
    for (let i = 0; i < Math.min(NB, k + 1); i++) { const b = t.biz[i], own = S.n[i] > 0;
      h += `<div class="card${own ? '' : ' lock'}" style="--c:${BIZ_COLOR[i]};align-items:center"><span class="art">${own ? face(i) : svg('0 0 64 64', BIZ_ART[i])}</span><span class="mid"><span class="nm">${own ? b[1] : b[0]}</span><span class="q">${own ? (S.lang === 'is' ? '„' + b[2] + '“' : '“' + b[2] + '”') : t.needBiz + ' ' + b[0]}</span>${own ? `<span class="ms">${t.runs} ${b[0]}</span>` : ''}</span>
      ${!own ? '' : S.boss[i] ? `<span class="btn wht">${t.hired}</span>` : `<button class="btn" data-a="hire" data-i="${i}" data-cost="${CFG.biz[i].boss}"><small>${t.hire}</small>${kr(CFG.biz[i].boss, true)}</button>`}</div>`; }
  } else if (tab === 2) {
    const l = shopUps();
    h = l.map(u => `<div class="card" style="--c:${u.biz < 0 ? '#ffc83d' : BIZ_COLOR[u.biz]};align-items:center"><span class="art">${u.biz < 0 ? ICON.tabs[2] : svg('0 0 64 64', BIZ_ART[u.biz])}</span><span class="mid"><span class="nm">${upName(u)}</span><span class="q">${u.biz < 0 ? t.upAll : t.biz[u.biz][0]}: ${mult(u.mult)} ${t.income}</span></span><button class="btn" data-a="up" data-id="${u.id}" data-cost="${u.cost}"><small>${t.buy}</small>${kr(u.cost, true)}</button></div>`).join('') || `<p class="tip calm">${t.upNone}</p>`;
    const d = upgradeList.filter(u => S.up[u.id]); if (d.length) h += `<div class="sub">${t.upDone}</div><div class="done">${d.map(upName).join(' · ')}</div>`;
  } else h = t.ach.map((a, i) => `<div class="card ach${S.ach[i] ? '' : ' no'}" style="align-items:center"><span class="art">${ICON.tabs[3]}</span><span class="mid"><span class="nm">${a[0]}</span><span class="q">${a[1]}</span></span></div>`).join('');
  const el = $('list'), top = build.tab === tab ? el.scrollTop : 0; el.innerHTML = h; el.scrollTop = top; build.tab = tab;
  rows = tab ? [] : [...el.querySelectorAll('.card[data-i]')].map(c => ({ c, i: +c.dataset.i, bar: c.querySelector('.bar i'), tm: c.querySelector('.tm'), pay: c.querySelector('.pay'), cnt: c.querySelector('.cnt'), ms: c.querySelector('.ms'), buy: c.querySelector('.btn'), k: c.querySelector('.btn small'), pr: c.querySelector('.pr') }));
  $('modes').hidden = tab !== 0; $('modes').style.display = tab ? 'none' : '';
  $('tabs').innerHTML = t.tabs.map((n, i) => `<button role="tab" aria-selected="${i === tab}" data-a="tab" data-i="${i}">${ICON.tabs[i]}${n}</button>`).join('');
  $('modes').innerHTML = [1, 10, 100, 'max'].map(m => `<button data-a="mode" data-m="${m}" aria-pressed="${S.buy === m}">${t.buyModes[m]}</button>`).join('');
  build.key = key();
}
let rows = [];
const key = () => tab + S.lang + S.buy + (tab === 0 ? visible() : tab === 1 ? S.boss.join('') + visible() : tab === 2 ? Object.keys(S.up).length + '.' + visible() : Object.keys(S.ach).length) + '|' + S.crashes;
const buyCount = i => S.buy === 'max' ? Math.max(1, maxUnits(S, i)) : S.buy;

function tipNow() {
  const t = L(), first = !S.crashes, n = trustNow(S);
  if (n >= Math.max(CFG.trust.hint, S.trust * 0.8)) return t.crashTip;
  if (!first) return '';
  if (!S.allTime) return t.tips[0];
  if (!S.boss[0]) return S.n[0] < 6 ? t.tips[1] : t.tips[2];
  if (bosses(S) >= CFG.loan.bosses && !S.loans && S.run < 1e6) return t.tips[3];
  return '';
}

// Uppfærir texta og takka, 10 sinnum á sekúndu
let shown = 0;
function refresh() {
  const t = L(); if (build.key !== key()) build();
  const rate = autoRate(S);
  set($('rate'), rate ? kr(rate) + ' ' + t.perSec : '');
  set($('trust'), num(S.trust, 0) + ' (+' + num((trustMult(S) - 1) * 100, 0) + '%)');
  const b = S.bubble, hot = b >= CFG.hot;
  cls(document.documentElement, 'hot', hot && !crashing && here === 'utrasin');
  set($('bubN'), (S.lang === 'is' ? num(b, 0) : num(b, 0)) + '%'); $('bubBar').style.transform = `scaleX(${b / 100})`; $('meter').setAttribute('aria-valuenow', Math.round(b));
  if (!crashing) $('bubS').style.transform = `scale(${(0.14 + 0.86 * (b / 100) ** 0.85).toFixed(3)})`;
  const loan = loanSize(S), dead = b + CFG.loan.bubble >= 100, armed = arm > Date.now();
  set($('loanT'), armed && dead ? t.loanBurst : t.loan); set($('loanS'), loan ? '+' + kr(loan) + ' · ' + t.bubble.toLowerCase() + ' +' + CFG.loan.bubble : t.loanLocked);
  cls($('loan'), 'off', !loan); cls($('loan'), 'arm', armed && dead);
  const tn = trustNow(S); set($('crashS'), t.trustNow + ' +' + num(tn, 0)); cls($('crashB'), 'off', !tn); cls($('crashB'), 'glow', tn >= Math.max(CFG.trust.hint, S.trust * 0.8));
  $('boosts').innerHTML = S.boosts.slice(-3).map(x => `<span>${mult(x.m)} · ${Math.ceil(x.t)} ${t.sec}</span>`).join('');
  for (const r of rows) {
    const i = r.i, k = buyCount(i), c = unitCost(S, i, k), nx = nextMilestone(S.n[i]);
    set(r.cnt, num(S.n[i], 0)); set(r.pay, kr(payOf(S, i))); set(r.ms, nx ? `${mult(CFG.milestoneMult)} ${S.lang === 'is' ? 'við' : 'at'} ${nx}` : t.maxed);
    set(r.k, t.buy + ' ×' + num(k, 0)); set(r.pr, kr(c, true)); cls(r.buy, 'off', c > S.money);
    cls(r.c, 'managed', S.boss[i]); cls(r.c, 'idle', !S.on[i] && !S.boss[i]);
  }
  document.querySelectorAll('#list [data-cost],#list [data-a=buy1]').forEach(e => cls(e, 'off', +(e.dataset.cost || CFG.biz[e.dataset.i].cost) > S.money));
  if (tab === 0) { const x = tipNow(), e = $('tip'); e.hidden = !x; set(e, x); }
  const tb = $('tabs').children;
  cls(tb[1], 'dot', CFG.biz.some((b, i) => S.n[i] && !S.boss[i] && S.money >= b.boss)); cls(tb[2], 'dot', shopUps().some(u => S.money >= u.cost));
  drawTown(); feats();
}
// Uppfærir stikur og peningatölu í hverjum ramma
function paint() {
  shown += (S.money - shown) * 0.25; if (Math.abs(S.money - shown) < Math.max(0.5, S.money * 1e-4)) shown = S.money;
  const m = kr(Math.floor(shown), false, true); set($('money'), m); cls($('money'), 'long', m.length > 14);
  for (const r of rows) {
    const T = CFG.biz[r.i].time, p = S.on[r.i] ? Math.min(1, S.prog[r.i] / T) : 0;
    r.bar.style.transform = `scaleX(${p.toFixed(3)})`;
    set(r.tm, S.on[r.i] ? (T < 3 ? '' : clock(T - S.prog[r.i])) : L().tapToRun);
  }
}
function plus(i, x) {
  const r = rows[i]; if (!r || (S.boss[i] && CFG.biz[i].time < 3)) return;
  const e = document.createElement('span'); e.className = 'plus'; e.textContent = '+' + kr(x); r.c.append(e); setTimeout(() => e.remove(), 900);
}

/* ---- Fréttir ---- */
const NEWS_IF = {
  any: () => 1, early: s => stageOf(s) <= 1 && !s.crashes, mid: s => stageOf(s) >= 3 && stageOf(s) < 6, rich: s => stageOf(s) >= 6,
  boss3: s => bosses(s) >= 3, loans: s => s.loans >= 3, boost: s => s.boosts.some(b => b.m > 1), pylsa50: s => s.n[0] >= 50,
  again: s => s.crashes >= 1 && s.runTime < 900, again3: s => s.crashes >= 3, warm: s => s.bubble >= 40 && s.bubble < CFG.hot, hot: s => s.bubble >= CFG.hot, edge: s => s.bubble >= 86
};
for (let i = 1; i < NB; i++) NEWS_IF['b' + i] = s => s.n[i] > 0 && !(s.n[i + 1] > 5);
let newsLog = [], newsIdx = 0, newsT = 0;
function nextNews() {
  const l = L().news; let pool = l.map((n, i) => i).filter(i => NEWS_IF[l[i][0]](S));
  if (S.bubble >= CFG.hot) pool = pool.filter(i => l[i][0] === 'hot' || l[i][0] === 'edge');
  const fresh = pool.filter(i => !newsLog.includes(i)); if (fresh.length) pool = fresh;
  const own = pool.filter(i => l[i][0] !== 'any'); if (own.length && Math.random() < 0.75) pool = own;
  newsIdx = pool[Math.floor(Math.random() * pool.length)]; newsLog.push(newsIdx); newsLog = newsLog.slice(-7); showNews();
}
function showNews() { newsT = 0; const p = document.createElement('p'); p.textContent = L().news[newsIdx][1].replace('{pylsa}', num(S.n[0], 0)); $('newsP').replaceChildren(p); }

/* ---- Afrek ---- */
const FEATS = [s => s.allTime > 0, s => bosses(s) > 0, s => s.n[0] >= 25, s => s.run >= 1e6, s => s.loans > 0, s => s.loans >= 10, s => s.bubble >= CFG.hot, s => s.bubble >= 95 && s.bubble < 100,
  s => s.run >= 5e7 && !s.loans, s => s.run >= 1e9, s => s.n.every(n => n > 0), s => s.n.some(n => n >= 200), s => s.crashes > s.forced, s => s.forced > 0, s => s.trust >= 100];
function feats() {
  if (crashing || here !== 'utrasin') return;
  FEATS.forEach((f, i) => { if (!S.ach[i] && f(S)) { S.ach[i] = 1; toast(L().ach[i][0], L().ach[i][1], ICON.tabs[3]); SFX.big(); } });
}

/* ---- Viðburðir ---- */
function effText(e) {
  const t = L(), out = [];
  if (e.odds) return `${t.odds.replace('{p}', Math.round(e.odds[0] * 100))} ${effText(e.odds[1])}, ${t.or} ${effText(e.odds[2]).replace(/^./, c => c.toLowerCase())}`;
  if (e.cash) out.push('+' + kr(autoRate(S, false) * 60 * e.cash) + ' ' + t.cashNow);
  if (e.lose) out.push(`${t.loses} ${num(e.lose * 100, 0)}% ${t.ofMoney}`);
  if (e.boost) out.push(`${mult(e.boost[0])} ${t.income} ${t.eventTime} ${dur(e.boost[1])} (${e.boost[2] ? e.boost[2].map(i => t.biz[i][0].toLowerCase()).join(', ') : t.all})`);
  if (e.bub) out.push(S.bubble + e.bub >= 100 ? `<em>${t.bursts}</em>` : `${t.bubble.toLowerCase()} ${e.bub > 0 ? '+' : '−'}${Math.abs(e.bub)}`);
  return out.join(' · ');
}
let lastEv = '';
function openEvent(id) {
  const ids = Object.keys(CFG.events); while (!id || id === lastEv) id = ids[Math.floor(Math.random() * ids.length)]; lastEv = id;
  S.nextEvent = CFG.event.min + Math.random() * (CFG.event.max - CFG.event.min);
  const x = L().events[id], e = CFG.events[id], pick = k => () => {
    const r = applyEffect(S, e[k]); S.evDone++; if (e[k].odds) toast(x[2 + k], effText(r)); (r.cash || (r.boost && r.boost[0] > 1) ? SFX.coin : SFX.tap)(); afterRisk(); };
  SFX.event();
  sheet(`<div class="pic">${svg('0 0 160 100', EVENT_ART[id]).replace('<svg', '<svg preserveAspectRatio="xMidYMax slice"')}</div><div class="sheet"><h2>${x[0]}</h2><p>${x[1]}</p>${[0, 1].map(k => `<button class="btn ${k ? 'wht' : ''} opt" data-s="${k}">${x[2 + k]}<small>${effText(e[k])}</small></button>`).join('')}</div>`, { 0: pick(0), 1: pick(1) }, true);
}

/* ---- Lán og hrun ---- */
function loanTap() {
  if (!loanSize(S)) return SFX.no();
  if (S.bubble + CFG.loan.bubble >= 100 && arm < Date.now()) { arm = Date.now() + 3000; SFX.no(); return refresh(); }
  arm = 0; takeLoan(S); SFX.loan(); afterRisk();
}
function afterRisk() { if (burst(S)) doCrash(true); else refresh(); }
const bonus = n => num(n * CFG.trust.bonus * 100, 0) + '%';
function askCrash() {
  const c = L().crash, n = trustNow(S);
  sheet(`<div class="sheet"><h2>${c.title}</h2>${n ? `<div class="gain">${ICON.trust}<div>${c.gain}<b>+${num(n, 0)} ${L().trust}</b></div></div><dl><dt>${c.bonus}</dt><dd>+${bonus(S.trust)} → +${bonus(S.trust + n)}</dd></dl><p>${c.lose}</p><button class="btn red" data-s="yes">${c.yes}</button>` : `<p>${c.none}</p>`}<button class="btn wht" data-s="no">${n ? c.no : L().close}</button></div>`, { yes: () => doCrash(false) });
}
const RUIN = svg('0 0 340 120', `<path d="M0 0h340v120H0z" fill="#cfd6da"/><path d="M0 84l60 -40 50 30 60 -46 70 50 40 -24 60 36v30H0z" fill="#aab6bd"/><g transform="rotate(16 90 110)"><path d="M64 26h40v90H64z" fill="#7e909b"/><path d="M70 34h28M70 46h28M70 58h28M70 70h28M70 82h28" stroke="#fff" stroke-width="5" stroke-dasharray="7 4"/></g><g transform="rotate(-22 250 112)"><path d="M232 44h34v74h-34z" fill="#5f717c"/><path d="M238 52h22M238 64h22M238 76h22M238 88h22" stroke="#fff" stroke-width="5" stroke-dasharray="6 3"/></g><path d="M0 104q30 -14 60 -4t70 -2 60 4 70 -6 80 6v18H0z" fill="#56646d"/><path d="M286 30h30M300 30v66" stroke="#56646d" stroke-width="3"/><g transform="translate(142 44) scale(1.02)">${BIZ_ART[0]}</g>`);
function doCrash(forced) {
  if (crashing) return;
  arm = 0; crashing = true; const c = L().crash;
  if ($('sheet').open) $('sheet').close();
  const got = crash(S, forced); save(); SFX.crash();
  document.documentElement.classList.remove('hot'); $('app').classList.add('crashing');
  const pick = [...L().crashNews].sort(() => Math.random() - 0.5).slice(0, 3);
  setTimeout(() => {
    $('crash').innerHTML = [...Array(9)].map((_, i) => `<i class="money" style="left:${4 + i * 11}%;animation-duration:${4 + (i * 7) % 5}s;animation-delay:${-(i * 13) % 7}s"></i>`).join('') +
      `<div class="paper"><div class="mast"><b>${c.paper}</b><span>${c.extra}</span></div><h2>${forced ? c.headForced : c.headOwn}</h2><p class="lead">${forced ? c.subForced : c.subOwn}</p>${RUIN}<ul>${pick.map(x => `<li>${x}</li>`).join('')}</ul></div>
      <div class="got"><b>+${num(got, 0)} ${c.got}</b>${forced ? `<p>${c.half}</p>` : ''}<p>${c.total.replace('{a}', num(S.trust, 0)).replace('{b}', num(S.trust * CFG.trust.bonus * 100, 0))}</p></div><button class="btn" id="again">${c.again}</button>`;
    $('crash').classList.add('on'); $('crash').scrollTop = 0;
    $('again').onclick = () => { $('crash').classList.remove('on'); $('app').classList.remove('crashing'); crashing = false; shown = 0; tab = 0; newsLog = []; drawTown.key = ''; wall = Date.now(); build(); refresh(); nextNews(); SFX.coin(); save(); };
    $('again').focus({ preventScroll: true });
  }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 300 : 1900);
}

/* ---- Stillingar og kveðjur ---- */
function settings() {
  const t = L(), s = t.set;
  sheet(`<div class="sheet"><h2>${s.title}</h2>
    <div class="row">${s.sound}<button class="btn wht" data-s="snd">${S.sound ? s.on : s.off}</button></div>
    <div class="row">${s.lang}<button class="btn wht" data-s="lang">${s.langBtn}</button></div>
    <h3>${s.stats}</h3><dl><dt>${s.run}</dt><dd>${kr(S.run)}</dd><dt>${s.best}</dt><dd>${kr(S.best)}</dd><dt>${s.allTime}</dt><dd>${kr(S.allTime)}</dd><dt>${s.crashes}</dt><dd>${S.crashes}</dd><dt>${s.forced}</dt><dd>${S.forced}</dd><dt>${s.played}</dt><dd>${dur(S.played)}</dd></dl>
    <h3>${s.how}</h3><p>${s.howText.replace('{m}', CFG.loan.minutes).replace('{b}', CFG.loan.bubble).replace('{s}', Math.round(1 / CFG.bubbleDrop))}</p><p class="q">${saveWorks ? s.saveOk : s.saveBad}</p>
    <button class="btn" data-s="x">${t.close}</button><button class="txt" data-s="reset">${s.reset}</button></div>`, {
    snd: () => { flipSound(); settings(); },
    lang: () => { flipLang(); settings(); },
    reset: () => sheet(`<div class="sheet"><h2>${s.resetAsk}</h2><p>${s.resetText}</p><button class="btn red" data-s="yes">${s.resetYes}</button><button class="btn wht" data-s="no">${t.cancel}</button></div>`, {
      yes: () => { const keep = { lang: S.lang, sound: S.sound, friend: S.friend }; S = Object.assign(newState(), keep, { seen: true }); shown = 0; tab = 0; newsLog = []; build(); refresh(); nextNews(); save(); }
    })
  });
}
function flipSound() { S.sound = !S.sound; SFX.coin(); save(); }
function flipLang() { S.lang = S.lang === 'is' ? 'en' : 'is'; label(); save(); }
function welcomeBack(r) {
  const b = L().back, had = r.gain > 0;
  sheet(`<div class="sheet"><h2>${b.title}</h2><p>${(had ? b.text : b.none).replace('{t}', dur(r.away))}</p>${had ? `<div class="sum">+${kr(r.gain)}</div>` : ''}${had && r.away > CFG.offlineMax ? `<p class="q">${b.cap.replace('{h}', CFG.offlineMax / 3600)}</p>` : ''}<button class="btn" data-s="go">${had ? b.go : b.goNone}</button></div>`, { go: () => had && SFX.coin() });
}
function away(sec) { // var í burtu í sec sekúndur
  const r = offline(S, sec); r.away = sec; shown = S.money;
  if (sec >= 60 && !$('sheet').open && !crashing) welcomeBack(r);
  save();
}
function label() { // fastir textar
  const t = L(); document.documentElement.lang = S.lang;
  set($('bubT'), t.bubble); $('meter').setAttribute('aria-label', t.bubble); set($('crashT'), t.crashBtn); $('gear').setAttribute('aria-label', t.set.title); $('home').setAttribute('aria-label', t.hub.home); $('bag').setAttribute('aria-label', t.shop.title); $('trustP').setAttribute('title', t.trust); set($('trustL'), t.trust);
  build(); refresh(); showNews(); drawHub(); labelRettir();
}

/* ---- Smellir ---- */
$('app').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || crashing) return;
  const i = +b.dataset.i, a = b.dataset.a;
  if (a === 'run') { if (start(S, i)) SFX.tap(); }
  else if (a === 'buy' || a === 'buy1') {
    const was = milestoneMult(S.n[i]);
    if (!buyUnits(S, i, a === 'buy1' ? 1 : S.buy)) return SFX.no();
    refresh(); if (milestoneMult(S.n[i]) > was) { SFX.big(); const c = rows[i]?.c; if (c) { c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); } toast(L().biz[i][0], `${num(S.n[i], 0)}: ${mult(milestoneMult(S.n[i]) / was)} ${L().income}`); } else SFX.buy();
  }
  else if (a === 'hire') hire(S, i) ? SFX.big() : SFX.no();
  else if (a === 'up') upgrade(S, b.dataset.id) ? SFX.big() : SFX.no();
  else if (a === 'mode') { S.buy = b.dataset.m === 'max' ? 'max' : +b.dataset.m; SFX.tap(); }
  else if (a === 'tab') { tab = i; SFX.tap(); }
  else if (a === 'loan') return loanTap();
  else if (a === 'crash') return askCrash();
  else if (a === 'set') return settings();
  else if (a === 'home') return go('hub');
  else if (a === 'shop') return shop('utrasin');
  refresh();
});

/* ---- Leiklykkja ---- */
let wall = Date.now(), uiT = 0, saveT = 0;
function step(dt) {
  tick(S, dt, (i, x) => { plus(i, x); if (!S.boss[i]) SFX.coin(); });
  S.nextEvent -= dt;
  if (S.nextEvent <= 0 && bosses(S) && !$('sheet').open) openEvent();
}
function frame() {
  requestAnimationFrame(frame);
  if (here !== 'utrasin') return;
  const now = Date.now(), dt = Math.max(0, (now - wall) / 1000); wall = now;
  if (!crashing) {
    if (dt > 5) away(dt); else step(dt);
    uiT += dt; saveT += dt; newsT += dt;
    if (saveT >= CFG.autosave) { saveT = 0; save(); }
    if (newsT > 9) nextNews();
    if (uiT > 0.1) { uiT = 0; refresh(); }
    paint();
  }
}
function welcome() { const w = L().welcome; S.seen = true; sheet(`<div class="pic" style="aspect-ratio:16/9;background:#79c0dc">${svg('0 0 160 90', `<path d="M0 62l30 -34 22 20 28 -36 34 40 18 -14 28 24v28H0z" fill="#7fa9bf"/><path d="M80 12l-14 18 8 -2 6 5 7 -5 7 1z" fill="#fff"/><path d="M0 70h160v20H0z" fill="#8a7a6c"/><path d="M0 82h160v8H0z" fill="#2b90a9"/><g transform="translate(46 18) scale(1.06)">${BIZ_ART[0]}</g><path d="M122 58q5 -6 9 0q4 -6 9 0" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round"/>`)}</div><div class="sheet"><h2>${w.title}</h2><p>${w.text}</p><button class="btn" data-s="go">${w.go}</button></div>`, {}); }
