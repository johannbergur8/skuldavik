/* ======================================================================
   1. JAFNVÆGISTÖLUR – breyttu leiknum hér. Allar tölur í krónum og sekúndum.
   ====================================================================== */
const CFG = {
  // cost: grunnverð · pay: tekjur á umferð (ein eining) · time: sek. · grow: verðhækkun á einingu · boss: verð stjóra
  biz: [
    { id: 'pylsa', cost: 10,    pay: 1,     time: 1,   grow: 1.08, boss: 100 },
    { id: 'is',    cost: 150,   pay: 12,    time: 3,   grow: 1.10, boss: 1500 },
    { id: 'baka',  cost: 2e3,   pay: 120,   time: 6,   grow: 1.11, boss: 2e4 },
    { id: 'bill',  cost: 3e4,   pay: 1800,  time: 12,  grow: 1.12, boss: 3e5 },
    { id: 'gist',  cost: 4.5e5, pay: 36e3,  time: 30,  grow: 1.12, boss: 4.5e6 },
    { id: 'fisk',  cost: 7e6,   pay: 6e5,   time: 60,  grow: 1.13, boss: 7e7 },
    { id: 'flug',  cost: 12e7,  pay: 12e6,  time: 120, grow: 1.13, boss: 12e8 },
    { id: 'banki', cost: 2e9,   pay: 3e8,   time: 300, grow: 1.14, boss: 2e10 }
  ],
  startUnits: 1,                    // pylsuvagnar í upphafi umferðar
  milestones: [25, 50, 100, 200],   // einingafjöldi sem margfaldar tekjur
  milestoneMult: 2,

  // Uppfærslur eins fyrirtækis: verð = grunnverð × cost, tekjur × mult
  bizUpgrades: [ { cost: 80, mult: 2 }, { cost: 4e3, mult: 2 }, { cost: 2e5, mult: 3 } ],
  // Uppfærslur allra fyrirtækja (verð í krónum)
  allUpgrades: [ { cost: 5e4, mult: 1.25 }, { cost: 2.5e6, mult: 1.25 }, { cost: 1.2e8, mult: 1.5 }, { cost: 1e10, mult: 1.5 }, { cost: 1e12, mult: 2 } ],

  loan: { minutes: 10, bubble: 12, bosses: 2 }, // lán = sjálfvirkar tekjur í svo margar mínútur; bóla +12; fæst þegar 2 stjórar eru komnir
  bubbleDrop: 1 / 20,                  // prósentustig á sekúndu
  hot: 70,                             // hér hitnar í kolunum
  trust: { per: 1e6, bonus: 0.05, forced: 0.5, hint: 40 }, // hint: frá þessu Trausti mælir leikurinn með hruni í fyrstu umferð
  // Réttir: 60 sekúndna umferð
  rettir: {
    time: 60, points: 10, comboEvery: 5, comboMax: 5,   // 5 réttar í röð hækka margfaldarann, mest ×5
    penalty: 2,                 // sekúndur sem mistök kosta
    open: [0, 0, 8, 18],        // réttar flokkanir sem þarf til að opna dilk 1–4
    swapAt: 30, swapEvery: 20,  // bændurnir skipta um dilka
    notSheep: 0.13, special: 0.16, leader: 3,   // líkur á „ekki kind“, líkur á sérkind, stigamargfaldari forystukindar
    medals: [600, 1500, 2600], dog: 5           // stig fyrir titla, fjöldi sem hundurinn flokkar
  },
  // Bolludagur: kúluskot. Borð n: litir = 3 + n/2 (mest 6), raðir = 5 + n/2 (mest 8)
  bollur: { r: 20, speed: 900, minColors: 3, maxColors: 6, minRows: 5, maxRows: 8, fill: 0.92, misses: [8, 7, 7, 6, 6, 6, 5], pop: 10, fall: 20, clear: 500, bombAt: 28, aim: 230 },
  // Mávavaktin: turnavörn. Hvert högg flettir einu lagi af mávinum; dmg = fjöldi laga.
  mavar: {
    money: 600, friend: 200, bonus: 70, sell: 0.75, crate: 40,
    diff: [{ waves: 30, lives: 80, price: 1, v: 1, big: 1, gap: 0.9 }, { waves: 40, lives: 60, price: 1.05, v: 1.04, big: 1.1, gap: 0.86 }, { waves: 40, lives: 30, price: 1.12, v: 1.12, big: 1.35, gap: 0.76 }],
    // big: styrkur skarfa og farartækja · gap: bil á milli máva (lægra = þéttari bylgja)
    // dmg: lög · rate: skot á sek. · pierce: hve marga hvert skot hittir · splash: radíus · n: skot í einu · slow/stun: hægir/stöðvar
    // pan: brýtur pönnur · sees: sér í þoku · sound: virkar ekki á eyrnaskjól · up: tvær leiðir, þrjú þrep. Aðeins önnur leiðin kemst á þriðja þrep.
    // Í uppfærslum leggjast dmg, pierce, n, income og dogs við; rate, range og splash margfaldast; annað er sett.
    towers: {
      krakki: { xp: 0, cost: 200, type: 'shot', dmg: 1, rate: 1.05, range: 105, pierce: 2, n: 1, v: 380, up: [[{ c: 90, pierce: 1 }, { c: 180, pan: 1 }, { c: 900, n: 2, pierce: 1 }], [{ c: 100, range: 1.2 }, { c: 160, sees: 1 }, { c: 800, rate: 2.4 }]] },
      kisi: { xp: 0, cost: 250, type: 'swipe', dmg: 1, rate: 1.4, range: 64, pierce: 3, up: [[{ c: 130, rate: 1.3 }, { c: 260, pierce: 3 }, { c: 1300, dmg: 2, rate: 1.3 }], [{ c: 120, sees: 1, range: 1.1 }, { c: 320, dmg: 1 }, { c: 1200, pan: 1, range: 1.35, pierce: 4 }]] },
      nikka: { xp: 0, cost: 360, type: 'ring', dmg: 1, rate: 0.8, range: 74, pierce: 1, n: 8, v: 260, sound: 1, up: [[{ c: 220, rate: 1.35 }, { c: 350, rate: 1.35 }, { c: 1700, rate: 1.6, dmg: 1 }], [{ c: 150, range: 1.2 }, { c: 400, n: 4 }, { c: 1500, pierce: 2, dmg: 1 }]] },
      slanga: { xp: 0, cost: 480, type: 'bomb', dmg: 1, rate: 0.85, range: 108, pierce: 14, splash: 30, n: 1, v: 300, up: [[{ c: 250, splash: 1.3 }, { c: 500, dmg: 1 }, { c: 1900, splash: 1.35, dmg: 1, pierce: 20 }], [{ c: 280, rate: 1.3 }, { c: 420, pan: 1 }, { c: 1600, push: 30, rate: 1.2 }]] },
      ludur: { xp: 150, cost: 380, type: 'pulse', dmg: 0, rate: 0.55, range: 84, slow: 0.55, sound: 1, up: [[{ c: 240, slow: 0.4 }, { c: 380, dmg: 1 }, { c: 1500, stun: 0.7, dmg: 1 }], [{ c: 200, range: 1.25 }, { c: 350, rate: 1.4 }, { c: 1400, cheer: 1.25 }]] },
      amma: { xp: 400, cost: 420, type: 'shot', dmg: 4, rate: 0.45, range: 200, pierce: 1, n: 1, v: 640, pan: 1, strong: 1, up: [[{ c: 300, dmg: 3 }, { c: 700, dmg: 8 }, { c: 2800, dmg: 30 }], [{ c: 280, rate: 1.4 }, { c: 450, sees: 1 }, { c: 2200, rate: 2.4, pierce: 2 }]] },
      sjoppa: { xp: 900, cost: 900, type: 'shop', income: 90, dogs: 0, range: 34, up: [[{ c: 500, income: 70 }, { c: 1100, income: 150 }, { c: 3200, income: 420 }], [{ c: 350, dogs: 2 }, { c: 700, dogs: 4 }, { c: 2200, dogs: 14 }]] },
      viti: { xp: 1500, cost: 500, type: 'swipe', dmg: 0, rate: 0.9, range: 110, pierce: 4, sees: 1, light: 1, up: [[{ c: 250, range: 1.25 }, { c: 500, far: 1.15 }, { c: 1800, cheer: 1.25 }], [{ c: 300, dmg: 1 }, { c: 600, dmg: 1, pierce: 4 }, { c: 2200, dmg: 3, rate: 1.7, pan: 1 }]] },
      eldar: { xp: 3000, cost: 750, type: 'bomb', dmg: 2, rate: 0.5, range: 150, pierce: 30, splash: 44, n: 1, v: 260, pan: 1, up: [[{ c: 400, splash: 1.25 }, { c: 900, dmg: 2 }, { c: 3500, dmg: 7, splash: 1.2 }], [{ c: 350, rate: 1.3 }, { c: 700, range: 1.25, sees: 1 }, { c: 3000, n: 2 }]] },
      jola: { xp: 8000, cost: 3500, type: 'swipe', dmg: 4, rate: 3, range: 130, pierce: 8, pan: 1, sees: 1, up: [[{ c: 2000, dmg: 3 }, { c: 4500, rate: 1.5 }, { c: 12000, dmg: 16 }], [{ c: 1500, range: 1.2 }, { c: 3500, pierce: 10 }, { c: 9000, stun: 0.25, pierce: 10 }]] }
    },
    items: { kubbar: { cost: 30, hits: 12, dmg: 1, pan: 1 }, sosa: { cost: 25, hits: 25, slow: 0.4, t: 3 } },   // lagt á sjálfa leiðina
    // hp: högg á lagið · v: hraði · into: hvað kemur undan því · pay: kr. · eat: pylsur sem hverfa (annars eitt á lag)
    gulls: {
      ungi: { hp: 1, v: 46, pay: 1 }, rita: { hp: 1, v: 56, pay: 1, into: ['ungi'] }, mavur: { hp: 1, v: 66, pay: 1, into: ['rita'] }, skumur: { hp: 1, v: 100, pay: 1, into: ['mavur'] },
      bakur: { hp: 1, v: 60, pay: 1, into: ['skumur', 'skumur'] }, panna: { hp: 1, v: 50, pay: 1, pan: 1, into: ['bakur', 'bakur'] }, eyrna: { hp: 1, v: 82, pay: 1, ear: 1, into: ['bakur', 'bakur'] },
      skarfur: { hp: 8, v: 68, pay: 2, into: ['eyrna', 'panna'] }, bill: { hp: 90, v: 28, pay: 40, big: 1, eat: 50, into: ['skarfur', 'skarfur', 'skarfur'] }, togari: { hp: 400, v: 19, pay: 150, big: 1, eat: 150, into: ['bill', 'bill', 'bill'] }
    },
    // Bylgjurnar: tegund, fjöldi, ~ = í þoku. u ungi, r rita, m mávur, s skúmur, b svartbakur, p panna, e eyrnaskjól, k skarfur, T ruslabíll, B togari
    waves: ['u14', 'u22', 'u14 r6', 'u20 r12', 'r20 u10', 'r14 m8', 'm16 u20', 'm22 r14', 's10 m10', 's20', 'm24 s12', 'r14~ m16', 's24 m20', 'b8', 'b10 s18', 'p4 b6', 'm16~ b12', 'p8 s30', 'e6 b12', 'b24 s10~',
      'p12 e6', 'e14 b16', 's30~ p8', 'T1', 'k6 b20', 'k8 p14', 'b20~ e18', 'k14 e10', 'T1 k8', 'T2 p20', 'k22 b20~', 'T3', 'k20 p24', 'T3 k16', 'T4 e30', 'B1', 'T5 k20~', 'k44', 'T7 k10', 'B2 T4'],
    endless: 1.09   // eftir síðustu bylgju styrkjast stóru farartækin um þetta á hverja bylgju
  },
  // Zombívaktin: þú gengur, vopnin sjá um sig sjálf. Lengdir í sek., hraði í einingum á sek.
  zombi: {
    hp: 100, speed: 92, reach: 62, friend: { redo: 2, coins: 1.5 }, slots: 5, maxLevel: 6,
    xp: l => 4 + l * 3 + l * l * 0.32,          // reynsla sem þarf á næsta stig
    grow: 1.24,                                 // skaði vopns á hvert stig
    // dmg: skaði · cd: sek. milli skota · n: fjöldi · area: stærð · more: stig þar sem bætist við eitt í viðbót · with: hlutur sem þarf til að þróa vopnið
    weapons: {
      kaffi:   { dmg: 5,   cd: 0.85, n: 1, area: 10, v: 330, pierce: 1, more: [2, 4, 6], with: 'brusi' },
      skofla:  { dmg: 13,  cd: 1.15, n: 1, area: 66, push: 26, more: [4], with: 'throska' },
      fiskur:  { dmg: 6,   cd: 0.42, n: 2, area: 60, more: [2, 4, 5], with: 'skor' },
      eldar:   { dmg: 15,  cd: 2.1,  n: 1, area: 48, v: 260, more: [3, 5], with: 'gler' },
      snudur:  { dmg: 8,   cd: 1.7,  n: 1, area: 15, v: 270, more: [3, 5], with: 'vettir' },
      hundur:  { dmg: 9,   cd: 0.5,  n: 1, area: 16, v: 190, more: [3, 6], with: 'lysi' },
      salt:    { dmg: 2.6, cd: 0.45, n: 1, area: 60, slow: 0.8, more: [], with: 'peysa' },
      ljos:    { dmg: 13,  cd: 2.5,  n: 1, area: 15, more: [4], with: 'lotto' }
    },
    evolve: { dmg: 1.7, cd: 0.62, area: 1.25, n: 1 },   // það sem þróað vopn fær aukalega
    // Hlutir: áhrif á hvert stig, mest 5 stig
    items: { peysa: { armor: 1.2 }, skor: { speed: 0.08 }, brusi: { cd: 0.08 }, lysi: { hp: 18, regen: 0.35 }, vettir: { reach: 0.3 }, gler: { area: 0.1 }, throska: { dmg: 0.12 }, lotto: { coins: 0.25, luck: 0.12 } },
    // hp · v: hraði · dmg: skaði við snertingu · xp · r: stærð · from: hlutfall nætur þegar þeir byrja að mæta · w: vægi
    foes: {
      gestur: { hp: 8, v: 33, dmg: 7, xp: 1, r: 12, from: 0, w: 10 }, hlaupari: { hp: 7, v: 66, dmg: 6, xp: 1, r: 11, from: 0.12, w: 4 }, thungi: { hp: 48, v: 26, dmg: 14, xp: 4, r: 18, from: 0.28, w: 2.4 },
      kastari: { hp: 16, v: 32, dmg: 8, xp: 3, r: 12, from: 0.4, w: 2, shoot: 3.2 }, belgur: { hp: 24, v: 38, dmg: 10, xp: 3, r: 15, from: 0.5, w: 2.2, gas: 52 }, vofa: { hp: 20, v: 58, dmg: 11, xp: 3, r: 12, from: 0.62, w: 2.4, ghost: 1 },
      stjori: { hp: 420, v: 40, dmg: 24, xp: 40, r: 26, boss: 1, call: 5 }, kor: { hp: 750, v: 34, dmg: 26, xp: 60, r: 30, boss: 1, ring: 3.4 }, baejar: { hp: 1300, v: 44, dmg: 34, xp: 120, r: 32, boss: 1, dash: 4, ring: 5 }
    },
    // Næturnar: lengd, styrkur, hraði og fjöldi. bosses: hlutfall nætur og hver mætir; sá síðasti þarf að falla til að nóttin klárist.
    nights: [
      { len: 240, hp: 1, v: 1, n: 1, bosses: [[0.5, 'stjori'], [1, 'kor']] }, { len: 300, hp: 1.2, v: 1.03, n: 1.08, bosses: [[0.35, 'stjori'], [0.7, 'stjori'], [1, 'kor']] },
      { len: 360, hp: 1.45, v: 1.06, n: 1.16, bosses: [[0.3, 'stjori'], [0.6, 'kor'], [1, 'baejar']] }, { len: 420, hp: 1.65, v: 1.08, n: 1.2, bosses: [[0.25, 'kor'], [0.5, 'stjori'], [0.75, 'kor'], [1, 'baejar']] },
      { len: 480, hp: 1.9, v: 1.1, n: 1.26, bosses: [[0.2, 'kor'], [0.45, 'baejar'], [0.7, 'kor'], [1, 'baejar']] }
    ],
    spawn: { base: 0.9, perMin: 0.8, max: 190, hpPerMin: 0.16, rushEvery: 45, rush: 9 },   // uppvakningar á sek. í upphafi og aukning á mínútu
    coin: 0.13, coinBoss: 25, winBonus: 60,
    people: [0, 150, 250, 350, 500, 700, 900, 1200],   // verð persóna í krónum sem safnast í leiknum
    // Skúrinn: varanlegar bætur. add: áhrif á stig, verð: cost × stig í öðru veldi
    shed: { dmg: { add: 0.06, cost: 40 }, hp: { add: 10, cost: 30 }, speed: { add: 0.03, cost: 40 }, cd: { add: 0.03, cost: 60 }, coins: { add: 0.1, cost: 50 } }, shedMax: 6
  },
  // Álfhóllinn: brautavörn, 5 brautir × 7 raðir. every = sek. milli aðgerða, wait = sek. þar til hægt er að setja aftur niður
  alfar: {
    cols: 5, rows: 7, lives: 3, light: 100, friend: 50, drip: 25, dripEvery: 7,
    units: {
      hulda: { cost: 50, hp: 6, every: 8, gives: 25, wait: 4, from: 1 }, alfur: { cost: 100, hp: 6, every: 1.1, dmg: 1, wait: 4, from: 1 }, steinn: { cost: 50, hp: 45, wait: 12, from: 2 },
      hver: { cost: 150, hp: 8, every: 4, dmg: 6, reach: 2.4, wait: 8, from: 3 }, dis: { cost: 175, hp: 6, every: 1.3, dmg: 1, slow: 0.5, wait: 7, from: 5 }
    },
    // v = raðir á sekúndu, dps = skaði á sekúndu, cost = vægi þegar nóttin er sett saman
    foes: { maeling: { hp: 8, v: 0.19, dps: 1, cost: 1, from: 1 }, borur: { hp: 18, v: 0.18, dps: 1.4, cost: 2, from: 2 }, vespa: { hp: 9, v: 0.42, dps: 1, cost: 2, from: 3 }, grafa: { hp: 32, v: 0.13, dps: 3.5, cost: 4, from: 4 }, valtari: { hp: 64, v: 0.085, dps: 14, cost: 8, from: 6 } },
    nights: [7, 11, 16, 23, 30, 39, 49, 62], length: [55, 70, 80, 95, 105, 115, 125, 140]   // samanlagt vægi og lengd hverrar nætur í sek.
  },
  // Kaupfélagið: áhrif prufukaupa. Verð eru hugmyndir í krónum, engin greiðsla er tengd.
  shop: { friend: { price: 1490, mult: 2 }, valve: { price: 190, drop: 50 }, cash: { price: 290, hours: 2 }, whistle: { price: 190, rounds: 5, sec: 10 }, crate: { price: 190 }, espresso: { price: 190 } },
  offlineMax: 8 * 3600,
  event: { first: 150, min: 120, max: 240 },   // sekúndur á milli viðburða
  // Viðburðir, tveir kostir hver. cash: tekjur í svo margar mínútur · lose: hlutfall af peningum · bub: bólustig
  // boost: [margfaldari, sekúndur, fyrirtæki (sleppt = öll)] · odds: [líkur, ef það tekst, ef það mistekst]
  events: {
    ship:    [{ boost: [3, 60, [0, 1, 2, 4]], bub: 5 }, { boost: [1.5, 120] }],
    storm:   [{ boost: [0.5, 30], bub: -10 }, { odds: [0.5, { boost: [3, 90] }, { lose: 0.1 }] }],
    invest:  [{ cash: 5, bub: 10 }, { cash: 1, bub: -4 }],
    audit:   [{ lose: 0.05, bub: -15 }, { cash: 2, bub: 7 }],
    volcano: [{ boost: [4, 60, [3, 4, 6]], bub: 4 }, { bub: -8 }],
    star:    [{ lose: 0.03, boost: [2, 90] }, { cash: 2 }],
    party:   [{ boost: [2.5, 90], bub: 12 }, { boost: [1.2, 180], bub: -5 }],
    club:    [{ cash: 3, bub: 4 }, { boost: [5, 120, [2]] }],
    data:    [{ cash: 4, bub: 7 }, { boost: [1.3, 120], bub: -6 }],
    aurora:  [{ odds: [0.6, { boost: [3, 60] }, { bub: 10 }] }, { lose: 0.02, bub: -6 }]
  },
  stages: [1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e12],   // tekjur umferðar þar sem bærinn breytist
  autosave: 10
};

/* ======================================================================
   2. LEIKJAVÉL – hrein rökfræði, snertir ekki skjáinn
   ====================================================================== */
const NB = CFG.biz.length;
const zeros = () => Array(NB).fill(0);

function newState() {
  const s = {
    v: 1, lang: 'is', sound: true, buy: 1, seen: false,
    friend: 0, trust: 0, crashes: 0, forced: 0, allTime: 0, played: 0, evDone: 0, best: 0,
    ach: {}, savedAt: 0
  };
  return startRun(s);
}
function startRun(s) {
  s.money = 0; s.run = 0; s.runTime = 0; s.bubble = 0; s.loans = 0;
  s.n = zeros(); s.n[0] = CFG.startUnits;
  s.prog = zeros(); s.on = zeros(); s.boss = zeros();
  s.up = {}; s.boosts = []; s.nextEvent = CFG.event.first;
  return s;
}

const upgradeList = (() => {
  const l = [];
  CFG.biz.forEach((b, i) => CFG.bizUpgrades.forEach((u, k) => l.push({ id: b.id + k, biz: i, k, cost: b.cost * u.cost, mult: u.mult })));
  CFG.allUpgrades.forEach((u, k) => l.push({ id: 'all' + k, biz: -1, k, cost: u.cost, mult: u.mult }));
  return l.sort((a, b) => a.cost - b.cost);
})();

const milestoneMult = n => CFG.milestones.reduce((m, x) => n >= x ? m * CFG.milestoneMult : m, 1);
const nextMilestone = n => CFG.milestones.find(x => x > n) || 0;
const trustMult = s => 1 + s.trust * CFG.trust.bonus;
const upMult = (s, i) => upgradeList.reduce((m, u) => s.up[u.id] && (u.biz === i || u.biz < 0) ? m * u.mult : m, 1);
const boostMult = (s, i) => s.boosts.reduce((m, b) => !b.biz || b.biz.includes(i) ? m * b.m : m, 1);

// Tekjur á umferð. boosts=false sleppir tímabundnum áhrifum viðburða.
const payOf = (s, i, boosts = true) =>
  CFG.biz[i].pay * s.n[i] * milestoneMult(s.n[i]) * upMult(s, i) * trustMult(s) * (s.friend ? CFG.shop.friend.mult : 1) * (boosts ? boostMult(s, i) : 1);
// Sjálfvirkar tekjur á sekúndu (aðeins fyrirtæki með stjóra)
const autoRate = (s, boosts = true) => CFG.biz.reduce((r, b, i) => r + (s.boss[i] ? payOf(s, i, boosts) / b.time : 0), 0);

const unitCost = (s, i, k = 1) => {
  const b = CFG.biz[i];
  return Math.ceil(b.cost * b.grow ** s.n[i] * (b.grow ** k - 1) / (b.grow - 1) - 1e-6);
};
function maxUnits(s, i) {
  const b = CFG.biz[i];
  let k = Math.floor(Math.log(s.money * (b.grow - 1) / (b.cost * b.grow ** s.n[i]) + 1) / Math.log(b.grow));
  k = Math.max(0, k || 0);
  while (k > 0 && unitCost(s, i, k) > s.money) k--;
  while (unitCost(s, i, k + 1) <= s.money) k++;
  return k;
}

function earn(s, x) { s.money += x; s.run += x; s.allTime += x; if (s.run > s.best) s.best = s.run; }

function start(s, i) { if (!s.n[i] || s.on[i] || s.boss[i]) return false; s.on[i] = 1; s.prog[i] = 0; return true; }
function buyUnits(s, i, k) {
  if (k === 'max') k = Math.max(1, maxUnits(s, i));
  const c = unitCost(s, i, k);
  if (c > s.money) return 0;
  s.money -= c; s.n[i] += k; return k;
}
function hire(s, i) {
  const c = CFG.biz[i].boss;
  if (s.boss[i] || !s.n[i] || s.money < c) return false;
  s.money -= c; s.boss[i] = 1; s.on[i] = 1; return true;
}
function upgrade(s, id) {
  const u = upgradeList.find(u => u.id === id);
  if (!u || s.up[id] || s.money < u.cost) return false;
  s.money -= u.cost; s.up[id] = 1; return true;
}

const bosses = s => s.boss.reduce((a, b) => a + b, 0);
const loanSize = s => bosses(s) < CFG.loan.bosses ? 0 : autoRate(s, false) * 60 * CFG.loan.minutes;
// Lán er skuld en ekki tekjur: telst því ekki með í Trausti.
function takeLoan(s) {
  const x = loanSize(s);
  if (!x) return 0;
  s.money += x; s.loans++; addBubble(s, CFG.loan.bubble);
  return x;
}
const addBubble = (s, d) => { s.bubble = Math.min(100, Math.max(0, s.bubble + d)); };
const burst = s => s.bubble >= 100 - 1e-9;

// Framkvæmir áhrif viðburðar og skilar því sem raunverulega gerðist
function applyEffect(s, e) {
  if (e.odds) return applyEffect(s, Math.random() < e.odds[0] ? e.odds[1] : e.odds[2]);
  if (e.lose) s.money *= 1 - e.lose;
  if (e.cash) earn(s, autoRate(s, false) * 60 * e.cash);
  if (e.boost) s.boosts.push({ m: e.boost[0], t: e.boost[1], biz: e.boost[2] || null });
  if (e.bub) addBubble(s, e.bub);
  return e;
}
const stageOf = s => CFG.stages.filter(x => s.run >= x).length;

const trustNow = (s, forced) => {
  const t = Math.floor(Math.sqrt(s.run / CFG.trust.per));
  return forced ? Math.floor(t * CFG.trust.forced) : t;
};
function crash(s, forced) {
  const t = trustNow(s, forced);
  s.trust += t; s.crashes++; if (forced) s.forced++;
  startRun(s);
  return t;
}

// Keyrir leikinn áfram um dt sekúndur. onPay(i, upphæð) er kallað þegar umferð klárast.
function advance(s, dt, onPay) {
  for (let i = 0; i < NB; i++) {
    if (!s.n[i] || !(s.on[i] || s.boss[i])) continue;
    const T = CFG.biz[i].time;
    s.on[i] = 1; s.prog[i] += dt;
    if (s.prog[i] < T) continue;
    const rounds = s.boss[i] ? Math.floor(s.prog[i] / T) : 1;
    const x = payOf(s, i) * rounds;
    earn(s, x);
    if (s.boss[i]) s.prog[i] -= rounds * T; else { s.prog[i] = 0; s.on[i] = 0; }
    if (onPay) onPay(i, x);
  }
}
function tick(s, dt, onPay) {
  s.runTime += dt; s.played += dt;
  advance(s, dt, onPay);
  s.bubble = Math.max(0, s.bubble - CFG.bubbleDrop * dt);
  if (s.boosts.length) { s.boosts.forEach(b => b.t -= dt); s.boosts = s.boosts.filter(b => b.t > 0); }
}
// Leikurinn var lokaður í sec sekúndur. Bólan hækkar aldrei hér, hún hjaðnar.
function offline(s, sec) {
  sec = Math.min(CFG.offlineMax, Math.max(0, sec || 0));
  const before = s.money;
  s.boosts = [];
  advance(s, sec);
  s.bubble = Math.max(0, s.bubble - CFG.bubbleDrop * sec);
  return { sec, gain: s.money - before };
}

// Les vistun og hreinsar allt sem gæti verið skemmt
function reviveState(raw) {
  const s = newState();
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return s;
  for (const k in s) {
    const a = s[k], b = raw[k];
    if (Array.isArray(a)) { if (Array.isArray(b)) s[k] = k === 'boosts' ? b.filter(x => x && x.m > 0 && x.t > 0) : a.map((d, i) => Number.isFinite(b[i]) && b[i] >= 0 ? b[i] : d); }
    else if (typeof a === 'number') { if (Number.isFinite(b) && b >= 0) s[k] = b; }
    else if (k === 'up' || k === 'ach') { if (b && typeof b === 'object') s[k] = { ...b }; }
    else if (typeof b === typeof a) s[k] = b;
  }
  if (raw.buy === 'max') s.buy = 'max';
  if (!s.n[0]) s.n[0] = CFG.startUnits;
  s.bubble = Math.min(99, s.bubble);
  return s;
}

/* ---- Réttir: reglur ---- */
const SHEEP = ['mora', 'flekka', 'forysta', 'svarti', 'fru', 'hag', 'ufin', 'geim'];
const NOT_SHEEP = ['hundur', 'gestur', 'sky', 'geit'];
const pickOne = l => l[Math.floor(Math.random() * l.length)];
function newRound(extra = 0) {
  const r = { t: CFG.rettir.time + extra, score: 0, streak: 0, ok: 0, miss: 0, best: 0, farms: [0, 1, 2, 3], open: 2, q: [], found: {} };
  while (r.q.length < 4) r.q.push(nextBeast(r));
  return r;
}
function nextBeast(r) {
  const c = CFG.rettir, x = Math.random(), first = r.ok < 4;
  const not = !first && x < c.notSheep, kind = not ? pickOne(NOT_SHEEP) : !first && x < c.notSheep + c.special ? pickOne(SHEEP) : 'kind';
  let farm; do farm = r.farms[Math.floor(Math.random() * r.open)]; while (r.q.length > 2 && r.q.slice(-3).every(a => a.farm === farm));
  return { kind, not, farm };
}
const comboOf = r => Math.min(CFG.rettir.comboMax, 1 + Math.floor(r.streak / CFG.rettir.comboEvery));
// pen: 0–3 = dilkur, -1 = „Ekki kind!“
function sortTo(r, pen) {
  const c = CFG.rettir, a = r.q.shift(), right = pen < 0 ? a.not : !a.not && r.farms[pen] === a.farm, out = { a, right, pts: 0 };
  if (right) {
    out.pts = c.points * comboOf(r) * (a.kind === 'forysta' ? c.leader : 1);
    r.score += out.pts; r.streak++; r.ok++; r.best = Math.max(r.best, r.streak);
    if (a.kind !== 'kind') r.found[a.kind] = 1;
    if (r.open < 4 && r.ok >= c.open[r.open]) { r.open++; out.opened = r.open - 1; }
    else if (r.ok >= c.swapAt && (r.ok - c.swapAt) % c.swapEvery === 0) {
      const i = Math.floor(Math.random() * 4), j = (i + 1 + Math.floor(Math.random() * 3)) % 4;
      [r.farms[i], r.farms[j]] = [r.farms[j], r.farms[i]]; out.swapped = [i, j];
    }
  } else { r.streak = 0; r.miss++; r.t -= c.penalty; }
  r.q.push(nextBeast(r));
  return out;
}
const medalOf = score => CFG.rettir.medals.filter(m => score >= m).length;
