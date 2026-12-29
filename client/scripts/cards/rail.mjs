// Les Aventuriers du Rail : des affiches de voyage. Chaque couleur a son wagon et son paysage d'Europe.
import { linear, mix, n, random, range, ridge, save, sparkle } from './lib.mjs';

const W = 300;
const H = 210;
const RAIL_Y = 182;
const INK = '#1f1a22';

const hill = (y, amp, seed, count = 5, curved = true) => {
  const rnd = random(seed);
  return ridge(range(count + 1, (i) => [(W / count) * i, y + (rnd() - 0.5) * 2 * amp]), H, curved);
};
const fill = (d, color, extra = '') => `<path d="${d}" fill="${color}" ${extra}/>`;
const sun = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="${color}" opacity="0.3"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const pine = (x, y, h, color) => fill(`M${n(x)} ${n(y - h)}l${n(h * 0.22)} ${n(h * 0.45)}h${n(-h * 0.09)}l${n(h * 0.2)} ${n(h * 0.55)}h${n(-h * 0.66)}l${n(h * 0.2)} ${n(-h * 0.55)}h${n(-h * 0.09)}z`, color);
const cypress = (x, y, h, color) => `<ellipse cx="${x}" cy="${n(y - h / 2)}" rx="${n(h * 0.13)}" ry="${n(h / 2)}" fill="${color}"/>`;

const SCENES = {
  red: { sky: ['#ffd9a0', '#fff3dc'], art: () => {
    const alp = (x, y, w, h) => fill(`M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z`, '#8aa7c4') + fill(`M${x} ${y - h}L${x + w} ${y}H${x + w * 0.2}Z`, '#6b8bae') + fill(`M${x} ${y - h}l${w * 0.34} ${h * 0.34}l${-w * 0.16} ${-h * 0.05}l${-w * 0.14} ${h * 0.12}l${-w * 0.16} ${-h * 0.12}l${-w * 0.2} ${h * 0.08}z`, '#fff');
    return alp(70, 150, 88, 120) + alp(236, 150, 96, 104) + alp(152, 150, 66, 78) + fill(hill(140, 8, 3), '#6fae62') + range(9, (i) => pine(14 + i * 34, 158, 26, '#3f7f4b')).join('');
  } },
  orange: { sky: ['#ff9a5a', '#ffe0a6'], art: () => sun(214, 72, 34, '#fff2c4') + fill(hill(112, 16, 8), '#e8a552') + fill(hill(134, 12, 12), '#c98a35') + [40, 58, 78, 262, 280].map((x, i) => cypress(x, 132 + (i % 2) * 6, 52, '#4f5f2c')).join('') + `<path d="M118 118h34v-20h-34zM112 100l23 -14 23 14zM152 118v-34h14v34z" fill="#f6e2c0"/><path d="M112 100l23 -14 23 14zM149 85l10 -9 10 9z" fill="#b9472c"/>` + fill(hill(152, 5, 5), '#8f9a3e') },
  yellow: { sky: ['#5cc3ea', '#e3f7ff'], art: () => sun(60, 50, 24, '#fff6c8') + fill(hill(110, 14, 21), '#9fc3a0') + `<path d="M232 128l7 -50h22l7 50z" fill="#fff7e6"/><path d="M237 80q13 -16 26 0z" fill="#b9472c"/><g stroke="#7a4f2a" stroke-width="4" stroke-linecap="round"><path d="M250 84L222 56M250 84L278 56M250 84L222 112M250 84L278 112"/></g>` + fill(hill(130, 6, 4), '#e9b824') + range(44, (i) => `<circle cx="${n((i * 37) % 304)}" cy="${138 + ((i * 13) % 26)}" r="6" fill="#ffd92e"/><circle cx="${n((i * 37) % 304)}" cy="${138 + ((i * 13) % 26)}" r="2.6" fill="#7a4a12"/>`).join('') },
  green: { sky: ['#a8e0c4', '#f1fbdf'], art: () => fill(hill(92, 16, 6), '#8cc5a0') + range(13, (i) => pine(i * 25, 136 + (i % 3) * 5, 62 + (i % 4) * 10, i % 2 ? '#3f8a5c' : '#2f7350')).join('') + range(10, (i) => pine(12 + i * 32, 166, 50 + (i % 3) * 12, '#1d5439')).join('') + fill(hill(158, 4, 9), '#5aa050') },
  blue: { sky: ['#6db7f0', '#dff3ff'], art: () => sun(232, 48, 20, '#fffbe0') + `<path d="M0 104H300V210H0Z" fill="#2f86c9"/>` + range(16, (i) => `<rect x="${(i * 71) % 290}" y="${110 + ((i * 17) % 44)}" width="${18 + ((i * 7) % 22)}" height="2.4" rx="1.2" fill="#fff" opacity="0.55"/>`).join('') + `<path d="M150 118l26 -40v40zM146 118l-18 -30v30zM118 122h66l-9 12h-48z" fill="#fff"/><path d="M118 122h66l-9 12h-48z" fill="#d8483c"/>` + fill('M0 86Q44 84 62 112Q74 134 104 150V210H0Z', '#4f7f57') + `<path d="M26 88l5 -48h14l5 48z" fill="#fff"/><path d="M28.5 70l1.3 -12h16.4l1.3 12zM27 88l1 -9h20l1 9z" fill="#d8483c"/><rect x="30" y="28" width="16" height="12" fill="#ffe27a"/><path d="M27 28L38 17L49 28Z" fill="#d8483c"/>` },
  pink: { sky: ['#ff9ec4', '#ffe7d2'], art: () => sun(150, 74, 36, '#fff4dc') + fill(hill(112, 14, 14), '#b58ad6') + fill(hill(132, 5, 15), '#8f5fc0') + range(15, (i) => fill(`M${n(150 + (i - 7) * 8)} 126L${n(150 + (i - 7) * 62)} 210H${n(150 + (i - 7) * 62 + 22)}L${n(150 + (i - 7) * 8 + 2)} 126Z`, i % 2 ? '#c58be8' : '#7a48ad')).join('') + `<path d="M36 128h30v-24h-30zM30 106l21 -14 21 14z" fill="#fff1dc"/><path d="M30 106l21 -14 21 14z" fill="#d86a5a"/>` },
  white: { sky: ['#17305e', '#5f8fc4'], art: () => ['#5ff0c0', '#7fd0ff', '#d59bff'].map((c, i) => fill(`M-10 ${40 + i * 12}Q80 ${-10 + i * 20} 160 ${50 + i * 8}T310 ${24 + i * 16}V${54 + i * 18}Q240 ${100 + i * 4} 160 ${84 + i * 8}T-10 ${88 + i * 10}Z`, c, 'opacity="0.28"')).join('') + range(24, (i) => `<circle cx="${(i * 83) % 300}" cy="${(i * 31) % 90}" r="${1 + (i % 3) * 0.5}" fill="#fff"/>`).join('') + fill(hill(128, 14, 33), '#c6dcf0') + range(9, (i) => pine(10 + i * 36, 156, 40 + (i % 3) * 12, i % 2 ? '#2b5273' : '#3a688c')).join('') + fill(hill(154, 5, 34), '#f4faff') + range(26, (i) => `<circle cx="${(i * 47) % 300}" cy="${(i * 59) % 170}" r="2" fill="#fff" opacity="0.85"/>`).join('') },
  black: { sky: ['#2b2350', '#f0855a'], art: () => `<circle cx="226" cy="56" r="22" fill="#ffe9c0"/>` + fill('M0 210V112h22V92h20v20h18V72h8l4 -20 4 20h8v40h16V96h30v24h22V84l14 -14 14 14v36h20V98h26v22h18V80h8V62h10v18h8v40h24V102h30V210Z', '#4c3a66') + fill('M0 210V136h34v-18h24v18h30v-12h38v14h34v-20h22v20h40v-14h30v16h48V210Z', '#2f2447') + range(34, (i) => `<rect x="${(i * 41) % 292}" y="${122 + ((i * 23) % 40)}" width="4" height="6" fill="#ffd27a" opacity="${0.5 + (i % 3) * 0.25}"/>`).join('') + [[82, 48], [252, 58]].map(([x, y]) => `<g fill="#d8b8c8" opacity="0.55"><circle cx="${x}" cy="${y}" r="8"/><circle cx="${x + 10}" cy="${y - 14}" r="11"/><circle cx="${x + 26}" cy="${y - 26}" r="14"/></g>`).join('') },
};

const wheel = (x, r = 12) =>
  `<circle cx="${x}" cy="${RAIL_Y - r}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${RAIL_Y - r}" r="${n(r * 0.62)}" fill="#c9b27a"/><circle cx="${x}" cy="${RAIL_Y - r}" r="${n(r * 0.24)}" fill="${INK}"/>`;
const track = `<rect y="${RAIL_Y}" width="${W}" height="${H - RAIL_Y}" fill="#6b5a48"/>${range(17, (i) => `<rect x="${i * 18.5 - 4}" y="${RAIL_Y + 5}" width="10" height="9" rx="1.5" fill="#3f3129"/>`).join('')}<rect y="${RAIL_Y}" width="${W}" height="5" fill="#d9d3c8"/>`;
const chassis = `<rect x="26" y="154" width="248" height="10" rx="3" fill="${INK}"/><path d="M8 156h20v6H8zM272 156h20v6h-20z" fill="${INK}"/>` + [58, 92, 208, 242].map((x) => wheel(x)).join('');
const gold = '#f0cf80';
const PAINT = { red: '#d42f35', orange: '#ee7d1f', yellow: '#f5c518', green: '#2f9e4f', blue: '#2468c8', pink: '#e8609f', white: '#f7f3ea', black: '#34313d' };

const body = (color, x = 30, y = 74, w = 240, h = 82, rx = 8) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#w)" stroke="${mix(color, '#000000', 0.55)}" stroke-width="3"/>`;
const windows = (count, x, y, w, h, gap, glass = '#fff3c0') =>
  range(count, (i) => `<rect x="${x + i * (w + gap)}" y="${y}" width="${w}" height="${h}" rx="4" fill="${glass}" stroke="${gold}" stroke-width="2.5"/>`).join('');

const WAGONS = {
  red: (c) => `<path d="M24 78Q34 56 60 56H240Q266 56 276 78Z" fill="#f4ead2" stroke="${mix(c, '#000000', 0.55)}" stroke-width="3"/>` + body(c) + windows(6, 52, 88, 26, 28, 8) + `<path d="M34 128H266M34 146H266" stroke="${gold}" stroke-width="3"/>`,
  orange: (c) => `<path d="M26 78Q150 48 274 78Z" fill="${mix(c, '#3a1500', 0.6)}"/>` + body(c) + range(15, (i) => `<path d="M${46 + i * 15} 78V152" stroke="${mix(c, '#5a2000', 0.4)}" stroke-width="2"/>`).join('') + `<rect x="112" y="80" width="76" height="72" fill="${mix(c, '#ffffff', 0.25)}" stroke="${mix(c, '#3a1500', 0.6)}" stroke-width="4"/><path d="M114 82L186 150M186 82L114 150" stroke="${mix(c, '#3a1500', 0.6)}" stroke-width="5"/>`,
  yellow: (c) => `<path d="M34 74H266L276 98L226 154H74L24 98Z" fill="url(#w)" stroke="${mix(c, '#000000', 0.6)}" stroke-width="3" stroke-linejoin="round"/><path d="M40 74Q70 46 104 66Q130 40 160 64Q190 42 216 64Q244 54 260 74Z" fill="#e8a83a"/>${range(7, (i) => `<path d="M${60 + i * 30} 78V148" stroke="${mix(c, '#5a3a00', 0.45)}" stroke-width="4"/>`).join('')}<path d="M28 98H272" stroke="${mix(c, '#5a3a00', 0.45)}" stroke-width="4"/>`,
  green: (c) => range(3, (row) => range(6 - row, (i) => `<circle cx="${70 + row * 16 + i * 32}" cy="${112 - row * 26}" r="16" fill="#a86a38" stroke="#5f3718" stroke-width="3"/><circle cx="${70 + row * 16 + i * 32}" cy="${112 - row * 26}" r="8" fill="none" stroke="#e0ab6e" stroke-width="2.5"/>`).join('')).join('') + body(c, 30, 122, 240, 34, 5) + `<path d="M46 124V60M254 124V60" stroke="${mix(c, '#000000', 0.45)}" stroke-width="8" stroke-linecap="round"/><path d="M34 139H266" stroke="${gold}" stroke-width="3"/>`,
  blue: (c) => `<path d="M24 80Q28 58 54 58H246Q272 58 276 80Z" fill="${mix(c, '#04102e', 0.55)}"/>` + body(c, 28, 76, 244, 80, 10) + `<rect x="28" y="84" width="244" height="36" fill="#f6ead0"/>` + range(5, (i) => `<rect x="${46 + i * 44}" y="88" width="32" height="28" rx="14" fill="#8fd0ff" stroke="${gold}" stroke-width="3"/>`).join('') + `<path d="M30 132H270" stroke="${gold}" stroke-width="3"/>${sparkle(150, 144, 9, gold)}`,
  pink: (c) => `<rect x="124" y="48" width="52" height="24" rx="6" fill="${mix(c, '#4a0a30', 0.45)}"/>` + body(c, 26, 66, 248, 88, 44) + `<path d="M64 68V152M236 68V152" stroke="${gold}" stroke-width="6"/><path d="M52 86Q150 74 248 86" stroke="#fff" stroke-width="7" opacity="0.55" fill="none" stroke-linecap="round"/><circle cx="150" cy="114" r="22" fill="#fff"/><path d="M150 98q14 17 0 29q-14 -12 0 -29z" fill="${c}"/>`,
  white: (c) => `<path d="M26 78Q150 50 274 78Z" fill="#9fc3dc"/>` + body(c) + range(4, (i) => `<path d="M32 ${92 + i * 16}H268" stroke="#cfd8dc" stroke-width="2.5"/>`).join('') + `<rect x="118" y="82" width="64" height="72" rx="4" fill="#dff0fa" stroke="#7fa3bd" stroke-width="4"/><path d="M150 96v44M131 107l38 22M169 107l-38 22" stroke="#4f8fc0" stroke-width="5" stroke-linecap="round"/><path d="M170 118h9" stroke="#7fa3bd" stroke-width="5"/>`,
  black: (c) => `<path d="M42 82L62 56 86 66 108 46 136 62 164 44 190 62 216 50 240 66 260 82Z" fill="#17141c"/><path d="M62 56l10 16 14 -6zM108 46l8 20 20 -4zM164 44l4 20 22 -2zM216 50l4 18 20 -2z" fill="#4d4858"/>` + `<path d="M28 80H272L258 156H42Z" fill="url(#w)" stroke="#0d0b12" stroke-width="3"/>` + range(5, (i) => `<path d="M${72 + i * 39} 84V152" stroke="#15121b" stroke-width="5"/>`).join('') + `<path d="M30 92H270" stroke="${gold}" stroke-width="3"/>`,
};

for (const [color, scene] of Object.entries(SCENES)) {
  const paint = PAINT[color];
  save(
    `rail/${color}.svg`,
    `<defs>${linear('s', scene.sky)}${linear('w', [mix(paint, '#ffffff', 0.18), paint, mix(paint, '#000000', 0.22)])}</defs><rect width="${W}" height="${H}" fill="url(#s)"/>${scene.art()}${track}<g transform="translate(${W * 0.11} ${RAIL_Y * 0.22}) scale(0.78)">${chassis}${WAGONS[color](paint)}</g>`,
    { width: W, height: H },
  );
}

// Locomotive : toutes les couleurs dans les rayons et sur la chaudière
const RAINBOW = ['#e8453c', '#f58a2c', '#f8cc35', '#43b05c', '#2f7fd6', '#d95fa6'];
const beams = range(18, (i) => {
  const a = (i / 18) * Math.PI * 2;
  const at = (t) => `${n(196 + 340 * Math.cos(t))} ${n(96 + 340 * Math.sin(t))}`;
  return fill(`M196 96L${at(a)}L${at(a + Math.PI / 9)}Z`, RAINBOW[i % 6]);
}).join('');
const steam = [[222, 40, 15], [204, 26, 20], [174, 22, 24], [138, 26, 22], [104, 20, 24], [68, 26, 20], [34, 20, 24], [4, 28, 20]];
save(
  'rail/loco.svg',
  `<defs>${linear('w', ['#5a5468', '#2a2633', '#14121a'])}${linear('g', ['#fff0b8', '#dba23c'])}</defs>${beams}<rect width="${W}" height="${H}" fill="#fff" opacity="0.14"/>` +
    fill(hill(158, 6, 71), '#3f7a52') +
    `<g fill="#fff">${steam.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g fill="#e4e9f2">${steam.map(([x, y, r]) => `<circle cx="${x + 4}" cy="${y + 7}" r="${n(r * 0.6)}"/>`).join('')}</g>` +
    track +
    `<path d="M22 60H104V154H22Z" fill="#c8302f" stroke="${INK}" stroke-width="3"/><path d="M12 62Q60 44 114 62V54Q60 34 12 54Z" fill="url(#g)" stroke="${INK}" stroke-width="3"/><rect x="38" y="74" width="44" height="34" rx="5" fill="#ffe9a6" stroke="url(#g)" stroke-width="4"/>` +
    `<rect x="100" y="82" width="150" height="58" rx="10" fill="url(#w)" stroke="${INK}" stroke-width="3"/>` +
    RAINBOW.map((c, i) => `<rect x="${118 + i * 20}" y="82" width="9" height="58" fill="${c}"/>`).join('') +
    `<path d="M212 84V54H206V46H240V54H234V84Z" fill="url(#w)" stroke="${INK}" stroke-width="3"/><path d="M204 44h38v8h-38z" fill="url(#g)"/><path d="M134 84Q136 62 152 62T170 84ZM182 84v-14h12v14z" fill="url(#g)" stroke="${INK}" stroke-width="2.5"/>` +
    `<circle cx="252" cy="111" r="29" fill="#2a2633" stroke="url(#g)" stroke-width="5"/><circle cx="252" cy="111" r="13" fill="#fff6cc"/><circle cx="252" cy="111" r="22" fill="#fff6cc" opacity="0.3"/>` +
    `<rect x="18" y="138" width="248" height="16" fill="#c8302f" stroke="${INK}" stroke-width="3"/><path d="M262 140L294 180H248V140Z" fill="url(#g)" stroke="${INK}" stroke-width="3"/>` +
    [54, 108, 162].map((x) => wheel(x, 21)).join('') + [212, 240].map((x) => wheel(x, 12)).join('') +
    `<path d="M54 161H162" stroke="url(#g)" stroke-width="6" stroke-linecap="round"/>`,
  { width: W, height: H },
);

save(
  'rail/dos.svg',
  `<defs>${linear('g', ['#fff0b8', '#dba23c'])}</defs><rect width="${W}" height="${H}" fill="#7d2430"/>${range(24, (i) => { const a = (i / 24) * Math.PI * 2; const p = (t) => `${n(150 + 240 * Math.cos(t))} ${n(105 + 240 * Math.sin(t))}`; return fill(`M150 105L${p(a)}L${p(a + Math.PI / 24)}Z`, '#92303b'); }).join('')}<rect x="10" y="10" width="280" height="190" rx="14" fill="none" stroke="url(#g)" stroke-width="4"/><rect x="18" y="18" width="264" height="174" rx="9" fill="none" stroke="url(#g)" stroke-width="1.5"/>` +
    `<circle cx="150" cy="105" r="66" fill="#54141f" stroke="url(#g)" stroke-width="5"/>${range(8, (i) => `<path d="M150 105L${i % 2 ? 143 : 141} 86L150 ${i % 2 ? 62 : 46}L${i % 2 ? 157 : 159} 86Z" fill="url(#g)" transform="rotate(${i * 45} 150 105)" opacity="${i % 2 ? 0.7 : 1}"/>`).join('')}<circle cx="150" cy="105" r="13" fill="#54141f" stroke="url(#g)" stroke-width="4"/>`,
  { width: W, height: H },
);
