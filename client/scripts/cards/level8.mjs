// Level 8 : six pierres précieuses, chacune avec sa taille, pour les reconnaître sans se fier à la couleur.
import { mix, n, polar, linear, radial, random, range, save, sparkle, poly } from './lib.mjs';

const C = [116, 176];
const ngon = (count, r, turn = -Math.PI / 2, sy = 1) => range(count, (i) => {
  const [x, y] = polar(0, 0, r, turn + (i / count) * Math.PI * 2);
  return [x, y * sy];
});
const PEAR = range(14, (i) => {
  const a = (i / 14) * Math.PI * 2 - Math.PI / 2;
  const pull = Math.max(0, -Math.sin(a)) ** 4;
  return [54 * Math.cos(a) * (1 - pull * 0.35), 50 * Math.sin(a) + 12 - pull * 26];
});
const STONES = {
  red: { bg: ['#d13a55', '#6d0a26'], gem: ['#ffd0d4', '#ff4766', '#8f0b2c'], cut: ngon(4, 68), table: 0.5 },
  orange: { bg: ['#f0883a', '#8a3207'], gem: ['#ffe6c0', '#ff9434', '#a63e06'], cut: ngon(3, 72).map(([x, y]) => [x, y + 10]), table: 0.42 },
  yellow: { bg: ['#e8c02c', '#806000'], gem: ['#fffbd0', '#ffdc3a', '#a87a00'], cut: ngon(16, 56), table: 0.55 },
  green: { bg: ['#2fa56c', '#054a2d'], gem: ['#d2ffe2', '#2fd588', '#046b3f'], cut: [[-30, -60], [30, -60], [46, -44], [46, 44], [30, 60], [-30, 60], [-46, 44], [-46, -44]], table: 0.56 },
  blue: { bg: ['#3c82dd', '#0a2b70'], gem: ['#d6ecff', '#3f9bff', '#0b3a9c'], cut: PEAR, table: 0.52 },
  purple: { bg: ['#9a55d6', '#3c0f70'], gem: ['#f3dcff', '#b45cff', '#5a149c'], cut: ngon(6, 60), table: 0.55 },
};

/** Pierre taillée : une table au centre, deux couronnes de facettes éclairées depuis le haut à gauche. */
function gem({ gem: [light, main, dark], cut, table }) {
  const at = (p, k) => [C[0] + p[0] * k, C[1] + p[1] * k];
  const shade = (x, y) => {
    const lit = (Math.cos(Math.atan2(y, x) + Math.PI * 0.7) + 1) / 2;
    return lit > 0.5 ? mix(main, light, (lit - 0.5) * 1.5) : mix(dark, main, lit * 2);
  };
  const ring = (inner, outer, boost) =>
    cut
      .map((p, i) => {
        const q = cut[(i + 1) % cut.length];
        const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        const facet = (points, tone) => `<path d="${poly(points)}" fill="${tone}" stroke="${mix(light, '#ffffff', 0.4)}" stroke-width="0.7" stroke-opacity="0.65"/>`;
        return (
          facet([at(p, outer), at(m, outer), at(p, inner)], mix(shade(p[0] - m[0] * 0.2, p[1] - m[1] * 0.2), '#ffffff', boost)) +
          facet([at(m, outer), at(q, outer), at(q, inner)], mix(shade(q[0] + m[0] * 0.3, q[1]), dark, boost)) +
          facet([at(p, inner), at(m, outer), at(q, inner)], shade(m[0], m[1]))
        );
      })
      .join('');
  const top = cut.map((p) => at(p, table));
  return (
    `<path d="${poly(cut.map((p) => at(p, 1.2)))}" fill="${main}" opacity="0.35" filter="url(#f)"/>` +
    ring(table + (1 - table) * 0.42, 1, 0.12) +
    ring(table, table + (1 - table) * 0.42, 0.25) +
    `<path d="${poly(top)}" fill="url(#t)" stroke="#fff" stroke-width="1" stroke-opacity="0.8"/>` +
    `<path d="${poly([at(cut[0], table * 0.92), at(cut[Math.floor(cut.length / 3)], table * 0.2), at(cut[cut.length - 1], table * 0.92)])}" fill="#fff" opacity="0.5"/>`
  );
}

const defs = (bg, extra = '') =>
  `<defs>${radial('b', bg, 'cx="60%" cy="62%" r="85%"')}${linear('o', ['#fff3c4', '#e2ad4a', '#9c6a1e'])}<filter id="f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="11"/></filter>${extra}</defs>`;
const filigree =
  `<rect x="8" y="8" width="184" height="264" rx="13" fill="none" stroke="url(#o)" stroke-width="2.6"/>` +
  `<path d="M192 58C160 54 146 40 142 8M192 44C172 42 160 30 157 8M8 222C40 226 54 240 58 272M8 236C28 238 40 250 43 272" fill="none" stroke="url(#o)" stroke-width="1.8"/>` +
  `<circle cx="172" cy="28" r="5" fill="url(#o)"/><circle cx="28" cy="252" r="5" fill="url(#o)"/>`;
const dust = (seed) => {
  const rnd = random(seed);
  return range(26, () => `<circle cx="${n(14 + rnd() * 172)}" cy="${n(14 + rnd() * 252)}" r="${n(0.6 + rnd() * 1.4)}" fill="#fff" opacity="${n(0.2 + rnd() * 0.5)}"/>`).join('');
};

Object.entries(STONES).forEach(([color, stone], i) => {
  save(
    `level-8/${color}.svg`,
    `${defs(stone.bg, linear('t', [stone.gem[0], stone.gem[1]]))}<rect width="200" height="280" fill="url(#b)"/><path d="M0 0H120L200 230V280H90Z" fill="#fff" opacity="0.07"/>${dust(i + 2)}${gem(stone)}${sparkle(C[0] - 34, C[1] - 36, 15)}${sparkle(C[0] + 46, C[1] + 34, 8)}${filigree}`,
  );
});

// Joker : un diamant qui décompose la lumière
const RAINBOW = ['#ff4d6d', '#ff9a3c', '#ffe14d', '#3ddc84', '#41a7ff', '#a35bff'];
const beams = RAINBOW.map((c, i) => `<path d="M100 150L${200} ${150 + i * 24}V${174 + i * 24}Z" fill="${c}" opacity="0.9"/><path d="M100 150L0 ${130 - i * 24}V${106 - i * 24}Z" fill="${c}" opacity="0.9"/>`).join('');
const diamond = [
  ['M52 118L74 92H126L148 118Z', '#eafaff'], ['M52 118L74 92 84 118Z', '#bfe9ff'], ['M84 118L100 92 116 118Z', '#ffffff'], ['M116 118L126 92 148 118Z', '#9fd6f5'],
  ['M52 118H84L100 204Z', '#9ed8f7'], ['M84 118H116L100 204Z', '#f6fdff'], ['M116 118H148L100 204Z', '#6fb7e4'],
].map(([d, f]) => `<path d="${d}" fill="${f}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>`).join('');
save(
  'level-8/joker.svg',
  `${defs(['#3a3560', '#0d0b1e'])}<rect width="200" height="280" fill="url(#b)"/>${beams}${dust(31)}<ellipse cx="100" cy="146" rx="62" ry="68" fill="#fff" opacity="0.5" filter="url(#f)"/>${diamond}${sparkle(66, 98, 17)}${sparkle(140, 172, 10)}${filigree}`,
);

// Passe : le sablier d'onyx
save(
  'level-8/passe.svg',
  `${defs(['#5a6076', '#14161f'], linear('s', ['#ffe9a6', '#e09a2c']))}<rect width="200" height="280" fill="url(#b)"/>${dust(44)}<ellipse cx="100" cy="146" rx="58" ry="74" fill="#ffd98a" opacity="0.25" filter="url(#f)"/><path d="M66 84H134C134 122 108 132 108 146S134 170 134 208H66C66 170 92 160 92 146S66 122 66 84Z" fill="#dff1ff" fill-opacity="0.28" stroke="#eaf6ff" stroke-width="3"/><path d="M75 112H125C120 128 104 134 102 146H98C96 134 80 128 75 112Z" fill="url(#s)"/><path d="M70 206C72 184 92 178 100 170C108 178 128 184 130 206Z" fill="url(#s)"/><path d="M100 146V176" stroke="#ffe9a6" stroke-width="2.6" stroke-dasharray="3 3"/><path d="M76 92C78 112 86 120 92 126" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>${[74, 208].map((y) => `<rect x="54" y="${y}" width="92" height="13" rx="5" fill="url(#o)"/>`).join('')}${filigree}`,
);
