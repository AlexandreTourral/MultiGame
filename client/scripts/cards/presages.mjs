// Présages : des arcanes gravés à l'or, dans une fenêtre en arc. Le nom et la valeur sont ajoutés par l'interface.
import { linear, mix, n, polar, poly, radial, range, save, sparkle } from './lib.mjs';

const TAU = Math.PI * 2;
const [CX, CY] = [100, 134];
const SUITS = {
  green: { night: '#06251d', deep: '#0f5a43', mid: '#2f9a6d', light: '#a6ecc4' },
  yellow: { night: '#33200a', deep: '#8a5a12', mid: '#d99a2b', light: '#ffe7a3' },
  red: { night: '#2c0812', deep: '#86162f', mid: '#d63f4f', light: '#ffc0b5' },
  /** La Malice, de toutes les couleurs à la fois. */
  every: { night: '#1c0a33', deep: '#4a2477', mid: '#8a55c4', light: '#e6ccff' },
  blue: { night: '#0a1238', deep: '#213a8f', mid: '#4d7de0', light: '#bfe0ff' },
};
const CREAM = '#fff4d8';
const INK = '#1a1020';
const GOLD = 'url(#g)';

const el = (d, fill = GOLD, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, stroke = GOLD, width = 2.5, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot = (x, y, r, fill = GOLD, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
const oval = (x, y, rx, ry, fill = GOLD, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const at = (x, y, body, turn = 0, scale = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${scale})">${body}</g>`;
const flip = (body) => `${body}<g transform="translate(200 0) scale(-1 1)">${body}</g>`;
const edge = (width = 2.4) => `stroke="url(#g)" stroke-width="${width}" stroke-linejoin="round"`;
const ringOf = (count, r, make, turn = -Math.PI / 2, cx = CX, cy = CY) =>
  range(count, (i) => {
    const a = turn + (i / count) * TAU;
    const [x, y] = polar(cx, cy, r, a);
    return make(x, y, (a * 180) / Math.PI + 90, i);
  }).join('');
const star = (cx, cy, points, r1, r2, turn = -Math.PI / 2) =>
  poly(range(points * 2, (i) => polar(cx, cy, i % 2 ? r2 : r1, turn + (i / (points * 2)) * TAU)));
/** Rayon de soleil : droit ou ondulé, pointe vers le haut, base à l'origine. */
const straightRay = (h, w) => `M${-w} 0L0 ${-h}L${w} 0Z`;
const wavyRay = (h, w) => `M${-w} 0C${-w * 1.7} ${-h * 0.4} ${w * 0.6} ${-h * 0.55} 0 ${-h}C${w * 2} ${-h * 0.5} ${w * 0.2} ${-h * 0.35} ${w} 0Z`;
const leaf = (h, w) => `M0 0C${-w} ${-h * 0.35} ${-w * 0.8} ${-h * 0.75} 0 ${-h}C${w * 0.8} ${-h * 0.75} ${w} ${-h * 0.35} 0 0Z`;
const crescent = (x, y, r, fill = GOLD) => el(`M${x + r * 0.35} ${y - r * 0.94}A${r} ${r} 0 1 0 ${x + r * 0.35} ${y + r * 0.94}A${n(r * 0.78)} ${n(r * 0.78)} 0 1 1 ${x + r * 0.35} ${y - r * 0.94}Z`, fill);
/** Visage endormi des astres. */
const face = (x, y, s, ink = INK) =>
  at(x, y, line('M-13 -3Q-8 2 -3 -3M3 -3Q8 2 13 -3', ink, 1.8) + line('M0 -2L-2 7H2', ink, 1.4) + line('M-6 12Q0 17 6 12', ink, 1.8), 0, s);
const flower = (x, y, r, petals, fill, heart = GOLD) => ringOf(petals, r * 0.12, (px, py, a) => at(px, py, el(leaf(r, r * 0.55), fill, edge(1.2)), a), -Math.PI / 2, x, y) + dot(x, y, r * 0.26, heart);
const waves = (y, color, count = 3) => range(count, (i) => line(`M${44 + i * 8} ${y + i * 9}q9 -6 18 0t18 0t18 0t18 0t18 0${i ? '' : 't18 0'}`, color, 2.2, `opacity="${1 - i * 0.25}"`)).join('');

const EMBLEMS = {
  1: ['green', (c) => // La Vie : l’arbre et ses racines
    line('M100 176C98 150 96 130 100 100M99 140C86 128 78 120 72 104M100 132C114 122 122 112 128 98M100 118C94 104 90 96 88 84M100 112C106 100 110 92 114 80', GOLD, 5) +
    line('M100 176C90 188 76 186 64 196M100 176C110 188 124 186 136 196M100 176V200', GOLD, 4) +
    ringOf(17, 42, (x, y, a, i) => at(x, y - 26, el(leaf(24, 9), i % 2 ? c.light : c.mid, edge(1.2)), a)) +
    ringOf(9, 20, (x, y, a, i) => at(x, y - 26, el(leaf(20, 8), i % 2 ? c.mid : c.light, edge(1.2)), a)) +
    [[72, 96], [128, 94], [100, 74], [84, 118], [116, 116]].map(([x, y]) => dot(x, y, 4.5, '#ff7d6b', edge(1.2))).join('')],
  2: ['green', (c) => // Le Repos : le chat endormi
    oval(CX, 178, 66, 14, '#a83c4a', edge(2.4)) + el('M42 160C40 116 84 96 122 106C158 116 168 160 146 176C120 190 70 188 50 176C44 172 42 166 42 160Z', INK, edge(2.6)) +
    line('M146 172C120 186 86 184 74 172C66 162 78 154 90 160', GOLD, 2) + el('M46 132L50 108L66 122C74 118 82 120 88 124L104 116L100 142C102 160 86 170 72 168C54 166 44 150 46 132Z', INK, edge(2.6)) + line('M56 144Q62 150 68 144M80 146Q86 152 92 146', c.light, 2.4) + el('M70 153H78L74 158Z', '#ff9cab') +
    line('M112 124Q128 126 136 140M118 118Q138 122 146 140', c.mid, 2) + ['M116 86H128L116 98H128', 'M138 66H154L138 82H154'].map((d) => line(d, CREAM, 3)).join('') + crescent(70, 78, 14, CREAM)],
  3: ['green', () => // Le Courage : le lion
    ringOf(18, 34, (x, y, a, i) => at(x, y, el(leaf(i % 2 ? 36 : 28, 13), i % 2 ? '#d9661f' : '#f28a2e', edge(1.2)), a)) + dot(74, 98, 10, '#ffc861', edge(1.6)) + dot(126, 98, 10, '#ffc861', edge(1.6)) +
    el('M100 90C126 90 138 110 134 134C132 156 116 172 100 172S68 156 66 134C62 110 74 90 100 90Z', '#ffd98a', edge(2)) + el('M88 112H112L108 142H92Z', '#ffe9b8') + line('M78 122Q84 116 90 122M110 122Q116 116 122 122', INK, 3.4) + el('M90 140H110L100 151Z', INK) + line('M100 151V158M100 158Q92 166 84 158M100 158Q108 166 116 158', INK, 2.4)],
  4: ['green', (c) => // Le Calme : le lotus
    [[-58, 46, 15], [58, 46, 15], [-36, 58, 18], [36, 58, 18], [0, 66, 20], [-18, 50, 14], [18, 50, 14]].map(([a, h, w], i) => at(CX, 156, el(leaf(h, w), i < 2 ? c.mid : i < 4 ? c.light : i === 4 ? CREAM : '#ffd9e4', edge(1.8)), a)).join('') +
    oval(CX, 158, 46, 7, c.deep, edge(1.8)) + waves(172, c.light) + dot(CX, 72, 7, CREAM, edge(1.5)) + line('M84 80A20 20 0 0 1 84 62M116 80A20 20 0 0 0 116 62', GOLD, 1.8)],
  5: ['green', (c) => // Le Festin : la coupe
    [[78, 88], [92, 82], [106, 82], [120, 88], [85, 98], [100, 95], [114, 98]].map(([x, y], i) => dot(x, y, 9.5, i % 2 ? '#a84fd0' : '#7c2fa8', edge(1.4)) + dot(x - 3, y - 3, 2, '#f0d0ff')).join('') +
    at(124, 78, el(leaf(26, 12), c.light, edge(1.4)), 50) + el('M58 104H142C142 142 124 158 106 162V186H124C130 186 130 196 124 196H76C70 196 70 186 76 186H94V162C76 158 58 142 58 104Z', GOLD) +
    el('M66 112H134C132 136 118 150 100 152C82 150 68 136 66 112Z', c.mid) + [80, 100, 120].map((x, i) => dot(x, i === 1 ? 130 : 124, 5, '#ff6b7a', edge(1.4))).join('')],
  6: ['green', (c) => // Le Doute : le labyrinthe
    [62, 50, 38, 26, 14].map((r, i) => { const gap = 0.28 + 0.06 * i; const turn = [Math.PI / 2, -0.9, 2.6, 0.4, -2][i]; const [a, b] = [polar(CX, CY, r, turn + gap), polar(CX, CY, r, turn - gap)]; return line(`M${a.map(n).join(' ')}A${r} ${r} 0 1 1 ${b.map(n).join(' ')}`, i % 2 ? c.light : GOLD, 5); }).join('') +
    line('M100 60V72M62 134H50M138 134H150M127 161L135 170', GOLD, 5) + sparkle(CX, CY, 11, CREAM)],
  7: ['green', (c) => // Le Printemps : la branche fleurie
    line('M62 200C76 170 70 150 96 132C112 120 124 100 128 72M84 146C70 136 62 124 60 108M106 124C126 128 138 124 148 112', '#8a5a34', 5) +
    [[128, 76, 22], [60, 104, 19], [148, 116, 17], [96, 134, 25], [70, 174, 18]].map(([x, y, r], i) => flower(x, y, r, 5, i % 2 ? '#ffd9e8' : '#ff9cc2')).join('') +
    [[108, 100, 40], [80, 122, -50], [122, 128, 150], [78, 192, 80], [140, 92, 70]].map(([x, y, a]) => at(x, y, el(leaf(20, 8), c.light, edge(1.2)), a)).join('')],
  8: ['green', (c) => // La Mort : le crâne fleuri
    [[-70, 60, 172], [-35, 46, 184], [70, 140, 172], [35, 154, 184]].map(([a, x, y]) => at(x, y, el(leaf(30, 11), c.mid, edge(1.4)), a)).join('') +
    el('M100 70C136 70 152 94 150 120C149 138 140 146 132 150V170C132 180 68 180 68 170V150C60 146 51 138 50 120C48 94 64 70 100 70Z', CREAM, edge(3)) + flower(80, 122, 19, 8, c.mid, INK) + flower(120, 122, 19, 8, c.mid, INK) + el('M100 134L107 150H93Z', INK) +
    line('M74 164H126M82 157V171M91 157V172M100 157V172M109 157V172M118 157V171', INK, 2) + flower(CX, 88, 13, 6, '#ff8fb0') + line('M72 92Q78 84 86 84M128 92Q122 84 114 84', c.mid, 2) + flower(68, 182, 19, 6, '#ff6b7a') + flower(132, 182, 19, 6, '#ff6b7a') + flower(CX, 190, 16, 6, '#ffd36b', '#c9572a')],
  9: ['yellow', (c) => // Le Mensonge : le masque
    line('M52 118C36 130 44 156 32 178M148 118C164 130 156 156 168 178', '#ff6b7a', 5) + el('M46 100C62 84 86 88 100 98C114 88 138 84 154 100C158 130 142 154 122 152C110 150 106 140 100 132C94 140 90 150 78 152C58 154 42 130 46 100Z', CREAM, edge(3)) + el('M100 98C114 88 138 84 154 100C158 130 142 154 122 152C110 150 106 140 100 132Z', c.mid, edge(2)) +
    flip(el('M60 118Q74 102 90 120Q74 132 60 118Z', INK, edge(1.6))) + [-44, -22, 0, 22, 44].map((a, i) => at(CX, 96, el(leaf(i % 2 ? 44 : 50, 12), i % 2 ? c.light : c.mid, edge(1.4)) + dot(0, i % 2 ? -30 : -36, 4.5, '#ffd36b', edge(1)), a)).join('') + el('M100 86L108 97L100 108L92 97Z', '#ff6b7a', edge(1.8)) + dot(70, 140, 3, '#ff6b7a') + dot(130, 140, 3, '#ff6b7a')],
  10: ['yellow', (c) => // La Justice : la balance
    el('M96 76H104V186H96Z') + el('M72 196Q100 176 128 196Z') + dot(CX, 72, 8) + line('M46 98Q100 78 154 98', GOLD, 5) +
    flip(line('M50 98L34 144M50 98L66 144', c.light, 1.8) + el('M30 144H70Q66 164 50 164Q34 164 30 144Z', GOLD)) + el('M50 142C38 132 40 122 46 122C49 122 50 125 50 126C50 125 51 122 54 122C60 122 62 132 50 142Z', '#ff6b7a', edge(1.2)) + at(150, 142, el('M-3 0C-10 -12 6 -22 8 -30C12 -16 8 -4 -3 0Z', CREAM, edge(1.2)))],
  11: ['yellow', (c) => // L'Été : le tournesol
    line('M100 150C100 176 96 190 100 206', c.light, 5) + at(100, 188, el(leaf(34, 13), '#8fbf4d', edge(1.5)), 62) + at(100, 194, el(leaf(34, 13), '#8fbf4d', edge(1.5)), -62) +
    ringOf(16, 24, (x, y, a) => at(x, y, el(leaf(36, 11), '#ffb52e', edge(1.2)), a), 0.2, CX, 116) + ringOf(16, 22, (x, y, a) => at(x, y, el(leaf(28, 9), '#ffe06b', edge(1)), a), 0, CX, 116) +
    dot(CX, 116, 26, '#6b3a14', edge(2)) + [8, 15, 21].map((r, k) => ringOf(6 + k * 6, r, (x, y) => dot(x, y, 1.8, '#ffcf70'), k, CX, 116)).join('')],
  12: ['yellow', (c) => // Le Miroir
    el('M93 172H107L110 206Q100 214 90 206Z', GOLD) + oval(CX, 122, 42, 54, GOLD) + oval(CX, 122, 34, 46, '#dff1ff') + el('M100 76A34 46 0 0 1 100 168Z', c.mid) +
    crescent(94, 122, 16, c.deep) + el('M108 106A16 16 0 1 1 108 138A13 13 0 0 0 108 106Z', CREAM) + line('M100 78V166', GOLD, 1.8, 'stroke-dasharray="1 5"') +
    range(14, (i) => dot(CX + 46 * Math.sin((i / 14) * TAU), 122 - 58 * Math.cos((i / 14) * TAU), 3.4)).join('') + sparkle(78, 98, 8, '#fff')],
  13: ['yellow', (c) => // La Chance : le trèfle à quatre feuilles
    line('M100 140C102 166 112 184 130 198', '#5fb562', 6) + [45, 135, 225, 315].map((a, i) => at(CX, 126, el('M0 0C-14 -14 -36 -22 -34 -42C-32 -60 -10 -62 0 -46C10 -62 32 -60 34 -42C36 -22 14 -14 0 0Z', i % 2 ? '#4fae5b' : '#7ccf6f', edge(2.4)) + line('M0 -8V-36M0 -22L-12 -34M0 -22L12 -34', '#dff5c8', 1.8), a)).join('') + dot(CX, 126, 7, CREAM, edge(2)) +
    [[46, 82, 8], [154, 78, 9], [52, 180, 7], [150, 172, 6]].map(([x, y, r]) => sparkle(x, y, r, c.light)).join('')],
  14: ['yellow', (c) => // La Peur : l'araignée
    ringOf(8, 0, (x, y, a) => line(`M100 118L${polar(100, 118, 78, (a * Math.PI) / 180).map(n).join(' ')}`, c.light, 1.1, 'opacity=".7"')) + [24, 42, 60, 76].map((r) => line(`${range(8, (i) => { const [x, y] = polar(100, 118, r, (i / 8) * TAU); const [qx, qy] = polar(100, 118, r * 0.8, ((i - 0.5) / 8) * TAU); return i ? `Q${n(qx)} ${n(qy)} ${n(x)} ${n(y)}` : `M${n(x)} ${n(y)}`; }).join('')}Q${polar(100, 118, r * 0.8, -TAU / 16).map(n).join(' ')} ${n(100 + r)} 118`, c.light, 1.1, 'opacity=".7"')).join('') +
    flip(line('M92 126C74 112 62 112 56 92M90 134C70 128 58 132 44 122M90 144C72 146 62 156 48 160M94 152C80 162 74 176 66 190', INK, 7) + line('M92 126C74 112 62 112 56 92M90 134C70 128 58 132 44 122M90 144C72 146 62 156 48 160M94 152C80 162 74 176 66 190', GOLD, 2.6)) +
    oval(CX, 158, 25, 30, INK, edge(2.6)) + oval(CX, 124, 17, 15, INK, edge(2.6)) + el('M88 146L112 146L101 158L112 172H88L99 158Z', '#ff5a4d', edge(1.4)) + [[92, 122, 4.5], [108, 122, 4.5], [97, 113, 2.4], [103, 113, 2.4]].map(([x, y, r]) => dot(x, y, r, '#ff5a4d') + dot(x - 1, y - 1, r * 0.35, '#fff')).join('') + line('M95 136L93 142M105 136L107 142', CREAM, 2.4)],
  15: ['yellow', (c) => // La Loi : l'épée couronnée
    el('M94 92H106V178L100 200L94 178Z', '#e8f3ff', edge(2)) + line('M100 98V184', c.mid, 1.8) + el('M68 88Q100 78 132 88V98Q100 90 68 98Z') + el('M95 60H105V84H95Z', c.mid, edge(1.6)) +
    el('M64 134L56 104L78 118L100 98L122 118L144 104L136 134Z', GOLD) + el('M64 138H136V148H64Z', GOLD) + [[56, 102], [100, 96], [144, 102]].map(([x, y]) => dot(x, y, 5.5, '#ff6b7a', edge(1.6))).join('') + [76, 88, 100, 112, 124].map((x, i) => dot(x, 143, 2.6, i % 2 ? '#ff6b7a' : c.deep)).join('')],
  16: ['yellow', (c) => // La Vérité : la bougie
    ringOf(16, 26, (x, y, a, i) => at(x, y, el(straightRay(i % 2 ? 14 : 24, 2), CREAM, 'opacity=".75"'), a), 0, CX, 96) + el('M100 68C112 86 116 94 112 104C108 114 92 114 88 104C84 94 92 88 100 68Z', '#ffb347', edge(1.8)) + el('M100 88C106 96 106 102 104 106Q100 110 96 106C94 102 96 96 100 88Z', CREAM) +
    line('M100 108V118', INK, 2.4) + el('M84 118H116V178H84Z', CREAM, edge(2)) + el('M84 118H116V128C112 128 113 142 108 142S104 130 100 130S96 136 92 136S90 126 84 128Z', c.light) + el('M62 178H138Q134 196 112 196H88Q66 196 62 178Z') + line('M138 182C156 178 156 200 136 192', GOLD, 4)],
  17: ['every', () => // La Malice : le bonnet aux quatre couleurs
    [['M100 150C88 118 72 96 44 98C36 110 34 120 38 132C52 122 62 134 66 158Z', 'red'], ['M100 150C112 118 128 96 156 98C164 110 166 120 162 132C148 122 138 134 134 158Z', 'green'], ['M66 158C74 116 84 84 72 62C92 62 102 90 100 156Z', 'yellow'], ['M134 158C126 116 116 84 128 62C108 62 98 90 100 156Z', 'blue']].map(([d, suit]) => el(d, SUITS[suit].mid, edge(2.4))).join('') +
    [[38, 134], [162, 134], [70, 60], [130, 60]].map(([x, y]) => dot(x, y, 8) + line(`M${x - 4} ${y + 2}H${x + 4}`, INK, 1.6)).join('') + el('M62 154Q100 142 138 154V170Q100 158 62 170Z') + ['red', 'yellow', 'green', 'blue', 'red'].map((suit, i) => at(72 + i * 14, 160 - (i % 4 ? 3 : 0) - (i === 2 ? 2 : 0), el('M0 -5L5 0L0 5L-5 0Z', SUITS[suit].mid))).join('') +
    ['red', 'yellow', 'green', 'blue'].map((suit, i) => at(64 + i * 24, 190, el('M0 -9L8 0L0 9L-8 0Z', SUITS[suit].mid, edge(1.8)))).join('')],
  18: ['red', () => // Le Jour : le soleil au zénith
    ringOf(12, 38, (x, y, a, i) => at(x, y, el(i % 2 ? wavyRay(38, 7) : straightRay(32, 8), i % 2 ? '#ffb347' : GOLD), a)) + dot(CX, CY, 40, CREAM, edge(3)) + dot(CX, CY, 34, '#ffd36b') + dot(82, 142, 5, '#ff8f5a', 'opacity=".6"') + dot(118, 142, 5, '#ff8f5a', 'opacity=".6"') + face(CX, CY, 1.35)],
  19: ['red', () => // La Vengeance : la dague et la rose
    line('M58 178C70 150 126 150 140 100', '#4f9a55', 4) + at(76, 164, el(leaf(24, 10), '#6cbf6a', edge(1.3)), -20) + at(118, 146, el(leaf(24, 10), '#6cbf6a', edge(1.3)), 120) +
    at(100, 130, el('M-9 -16H9L6 46L0 72L-6 46Z', '#eef3fb', edge(2)) + line('M0 -12V58', '#9fb0c8', 2) + el('M-28 -26Q0 -14 28 -26V-16Q0 -6 -28 -16Z') + el('M-6 -58H6V-22H-6Z', '#7a1f33', edge(1.8)) + line('M-6 -48L6 -42M-6 -38L6 -32', GOLD, 2) + dot(0, -62, 8, '#ff6b7a', edge(2)), 24) +
    flower(142, 92, 25, 7, '#ff4d63', '#b3152f') + flower(142, 92, 14, 5, '#ff8a94', '#7d0f22') + [[62, 196], [74, 206]].map(([x, y]) => at(x, y, el('M0 -8C4 0 6 3 6 6A6 6 0 0 1 -6 6C-6 3 -4 0 0 -8Z', '#ff4d63', edge(1)))).join('')],
  20: ['red', (c) => // Le Destin : la roue
    dot(CX, CY, 62, c.deep, edge(5)) + dot(CX, CY, 48, 'none', edge(2)) + ringOf(8, 0, (x, y, a, i) => at(CX, CY, el('M-3 0L-2 -60H2L3 0Z', i % 2 ? c.light : GOLD), a)) + ringOf(8, 62, (x, y, a, i) => at(x, y, i % 2 ? dot(0, 0, 6, CREAM, edge(1.8)) : el('M0 -11L8 0L0 11L-8 0Z', '#ff6b7a', edge(1.8)), a)) +
    ringOf(8, 34, (x, y, a, i) => at(x, y, i % 2 ? dot(0, 0, 4, c.light) : sparkle(0, 0, 7, CREAM), 0), -Math.PI / 2 + TAU / 16) + dot(CX, CY, 14) + dot(CX, CY, 8, CREAM) + dot(CX, CY, 4, c.deep)],
  21: ['red', (c) => // Le Rêve : l'attrape-rêves
    line('M100 40V62M100 158V176M68 146V164M132 146V164', GOLD, 2) + dot(CX, 110, 48, 'none', edge(6)) + dot(CX, 110, 48, 'none', 'stroke="#7a1f33" stroke-width="2" stroke-dasharray="5 6"') +
    [[45, 0], [31, 0.4], [18, 0.8]].map(([r, turn]) => el(poly(range(16, (i) => polar(CX, 110, i % 2 ? r * 0.8 : r, turn + (i / 16) * TAU))), 'none', `stroke="${c.light}" stroke-width="1.6"`)).join('') + sparkle(CX, 110, 14, CREAM) + ringOf(8, 32, (x, y, a, i) => dot(x, y, 2.6, i % 2 ? '#7ee0ee' : GOLD), 0.2, CX, 110) +
    [[68, 164, 1], [100, 176, 1.15], [132, 164, 1]].map(([x, y, s], i) => at(x, y, dot(0, 0, 5, i === 1 ? '#7ee0ee' : '#ffd36b', edge(1.4)) + `<g transform="rotate(180)">${el(leaf(32, 10), i === 1 ? CREAM : '#ffb0a5', edge(1.6))}${line('M0 -4V-28', '#a8323f', 1.4)}</g>`, 0, s)).join('')],
  22: ['red', () => // La Jalousie : le serpent et le cœur
    el('M100 170C52 138 56 96 82 94C93 93 100 104 100 110C100 104 107 93 118 94C144 96 148 138 100 170Z', '#ff5468', edge(3)) + line('M70 118Q70 106 82 104', '#fff', 4, 'opacity=".7"') +
    line('M62 196C40 180 60 164 96 172C140 182 156 158 128 146C100 136 60 142 62 118C64 96 128 124 142 98C150 82 134 68 122 72', INK, 13) + line('M62 196C40 180 60 164 96 172C140 182 156 158 128 146C100 136 60 142 62 118C64 96 128 124 142 98C150 82 134 68 122 72', '#58b46b', 9) +
    line('M62 196C40 180 60 164 96 172C140 182 156 158 128 146C100 136 60 142 62 118C64 96 128 124 142 98C150 82 134 68 122 72', GOLD, 2.4, 'stroke-dasharray="1 8"') + oval(118, 72, 12, 8.5, '#58b46b', edge(1.8)) + dot(114, 70, 2, INK) + line('M106 74L96 77M99 76L95 72', '#ff5468', 1.8)],
  23: ['red', () => // L'Automne : la feuille d'érable
    el('M100 62L110 86L124 78L122 104L150 96L142 114L158 124L130 142L134 156L104 152V196H96V152L66 156L70 142L42 124L58 114L50 96L78 104L76 78L90 86Z', '#ff8a3a', edge(3)) +
    line('M100 152V84M100 146L72 122M100 146L128 122M100 150L76 146M100 150L124 146M86 134L62 118M114 134L138 118', '#8f2f12', 2) + [[56, 176, -30], [146, 178, 40]].map(([x, y, a]) => at(x, y, el(leaf(22, 9), '#ffc04d', edge(1.4)) + line('M0 0V-18', '#8f2f12', 1.2), a)).join('')],
  24: ['red', () => // Le Secret : la clé et la serrure
    el('M100 62C126 62 146 82 146 108C146 124 138 136 128 144L138 200H62L72 144C62 136 54 124 54 108C54 82 74 62 100 62Z', '#5a0f22', edge(4)) + ringOf(12, 38, (x, y) => dot(x, y, 2.6), 0, CX, 108) +
    el('M100 86A19 19 0 0 1 110 121L118 160H82L90 121A19 19 0 0 1 100 86Z', INK, edge(2.4)) + at(100, 150, dot(0, -46, 13, 'none', 'stroke="#fff4d8" stroke-width="6"') + el('M-3.5 -32H3.5V34H-3.5Z', CREAM) + el('M3 14H16V21H3ZM3 26H13V33H3Z', CREAM) + dot(0, -46, 4, '#ff6b7a'), 40)],
  25: ['red', (c) => // La Nuit : le croissant
    crescent(94, 130, 58, GOLD) + crescent(92, 130, 52, CREAM) + line('M50 124Q58 130 66 124', INK, 2.6) + line('M72 146Q64 154 56 148', INK, 2.4) + dot(58, 138, 5, '#ff9cab', 'opacity=".7"') +
    [[130, 100, 14], [146, 134, 10], [120, 156, 9], [118, 126, 6], [148, 84, 6]].map(([x, y, r]) => sparkle(x, y, r, CREAM)).join('') + line('M130 60V84M148 60V76M120 60V144', c.light, 1, 'opacity=".7"')],
  26: ['blue', (c) => // La Tristesse : l'œil et ses larmes
    el('M36 118Q100 58 164 118Q100 168 36 118Z', CREAM, edge(3.5)) + dot(CX, 114, 25, c.mid, edge(2)) + dot(CX, 114, 12, INK) + dot(92, 106, 5, '#fff') +
    line('M44 98Q100 42 156 98', GOLD, 3) + range(7, (i) => dot(...polar(CX, 150, 88, Math.PI * (1.2 + i * 0.1)), 2.6)).join('') +
    [[100, 160, 1.25], [70, 156, 0.9], [130, 156, 0.9]].map(([x, y, s]) => at(x, y, el('M0 -8C6 6 12 14 12 23A12 12 0 0 1 -12 23C-12 14 -6 6 0 -8Z', c.light, edge(1.6)) + line('M-6 22Q-6 28 -1 30', '#fff', 2), 0, s)).join('')],
  27: ['blue', (c) => // L'Hiver : le flocon sur les sommets
    el('M36 196L66 150L82 170L104 138L128 172L142 156L164 196Z', c.mid, edge(2)) + el('M66 150L76 163L68 166L60 160ZM104 138L116 155L106 160L94 153ZM142 156L150 168L138 168L136 163Z', '#fff') +
    ringOf(6, 0, (x, y, a) => at(CX, 100, line('M0 0V-46M0 -20L-11 -31M0 -20L11 -31M0 -32L-9 -41M0 -32L9 -41', '#fff', 3.6) + dot(0, -48, 3.6), a, 0.86)) + el(star(CX, 100, 6, 16, 8), c.light, edge(1.8)) + [[52, 86], [150, 92], [46, 136], [156, 138]].map(([x, y]) => dot(x, y, 2.6, '#fff')).join('')],
  28: ['blue', () => // La Colère : la flamme
    el('M100 200C62 196 46 166 58 136C62 144 68 148 74 148C66 116 84 96 98 62C104 84 128 98 128 126C134 122 136 116 136 110C152 138 146 192 100 200Z', '#ff6a3a', edge(3)) +
    el('M100 196C76 192 68 172 78 152C82 160 86 162 90 162C86 142 98 128 104 112C108 130 124 142 122 162C122 182 112 194 100 196Z', '#ffc04d') + el('M100 194C88 190 86 176 98 160C112 174 112 190 100 194Z', CREAM) + [[62, 104], [142, 92], [82, 76], [124, 74]].map(([x, y], i) => sparkle(x, y, 6 + i, '#ffb347')).join('')],
  29: ['blue', () => // La Trahison : le renard
    el('M56 72L74 100C86 94 114 94 126 100L144 72C152 100 148 128 134 146L100 190L66 146C52 128 48 100 56 72Z', '#f0702a', edge(3)) + el('M62 86L74 104L64 114ZM138 86L126 104L136 114Z', INK) +
    el('M100 190L66 146C60 138 56 130 54 120C72 124 90 138 100 164C110 138 128 124 146 120C144 130 140 138 134 146Z', CREAM) + line('M74 126Q82 120 90 130M110 130Q118 120 126 126', INK, 4) + oval(100, 182, 8, 6, INK) + el('M100 96L108 116L100 136L92 116Z', GOLD)],
};
/** Les six Absolus : l'œil au cœur d'une étoile, qui gagne une branche et une lune à chaque valeur. */
const absolute = (rank) => (c) =>
  el(star(CX, CY, 6 + rank, 72, 40), c.mid, edge(2.4)) + el(star(CX, CY, 6 + rank, 60, 34, -Math.PI / 2 + Math.PI / (6 + rank)), GOLD) + dot(CX, CY, 38, c.night, edge(2.4)) +
  el('M66 134Q100 104 134 134Q100 164 66 134Z', CREAM, edge(2.2)) + dot(CX, CY, 13, c.mid, edge(1.6)) + dot(CX, CY, 6, INK) + dot(96, 130, 2.6, '#fff') +
  range(rank + 1, (i) => crescent(100 + (i - rank / 2) * 17 - 1, 52, 5.5, CREAM)).join('');
range(6, (i) => (EMBLEMS[30 + i] = ['blue', absolute(i)]));

const ARCH = 'M22 214V88C22 52 54 34 100 34S178 52 178 88V214Z';
const corner = line('M12 44V24Q12 12 24 12H44M18 34Q32 32 34 18', GOLD, 1.6) + dot(20, 20, 3.4) + sparkle(37, 37, 5, '#ffe9b0');

function arcana(suit, emblem) {
  const c = SUITS[suit];
  const rand = range(26, (i) => [30 + ((i * 53) % 141), 44 + ((i * 37) % 162), 0.7 + (i % 3) * 0.4]);
  return (
    `<defs>${linear('g', ['#fff3c0', '#e8b650', '#b07a22'])}${radial('w', [[c.mid, 0], [c.deep, 0.55], [c.night, 1]], 'cx="50%" cy="52%" r="68%"')}${linear('o', [mix(c.deep, c.night, 0.35), c.night])}<clipPath id="a"><path d="${ARCH}"/></clipPath></defs>` +
    `<rect width="200" height="280" fill="url(#o)"/><g clip-path="url(#a)"><rect width="200" height="280" fill="url(#w)"/>` +
    ringOf(32, 62, (x, y, a, i) => at(x, y, el(straightRay(90, i % 2 ? 1.2 : 3.5), c.light, 'opacity=".16"'), a)) +
    rand.map(([x, y, r]) => dot(x, y, r, c.light, 'opacity=".7"')).join('') +
    `</g>${emblem(c)}` +
    `<path d="${ARCH}" fill="none" stroke="url(#g)" stroke-width="3"/><path d="M27 209V89C27 57 57 39 100 39S173 57 173 89V209Z" fill="none" stroke="url(#g)" stroke-width=".9"/>` +
    flip(corner) +
    `<rect x="6" y="6" width="188" height="268" rx="11" fill="none" stroke="url(#g)" stroke-width="2.4"/>` +
    line('M22 222H178M22 262H178', GOLD, 1.2) + dot(22, 242, 2.6) + dot(178, 242, 2.6)
  );
}
for (const [value, [suit, emblem]] of Object.entries(EMBLEMS)) save(`presages/${value}.svg`, arcana(suit, emblem));

// Verso lisible : un cadre vide aux couleurs de la carte, où l'interface écrit l'effet
for (const [suit, c] of Object.entries(SUITS)) {
  save(
    `presages/effet-${suit}.svg`,
    `<defs>${linear('g', ['#fff3c0', '#e8b650', '#b07a22'])}${radial('w', [[mix(c.deep, c.night, 0.25), 0], [c.night, 1]], 'cx="50%" cy="50%" r="75%"')}</defs><rect width="200" height="280" fill="url(#w)"/>` +
      ringOf(32, 30, (x, y, a, i) => at(x, y, el(straightRay(150, i % 2 ? 1.2 : 3.5), c.light, 'opacity=".07"'), a), 0, 100, 140) +
      flip(corner) + `<g transform="translate(0 280) scale(1 -1)">${flip(corner)}</g>` +
      `<rect x="6" y="6" width="188" height="268" rx="11" fill="none" stroke="url(#g)" stroke-width="2.4"/>` +
      line('M34 100H84M116 100H166', GOLD, 1.4) + sparkle(100, 100, 8, '#ffe9b0'),
  );
}

// Dos : l'œil entre les phases de la lune, lisible dans les deux sens
const night = SUITS.blue;
const half = [0, 1, 2].map((i) => crescent(100, 26 + i * 21, 8, i === 1 ? GOLD : CREAM)).join('') + line('M20 60Q60 70 62 112M180 60Q140 70 138 112', GOLD, 1.8) + flip(sparkle(42, 40, 10, '#ffe9b0') + dot(40, 90, 2.4) + dot(66, 58, 2.4));
save(
  'presages/dos.svg',
  `<defs>${linear('g', ['#fff3c0', '#e8b650', '#b07a22'])}${radial('w', [['#4a2a7a', 0], ['#25124d', 0.6], ['#100725', 1]], 'cx="50%" cy="50%" r="75%"')}</defs><rect width="200" height="280" fill="url(#w)"/>` +
    ringOf(40, 60, (x, y, a, i) => at(x, y, el(straightRay(i % 2 ? 60 : 110, 1.6), GOLD, 'opacity=".3"'), a), 0, 100, 140) + half + `<g transform="rotate(180 100 140)">${half}</g>` +
    ringOf(16, 42, (x, y, a, i) => at(x, y, el(i % 2 ? wavyRay(26, 4) : straightRay(22, 5)), a), 0, 100, 140) + dot(100, 140, 44, '#25124d', edge(2.4)) + el('M62 140Q100 104 138 140Q100 176 62 140Z', CREAM, edge(2.4)) + dot(100, 140, 16, night.mid, edge(1.8)) + dot(100, 140, 7, INK) + dot(95, 135, 3, '#fff') +
    `<rect x="6" y="6" width="188" height="268" rx="11" fill="none" stroke="url(#g)" stroke-width="3"/><rect x="12" y="12" width="176" height="256" rx="7" fill="none" stroke="url(#g)" stroke-width="1"/>`,
);
