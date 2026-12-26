/* ======================================================================
   7. RÉTTIR – viðmót
   ====================================================================== */
const RC = CFG.rettir, PENXY = [[98, 200], [302, 200], [98, 400], [302, 400]], QXY = [[200, 300, 1.12], [200, 106, 0.72], [222, 58, 0.56], [196, 22, 0.44]];
// Laus blettur í dilknum, ekki ofan á skiltinu
function pileSpot(q) { for (let i = 0; i < 40; i++) { const a = ([180, 270, 90, 0][q] + rnd(16, 74)) * Math.PI / 180, r = rnd(104, 158), x = 200 + r * Math.cos(a) - PENXY[q][0], y = 300 + r * Math.sin(a) - PENXY[q][1]; if (Math.hypot(x, y) > 34 && !(Math.abs(y - 42) < 14 && Math.abs(x) < 50)) return [Math.round(x), Math.round(y)]; } return [0, -44]; }
let R = null, rLast = 0, rBusy = 0, rGo = 0, rDog = 0;
const polar = (r, a) => [200 + r * Math.cos(a * Math.PI / 180), 300 + r * Math.sin(a * Math.PI / 180)].map(x => x.toFixed(1)).join(' ');
const sector = q => { const a = [180, 270, 90, 0][q]; return `M${polar(78, a)}L${polar(182, a)}A182 182 0 0 1 ${polar(182, a + 90)}L${polar(78, a + 90)}A78 78 0 0 0 ${polar(78, a)}z`; };
const stones = d => `<path d="${d}" stroke="#4d5551" stroke-width="15" fill="none" stroke-linecap="round" transform="translate(0 4)"/><path d="${d}" stroke="#7b847f" stroke-width="14" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#aab2ac" stroke-width="8" stroke-dasharray="13 6 8 5 17 6" fill="none" stroke-linecap="round" transform="translate(0 -1.500)"/>`;
function rettirField() {
  const arc = (r, a, b) => `M${polar(r, a)}A${r} ${r} 0 0 1 ${polar(r, b)}`;
  return `<svg id="rf" viewBox="0 0 400 500"><path d="M232 -116q30 70 -30 126t-26 110h48q-4 -50 26 -112t-14 -124z" fill="#b98f55"/><circle cx="200" cy="304" r="196" fill="#5d6a2c" opacity=".5"/><circle cx="200" cy="300" r="186" fill="#b98f55"/>
  ${[0, 1, 2, 3].map(q => `<g class="pen" data-pen="${q}"><path class="pf" d="${sector(q)}"/></g>`).join('')}
  <path d="M178 112h44v376h-44z" fill="#b98f55"/><circle cx="200" cy="300" r="76" fill="#c79d62"/><path d="M160 276q8 -5 16 0M214 338q8 -5 16 0M226 262q6 -4 12 0M168 330q6 -4 12 0" stroke="#a87d44" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${stones(arc(184, 277, 443))}${stones(arc(184, 97, 263))}${stones('M178 122V200M222 122V200M178 400V478M222 400V478M22 300H102M298 300H378')}${[[-58, -32], [212, 238], [148, 122], [32, 58]].map(([a, b]) => stones(arc(78, a + 0, b))).slice(0, 0).join('')}
  <g id="rp">${[0, 1, 2, 3].map(q => `<g transform="translate(${PENXY[q]})"><g class="pile"></g><g class="psign"></g></g>`).join('')}</g><g id="rq"></g><g id="rx"></g></svg>`;
}
const RHILLS = `<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-60 -200h520v460H-60z" fill="#a9d6e8"/><circle cx="300" cy="96" r="22" fill="#fff3b8"/><g class="cloud" style="--d:-50s" fill="#fff" opacity=".85"><path d="M20 92h46a8 8 0 0 0-3-15 12 12 0 0 0-22-5 10 10 0 0 0-16 7 7 7 0 0 0-5 13z"/></g><path d="M-60 220L10 120l44 38 56 -70 60 70 40 -28 60 60 60 -74 60 60 70 40v60H-60z" fill="#8a7bb0"/><path d="M110 88l-22 28 11 -3 9 7 9 -8 11 5 4 -6zM330 116l-18 22 10 -2 8 6 8 -7 8 2z" fill="#fff"/><path d="M-60 236q80 -60 170 -40t150 -6 200 20v60H-60z" fill="#c9822b"/><path d="M-60 248q100 -40 200 -24t170 -6 150 14v40H-60z" fill="#a9a03c"/></svg>`;
function buildRettir() {
  $('rettir').innerHTML = `<div class="rhills">${RHILLS}<div class="ghud"><button class="ico" data-r="pause"><span>${ICON.home}</span></button><div class="gstat"><b id="rScore">0</b><span id="rCombo"></span></div><div class="gstat r"><b id="rTime">60</b></div></div><div class="rtime"><i id="rBar"></i></div></div><div class="rfield">${rettirField()}<div id="rMsg" aria-live="polite"></div></div><div class="rbot"><button class="btn red" data-pen="-1" id="rNot"></button><button class="btn" data-r="dog" id="rDogB"></button></div>`;
  labelRettir();
}
function labelRettir() {
  if (!$('rNot')) return; const t = L().rettir;
  $('rNot').innerHTML = `${t.not}<small>${t.notSub}</small>`; $('rDogB').innerHTML = `${t.dog}<small>${fill(t.dogSub, { n: RC.dog })}</small>`; $('rettir').querySelector('[data-r=pause]').setAttribute('aria-label', L().hub.home);
  if (R) drawPens(); hudR();
}
function drawPens() {
  document.querySelectorAll('#rf .pen').forEach((e, q) => { const on = q < R.open; cls(e, 'shut', !on); e.querySelector('.pf').setAttribute('fill', on ? FARM[R.farms[q]][0] : '#7d8a3a'); });
  document.querySelectorAll('#rp .psign').forEach((e, q) => { const f = R.farms[q]; e.innerHTML = q < R.open ? `${mark(f, 25)}<text y="46">${L().rettir.farms[f]}</text>` : '<path d="M-26 -12h52M-26 0h52M-26 12h52M-20 -18v36M20 -18v36" stroke="#5b4325" stroke-width="5" stroke-linecap="round"/>'; });
}
function drawQueue(instant) {
  const q = $('rq');
  R.q.forEach((a, i) => { let e = a.el; if (!e) { e = a.el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); e.innerHTML = `<g class="trot">${beastG(a.kind, a.farm)}</g>`; q.prepend(e); e.style.transform = 'translate(214px,-30px) scale(.36)'; void e.getBoundingClientRect(); } const [x, y, s] = QXY[i]; e.style.transform = `translate(${x}px,${y}px) scale(${s})`; cls(e, 'first', !i); });
}
function hudR() { if (!R) return; const m = comboOf(R); set($('rScore'), num(R.score, 0)); set($('rCombo'), m > 1 ? `×${m} · ${R.streak} ${L().rettir.combo}` : ''); set($('rTime'), String(Math.max(0, Math.ceil(R.t)))); $('rBar').style.transform = `scaleX(${Math.min(1, Math.max(0, R.t / RC.time))})`; cls($('rTime'), 'low', R.t < 10); $('rDogB').hidden = !S.friend; cls($('rDogB'), 'off', R.dogUsed); }
function msgR(x, bad) { const d = document.createElement('div'); d.textContent = x; d.className = bad ? 'bad' : ''; $('rMsg').replaceChildren(d); }
SFX.baa = (f = 340) => { for (let i = 0; i < 5; i++) tone(f * (i % 2 ? 1.07 : 1), 0.09, { type: 'sawtooth', v: 0.05, at: i * 0.06, to: f * 0.96 }); };

function introRettir() {
  const t = L().rettir, p = P.rettir;
  sheet(`<div class="pic ypic">${svg('0 0 320 130', `<path d="M0 0h320v130H0z" fill="#d9a23c"/><path d="M0 108h320v22H0z" fill="#a9a03c"/><g transform="translate(66 74)">${beastG('kind', 0)}</g><g transform="translate(166 78) scale(.94)">${beastG('hag', 1)}</g><g transform="translate(262 74) scale(.98)">${beastG('gestur', null)}</g>`)}</div><div class="sheet"><h2>${t.title}</h2><ul class="how">${t.how.map(x => `<li>${x}</li>`).join('')}</ul>${P.whistle ? `<p class="proto">${fill(t.whistle, { s: CFG.shop.whistle.sec, n: P.whistle })}</p>` : ''}<button class="btn" data-s="go">${t.start}</button><div class="two"><button class="btn wht" data-s="book">${t.book} ${Object.keys(p.book).length}/12</button><button class="btn wht" data-s="shop">${L().shop.title}</button></div><button class="txt" data-s="home">${L().hub.home}</button></div>`,
    { go: startRettir, book: () => bookSheet(introRettir), shop: () => shop('rettir', introRettir), home: () => go('hub') }, true);
}
function bookSheet(back) {
  const t = L().rettir;
  sheet(`<div class="sheet"><h2>${t.book}</h2><p class="q">${t.bookNote}</p><div class="book">${[...SHEEP, ...NOT_SHEEP].map(k => { const f = P.rettir.book[k]; return `<div class="${f ? '' : 'no'}">${beastSvg(k, null)}<span><b>${f ? t.beasts[k][0] : t.unknown}</b>${f ? t.beasts[k][1] : ''}</span></div>`; }).join('')}</div><button class="btn wht" data-s="x">${L().close}</button></div>`, { x: back }, true);
}
function startRettir() {
  let extra = 0; if (P.whistle > 0) { P.whistle--; extra = CFG.shop.whistle.sec; saveP(); }
  R = newRound(extra); rDog = 0; rBusy = 0; $('rq').innerHTML = ''; $('rx').innerHTML = ''; document.querySelectorAll('#rp .pile').forEach(e => e.innerHTML = '');
  drawPens(); drawQueue(); hudR(); rGo = 1.3; msgR(L().rettir.ready[0]); SFX.event();
}
function choose(pen) {
  if (!R || rGo > 0 || rBusy > 0 || R.t <= 0 || pen >= R.open) return;
  const t = L().rettir, a = R.q[0], pal = [...R.farms], o = sortTo(R, pen), el = a.el; rBusy = 0.07;
  const [x, y] = pen < 0 ? [200, 540] : PENXY[pen]; $('rx').append(el);
  if (o.right) {
    const spot = pen < 0 ? [0, 0] : pileSpot(pen); el.style.transform = `translate(${x + spot[0]}px,${y + spot[1]}px) scale(.42)`;
    setTimeout(() => { el.remove(); if (pen >= 0 && R) { const pile = document.querySelectorAll('#rp .pile')[pen]; const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('transform', `translate(${spot}) scale(.42)`); g.innerHTML = beastG(a.kind, null); pile.append(g); if (pile.children.length > 9) pile.firstChild.remove(); } }, 260);
    tone(500 + comboOf(R) * 90, 0.07, { to: 700 + comboOf(R) * 90 }); if (a.kind !== 'kind' || R.ok % 6 === 0) SFX.baa(280 + Math.random() * 160);
    const p = document.createElement('div'); p.className = 'rpt'; p.textContent = '+' + o.pts; p.style.left = x / 4 + '%'; p.style.top = Math.min(94, y / 5) + '%'; $('rMsg').after(p); setTimeout(() => p.remove(), 700);
    if (o.opened) { drawPens(); msgR(fill(t.opened, { f: t.farms[R.farms[o.opened]] })); SFX.event(); }
    if (o.swapped) { document.querySelectorAll('#rp .pile').forEach((e, i) => { if (o.swapped.includes(i)) e.innerHTML = ''; }); drawPens(); o.swapped.forEach(i => { const e = document.querySelectorAll('#rf .pen')[i]; e.classList.remove('swap'); void e.getBoundingClientRect(); e.classList.add('swap'); }); msgR(t.swapped); SFX.event(); }
  } else {
    el.style.transform = `translate(${(200 + x) / 2}px,${(300 + y) / 2}px) scale(.9)`; el.classList.add('nope'); setTimeout(() => el.remove(), 380); rBusy = 0.35; SFX.no();
    msgR(pen < 0 ? t.wrongNot : a.not ? t.wasNot : pickOne(t.wrong), true);
  }
  drawQueue(); hudR();
}
function overRettir() {
  const t = L().rettir, p = P.rettir, r = R; R = null; const rec = r.score > p.best, fresh = Object.keys(r.found).filter(k => !p.book[k]), m = medalOf(r.score);
  p.best = Math.max(p.best, r.score); p.rounds++; p.sorted += r.ok; fresh.forEach(k => p.book[k] = 1); saveP(); (m ? SFX.big : SFX.event)();
  setTimeout(() => here === 'rettir' && sheet(`<div class="sheet"><h2>${t.ranks[m]}</h2><p>${t.rankText[m]}</p><div class="sum">${num(r.score, 0)} ${L().hub.points}</div>${rec ? `<p class="rec">${t.record}</p>` : `<p class="q">${t.best}: ${num(p.best, 0)}</p>`}<dl>${[r.ok, r.miss, r.best].map((x, i) => `<dt>${t.stats[i]}</dt><dd>${x}</dd>`).join('')}</dl>${m < 3 ? `<p class="q">${fill(t.next, { n: num(RC.medals[m] - r.score, 0), r: t.ranks[m + 1].toLowerCase() })}</p>` : ''}${fresh.length ? `<b>${t.found}</b><div class="freshrow">${fresh.slice(0, 5).map(k => `<span>${beastSvg(k, null)}${t.beasts[k][0]}</span>`).join('')}</div>` : ''}<button class="btn" data-s="go">${t.again}</button><div class="two"><button class="btn wht" data-s="book">${t.book}</button><button class="btn wht" data-s="home">${L().hub.home}</button></div></div>`,
    { go: startRettir, book: () => bookSheet(introRettir), home: () => go('hub') }, true), 500);
}
function pauseSheet(resume, quit) { const c = L().common; sheet(`<div class="sheet"><h2>${c.pause}</h2><button class="btn" data-s="a">${c.resume}</button><button class="btn wht" data-s="b">${c.quit}</button></div>`, { a: resume, b: quit }, true); }
$('rettir').addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-pen]'); if (b) { choose(+b.dataset.pen); return; }
  const r = e.target.closest('[data-r]'); if (!r) return;
  if (r.dataset.r === 'dog') { if (R && !R.dogUsed && rGo <= 0) { R.dogUsed = 1; rDog = RC.dog; tone(420, 0.08, { type: 'square', v: 0.08, to: 200 }); tone(420, 0.08, { type: 'square', v: 0.08, to: 200, at: 0.14 }); hudR(); } }
});
$('rettir').addEventListener('click', e => { if (e.target.closest('[data-r=pause]')) R ? pauseSheet(null, () => { R = null; go('hub'); }) : go('hub'); });
addEventListener('keydown', e => { if (here === 'rettir' && !$('sheet').open && !e.repeat) { if (/^[1-4]$/.test(e.key)) choose(+e.key - 1); else if (e.key === ' ') { e.preventDefault(); choose(-1); } } });
GAMES.rettir = {
  enter: introRettir, leave: () => { R = null; },
  frame(dt) {
    if (!R || $('sheet').open) return;
    if (rGo > 0) { rGo -= dt; if (rGo <= 0) { msgR(L().rettir.ready[1]); SFX.baa(); } return; }
    R.t -= dt; rBusy -= dt;
    if (rDog > 0 && rBusy <= 0) { const a = R.q[0]; choose(a.not ? -1 : R.farms.indexOf(a.farm)); rBusy = 0.16; rDog--; }
    hudR(); if (R.t <= 0) overRettir();
  }
};
