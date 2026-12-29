import { RAIL_MAP_SIZE } from '@district-noir/shared';
import { EUROPE_LAND } from './europeLand';

const { width, height } = RAIL_MAP_SIZE;
/** Halos clairs le long des côtes, du plus large au plus fin. */
const SHORES = [
  { size: 44, opacity: 0.1 },
  { size: 26, opacity: 0.14 },
  { size: 12, opacity: 0.22 },
];
const SEAS = [
  { name: 'Océan Atlantique', x: 165, y: 600 },
  { name: 'Mer du Nord', x: 545, y: 262 },
  { name: 'Mer Méditerranée', x: 560, y: 1000 },
  { name: 'Mer Noire', x: 1405, y: 640 },
];
const COMPASS_POINT = 'M0 -78L13 -13L0 0L-13 -13Z';

/** Fond de carte à l'ancienne : mers, côtes et rose des vents. */
export function EuropeBackdrop() {
  return (
    <g aria-hidden="true">
      <defs>
        <radialGradient id="rail-sea" cx="45%" cy="50%" r="75%">
          <stop offset="0" stopColor="#7dbac6" />
          <stop offset="1" stopColor="#3b7c93" />
        </radialGradient>
        <linearGradient id="rail-land" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#dfe6c8" />
          <stop offset="0.5" stopColor="#f3e8cb" />
          <stop offset="1" stopColor="#ecd3a0" />
        </linearGradient>
      </defs>
      <rect width={width} height={height} fill="url(#rail-sea)" />
      <path
        className="rail-map__grid"
        d={[200, 450, 700, 950]
          .map((y) => `M0 ${y - 70}Q${width / 2} ${y + 70} ${width} ${y - 70}`)
          .concat([-2, -1, 0, 1, 2].map((i) => `M${width / 2 + i * 260} 0L${width / 2 + i * 380} ${height}`))
          .join('')}
      />
      {SHORES.map(({ size, opacity }) => (
        <path key={size} className="rail-map__shore" d={EUROPE_LAND} strokeWidth={size} opacity={opacity} />
      ))}
      <path className="rail-map__land" d={EUROPE_LAND} />
      {SEAS.map(({ name, x, y }) => (
        <text key={name} className="rail-map__sea" x={x} y={y}>
          {name}
        </text>
      ))}
      <g className="rail-map__compass" transform="translate(130 150)">
        <circle r="50" fillOpacity="0.15" />
        {[45, 135, 225, 315].map((angle) => (
          <path key={angle} d={COMPASS_POINT} transform={`rotate(${angle}) scale(0.62)`} fill="#d9b96c" />
        ))}
        {[0, 90, 180, 270].map((angle) => (
          <path key={angle} d={COMPASS_POINT} transform={`rotate(${angle})`} fill={angle === 0 ? '#c8443a' : undefined} />
        ))}
      </g>
    </g>
  );
}
