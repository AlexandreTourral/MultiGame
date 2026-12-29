// Skyjo : un même ciel, de la nuit polaire (-2) à l'éruption (12). L'astre porte le chiffre.
import { H, W, linear, mix, n, polar, radial, random, range, ridge, save, smooth, sparkle } from './lib.mjs';

const DISC = { x: 100, y: 124, r: 66 };

const SCENES = {
  '-2': { sky: ['#070b2c', '#1f2478', '#5b49b8'], disc: ['#ffffff', '#cdd3ff'], land: ['#3a3a94', '#23266c', '#0d1038'], kind: 'night' },
  '-1': { sky: ['#1a1c62', '#5046b4', '#c08ae0'], disc: ['#fffaf0', '#e8d6ff'], land: ['#6a56b8', '#453a92', '#221d5c'], kind: 'night' },
  0: { sky: ['#3fa8dc', '#9adcf5', '#eefbff'], disc: ['#ffffff', '#e2f7ff'], land: ['#b5e3f5', '#7cc6e6', '#3d97c6'], kind: 'ice' },
  1: { sky: ['#5fc7c9', '#b4ead2', '#f3fbd9'], disc: ['#ffffff', '#f7fbd6'], land: ['#8fd6a0', '#56b673', '#26804f'], kind: 'hills' },
  2: { sky: ['#57c0b0', '#b9e8b6', '#f6f9c9'], disc: ['#ffffff', '#f6f8c4'], land: ['#93d184', '#5cb056', '#2a7a3c'], kind: 'hills' },
  3: { sky: ['#6cc49a', '#cbe9a0', '#fbf8bd'], disc: ['#fffef2', '#f6f3ae'], land: ['#a5d06c', '#6fae43', '#35772f'], kind: 'hills' },
  4: { sky: ['#8bcb86', '#dcea94', '#fff4ae'], disc: ['#fffdea', '#f9ee9c'], land: ['#b7ce58', '#83ab36', '#446f26'], kind: 'hills' },
  5: { sky: ['#f0c23c', '#fbe08a', '#fff6cf'], disc: ['#fffdf0', '#ffeea6'], land: ['#f0c65a', '#d99e32', '#9c6418'], kind: 'dunes' },
  6: { sky: ['#f2b42c', '#fbd670', '#fff0bb'], disc: ['#fffbe8', '#ffe68e'], land: ['#eeb948', '#d48d28', '#945613'], kind: 'dunes' },
  7: { sky: ['#f4a421', '#fdc85a', '#ffe7a4'], disc: ['#fff8dd', '#ffdc78'], land: ['#eda83a', '#cc7a22', '#874711'], kind: 'dunes' },
  8: { sky: ['#f2901c', '#fdb54c', '#ffdc92'], disc: ['#fff4d2', '#ffd066'], land: ['#e8922e', '#c0661e', '#783a10'], kind: 'dunes' },
  9: { sky: ['#d9432f', '#f5835a', '#ffc98e'], disc: ['#fff1dc', '#ffcf98'], land: ['#cf4a3c', '#9c2a30', '#5a1523'], kind: 'peaks' },
  10: { sky: ['#c22f2d', '#ec6748', '#ffb478'], disc: ['#ffecd4', '#ffbe88'], land: ['#b83a36', '#86222c', '#48101e'], kind: 'peaks' },
  11: { sky: ['#9c1f2b', '#d94a3c', '#ff9a62'], disc: ['#ffe4c8', '#ffab74'], land: ['#a02c30', '#701a28', '#380b18'], kind: 'peaks' },
  12: { sky: ['#5c1024', '#b02a30', '#ff7a42'], disc: ['#ffdcb8', '#ff9658'], land: ['#821e2a', '#541222', '#260710'], kind: 'volcano' },
};

const cloud = (x, y, s, fill, opacity) =>
  `<path d="M${n(x)} ${n(y)}q${n(3 * s)} ${n(-9 * s)} ${n(12 * s)} ${n(-6 * s)}q${n(7 * s)} ${n(-11 * s)} ${n(18 * s)} ${n(-2 * s)}q${n(13 * s)} ${n(-3 * s)} ${n(13 * s)} ${n(8 * s)}z" fill="${fill}" opacity="${opacity}"/>`;
const pine = (x, y, h, fill) =>
  `<path d="M${n(x)} ${n(y - h)}l${n(h * 0.2)} ${n(h * 0.36)}h${n(-h * 0.08)}l${n(h * 0.17)} ${n(h * 0.32)}h${n(-h * 0.1)}l${n(h * 0.16)} ${n(h * 0.32)}h${n(-h * 0.7)}l${n(h * 0.16)} ${n(-h * 0.32)}h${n(-h * 0.1)}l${n(h * 0.17)} ${n(-h * 0.32)}h${n(-h * 0.08)}z" fill="${fill}"/>`;
const bird = (x, y, s, stroke) =>
  `<path d="M${n(x)} ${n(y)}q${s} ${-s * 0.8} ${s * 1.6} 0q${s * 0.6} ${-s * 0.8} ${s * 1.6} 0" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/>`;

function backdrop(scene, value, rnd) {
  const { kind, sky } = scene;
  if (kind === 'night') {
    const stars = range(value === -2 ? 46 : 24, () => {
      const r = 0.6 + rnd() * 1.3;
      return `<circle cx="${n(rnd() * W)}" cy="${n(rnd() * 190)}" r="${n(r)}" fill="#fff" opacity="${n(0.4 + rnd() * 0.6)}"/>`;
    }).join('');
    const aurora =
      value === -2
        ? ['#4ff0c4', '#58b8ff', '#c07bff']
            .map((c, i) => `<path d="M-10 ${70 + i * 22}C50 ${10 + i * 30} 90 ${110 + i * 10} 210 ${24 + i * 26}L210 ${70 + i * 28}C120 ${150 + i * 8} 60 ${60 + i * 30} -10 ${128 + i * 20}Z" fill="${c}" opacity="0.2"/>`)
            .join('')
        : '';
    return aurora + stars + sparkle(32, 40, 9) + sparkle(168, 62, 7, '#fff', 0.9) + sparkle(150, 26, 5, '#fff', 0.8);
  }
  if (kind === 'volcano') {
    const smoke = range(7, (i) => `<circle cx="${n(100 + Math.sin(i * 1.7) * (18 + i * 9))}" cy="${n(66 - i * 9)}" r="${n(26 + i * 5)}" fill="${mix('#2c0a16', sky[1], i / 9)}" opacity="0.75"/>`).join('');
    const bolt = (x, flip) =>
      `<path d="M${x} 8l${-9 * flip} 34h${8 * flip}l${-15 * flip} 40 ${32 * flip} -48h${-10 * flip}l${14 * flip} -26z" fill="#ffe9a8"/>`;
    return smoke + bolt(38, 1) + bolt(166, -1);
  }
  const tint = kind === 'peaks' ? '#ffd9b0' : '#ffffff';
  const clouds = cloud(12, 52, 1.1, tint, 0.75) + cloud(138, 36, 0.9, tint, 0.6) + cloud(150, 92, 1, tint, 0.4);
  const birds = kind === 'ice' ? '' : range(value % 4 || 4, (i) => bird(24 + i * 13 + (i % 2) * 6, 26 + (i % 3) * 8, 4, scene.land[2])).join('');
  return clouds + birds;
}

function foreground(scene, value, rnd) {
  const [far, mid, near] = scene.land;
  const rough = (y, amp, count, curved = true) =>
    ridge(range(count + 1, (i) => [(W / count) * i, y + (rnd() - 0.5) * amp * 2]), H, curved);
  const layer = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const v = Number(value);
  switch (scene.kind) {
    case 'night':
      return (
        layer(rough(196, 20, 5, false), far) +
        layer(rough(222, 10, 5), mid) +
        range(11, (i) => pine(6 + i * 19 + rnd() * 8, 246 + rnd() * 8, 28 + rnd() * 24, near)).join('') +
        layer(rough(246, 5, 4), near)
      );
    case 'ice': {
      const peak = (x, y, w) =>
        `<path d="M${x - w} 236L${x} ${y}L${x + w} 236Z" fill="${far}"/><path d="M${x} ${y}L${x + w} 236H${x + w * 0.15}L${x - w * 0.1} ${y + 40}Z" fill="${mid}"/><path d="M${x} ${y}l${w * 0.3} ${(236 - y) * 0.3}l${-w * 0.16} -4l${-w * 0.12} 9l${-w * 0.14} -9l${-w * 0.18} 6z" fill="#fff"/>`;
      return (
        peak(38, 178, 52) +
        peak(160, 170, 58) +
        `<rect y="232" width="200" height="48" fill="${near}"/>` +
        range(9, (i) => `<rect x="${n(12 + rnd() * 140)}" y="${238 + i * 4.4}" width="${n(16 + rnd() * 34)}" height="1.8" rx="0.9" fill="#fff" opacity="${n(0.25 + rnd() * 0.45)}"/>`).join('') +
        `<path d="M84 240h30l-6 9H90zM98 238v-22l13 20z" fill="#fff"/>`
      );
    }
    case 'hills': {
      const tree = (x, y, r) =>
        `<rect x="${n(x - 1.2)}" y="${n(y)}" width="2.4" height="${n(r * 1.3)}" fill="${near}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${near}"/><circle cx="${n(x - r * 0.25)}" cy="${n(y - r * 0.25)}" r="${n(r * 0.6)}" fill="${mid}" opacity="0.7"/>`;
      return (
        layer(rough(200, 13, 3), far) +
        layer(rough(224, 11, 3), mid) +
        range(5, (i) => `<path d="M${-10 + i * 16} 280Q${70 + i * 14} 244 ${210} ${226 + i * 11}" fill="none" stroke="${far}" stroke-width="1.6" opacity="0.6"/>`).join('') +
        range(v + 1, (i) => tree(20 + ((i * 53 + v * 17) % 160), 232 + ((i * 7) % 12), 8 + ((i * 3) % 5))).join('') +
        layer(rough(260, 6, 3), near)
      );
    }
    case 'dunes': {
      const cactus = (x, y, s) =>
        `<path d="M${x} ${y}v${-30 * s}M${x} ${y - 12 * s}h${-8 * s}v${-9 * s}M${x} ${y - 17 * s}h${8 * s}v${-8 * s}" fill="none" stroke="${near}" stroke-width="${5 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const pyramid = (x, y, s) =>
        `<path d="M${x - 30 * s} ${y}L${x} ${y - 38 * s}L${x + 30 * s} ${y}Z" fill="${mid}"/><path d="M${x} ${y - 38 * s}L${x + 30 * s} ${y}H${x + 8 * s}Z" fill="${near}" opacity="0.55"/>`;
      return (
        (v >= 7 ? pyramid(46, 214, 1) + pyramid(84, 216, 0.6) : '') +
        layer(`M0 212C50 184 96 226 200 194V280H0Z`, far) +
        layer(`M0 236C70 246 110 198 200 226V280H0Z`, mid) +
        layer(`M110 212C140 206 170 214 200 226V280H92C130 262 136 236 110 212Z`, mix(mid, near, 0.45)) +
        cactus(v % 2 ? 40 : 162, 252, 1) +
        (v > 5 ? cactus(v % 2 ? 66 : 134, 256, 0.6) : '') +
        layer(`M0 262C60 242 130 268 200 250V280H0Z`, near)
      );
    }
    case 'peaks': {
      const jag = (y, amp, count) => ridge(range(count * 2 + 1, (i) => [(W / count / 2) * i, y + (i % 2 ? -amp * (0.6 + rnd() * 0.6) : amp * rnd() * 0.5)]), H, false);
      return (
        layer(jag(210, 22 + v, 4), far) +
        layer(jag(234, 24 + v, 3), mid) +
        range(6, () => `<circle cx="${n(rnd() * W)}" cy="${n(170 + rnd() * 60)}" r="${n(0.8 + rnd() * 1.4)}" fill="#ffd38a"/>`).join('') +
        range(7, (i) => pine(8 + i * 31 + rnd() * 8, 266, 20 + rnd() * 18, near)).join('') +
        layer(rough(260, 4, 5), near)
      );
    }
    default:
      return (
        layer('M0 252L62 184Q72 172 80 178L92 184 104 178 120 180Q130 174 140 188L200 256V280H0Z', far) +
        `<path d="M78 178Q100 192 124 180L132 204 122 200 128 240 114 214 106 262 98 212 86 236 88 200 74 210Z" fill="#ffb13b"/>` +
        `<path d="M88 182Q100 190 114 183L116 204 108 200 105 236 98 200 92 210Z" fill="#fff0b0"/>` +
        range(26, () => {
          const [x, y] = polar(100, 186, 30 + rnd() * 90, -Math.PI * (0.1 + rnd() * 0.8));
          return `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.9 + rnd() * 2.2)}" fill="${rnd() > 0.5 ? '#ffd36b' : '#ff8a3c'}"/>`;
        }).join('') +
        layer('M0 262L30 246 58 258 92 248 130 262 166 246 200 260V280H0Z', near)
      );
  }
}

for (const [value, scene] of Object.entries(SCENES)) {
  const rnd = random(Number(value) * 97 + 1301);
  const { x, y, r } = DISC;
  const craters =
    scene.kind === 'night'
      ? [[-38, -26, 9], [40, 22, 11], [-30, 36, 7], [32, -40, 6]].map(([dx, dy, cr]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${cr}" fill="#b9bdf0" opacity="0.45"/>`).join('')
      : '';
  save(
    `skyjo/${value}.svg`,
    `<defs>${linear('s', scene.sky)}${radial('d', [[scene.disc[0], 0], [scene.disc[1], 1]])}${radial('h', [[scene.disc[0], 0.5, 0.75], [scene.disc[1], 1, 0]])}</defs>` +
      `<rect width="200" height="280" fill="url(#s)"/>${backdrop(scene, Number(value), rnd)}` +
      `<circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="url(#h)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#d)"/>${craters}` +
      foreground(scene, value, rnd),
  );
}

// Dos : le soleil et la lune réunis au centre d'une rose des vents
const ray = (i, count, r1, r2, w) => {
  const a = (i / count) * Math.PI * 2 - Math.PI / 2;
  const [x1, y1] = polar(100, 140, r1, a - w);
  const [x2, y2] = polar(100, 140, r2, a);
  const [x3, y3] = polar(100, 140, r1, a + w);
  return `M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}L${n(x3)} ${n(y3)}Z`;
};
const starField = random(5);
save(
  'skyjo/dos.svg',
  `<defs>${radial('b', ['#2f5fae', '#172a66', '#0a1238'], 'cx="50%" cy="50%" r="75%"')}${linear('g', ['#ffe9a6', '#e9a93a'])}</defs>` +
    `<rect width="200" height="280" fill="url(#b)"/>` +
    range(60, () => `<circle cx="${n(starField() * W)}" cy="${n(starField() * H)}" r="${n(0.5 + starField() * 1.2)}" fill="#fff" opacity="${n(0.3 + starField() * 0.6)}"/>`).join('') +
    `<path d="${range(32, (i) => ray(i, 32, 50, i % 2 ? 72 : 84, 0.05)).join('')}" fill="#f2c25a" opacity="0.55"/>` +
    `<path d="${range(8, (i) => ray(i, 8, 46, i % 2 ? 92 : 122, 0.2)).join('')}" fill="url(#g)"/>` +
    `<circle cx="100" cy="140" r="50" fill="#12205a" stroke="#f2c25a" stroke-width="3"/><circle cx="100" cy="140" r="38" fill="url(#g)"/>` +
    `<path d="M100 102A38 38 0 0 1 100 178A50 50 0 0 0 100 102Z" fill="#12205a"/>` +
    `<path d="${smooth(range(8, (i) => polar(82, 140, i % 2 ? 9 : 13, (i * Math.PI) / 4)))}" fill="#fff6d8" opacity="0.8"/>` +
    [[24, 26], [176, 26], [24, 254], [176, 254]].map(([x, y]) => sparkle(x, y, 13, '#f2c25a')).join('') +
    `<rect x="9" y="9" width="182" height="262" rx="11" fill="none" stroke="#f2c25a" stroke-width="2"/>`,
);
