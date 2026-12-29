// Momo : bulles de bande dessinée. Bulle ronde pour une lettre obligatoire, bulle à pointes pour une lettre interdite.
import { H, W, linear, n, polar, range, save, smooth, sparkle } from './lib.mjs';

const INK = '#1c1030';
const stroke = (w = 5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

/** Trame d'imprimerie : des points qui grossissent vers le bas de la carte. */
const halftone = (fill, up = false) =>
  range(18, (row) =>
    range(12, (col) => {
      const y = row * 16 + 4;
      const r = (up ? 1 - y / H : y / H) * 7.5;
      return r > 0.8 ? `<circle cx="${n(col * 18.5 + (row % 2) * 9.2)}" cy="${y}" r="${n(r)}"/>` : '';
    }).join(''),
  ).join('').replace(/^/, `<g fill="${fill}">`) + '</g>';
const rays = (fill, count = 16, cy = 140) =>
  `<path d="${range(count, (i) => {
    const a = (i / count) * Math.PI * 2;
    const [x1, y1] = polar(100, cy, 240, a);
    const [x2, y2] = polar(100, cy, 240, a + Math.PI / count);
    return `M100 ${cy}L${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}Z`;
  }).join('')}" fill="${fill}"/>`;
const burst = (cx, cy, points, r1, r2, sy = 1.15) =>
  `M${range(points * 2, (i) => {
    const r = i % 2 ? r2 : r1 * (0.93 + 0.12 * ((i * 7) % 5) / 4);
    const [x, y] = polar(0, 0, r, (i / (points * 2)) * Math.PI * 2 - Math.PI / 2);
    return `${n(cx + x)} ${n(cy + y * sy)}`;
  }).join('L')}Z`;
const cloud = (cx, cy, rx, ry, bumps) =>
  range(bumps, (i) => {
    const a = (i / bumps) * Math.PI * 2;
    return `<circle cx="${n(cx + rx * Math.cos(a))}" cy="${n(cy + ry * Math.sin(a))}" r="${n(Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) / bumps * 1.25)}"/>`;
  }).join('') + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
const outlinedCloud = (cx, cy, rx, ry, bumps, fill) =>
  `<g fill="${INK}" ${stroke(10)}>${cloud(cx, cy, rx, ry, bumps)}</g><g fill="${fill}">${cloud(cx, cy, rx, ry, bumps)}</g>`;
const card = (from, to, body) => `<defs>${linear('b', [from, to])}</defs><rect width="${W}" height="${H}" fill="url(#b)"/>${body}`;

const ROUND = 'M100 34C156 34 184 78 184 132C184 186 152 222 108 224C98 226 74 254 44 256C58 242 62 230 62 217C32 202 16 170 16 132C16 78 44 34 100 34Z';
save(
  'momo/obligatoire.svg',
  card('#37b6ff', '#1f5fe0', `${rays('rgb(255 255 255 / 0.12)')}${halftone('#1a49bd')}<path d="${ROUND}" transform="translate(6 7)" fill="${INK}" opacity="0.35"/><path d="${ROUND}" fill="#fff" ${stroke(6)}/><path d="M36 112C40 80 58 58 84 52" fill="none" stroke="#bfe8ff" stroke-width="8" stroke-linecap="round"/>${sparkle(176, 34, 17, '#ffe14d')}${sparkle(158, 248, 11, '#ffe14d')}<circle cx="172" cy="236" r="16" fill="#37d67a" ${stroke(4)}/><path d="M164 236l6 7 11 -13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`),
);
save(
  'momo/interdit.svg',
  card('#ff6a4d', '#d3163f', `${rays('rgb(255 255 255 / 0.12)')}${halftone('#a30c37')}<path d="${burst(106, 147, 15, 104, 78)}" fill="${INK}" opacity="0.35"/><path d="${burst(100, 140, 15, 104, 78)}" fill="#ffd93b" ${stroke(6)}/><path d="${burst(100, 140, 15, 86, 68)}" fill="#fff"/><circle cx="172" cy="244" r="17" fill="#e81f3d" ${stroke(4)}/><path d="M165 237l14 14M179 237l-14 14" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`),
);
save(
  'momo/theme.svg',
  card('#2fe0b0', '#0a9a86', `${rays('rgb(255 255 255 / 0.14)')}${halftone('#067a70')}<g transform="translate(5 6)" opacity="0.3" fill="${INK}">${cloud(100, 114, 68, 72, 11)}</g>${outlinedCloud(100, 114, 68, 72, 11, '#fff')}<g fill="#fff" ${stroke(4)}><circle cx="52" cy="214" r="9"/><circle cx="34" cy="232" r="6"/></g>`),
);
const arrow = 'M42 132C42 88 82 66 118 76L122 58L160 92L112 116L116 98C90 92 68 106 66 134Z';
save(
  'momo/inversion.svg',
  `<rect width="200" height="280" fill="#d3163f"/><path d="M0 0H200L0 280Z" fill="#2a7ff0"/><clipPath id="l"><path d="M0 0H200L0 280Z"/></clipPath><clipPath id="r"><path d="M200 0V280H0Z"/></clipPath><g clip-path="url(#l)">${halftone('#1a49bd', true)}</g><g clip-path="url(#r)">${halftone('#a30c37')}</g><path d="M200 0L0 280" ${stroke(6)}/><g ${stroke(6)}><path d="${arrow}" fill="#fff"/><path d="${arrow}" fill="#ffd93b" transform="rotate(180 100 140)"/></g>${sparkle(30, 40, 13, '#fff')}${sparkle(172, 240, 13, '#fff')}`,
);
save(
  'momo/flash.svg',
  card('#ffe34d', '#ff9f1c', `${rays('#fff3a0', 20)}${halftone('#f77f00')}<path d="${burst(105, 141, 13, 104, 70, 1.2)}" fill="${INK}" opacity="0.35"/><path d="${burst(100, 134, 13, 104, 70, 1.2)}" fill="#ff3f7f" ${stroke(6)}/><path d="${burst(100, 134, 13, 82, 58, 1.2)}" fill="#fff"/><path d="M122 46L58 146H94L76 224L146 114H106Z" fill="#ffd21f" ${stroke(6)}/><path d="M112 72L78 132" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`),
);

// Un dessin par thème
const icon = (name, body) => save(`momo/themes/${name}.svg`, body, { width: 100, height: 100 });
const s = stroke(4);
icon('animal', `<path d="M20 42L16 12L38 24Q50 20 62 24L84 12L80 42Q88 66 70 80Q50 94 30 80Q12 66 20 42Z" fill="#ff9d3c" ${s}/><path d="M50 58Q34 58 32 76Q50 92 68 76Q66 58 50 58Z" fill="#fff"/><circle cx="36" cy="48" r="5" fill="${INK}"/><circle cx="64" cy="48" r="5" fill="${INK}"/><path d="M44 62H56L50 69ZM50 69V75Q44 80 40 75M50 75Q56 80 60 75" fill="${INK}" ${stroke(3)}/><path d="M12 58L28 62M88 58L72 62M12 70L28 69M88 70L72 69" ${stroke(3)}/>`);
icon('metier', `<path d="M36 28V20Q36 14 42 14H58Q64 14 64 20V28" fill="none" ${stroke(6)}/><rect x="10" y="28" width="80" height="56" rx="9" fill="#a8602c" ${s}/><path d="M10 50Q50 70 90 50" fill="none" ${s}/><rect x="42" y="50" width="16" height="16" rx="3" fill="#ffd21f" ${s}/>`);
icon('fruit-ou-legume', `<path d="M50 30Q30 18 18 36Q8 58 26 80Q38 92 50 84Q62 92 74 80Q92 58 82 36Q70 18 50 30Z" fill="#ff4d5e" ${s}/><path d="M50 30Q48 16 56 8" fill="none" ${stroke(5)}/><path d="M56 20Q70 4 86 14Q76 30 56 20Z" fill="#4fcf5f" ${s}/><path d="M28 44Q30 38 36 36" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`);
icon('pays', `<circle cx="50" cy="50" r="40" fill="#4db8ff" ${s}/><path d="M22 30Q36 14 52 18Q58 28 46 34Q50 46 38 48Q24 46 22 30ZM58 46Q74 38 86 48Q86 68 70 80Q58 74 62 62Q52 56 58 46ZM26 62Q38 58 40 70Q38 80 32 78Q24 70 26 62Z" fill="#58d06a" ${stroke(3)}/>`);
icon('prenom', `<rect x="10" y="18" width="80" height="66" rx="10" fill="#ff4f8b" ${s}/><rect x="16" y="42" width="68" height="34" rx="4" fill="#fff"/><path d="M28 30H72" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M24 66Q30 48 36 58Q38 68 46 56Q52 50 54 62Q60 68 76 54" fill="none" ${s}/>`);
icon('vetement', `<path d="M34 14L10 30L20 50L30 44V86H70V44L80 50L90 30L66 14Q50 30 34 14Z" fill="#a35bff" ${s}/><path d="M50 40L55 51 67 52 58 60 61 72 50 65 39 72 42 60 33 52 45 51Z" fill="#ffe14d" ${stroke(3)}/>`);
icon('sport', `<circle cx="50" cy="50" r="40" fill="#fff" ${s}/><path d="M50 32L67 44 61 64H39L33 44Z" fill="${INK}"/><path d="M50 32V11M67 44L87 37M61 64L74 82M39 64L26 82M33 44L13 37" ${s}/>`);
icon('cuisine', `<path d="M12 28Q50 2 88 28L50 92Z" fill="#ffd257" ${s}/><path d="M12 28Q50 2 88 28L83 37Q50 14 17 37Z" fill="#d9823a" ${s}/><circle cx="42" cy="44" r="8" fill="#e8413a" ${stroke(3)}/><circle cx="62" cy="48" r="7" fill="#e8413a" ${stroke(3)}/><circle cx="50" cy="66" r="6" fill="#e8413a" ${stroke(3)}/>`);
icon('a-la-maison', `<path d="M18 48V88H82V48" fill="#ffe9c4" ${s}/><path d="M8 52L50 12L92 52" fill="#ff5a4d" ${stroke(6)}/><rect x="42" y="60" width="18" height="28" rx="2" fill="#2f8fe0" ${s}/><circle cx="50" cy="40" r="6" fill="#4db8ff" ${stroke(3)}/>`);
icon('ville', `<path d="M8 88V46H30V88ZM70 88V38H92V88Z" fill="#ffb03a" ${s}/><path d="M30 88V26L50 10L70 26V88Z" fill="#3f8df5" ${s}/><path d="M40 38H46M54 38H60M40 52H46M54 52H60M40 66H46M54 66H60M16 58H22M16 72H22M78 52H84M78 66H84" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`);
