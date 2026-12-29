// Uno : quatre éléments en papier découpé. Des couches superposées s'ouvrent sur un cœur lumineux où se lit le chiffre.
import { H, W, n, polar, radial, random, range, save, smooth, sparkle, linear } from './lib.mjs';

const SHADOW = '<filter id="p" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3.2" flood-opacity="0.42"/></filter>';
const OUTER = 'M-20 -20H220V300H-20Z';
const LAYERS = 5;

/** Contour du trou de chaque élément, à l'angle `a`, pour la couche `i`. */
const EDGES = {
  // Langues de feu qui montent, serrées en haut
  red: (a, i, k) => {
    const up = (1 - Math.sin(a)) / 2;
    return 1 - (k % 2 ? 0.02 : 0.13 + 0.16 * up) * (0.8 + 0.4 * Math.sin(i * 2.1 + k));
  },
  // Rayons de soleil réguliers
  yellow: (a, i, k) => (k % 2 ? 1.02 : 0.83),
  // Feuilles larges et arrondies
  green: (a, i, k) => 1 - 0.13 * Math.abs(Math.sin(a * 4 + i * 0.75)) - (k % 2 ? 0.03 : 0),
  // Houle
  blue: (a, i) => 1 + 0.075 * Math.sin(a * 5 + i * 1.35) + 0.035 * Math.sin(a * 9 - i),
};
const PALETTES = {
  red: ['#d3212c', '#ec4430', '#f97534', '#ffa94a', '#ffd98a', '#fff5dc'],
  yellow: ['#f2a30f', '#fbbf24', '#ffd247', '#ffe27a', '#fff0b3', '#fffbe8'],
  green: ['#14803f', '#2f9f49', '#5bbb52', '#93d565', '#cdee9c', '#f4fce0'],
  blue: ['#1558b8', '#2580d8', '#46a8ea', '#83cef3', '#c0eaf9', '#f1fcff'],
};
const POINTS = { red: 26, yellow: 32, green: 48, blue: 48 };
const CURVED = { red: true, yellow: false, green: true, blue: true };

function hole(color, i, cx = 100, cy = 140) {
  const rx = 98 - i * 9.5;
  const ry = 138 - i * 12.5;
  const count = POINTS[color];
  const turn = color === 'yellow' ? (i * Math.PI) / count : 0;
  const points = range(count, (k) => {
    const a = (k / count) * Math.PI * 2 + turn;
    const f = EDGES[color](a, i, k);
    return [cx + rx * f * Math.cos(a), cy + ry * f * Math.sin(a)];
  });
  return CURVED[color] ? smooth(points) : `M${points.map((p) => p.map(n).join(' ')).join('L')}Z`;
}

const DETAILS = {
  red: (rnd) =>
    range(20, () => {
      const [x, y] = polar(100, 140, 1, rnd() * Math.PI * 2).map((v, i) => (i ? 140 + (v - 140) * 122 : 100 + (v - 100) * 86));
      return `<path d="M${n(x)} ${n(y)}q4 5 0 10q-4 -5 0 -10z" fill="#ffe08a" opacity="${n(0.4 + rnd() * 0.6)}"/>`;
    }).join(''),
  yellow: () =>
    range(16, (i) => {
      const a = (i / 16) * Math.PI * 2;
      return `<circle cx="${n(100 + 88 * Math.cos(a))}" cy="${n(140 + 126 * Math.sin(a))}" r="3.4" fill="#fffbe0"/>`;
    }).join(''),
  green: () => {
    const leaf = (x, y, r, s) =>
      `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" filter="url(#p)"><path d="M0 0C26 -14 34 -48 0 -84C-34 -48 -26 -14 0 0Z" fill="#59b84e"/><path d="M0 0V-78M0 -18L15 -32M0 -18L-15 -32M0 -36L15 -50M0 -36L-15 -50M0 -54L9 -64M0 -54L-9 -64" stroke="#c9ec79" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
    return leaf(204, 6, -128, 0.9) + leaf(168, -8, -168, 0.72) + leaf(-4, 274, 52, 0.9) + leaf(30, 288, 12, 0.72) + `<g filter="url(#p)" transform="translate(166 40)"><circle r="7" fill="#ff5d7a" cx="0" cy="-8"/><circle r="7" fill="#ff5d7a" cx="8" cy="-1"/><circle r="7" fill="#ff5d7a" cx="5" cy="8"/><circle r="7" fill="#ff5d7a" cx="-5" cy="8"/><circle r="7" fill="#ff5d7a" cx="-8" cy="-1"/><circle r="5" fill="#ffe27a"/></g>`;
  },
  blue: (rnd) => {
    const fish = (x, y, s, f) =>
      `<g transform="translate(${x} ${y}) scale(${s * f} ${s})" filter="url(#p)"><path d="M0 0C10 -12 28 -12 38 0C28 12 10 12 0 0ZM4 0L-12 -10V10Z" fill="#ffb347"/><path d="M18 -9Q23 0 18 9" stroke="#fff" stroke-width="3" fill="none"/><circle cx="30" cy="-2" r="2" fill="#081c4a"/></g>`;
    const bubbles = range(16, () => `<circle cx="${n(12 + rnd() * 176)}" cy="${n(12 + rnd() * 256)}" r="${n(1.6 + rnd() * 3.6)}" fill="none" stroke="#fff" stroke-width="1.4" opacity="0.7"/>`).join('');
    return bubbles + fish(178, 30, 0.95, -1) + fish(22, 250, 0.95, 1);
  },
};

const tunnel = (palette, edge) => {
  const layer = (i) => `<path d="${OUTER}${edge(i)}" fill="${palette[i]}" fill-rule="evenodd" filter="url(#p)"/>`;
  return `<rect width="${W}" height="${H}" fill="${palette[LAYERS]}"/><ellipse cx="100" cy="140" rx="60" ry="86" fill="url(#c)"/>${range(LAYERS, (i) => layer(LAYERS - 1 - i)).join('')}`;
};

for (const color of Object.keys(PALETTES)) {
  const palette = PALETTES[color];
  save(
    `uno/${color}.svg`,
    `<defs>${SHADOW}${radial('c', [['#ffffff', 0], [palette[5], 1]])}</defs>${tunnel(palette, (i) => hole(color, i))}${DETAILS[color](random(color.length * 41))}`,
  );
}

const MIXED = ['#1c1038', '#f04a35', '#ffc52e', '#37a851', '#2580d8', '#150c2b'];
const mixedHole = (i) => hole(['blue', 'red', 'yellow', 'green', 'blue'][i], i);
const core = radial('c', [['#4b2f86', 0], ['#150c2b', 1]]);
const confetti = (seed) => {
  const rnd = random(seed);
  return range(22, () => sparkle(16 + rnd() * 168, 16 + rnd() * 248, 2 + rnd() * 4, '#fff', n(0.5 + rnd() * 0.5))).join('');
};
/** Fleur des quatre couleurs, emblème des jokers. */
const flower = (r, cy = 140) =>
  MIXED.slice(1, 5)
    .map((c, i) => {
      const [x, y] = polar(100, cy, r * 0.62, (i * Math.PI) / 2 - Math.PI * 0.75);
      return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.6)}" fill="${c}" filter="url(#p)"/>`;
    })
    .join('');
const miniCard = (x, y, rotation, fill) =>
  `<g transform="translate(${x} ${y}) rotate(${rotation})" filter="url(#p)"><rect x="-17" y="-25" width="34" height="50" rx="5" fill="#fff"/><rect x="-13" y="-21" width="26" height="42" rx="3" fill="${fill}"/></g>`;

save('uno/joker.svg', `<defs>${SHADOW}${core}</defs>${tunnel(MIXED, mixedHole)}${confetti(3)}${flower(46)}${sparkle(100, 140, 30)}`);
save('uno/joker-4.svg', `<defs>${SHADOW}${core}</defs>${tunnel(MIXED, mixedHole)}${confetti(8)}${[[-30, 74, 154], [-10, 91, 146], [10, 109, 146], [30, 126, 154]].map(([r, x, y], i) => miniCard(x, y + 34, r, MIXED[i + 1])).join('')}`);
const spiral = (turn) => {
  const arm = (r0, r1, a0) => range(26, (i) => polar(100, 140, r0 + ((r1 - r0) * i) / 25, a0 + i * 0.16));
  const outer = arm(8, 118, turn);
  const inner = arm(4, 118, turn + 0.95).reverse();
  return `M${[...outer, ...inner].map((p) => p.map(n).join(' ')).join('L')}Z`;
};
save(
  'uno/melange.svg',
  `<defs>${SHADOW}${core}</defs><rect width="200" height="280" fill="#241347"/>${range(4, (i) => `<path d="${spiral((i * Math.PI) / 2)}" fill="${MIXED[i + 1]}" filter="url(#p)"/>`).join('')}${miniCard(52, 66, -28, MIXED[4])}${miniCard(150, 84, 24, MIXED[1])}${miniCard(50, 206, 22, MIXED[2])}${miniCard(150, 214, -20, MIXED[3])}<circle cx="100" cy="140" r="30" fill="#fff" filter="url(#p)"/><path d="M86 132h18l-5 -6M114 148H96l5 6" fill="none" stroke="#241347" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${confetti(21)}`,
);
save(
  'uno/dos.svg',
  `<defs>${SHADOW}${core}${linear('t', ['#ffffff', '#ffe7b0'])}</defs>${tunnel(MIXED, (i) => hole('yellow', i * 0.9))}${flower(30)}${sparkle(100, 140, 26, 'url(#t)')}${confetti(14)}`,
);
