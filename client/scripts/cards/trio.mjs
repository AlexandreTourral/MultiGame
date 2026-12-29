// Trio : l'étal du marché. Chaque numéro a son fruit, dessiné autant de fois autour de l'étiquette.
import { linear, mix, n, polar, radial, range, save } from './lib.mjs';

const TAU = Math.PI * 2;
const leaf = (x, y, r, angle, fill = '#3f9b46') =>
  `<g transform="translate(${x} ${y}) rotate(${angle})"><path d="M0 0C${n(r * 0.3)} ${n(-r * 0.55)} ${n(r * 0.8)} ${n(-r * 0.5)} ${r} 0C${n(r * 0.8)} ${n(r * 0.4)} ${n(r * 0.3)} ${n(r * 0.4)} 0 0Z" fill="${fill}"/><path d="M0 0L${n(r * 0.85)} 0" stroke="${mix(fill, '#ffffff', 0.45)}" stroke-width="1.6"/></g>`;
const stem = (d, color = '#6b4524') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;
const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`;
const wedges = (count, r1, r2, half, fill) =>
  range(count, (i) => {
    const a = (i / count) * TAU;
    const [x1, y1] = polar(0, 0, r1, a);
    const [x2, y2] = polar(0, 0, r2, a - half);
    const [x3, y3] = polar(0, 0, r2, a + half);
    const [xc, yc] = polar(0, 0, r2 * 1.13, a);
    return `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}Q${n(xc)} ${n(yc)} ${n(x3)} ${n(y3)}Z" fill="${fill}" stroke="${fill}" stroke-width="3" stroke-linejoin="round"/>`;
  }).join('');
const seeds = (points, fill, rx = 2.2, ry = 4) =>
  points.map(([x, y, a = 0]) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${n(a)} ${n(x)} ${n(y)})"/>`).join('');
const around = (count, r) => range(count, (i) => [...polar(0, 0, r, (i / count) * TAU), (i / count) * 360 + 90]);

/** Fruits dessinés dans un cercle de rayon 50, centré sur l'origine. */
const watermelon =
  `<circle r="50" fill="#1f7a3d"/>${range(12, (i) => `<path d="M0 0L${polar(0, 0, 50, (i / 12) * TAU - 0.09).map(n).join(' ')}L${polar(0, 0, 50, (i / 12) * TAU + 0.09).map(n).join(' ')}Z" fill="#0f5a2b"/>`).join('')}` +
  `<circle r="44.5" fill="#d8f0b4"/><circle r="40.5" fill="#ef3e4a"/><circle r="30" fill="#f8606a"/>${seeds(around(9, 35), '#3a1016', 1.6, 2.8)}${seeds(around(14, 26), '#3a1016', 1.3, 2.3)}`;
const cherry =
  stem('M2 -14C4 -30 10 -42 20 -50', '#5d7a2a') +
  leaf(17, -46, 34, 28) +
  `<path d="M0 -14C16 -24 38 -12 38 12C38 34 20 48 0 48S-38 34 -38 12C-38 -12 -16 -24 0 -14Z" fill="url(#f)"/>${shine('M-26 14Q-26 0 -15 -5')}`;
const pear =
  stem('M2 -34Q3 -44 10 -50') + leaf(5, -40, 30, 20) +
  `<path d="M0 -38C14 -38 17 -24 20 -10C24 4 36 10 36 26C36 42 20 50 0 50C-20 50 -36 42 -36 26C-36 10 -24 4 -20 -10C-17 -24 -14 -38 0 -38Z" fill="url(#f)"/>` +
  shine('M-25 28Q-26 14 -15 4') + seeds([[14, 30], [22, 20], [8, 40], [20, 36], [6, 24]], '#8a7a12', 1.3, 1.3);
const lemon =
  `<g transform="rotate(-32)"><path d="M-50 0C-44 -3 -42 -8 -38 -14C-28 -31 -14 -35 0 -35S28 -31 38 -14C42 -8 44 -3 50 0C44 3 42 8 38 14C28 31 14 35 0 35S-28 31 -38 14C-42 8 -44 3 -50 0Z" fill="url(#f)"/>${shine('M-28 -9Q-20 -23 -4 -25')}${seeds([[10, 14], [20, 4], [0, 22], [22, 16], [-10, 18]], '#d59c07', 1.4, 1.4)}</g>` + leaf(38, -26, 26, -70);
const strawberry =
  `<path d="M0 50C-24 40 -42 12 -38 -12C-35 -28 -14 -30 0 -24C14 -30 35 -28 38 -12C42 12 24 40 0 50Z" fill="url(#f)"/>` +
  seeds([[-24, -6], [-8, -8], [8, -8], [24, -6], [-17, 9], [0, 8], [17, 9], [-9, 25], [9, 25], [0, 38]], '#ffe08a', 2, 3.2) +
  range(5, (i) => leaf(0, -24, 27, 15 + i * 37.5, i % 2 ? '#2f8a3c' : '#49a94b')).join('') + stem('M0 -26Q0 -38 7 -46', '#2f8a3c');
const orange =
  `<circle r="49" fill="#f07a12"/><circle r="43" fill="#fff0cf"/>${wedges(9, 7, 34, 0.27, '#ff9c2b')}${wedges(9, 14, 29, 0.13, '#ffbe63')}<circle r="4" fill="#fff0cf"/>`;
const avocado =
  `<path d="M0 -50C17 -50 22 -34 27 -16C32 -2 40 6 40 20C40 40 22 50 0 50S-40 40 -40 20C-40 6 -32 -2 -27 -16C-22 -34 -17 -50 0 -50Z" fill="#2c4a1c"/>` +
  `<path d="M0 -44C13 -44 17 -30 22 -13C27 1 34 8 34 20C34 36 19 44 0 44S-34 36 -34 20C-34 8 -27 1 -22 -13C-17 -30 -13 -44 0 -44Z" fill="#a8c84a"/>` +
  `<path d="M0 -38C10 -38 13 -26 17 -10C21 4 28 10 28 20C28 32 16 38 0 38S-28 32 -28 20C-28 10 -21 4 -17 -10C-13 -26 -10 -38 0 -38Z" fill="#f3f0a8"/>` +
  `<circle cy="17" r="17" fill="#8a4b22"/><circle cy="17" r="17" fill="url(#p)"/>${shine('M-9 13Q-7 6 0 5')}`;
const fig =
  stem('M0 -38V-48', '#5d7a2a') +
  `<path d="M0 -44C6 -30 42 -14 42 16C42 38 22 50 0 50S-42 38 -42 16C-42 -14 -6 -30 0 -44Z" fill="url(#f)"/>` +
  `<path d="M0 -28C5 -18 33 -8 33 16C33 33 17 42 0 42S-33 33 -33 16C-33 -8 -5 -18 0 -28Z" fill="#f6dfc6"/><path d="M0 -14C5 -7 25 0 25 17C25 29 13 35 0 35S-25 29 -25 17C-25 0 -5 -7 0 -14Z" fill="#d2365c"/><ellipse cy="19" rx="9" ry="11" fill="#7d1537"/>` +
  seeds(range(12, (i) => { const [x, y] = polar(0, 18, 17, (i / 12) * TAU); return [x, y, (i / 12) * 360 + 90]; }), '#ffd7a0', 1.5, 2.8);
const kiwi =
  `<circle r="49" fill="#7a5a2c"/><circle r="45" fill="#8fc63d"/><circle r="38" fill="#a9d94f"/>${wedges(18, 12, 38, 0.045, '#d5ee93')}<ellipse rx="13" ry="11" fill="#f6f7d6"/>${seeds(around(18, 21), '#22260f', 1.9, 3.6)}`;
const peach =
  stem('M0 -30Q1 -42 8 -48') + leaf(4, -36, 36, -10) +
  `<path d="M0 -32C26 -44 48 -22 45 8C42 34 20 48 0 48S-42 34 -45 8C-48 -22 -26 -44 0 -32Z" fill="url(#f)"/><path d="M0 -32C-13 -10 -11 22 1 47" fill="none" stroke="#c94a3e" stroke-width="3" stroke-linecap="round" opacity="0.7"/>` + shine('M-34 6Q-34 -14 -21 -22');
const pomegranate =
  `<path d="M-14 -36L-18 -50 -7 -44 0 -52 7 -44 18 -50 14 -36Z" fill="#b01934"/><circle cy="6" r="43" fill="url(#f)"/><path d="M-26 0C-16 -22 16 -22 26 0C30 20 14 36 0 36S-30 20 -26 0Z" fill="#ffe3c2"/>` +
  [[-14, -3], [0, -7], [14, -3], [-17, 11], [-5, 6], [7, 6], [18, 11], [-10, 21], [2, 18], [12, 22], [0, 29]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.8" fill="#d11d43"/><circle cx="${x - 1.6}" cy="${y - 1.8}" r="1.8" fill="#ff9db0"/>`).join('');
const blueberry =
  leaf(12, -34, 34, -28) + `<circle cy="4" r="45" fill="url(#f)"/><path d="${range(10, (i) => { const [x, y] = polar(0, -8, i % 2 ? 9 : 20, (i / 10) * TAU - Math.PI / 2); return `${i ? 'L' : 'M'}${n(x)} ${n(y * 0.8)}`; }).join('')}Z" fill="#1d2560"/>${shine('M-31 10Q-32 -4 -24 -13')}`;

/** [dessin, fond clair, fond soutenu, clair du fruit, foncé du fruit] */
const FRUITS = [
  [watermelon, '#ffd7c9', '#ff9f8f'],
  [cherry, '#d6f1e3', '#8fd3bb', '#ff5a63', '#a80f2b'],
  [pear, '#ffe3ee', '#f59fc0', '#e4ec6a', '#93a81d'],
  [lemon, '#cdeeff', '#6fc3ea', '#fff06a', '#f2b705'],
  [strawberry, '#fff3c4', '#ffd45c', '#ff5b52', '#c5152d'],
  [orange, '#d9e6ff', '#8aa8ee'],
  [avocado, '#fff0b0', '#e9ad2f'],
  [fig, '#e2f0c4', '#a5c966', '#8a4fa3', '#3f1c58'],
  [kiwi, '#ffd9e6', '#f58bab'],
  [peach, '#cfeeea', '#66c2bd', '#ffc46b', '#ee6a50'],
  [pomegranate, '#e3dcff', '#a897ea', '#f0506a', '#96132f'],
  [blueberry, '#ffe6c2', '#ffb366', '#7f95ea', '#2f3f9e'],
];

const RAYS = range(24, (i) => {
  const [a, b] = [i, i + 0.5].map((step) => polar(100, 140, 190, (step / 24) * TAU).map(n).join(' '));
  return `<path d="M100 140L${a}L${b}Z" fill="#fff" opacity="0.2"/>`;
}).join('');
const market = (body) =>
  `<rect width="200" height="280" fill="url(#b)"/>${RAYS}${body}<rect x="6" y="6" width="188" height="268" rx="13" fill="none" stroke="#fff" stroke-width="4"/>`;

/** Étiquette collée sur le fruit : c'est elle qui porte le numéro. */
const label = (ink) =>
  `<ellipse cx="102" cy="144" rx="46" ry="58" fill="#000" opacity="0.18"/><ellipse cx="100" cy="140" rx="46" ry="58" fill="#fffaf0"/><ellipse cx="100" cy="140" rx="40.5" ry="52" fill="none" stroke="${ink}" stroke-width="2.4"/>`;

/** Points régulièrement espacés sur l'ovale autour de l'étiquette, en partant du haut ou du milieu d'un intervalle. */
const OVAL = range(720, (i) => [100 + 62 * Math.sin((i / 720) * TAU), 140 - 100 * Math.cos((i / 720) * TAU)]);
const LENGTHS = OVAL.reduce((sums, p, i) => [...sums, i ? sums[i - 1] + Math.hypot(p[0] - OVAL[i - 1][0], p[1] - OVAL[i - 1][1]) : 0], []);
const onOval = (t) => OVAL[LENGTHS.findIndex((l) => l >= t * LENGTHS[LENGTHS.length - 1])];

function places(count) {
  if (count === 1) return [[100, 140, 1.72, 0]];
  if (count === 2) return [[100, 60, 1.05, -8], [100, 222, 1.05, 10]];
  const size = [1.02, 0.94, 0.9, 0.84, 0.78, 0.72, 0.66, 0.6, 0.55, 0.5][count - 3];
  return range(count, (i) => [...onOval((i + (count % 2 ? 0 : 0.5)) / count), size, ((i * 47) % 40) - 20]);
}

FRUITS.forEach(([drawing, light, deep, tone = '#ffffff', shade = '#d2453f'], index) => {
  const ink = mix(shade, '#1a0d12', 0.25);
  const items = places(index + 1)
    .map(([x, y, s, r]) => `<use href="#d" transform="translate(${n(x + 3)} ${n(y + 5)}) rotate(${r}) scale(${s})" filter="url(#s)" opacity="0.22"/><use href="#d" transform="translate(${n(x)} ${n(y)}) rotate(${r}) scale(${s})"/>`)
    .join('');
  save(
    `trio/${index + 1}.svg`,
    `<defs>${radial('b', [[light, 0.25], [deep, 1]], 'cx="50%" cy="50%" r="75%"')}${radial('f', [[tone, 0.1], [shade, 1]], 'cx="38%" cy="32%" r="80%"')}${radial('p', [['#d99055', 0, 0.9], ['#5a2c10', 1, 0.6]], 'cx="35%" cy="30%" r="75%"')}` +
      `<filter id="s"><feColorMatrix values="0 0 0 0 0.1 0 0 0 0 0.05 0 0 0 0 0.1 0 0 0 1 0"/></filter><g id="d">${drawing}</g></defs>` +
      market(items + label(index === 6 ? '#b97a0a' : ink)),
  );
});

// Dos : un cageot vu de dessus, avec trois feuilles
const slats = range(7, (i) => `<rect x="0" y="${i * 40}" width="200" height="37" fill="${i % 2 ? '#17584f' : '#1b665b'}"/><path d="M0 ${i * 40 + 12}Q60 ${i * 40 + 7} 110 ${i * 40 + 14}T200 ${i * 40 + 11}M0 ${i * 40 + 25}Q80 ${i * 40 + 30} 200 ${i * 40 + 24}" fill="none" stroke="#0e443d" stroke-width="1.6" opacity="0.7"/>`).join('');
const trio = [[0, '#ff5a63', '#a80f2b'], [120, '#fff06a', '#f2b705'], [240, '#7f95ea', '#2f3f9e']]
  .map(([a, tone, shade], i) => {
    const [x, y] = polar(100, 144, 33, (a / 180) * Math.PI - Math.PI / 2);
    return `<radialGradient id="t${i}" cx="38%" cy="32%" r="80%"><stop offset="10%" stop-color="${tone}"/><stop offset="100%" stop-color="${shade}"/></radialGradient><g transform="translate(${n(x)} ${n(y)})"><circle r="25" fill="url(#t${i})"/>${shine('M-15 0Q-14 -10 -5 -14')}</g>`;
  })
  .join('');
save(
  'trio/dos.svg',
  `<defs>${linear('g', ['#fff1b8', '#e0a63a'])}</defs><rect width="200" height="280" fill="#0e443d"/>${slats}` +
    range(12, (i) => { const [x, y] = polar(100, 140, 62, (i / 12) * TAU); return leaf(n(x), n(y), 30, (i / 12) * 360, i % 2 ? '#3f9b46' : '#7cc04a'); }).join('') +
    `<circle cx="100" cy="140" r="67" fill="#fffaf0"/><circle cx="100" cy="140" r="61" fill="none" stroke="url(#g)" stroke-width="3"/>${trio}` +
    `<rect x="6" y="6" width="188" height="268" rx="13" fill="none" stroke="#fff" stroke-width="4"/>`,
);
