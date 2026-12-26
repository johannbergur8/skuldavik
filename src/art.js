/* ======================================================================
   4. TEIKNINGAR – allt SVG, engar myndaskrár
   ====================================================================== */
const svg = (vb, inner, cls = '') => `<svg viewBox="${vb}" class="${cls}" aria-hidden="true">${inner}</svg>`;

const BIZ_ART = [
  // Pylsuvagn
  `<path d="M10 30h44v18a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#fff"/><path d="M42 30h12v18a4 4 0 0 1-4 4h-8z" fill="#dfe6ea"/>
   <path d="M6 16h52l-3 14H9z" fill="#ffc83d"/><path d="M15 16h9l-1 14h-9zM33 16h8l1 14h-9zM50 16h8l-3 14h-4z" fill="#e2432f"/>
   <rect x="16" y="35" width="24" height="9" rx="4.5" fill="#f3b368"/><rect x="13" y="37" width="30" height="5" rx="2.5" fill="#b8452c"/><path d="M17 39q3-3 5 0t5 0 5 0 5 0" stroke="#ffc83d" stroke-width="1.8" fill="none"/>
   <circle cx="20" cy="54" r="6" fill="#14263a"/><circle cx="20" cy="54" r="2.4" fill="#fff"/><circle cx="45" cy="54" r="6" fill="#14263a"/><circle cx="45" cy="54" r="2.4" fill="#fff"/>`,
  // Ísbúð
  `<path d="M20 33h24L32 60z" fill="#e8a04c"/><path d="M32 33h12L32 60z" fill="#c97f33"/><path d="M24 34l12 14M31 34l8 9M40 34L28 48" stroke="#a9652a" stroke-width="1.4"/>
   <path d="M15 32c0-6 4-8 6-9 0-5 4-7 6-8 0-5 3-8 7-11 0 5 5 6 4 11 4 1 6 4 6 8 3 1 6 4 6 9 0 5-35 5-35 0z" fill="#fff"/><path d="M38 15c4 1 6 4 6 8 3 1 6 4 6 9 0 3-9 4-17 4 8-5 9-13 5-21z" fill="#dce9f0"/>
   <path d="M21 23c0-5 4-7 6-8 0-5 3-8 7-11 0 5 5 6 4 11 4 1 6 4 6 8 0 3-3 2-4 5s-3 2-4-1-4-2-5 1-4 2-4-1-6 0-6-4z" fill="#6b3a24"/><path d="M29 14c1-3 2-5 4-6" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"/>`,
  // Bakarí
  `<circle cx="32" cy="34" r="23" fill="#d98a3d"/><path d="M32 57a23 23 0 0 0 23-23c0-6-2-11-5-15 1 18-12 30-31 34 4 3 8 4 13 4z" fill="#b56a29"/>
   <path d="M32 15c12 0 20 8 20 18s-8 17-19 17-18-7-18-16 6-14 15-14 13 5 13 12-5 10-11 10-8-3-8-7 3-6 6-6" fill="none" stroke="#7a4218" stroke-width="3" stroke-linecap="round"/>
   <path d="M14 24c4-9 13-13 21-12s14 6 16 11c1 5-4 3-5 7s-5 4-6 0-5-4-7 0-6 3-6-1-6-1-8 1-7-1-5-6z" fill="#5a2c17"/><path d="M20 20c3-4 7-5 11-5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".65"/>`,
  // Bílaleiga
  `<path d="M8 32h48c2 0 3 2 3 4v10H5V36c0-2 1-4 3-4z" fill="#e2432f"/><path d="M5 41h54v5H5z" fill="#b02e1f"/><path d="M14 32l5-14h24l8 14z" fill="#e2432f"/><path d="M20 31l3.500-10H31v10zM34 21h7l6 10H34z" fill="#bfe6f2"/><path d="M36 21h3l4 10h-3z" fill="#fff" opacity=".7"/>
   <rect x="19" y="12" width="25" height="4" rx="2" fill="#14263a"/><rect x="22" y="7" width="13" height="6" rx="1.500" fill="#ffc83d"/><path d="M36 13V8h6v5" fill="#2f7fb8"/>
   <circle cx="17" cy="47" r="8" fill="#14263a"/><circle cx="17" cy="47" r="3.400" fill="#cfd8dd"/><circle cx="47" cy="47" r="8" fill="#14263a"/><circle cx="47" cy="47" r="3.400" fill="#cfd8dd"/><path d="M5 36h5v4H5z" fill="#ffc83d"/>`,
  // Gistiheimili
  `<path d="M12 28h40v28H12z" fill="#ffc83d"/><path d="M42 28h10v28H42z" fill="#d99b1e"/><path d="M16 28v28M20 28v28M24 28v28M28 28v28M32 28v28M36 28v28M40 28v28M44 28v28M48 28v28" stroke="#c98d17" stroke-width=".8"/>
   <path d="M6 30L32 8l26 22z" fill="#2c4f7c"/><path d="M32 8l26 22H44z" fill="#1d3859"/><rect x="42" y="10" width="6" height="10" fill="#14263a"/>
   <rect x="27" y="42" width="10" height="14" fill="#e2432f"/><rect x="15" y="34" width="9" height="9" fill="#fff"/><rect x="16.500" y="35.500" width="6" height="6" fill="#5e3f86"/><rect x="40" y="34" width="9" height="9" fill="#fff"/><rect x="41.500" y="35.500" width="6" height="6" fill="#fff2b0"/><circle cx="32" cy="22" r="4" fill="#fff"/><path d="M30 24v-4M30 22.500h4V24" stroke="#1d3859" stroke-width="1.300" fill="none"/>`,
  // Fiskútflutningur
  `<path d="M8 34c6-14 26-18 38-4l10-9c1 9 1 17 0 26l-10-9C34 52 14 48 8 34z" fill="#8fb3c4"/><path d="M8 34c6-9 18-10 38-1 0 2 0 3 0 5C34 52 14 48 8 34z" fill="#e6eff2"/><path d="M26 23c4-6 10-7 15-5-1 3-2 5-3 7z" fill="#6f95a8"/>
   <path d="M20 26c3 5 3 11 0 16" stroke="#6f95a8" stroke-width="2" fill="none"/><circle cx="15" cy="32" r="2.600" fill="#14263a"/><circle cx="14.200" cy="31.200" r=".9" fill="#fff"/><path d="M27 33q3 3 6 0M34 36q3 3 6 0M28 39q3 3 6 0" stroke="#a9c3cf" stroke-width="1.500" fill="none"/>
   <path d="M6 48h52v10H6z" fill="#c98d4a"/><path d="M6 48h52v3H6z" fill="#e3ab69"/><path d="M22 48v10M42 48v10" stroke="#96622a" stroke-width="1.500"/>`,
  // Flugfélag
  `<path d="M6 38c0-3 2-5 6-6l26-7c8-2 17-1 19 2s-4 8-11 10L18 45c-7 2-12-2-12-7z" fill="#fff"/><path d="M6 38c10 2 34-5 51-11 2 3-4 8-11 10L18 45c-7 2-12-2-12-7z" fill="#d5e0e6"/>
   <path d="M12 32L6 18l7-1 10 12z" fill="#e2432f"/><path d="M30 36l-8 20 7-2 18-23z" fill="#2f7fb8"/><path d="M28 27L22 12l6-1 16 13z" fill="#1d5d8c"/>
   <path d="M48 26c4-1 7 0 8 1l-6 2z" fill="#14263a"/><circle cx="24" cy="33" r="1.500" fill="#2f7fb8"/><circle cx="30" cy="31.400" r="1.500" fill="#2f7fb8"/><circle cx="36" cy="29.800" r="1.500" fill="#2f7fb8"/><circle cx="42" cy="28.200" r="1.500" fill="#2f7fb8"/>`,
  // Banki
  `<path d="M6 24L32 8l26 16v4H6z" fill="#fff"/><path d="M32 8l26 16v4H44z" fill="#cbd5dc"/><circle cx="32" cy="20" r="4.500" fill="#ffc83d"/>
   <path d="M11 30h7v19h-7zM23 30h7v19h-7zM35 30h7v19h-7zM47 30h7v19h-7z" fill="#fff"/><path d="M15.500 30H18v19h-2.500zM27.500 30H30v19h-2.500zM39.500 30H42v19h-2.500zM51.500 30H54v19h-2.500z" fill="#cbd5dc"/>
   <path d="M8 49h48v4H8zM4 53h56v5H4z" fill="#fff"/><path d="M4 56h56v2H4z" fill="#cbd5dc"/><g fill="#ffc83d" stroke="#c98d17" stroke-width="1"><ellipse cx="50" cy="57" rx="7" ry="2.600"/><ellipse cx="50" cy="54" rx="7" ry="2.600"/><ellipse cx="50" cy="51" rx="7" ry="2.600"/></g>`
];
const BIZ_COLOR = ['#f2785c', '#f59ab5', '#f6c667', '#79c0dc', '#8fc7a3', '#4f93a8', '#7fb2ea', '#8d86c9'];

// Andlit stjóranna: húð, hár, föt og eitt einkenni
const FACE = [
  ['#f3c9a4', '#b5462a', '#e2432f', `<path d="M17 24c-5 8-4 18 0 24M47 24c5 8 4 18 0 24" stroke="#b5462a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M17 19c0-12 30-12 30 0l2 3H15z" fill="#fff"/><path d="M15 20h34v4H15z" fill="#e2432f"/>`],
  ['#f6d5b8', '#e9d18a', '#f59ab5', `<path d="M16 24c-2-16 34-20 33-1-6-6-10-2-16-5-5 3-12 0-17 6z" fill="#e9d18a"/><path d="M27 10c2-7 9-7 10 0" stroke="#6b3a24" stroke-width="5" fill="none" stroke-linecap="round"/>`],
  ['#e9b48c', '#5a2c17', '#f6c667', `<path d="M18 21c-6-4-2-13 5-11 3-7 15-7 18 0 8-2 11 7 5 11z" fill="#fff"/><path d="M18 20h28v5H18z" fill="#e6e6e6"/><path d="M15 30c-3 8 0 14 3 16M49 30c3 8 0 14-3 16" stroke="#5a2c17" stroke-width="5" stroke-linecap="round"/>`],
  ['#efc09a', '#3a2a22', '#2f7fb8', `<path d="M16 22c0-14 32-14 32 0z" fill="#2f7fb8"/><path d="M14 22h24c0 4-22 5-24 0z" fill="#1d5d8c"/><path d="M22 41c4-3 16-3 20 0-4 4-16 4-20 0z" fill="#3a2a22"/>`],
  ['#f6d5b8', '#a9aeb5', '#8d6bb0', `<path d="M16 27c-3-20 35-20 32 0-4-8-10-9-16-9s-12 1-16 9z" fill="#c9ced4"/><circle cx="32" cy="8" r="7" fill="#c9ced4"/><g fill="none" stroke="#14263a" stroke-width="1.600"><circle cx="25.500" cy="30" r="5"/><circle cx="38.500" cy="30" r="5"/><path d="M30.500 30h3"/></g>`],
  ['#e8b28d', '#c96b2e', '#1d3859', `<path d="M15 20c2-12 32-12 34 0l-3 3H18z" fill="#fff"/><path d="M17 20h30v4H17z" fill="#14263a"/><circle cx="32" cy="15" r="3" fill="#ffc83d"/><path d="M15 26c-3 9-1 16 3 20M49 26c3 9 1 16-3 20" stroke="#c96b2e" stroke-width="5" stroke-linecap="round"/>`],
  ['#d9a17a', '#22252b', '#4a90c4', `<path d="M16 26c-2-18 34-18 32 0-3-6-8-7-10-9-6 4-17 1-22 9z" fill="#22252b"/><g fill="#22252b"><rect x="19" y="26" width="12" height="8" rx="3.500"/><rect x="33" y="26" width="12" height="8" rx="3.500"/><path d="M30 28h4v2h-4z"/></g><path d="M21 28h4" stroke="#fff" stroke-width="1.500" opacity=".7"/>`],
  ['#f3c9a4', '#6b4a2e', '#22343f', `<path d="M16 27c-1-6 1-10 4-13 8-6 20-5 25 1 3 3 4 7 3 12-2-7-4-9-7-10-7 1-20-2-25 10z" fill="#6b4a2e"/><path d="M27 40c3-2 7-2 10 0" stroke="#6b4a2e" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M29 50h6l2 14H27z" fill="#e2432f"/>`]
];
const face = i => {
  const [skin, , cloth, extra] = FACE[i];
  return svg('0 0 64 64', `<path d="M8 66c0-14 10-18 24-18s24 4 24 18z" fill="${cloth}"/><path d="M34 48c13 0 22 5 22 18H40z" fill="#000" opacity=".13"/><path d="M26 42h12v9c-3 4-9 4-12 0z" fill="${skin}"/>
    <path d="M17 26c0-14 30-14 30 0 0 12-6 21-15 21S17 38 17 26z" fill="${skin}"/><path d="M41 18c4 2 6 5 6 9 0 11-6 20-15 20 8-6 11-17 9-29z" fill="#000" opacity=".08"/>
    <circle cx="26" cy="30" r="1.900" fill="#14263a"/><circle cx="38" cy="30" r="1.900" fill="#14263a"/><path d="M32 31l-1.500 5h3" stroke="#000" stroke-opacity=".25" stroke-width="1.400" fill="none"/>${i === 3 ? '' : '<path d="M27 41c3 2.500 7 2.500 10 0" stroke="#8a3b2a" stroke-width="1.800" fill="none" stroke-linecap="round"/>'}${extra}`);
};

const ICON = {
  home: svg("0 0 24 24", `<path d="M12 2.500L1.500 12H5v9h5.500v-6h3v6H19v-9h3.500z" fill="currentColor"/>`), pause: svg("0 0 24 24", `<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>`),
  bag: svg("0 0 24 24", `<path d="M4 8h16l1.500 14h-19z" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.200" fill="none"/>`),
  gear: svg('0 0 24 24', `<path d="M10.300 2h3.400l.5 2.700 1.700.7 2.300-1.600 2.400 2.400-1.600 2.300.7 1.700 2.700.5v3.400l-2.700.5-.7 1.700 1.600 2.300-2.400 2.400-2.300-1.600-1.700.7-.5 2.700h-3.400l-.5-2.700-1.700-.7-2.300 1.600-2.400-2.400L5 15.300l-.7-1.700L1.600 13V9.700l2.700-.5L5 7.500 3.400 5.200l2.400-2.400 2.300 1.600 1.700-.7zM12 8.200a3.800 3.800 0 1 0 0 7.600 3.800 3.800 0 0 0 0-7.600z" fill="currentColor" fill-rule="evenodd"/>`),
  snd: svg('0 0 24 24', `<path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path class="waves" d="M16 8.500c2 2 2 5 0 7M18.500 6c3.500 3.500 3.500 8.500 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path class="mute" d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>`),
  trust: svg('0 0 24 24', `<path d="M12 1.500l8.500 3v7c0 5.500-3.500 9-8.500 11-5-2-8.500-5.500-8.500-11v-7z" fill="#2f9e6e"/><path d="M12 1.500l8.500 3v7c0 5.500-3.500 9-8.500 11z" fill="#227a54"/><path d="M7.500 12l3.200 3.200 6-6.400" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  tabs: [
    svg('0 0 24 24', `<path d="M3 4h18l1.500 6H1.500zM3 12h18v9h-6v-6H9v6H3z" fill="currentColor"/>`),
    svg('0 0 24 24', `<path d="M12 2a5 5 0 0 1 5 5c0 3-2 6-5 6S7 10 7 7a5 5 0 0 1 5-5zM2.500 22c0-5 4-7.500 9.500-7.500s9.500 2.500 9.500 7.500z" fill="currentColor"/>`),
    svg('0 0 24 24', `<path d="M12 2l9 9h-5v5H8v-5H3zM8 18h8v4H8z" fill="currentColor"/>`),
    svg('0 0 24 24', `<path d="M6 2h12v2h4v3c0 3-2 5-5 5.500-1 1.800-2.300 2.800-4 3.200V18h4v4H7v-4h4v-2.300c-1.700-.4-3-1.400-4-3.200C4 12 2 10 2 7V4h4zm0 4H4v1c0 1.500.8 2.600 2.200 3zm12 0v4c1.400-.4 2-1.500 2-3V6z" fill="currentColor"/>`)
  ]
};

/* ---- Bærinn: 400 × 230, festur við neðri brún ---- */
const TOWERS = [ // x, breidd, hæð, litur, á hvaða þrepi hann rís
  [36, 34, 86, 0, 4], [78, 28, 116, 1, 6], [112, 36, 74, 2, 3], [152, 30, 132, 0, 7], [186, 38, 98, 1, 5],
  [228, 28, 146, 2, 8], [260, 36, 88, 0, 4], [300, 30, 122, 1, 7], [334, 36, 80, 2, 5]
];
const GLASS = [['#5fb0cf', '#2f7fa6'], ['#7cc7c9', '#3b8f97'], ['#8aa9d6', '#5276ad']];
const HOUSES = [ // x, breidd, vegghæð, veggur, þak, þrep þegar húsið víkur fyrir gleri (99 = aldrei)
  [14, 34, 24, '#e2432f', '#2c4f7c', 5], [50, 30, 20, '#ffffff', '#c23423', 3], [82, 36, 26, '#ffc83d', '#1d3859', 6], [120, 30, 21, '#2f7fb8', '#8e2a1d', 4],
  [152, 36, 25, '#f4f1ea', '#2f7a5b', 99], [190, 32, 21, '#3f9a6c', '#22343f', 7], [224, 34, 26, '#f2785c', '#2c4f7c', 5], [260, 30, 20, '#ffffff', '#22343f', 8], [292, 36, 24, '#8d6bb0', '#c23423', 4], [330, 32, 22, '#ffc83d', '#8e2a1d', 6]
];
const GROUND = 188;
function towerSvg([x, w, h, c, st], k) {
  const [a, b] = GLASS[c], y = GROUND - h; let win = '';
  for (let r = 0; r < Math.floor((h - 8) / 9); r++) for (let q = 0; q < Math.floor((w - 6) / 7); q++)
    win += `<rect x="${x + 4 + q * 7}" y="${y + 6 + r * 9}" width="4.500" height="6" fill="${(r * 7 + q * 5 + k) % 4 ? '#fff' : 'var(--lit)'}" opacity="${(r * 7 + q * 5 + k) % 4 ? .28 : .95}"/>`;
  const top = c === 0 ? `<path d="M${x} ${y}l${w} -12v12z" fill="${a}"/>` : c === 1 ? `<rect x="${x + 6}" y="${y - 7}" width="${w - 12}" height="7" fill="${b}"/><path d="M${x + w / 2} ${y - 7}v-16" stroke="${b}" stroke-width="2"/>` : `<path d="M${x} ${y}q${w / 2} -18 ${w} 0z" fill="${a}"/>`;
  return `<g class="rise" data-st="${st}" style="--i:${k}"><g class="fall">${top}<rect x="${x}" y="${y}" width="${w}" height="${h + 4}" fill="${a}"/><rect x="${x + w * .68}" y="${y}" width="${w * .32}" height="${h + 4}" fill="${b}"/>${win}<path d="M${x + 3} ${y + h}V${y + 8}l7 -8h5L${x + 8} ${y + 14}V${y + h}z" fill="#fff" opacity=".22"/></g></g>`;
}
function houseSvg([x, w, h, wall, roof, st], k) {
  const y = GROUND - h, rh = w * .42; let ribs = '';
  for (let q = 4; q < w; q += 4) ribs += `M${x + q} ${y}v${h}`;
  const loa = st === 99;
  return `<g class="house" data-st="${st}" style="--i:${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wall}"/><path d="${ribs}" stroke="#000" stroke-opacity=".09" stroke-width="1"/><rect x="${x + w * .72}" y="${y}" width="${w * .28}" height="${h}" fill="#000" opacity=".12"/>
    <path d="M${x - 3} ${y + 1}L${x + w / 2} ${y - rh}L${x + w + 3} ${y + 1}z" fill="${roof}"/><path d="M${x + w / 2} ${y - rh}L${x + w + 3} ${y + 1}h-9z" fill="#000" opacity=".2"/><rect x="${x + w * .7}" y="${y - rh * .9}" width="4" height="${rh * .55}" fill="#4a3f3a"/>
    ${loa ? `<path class="smoke" d="M${x + w * .7 + 2} ${y - rh}c-4 -5 4 -8 0 -13s4 -7 1 -11" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round" opacity=".7"/>` : ''}
    <rect x="${x + 5}" y="${y + 6}" width="7" height="7" fill="#fff"/><rect x="${x + 6}" y="${y + 7}" width="5" height="5" fill="${k % 2 ? 'var(--lit)' : '#35566f'}"/><rect x="${x + w - 12}" y="${y + 6}" width="7" height="7" fill="#fff"/><rect x="${x + w - 11}" y="${y + 7}" width="5" height="5" fill="${k % 2 ? '#35566f' : 'var(--lit)'}"/>
    <rect x="${x + w / 2 - 3.500}" y="${GROUND - 11}" width="7" height="11" fill="${loa ? '#e2432f' : '#3a2a22'}"/></g>`;
}
function midGlass([x, w, , , , st], k) { // lágt glerhús sem tekur við af bárujárnshúsinu
  if (st === 99) return '';
  const h = 34 + (k * 13) % 22, y = GROUND - h, [a, b] = GLASS[(k + 1) % 3]; let lines = '';
  for (let r = 7; r < h; r += 7) lines += `M${x} ${y + r}h${w}`;
  return `<g class="rise" data-st="${st}" style="--i:${k + 2}"><g class="fall"><rect x="${x}" y="${y}" width="${w}" height="${h + 4}" fill="${a}"/><rect x="${x + w * .7}" y="${y}" width="${w * .3}" height="${h + 4}" fill="${b}"/><path d="${lines}M${x + w / 3} ${y}v${h}M${x + w * .66} ${y}v${h}" stroke="#fff" stroke-opacity=".45"/><rect x="${x + 4}" y="${y + 9}" width="6" height="5" fill="var(--lit)"/><path d="M${x} ${y + h}L${x} ${y + 12}L${x + 12} ${y}h6z" fill="#fff" opacity=".25"/></g></g>`;
}
function person(x, col, d) { return `<g class="walk" style="--d:${d}s"><g transform="translate(${x} 199)"><path d="M-3 0v-8a3 3 0 0 1 6 0v8z" fill="${col}"/><circle cy="-13" r="2.900" fill="#f3c9a4"/><path d="M-3 -14a3 3 0 0 1 6 0z" fill="#14263a"/></g></g>`; }

const townSvg = () => `<svg id="town" viewBox="0 0 400 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs>
  <linearGradient id="gBub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" style="stop-color:var(--bub)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--bub2)" stop-opacity=".8"/></linearGradient>
  <linearGradient id="gSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sea1)"/><stop offset="1" style="stop-color:var(--panel)"/></linearGradient>
</defs>
<circle cx="212" cy="58" r="20" fill="var(--sun)"/><circle cx="212" cy="58" r="30" fill="var(--sun)" opacity=".25"/>
<g class="cloud" style="--d:0s" fill="#fff" opacity=".8"><path d="M20 62h46a8 8 0 0 0-3-15 12 12 0 0 0-22-5 10 10 0 0 0-16 7 7 7 0 0 0-5 13z"/></g>
<g class="cloud" style="--d:-38s" fill="#fff" opacity=".6"><path d="M20 34h36a6 6 0 0 0-2-12 10 10 0 0 0-18-4 8 8 0 0 0-12 6 5 5 0 0 0-4 10z"/></g>
<path d="M-60 170L-10 110l28 24 44-58 40 44 22-18 46 52 30-34 52-56 38 46 26-16 44 48 40-30 60 58z" fill="var(--mt1)"/>
<path d="M62 76l-17 23 9-3 7 6 6-7 8 5 6-4zM252 64l-20 22 9-2 7 6 8-7 6 6 8-5z" fill="#fff"/><path d="M62 76l19 20-6 4-8-5zM252 64l18 20-8 5-6-6z" fill="var(--mt1)" opacity=".25"/>
<path d="M-60 180q50 -34 110 -26t110 4 120 -14 180 30v20H-60z" fill="var(--mt2)"/>
<g id="towers">${TOWERS.map(towerSvg).join('')}</g>
<g class="rise crane" data-st="2" style="--i:3"><g stroke="#e8a01e" stroke-width="2.600" fill="none"><path d="M214 188V78M204 88h62M214 78l40 10M214 78l-10 10M210 188V88M210 100l4 8-4 8 4 8-4 8 4 8-4 8 4 8-4 8"/></g><rect x="198" y="86" width="9" height="8" fill="#5b6670"/><path class="hook" d="M254 88v26" stroke="#14263a" stroke-width="1.200"/><rect class="hook" x="248" y="114" width="12" height="7" fill="#e2432f"/></g>
<g transform="translate(-7 0)"><path d="M372 188v-26l9 -8 9 8v26z" fill="#fff"/><path d="M383 156l7 6v26h-7z" fill="#d6dfe4"/><path d="M375 156l6 -26 6 26z" fill="#c23423"/><path d="M381 130v-8M378 125h6" stroke="#14263a" stroke-width="1.500"/><rect x="378.500" y="168" width="5" height="9" rx="2.500" fill="var(--lit)"/></g>
${HOUSES.map(midGlass).join('')}${HOUSES.map(houseSvg).join('')}
<path d="M-60 187h520v17H-60z" fill="var(--quay)"/><path d="M-60 187h520v3H-60z" fill="#fff" opacity=".25"/><path d="M-60 201h520v4H-60z" fill="#000" opacity=".25"/>
<path d="M-60 205h520v30H-60z" fill="url(#gSea)"/><path class="wave" d="M-80 212q10 -4 20 0t20 0 20 0 20 0M60 217q10 -4 20 0t20 0 20 0M200 211q10 -4 20 0t20 0 20 0M330 218q10 -4 20 0t20 0 20 0" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>
<g id="folk">${person(70, '#e2432f', 0)}${person(250, '#2f7fb8', -4)}${person(150, '#3f9a6c', -9)}${person(320, '#8d6bb0', -2)}${person(30, '#ffc83d', -13)}</g>
<g data-biz="3" class="pop"><g class="drive"><path d="M0 200v-7h5l4 -6h11l4 6h6v7z" fill="#e2432f"/><path d="M10 192l2.500 -4h6l2.500 4z" fill="#bfe6f2"/><circle cx="7" cy="200" r="3" fill="#14263a"/><circle cx="23" cy="200" r="3" fill="#14263a"/></g></g>
<g transform="translate(176 164) scale(.62)" class="cart">${BIZ_ART[0]}</g>
<g data-biz="1" class="pop"><g transform="translate(58 177) scale(.37)">${BIZ_ART[1]}</g></g>
<g data-biz="2" class="pop"><g transform="translate(120 180) scale(.34)">${BIZ_ART[2]}</g></g>
<g data-biz="7" class="pop"><g transform="translate(290 146) scale(.72)">${BIZ_ART[7]}</g></g>
<g data-biz="5" class="pop"><g class="bob"><path d="M96 208h50l-6 13h-36z" fill="#2c4f7c"/><path d="M96 208h50l-1.500 4h-47z" fill="#fff"/><rect x="104" y="197" width="13" height="11" fill="#fff"/><rect x="106" y="199" width="4" height="4" fill="#35566f"/><path d="M128 208v-20M128 190l14 17" stroke="#14263a" stroke-width="1.500"/><path d="M128 189l9 3 -9 4z" fill="#e2432f"/></g></g>
<g data-biz="6" class="pop"><g class="fly"><g transform="translate(0 12) scale(.8)">${BIZ_ART[6]}</g></g></g>
<path class="gull" d="M0 0q5 -6 9 0q4 -6 9 0" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round"/>
<g id="bubble" transform="translate(322 66)"><g id="bubS"><g class="wob"><circle r="46" fill="url(#gBub)" stroke="#fff" stroke-opacity=".9" stroke-width="1.600"/><path d="M-32 -14a35 35 0 0 1 20 -19" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="-34" cy="-3" r="3" fill="#fff"/><path d="M34 14a37 37 0 0 1 -18 19" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round" fill="none"/></g></g></g>
</svg>`;

const EVENT_ART = {
  ship: `<path d="M0 74h160v26H0z" fill="#1c7590"/><path d="M14 58h126l-14 24H30z" fill="#fff"/><path d="M20 68h114l-8 14H30z" fill="#e2432f"/><path d="M34 44h84v14H34zM46 32h58v12H46z" fill="#f4f7f8"/><path d="M38 49h76M50 37h50" stroke="#2f7fb8" stroke-width="4" stroke-dasharray="5 4"/><path d="M84 18h14v14H84z" fill="#ffc83d"/><path d="M0 80q10 -5 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke="#fff" stroke-opacity=".5" stroke-width="2.500" fill="none"/>`,
  storm: `<path d="M0 0h160v100H0z" fill="#566a7c"/><path d="M-4 36q40 -16 80 -4t90 -10M-4 56q50 -14 90 0t80 -8" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/><g transform="rotate(-24 86 46)"><ellipse cx="86" cy="42" rx="34" ry="11" fill="#1d3859"/><ellipse cx="86" cy="42" rx="26" ry="7" fill="#14263a"/><path d="M58 48l-4 16M114 48l4 16M86 53v16" stroke="#cfd8dd" stroke-width="3"/></g><path d="M0 86h160v14H0z" fill="#3f7a5c"/>`,
  invest: `<path d="M0 0h160v100H0z" fill="#cfe6ee"/><path d="M0 70l36 -36 22 16 30 -34 40 40 32 -16v60H0z" fill="#fff"/><path d="M88 16l40 40 -18 4 -14 -14z" fill="#a9cbd9"/><path d="M52 100c0 -34 10 -40 24 -40s26 8 26 40z" fill="#7a4b2a"/><path d="M76 60c14 0 26 8 26 40H84z" fill="#5e371d"/><circle cx="77" cy="48" r="12" fill="#f3c9a4"/><path d="M60 42h34l-6 -4V26H66v12z" fill="#14263a"/><path d="M71 54q6 4 12 0" stroke="#3a2a22" stroke-width="3" fill="none"/>`,
  audit: `<path d="M0 0h160v100H0z" fill="#e8dcc8"/><path d="M100 10h44v90h-44z" fill="#8e5a34"/><circle cx="108" cy="58" r="3" fill="#ffc83d"/><path d="M36 100c0 -26 8 -34 22 -34s22 8 22 34z" fill="#3a4a5c"/><circle cx="58" cy="50" r="14" fill="#f3c9a4"/><path d="M43 50c-2 -22 32 -22 30 0 -6 -10 -22 -10 -30 0z" fill="#5a2c17"/><path d="M50 51h6M60 51h6" stroke="#14263a" stroke-width="2.500"/><path d="M62 70h30v28H62z" fill="#e2432f"/><path d="M66 66h28v28" stroke="#fff" stroke-width="3" fill="none"/>`,
  volcano: `<path d="M0 0h160v100H0z" fill="#3d3a66"/><path d="M18 100l46 -58h30l48 58z" fill="#3a2f35"/><path d="M64 42h30l-6 8 4 20 -10 -8 -6 26 -4 -30 -6 4z" fill="#ff8a2b"/><path d="M80 42q-18 -26 -30 -20M80 42q-2 -34 4 -36M80 42q16 -28 32 -22" stroke="#ffc83d" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 92h160v8H0z" fill="#22252b"/><path d="M118 92v-7h22v7z" fill="#fff"/><circle cx="123" cy="93" r="3" fill="#000"/><circle cx="135" cy="93" r="3" fill="#000"/>`,
  star: `<path d="M0 0h160v100H0z" fill="#f7b6cb"/><path d="M50 100c0 -26 12 -32 30 -32s30 6 30 32z" fill="#fff"/><circle cx="80" cy="48" r="17" fill="#f3c9a4"/><path d="M60 62c-6 -40 46 -42 40 0 -2 -14 -8 -20 -14 -22 -8 6 -20 4 -26 22z" fill="#e9d18a"/><path d="M73 55q7 6 14 0" stroke="#b5462a" stroke-width="2.500" fill="none" stroke-linecap="round"/><circle cx="74" cy="47" r="2" fill="#14263a"/><circle cx="87" cy="47" r="2" fill="#14263a"/><g fill="#14263a"><rect x="16" y="24" width="18" height="32" rx="3"/><rect x="122" y="18" width="18" height="32" rx="3"/><rect x="126" y="60" width="18" height="30" rx="3"/></g><path d="M36 30l8 4M118 28l-8 5M122 70l-10 -4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  party: `<path d="M0 0h160v100H0z" fill="#2c4f7c"/><path d="M0 78h160v22H0z" fill="#1c7590"/><path d="M10 64h140l-18 20H28z" fill="#fff"/><path d="M44 60c-2 -22 12 -30 28 -28s26 6 26 28v4H88V54H60v10H46z" fill="#9fb0bd"/><circle cx="100" cy="38" r="13" fill="#9fb0bd"/><path d="M110 40c12 4 8 18 18 14" stroke="#9fb0bd" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M92 28c-10 0 -10 22 0 20z" fill="#7f929f"/><circle cx="104" cy="36" r="2" fill="#14263a"/><path d="M94 27l8 -17 8 16z" fill="#ffc83d"/><path d="M0 12q40 22 80 6t80 0" stroke="#fff" stroke-width="1.500" fill="none"/><g fill="#e2432f"><circle cx="24" cy="21" r="4"/><circle cx="134" cy="16" r="4"/></g><g fill="#ffc83d"><circle cx="56" cy="22" r="4"/></g>`,
  club: `<path d="M0 0h160v100H0z" fill="#f6c667"/><path d="M0 76h160v24H0z" fill="#8e5a34"/><path d="M46 46h68v34H46z" fill="#e2432f"/><path d="M42 40h76v10H42z" fill="#b02e1f"/><path d="M52 40l6 -16 20 -4 -4 20zM80 40l2 -22 22 6 -8 16z" fill="#8fc7a3"/><path d="M60 30l12 -3M86 26l12 3" stroke="#3f7a5c" stroke-width="3"/><circle cx="80" cy="64" r="8" fill="#fff"/><circle cx="28" cy="72" r="12" fill="#8d6bb0"/><path d="M18 68q10 -8 20 2M18 76q8 4 20 0M34 82q30 14 60 6" stroke="#6b4a90" stroke-width="2" fill="none"/><path d="M16 50l20 34M42 50L24 84" stroke="#fff" stroke-width="2.500"/>`,
  data: `<path d="M0 0h160v100H0z" fill="#22343f"/><g fill="#3a5363"><rect x="14" y="16" width="36" height="84"/><rect x="60" y="16" width="36" height="84"/><rect x="106" y="16" width="36" height="84"/></g><g stroke-width="5" stroke-dasharray="4 5"><path d="M20 28h26M20 52h26M66 40h26M66 76h26M112 28h26M112 64h26" stroke="#7de0a8"/><path d="M20 40h26M20 64h26M66 28h26M66 52h26M112 40h26M112 76h26" stroke="#ff7fa8"/></g><path d="M86 22l-18 34h12l-6 28 22 -38H84z" fill="#ffc83d"/>`,
  aurora: `<path d="M0 0h160v100H0z" fill="#14263a"/><path d="M10 34h54a9 9 0 0 0 -4 -16 14 14 0 0 0 -26 -5 11 11 0 0 0 -18 8 7 7 0 0 0 -6 13zM84 44h58a10 10 0 0 0 -4 -18 15 15 0 0 0 -28 -6 12 12 0 0 0 -19 9 8 8 0 0 0 -7 15z" fill="#4c6072"/><path d="M0 84h160v16H0z" fill="#2a4a3c"/><rect x="26" y="56" width="104" height="30" rx="5" fill="#fff"/><path d="M26 74h104v8a4 4 0 0 1 -4 4H30a4 4 0 0 1 -4 -4z" fill="#2f7fb8"/><path d="M34 62h14v9H34zM52 62h14v9H52zM70 62h14v9H70zM88 62h14v9H88zM106 62h18v11h-18z" fill="#14263a"/><circle cx="46" cy="87" r="7" fill="#000"/><circle cx="110" cy="87" r="7" fill="#000"/>`
};
