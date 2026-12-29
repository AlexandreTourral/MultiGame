// Flip 7 : des rosaces de vitrail. Le numéro donne le nombre de pétales.
import { linear, mix, n, polar, radial, range, save, sparkle } from './lib.mjs';

const HUES = [
  ['#5b6473', '#cfd8e6'], ['#0f6f8c', '#7ee0ee'], ['#1b57a6', '#8fc7ff'], ['#4a3aa8', '#b9a8ff'], ['#7a2e9c', '#e3a2f7'],
  ['#a52772', '#ffa3cf'], ['#b8293f', '#ff9f97'], ['#c4501c', '#ffbf86'], ['#b97a0a', '#ffdf7a'], ['#6f8a12', '#dcec7c'],
  ['#23803c', '#9be59a'], ['#0d7b66', '#7fe8cb'], ['#8c1d2c', '#ffc861'],
];
const GOLD = ['#fff1b8', '#e9b44c', '#a86d1c'];
const C = [100, 140];

const frame = (dark) =>
  `<path d="M26 8H174L192 26V254L174 272H26L8 254V26Z" fill="none" stroke="url(#g)" stroke-width="3"/>` +
  `<path d="M31 15H169L185 31V249L169 265H31L15 249V31Z" fill="none" stroke="url(#g)" stroke-width="1"/>` +
  [[8, 8, 0], [192, 8, 90], [192, 272, 180], [8, 272, 270]]
    .map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0H15L0 15Z" fill="url(#g)"/><circle cx="24" cy="24" r="4" fill="url(#g)"/><circle cx="24" cy="24" r="1.8" fill="${dark}"/></g>`)
    .join('');

const petal = (angle, r1, r2, width, attrs) => {
  const [x1, y1] = polar(...C, r1, angle);
  const [x2, y2] = polar(...C, r2, angle);
  const mid = r1 + (r2 - r1) * 0.55;
  const [ax, ay] = polar(...C, Math.hypot(mid, width), angle - Math.atan2(width, mid));
  const [bx, by] = polar(...C, Math.hypot(mid, width), angle + Math.atan2(width, mid));
  return `<path d="M${n(x1)} ${n(y1)}Q${n(ax)} ${n(ay)} ${n(x2)} ${n(y2)}Q${n(bx)} ${n(by)} ${n(x1)} ${n(y1)}Z" ${attrs}/>`;
};
const ring = (r, stroke, width, extra = '') => `<circle cx="100" cy="140" r="${r}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;

function rosette(count, dark, light) {
  if (count === 0) return [86, 78, 70].map((r, i) => ring(r, i % 2 ? light : 'url(#g)', 4, i === 1 ? 'stroke-dasharray="3 7" stroke-linecap="round"' : '')).join('');
  const turn = -Math.PI / 2;
  const step = (Math.PI * 2) / count;
  const width = Math.min(46, 34 * Math.sin(Math.min(Math.PI / 2, step / 2)) + 10);
  const petals = range(count, (i) => petal(turn + i * step, 30, 90, width, `fill="${mix(light, dark, 0.15)}" stroke="url(#g)" stroke-width="2.4"`)).join('');
  const inner = range(count, (i) => petal(turn + i * step, 40, 82, width * 0.5, `fill="#fff" opacity="0.55"`)).join('');
  const between = range(count, (i) => petal(turn + (i + 0.5) * step, 40, 84, Math.max(5, width * 0.4), `fill="${mix(light, '#ffffff', 0.1)}" opacity="0.55"`)).join('');
  const beads = range(count, (i) => {
    const [x, y] = polar(...C, 88, turn + (i + 0.5) * step);
    return `<circle cx="${n(x)}" cy="${n(y)}" r="4" fill="url(#g)"/>`;
  }).join('');
  return between + petals + inner + beads;
}

const base = (dark, light, body) =>
  `<defs>${linear('g', GOLD)}${radial('b', [[mix(dark, light, 0.35), 0], [dark, 0.6], [mix(dark, '#000000', 0.45), 1]], 'cx="50%" cy="50%" r="72%"')}${radial('m', ['#ffffff', '#fff3d4'])}</defs>` +
  `<rect width="200" height="280" fill="url(#b)"/>` +
  range(36, (i) => {
    const a = (i / 36) * Math.PI * 2;
    const [x, y] = polar(...C, 190, a);
    return `<path d="M100 140L${n(x)} ${n(y)}" stroke="${light}" stroke-width="1" opacity="0.18"/>`;
  }).join('') +
  body +
  frame(dark);
const medal = (r = 55) => `<circle cx="100" cy="140" r="${r + 5}" fill="url(#g)"/><circle cx="100" cy="140" r="${r}" fill="url(#m)"/>${ring(r - 5, '#d9a94a', 1.2)}`;
const corners = (count, light) =>
  range(2, (side) => {
    const y = side ? 246 : 34;
    return range(Math.min(count, 7), (i) => `<circle cx="${n(100 + (i - (Math.min(count, 7) - 1) / 2) * 11)}" cy="${y}" r="3" fill="${light}"/>`).join('');
  }).join('');

HUES.forEach(([dark, light], value) => {
  save(`flip-7/${value}.svg`, base(dark, light, ring(96, light, 1, 'opacity="0.6"') + rosette(value, dark, light) + medal() + corners(value, light)));
});

save('flip-7/bonus.svg', base('#7a4d0c', '#ffe08a', range(24, (i) => petal((i / 24) * Math.PI * 2, 40, i % 2 ? 86 : 104, 7, 'fill="url(#g)"')).join('') + medal(58)));

const flake = range(6, (i) => `<g transform="rotate(${i * 60} 100 140)"><path d="M100 140V66M100 92L84 78M100 92L116 78M100 110L80 96M100 110L120 96" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M100 54L107 66 100 78 93 66Z" fill="#c9f3ff"/></g>`).join('');
save('flip-7/stop.svg', base('#125a8f', '#a8e8ff', ring(92, '#dff7ff', 2, 'stroke-dasharray="2 8" stroke-linecap="round"') + flake + `<circle cx="100" cy="140" r="13" fill="#dff7ff"/>` + [[44, 62, 9], [158, 74, 7], [48, 214, 7], [156, 208, 10]].map(([x, y, r]) => sparkle(x, y, r)).join('')));

const fanCard = (x, y, r, fill, light) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-27" y="-38" width="54" height="76" rx="7" fill="#fff6df" stroke="url(#g)" stroke-width="3"/><rect x="-20" y="-31" width="40" height="62" rx="4" fill="${fill}"/><path d="M0 -20L13 0 0 20 -13 0Z" fill="${light}"/></g>`;
save('flip-7/trois.svg', base('#a3341a', '#ffc08a', `<path d="M36 132A66 66 0 0 1 164 132" fill="none" stroke="#ffe9c4" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/><path d="M168 118L166 142 146 130Z" fill="#ffe9c4"/>` + fanCard(62, 164, -20, HUES[2][0], HUES[2][1]) + fanCard(138, 164, 20, HUES[10][0], HUES[10][1]) + fanCard(100, 152, 0, HUES[6][0], HUES[6][1])));

const wing = (f) => `<g transform="translate(100 134) scale(${f} 1)">${range(4, (i) => `<path d="M30 ${-12 + i * 11}C54 ${-46 + i * 13} 78 ${-44 + i * 17} ${84 - i * 9} ${-34 + i * 19}C70 ${-14 + i * 14} 50 ${2 + i * 9} 30 ${2 + i * 9}Z" fill="${mix('#ffffff', '#ffb9dc', i * 0.22)}" stroke="#d96aa5" stroke-width="1"/>`).join('')}</g>`;
save('flip-7/chance.svg', base('#8e1f5f', '#ffb0dc', wing(1) + wing(-1) + `<path d="M100 192C44 154 50 104 78 102C92 101 100 114 100 120C100 114 108 101 122 102C150 104 156 154 100 192Z" fill="#ff4f7b" stroke="url(#g)" stroke-width="4"/><path d="M72 122Q74 112 84 112" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>` + sparkle(100, 72, 15, '#ffe9a6') + sparkle(60, 212, 8) + sparkle(144, 208, 8)));
