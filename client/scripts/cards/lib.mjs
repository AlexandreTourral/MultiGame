import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ASSETS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/assets');
export const W = 200;
export const H = 280;

export const n = (value) => Number(value.toFixed(1));
export const range = (count, make) => Array.from({ length: count }, (_, i) => make(i));

/** Hasard reproductible : le même dessin à chaque génération. */
export function random(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export const polar = (cx, cy, r, angle) => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
export const poly = (points) => `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;

/** Courbe fermée et lisse passant par les points. */
export function smooth(points) {
  const at = (i) => points[(i + points.length) % points.length];
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(at(-1), at(0));
  return `M${n(start[0])} ${n(start[1])}${points
    .map((p, i) => {
      const m = mid(p, at(i + 1));
      return `Q${n(p[0])} ${n(p[1])} ${n(m[0])} ${n(m[1])}`;
    })
    .join('')}Z`;
}

/** Crête de colline ou de montagne, fermée par le bas de la carte. */
export function ridge(points, bottom = H, curved = true) {
  const line = curved
    ? points
        .slice(1)
        .map((p, i) => {
          const q = points[i];
          const mx = (p[0] + q[0]) / 2;
          return `C${n(mx)} ${n(q[1])} ${n(mx)} ${n(p[1])} ${n(p[0])} ${n(p[1])}`;
        })
        .join('')
    : points.slice(1).map((p) => `L${n(p[0])} ${n(p[1])}`).join('');
  return `M${n(points[0][0])} ${bottom}L${n(points[0][0])} ${n(points[0][1])}${line}L${n(points[points.length - 1][0])} ${bottom}Z`;
}

export const linear = (id, stops, vertical = true) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stopList(stops)}</linearGradient>`;
export const radial = (id, stops, extra = '') => `<radialGradient id="${id}" ${extra}>${stopList(stops)}</radialGradient>`;
const stopList = (stops) =>
  stops
    .map((s, i) => {
      const [color, offset = i / (stops.length - 1), opacity = 1] = Array.isArray(s) ? s : [s];
      return `<stop offset="${n(offset * 100)}%" stop-color="${color}"${opacity < 1 ? ` stop-opacity="${opacity}"` : ''}/>`;
    })
    .join('');

export const sparkle = (x, y, r, fill = '#fff', opacity = 1) =>
  `<path d="M${n(x)} ${n(y - r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)}Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)}Z" fill="${fill}" opacity="${opacity}"/>`;

/** Mélange deux couleurs hexadécimales. */
export function mix(a, b, t) {
  const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [x, y] = [parse(a), parse(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

export function save(file, body, { width = W, height = H } = {}) {
  const target = path.join(ASSETS, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${body}</svg>\n`);
}
