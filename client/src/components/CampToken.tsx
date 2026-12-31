import type { Camp } from '@district-noir/shared';
import { CAMP_LABELS } from '../game/camps';

/** Une face du jeton CAMP : le même individu masqué, en blanc ou en noir. La taille vient du conteneur. */
export function CampToken({ camp }: { camp: Camp }) {
  return (
    <svg className={`camp-token camp-token--${camp.toLowerCase()}`} viewBox="0 0 100 100" role="img" aria-label={`Jeton ${CAMP_LABELS[camp]}`}>
      <circle className="camp-token__rim" cx="50" cy="50" r="50" />
      <circle className="camp-token__field" cx="50" cy="50" r="44" />
      <circle className="camp-token__ring" cx="50" cy="50" r="40.5" />
      <g className="camp-token__figure">
        <path d="M34 36C34 24 37 17 43 18C46 18.5 48 20 50 20C52 20 54 18.5 57 18C63 17 66 24 66 36Z" />
        <path d="M20 39C30 34 70 34 80 39C74 45 26 45 20 39Z" />
        <path d="M35 46H65V54C65 64 57 71 50 71C43 71 35 64 35 54Z" />
        <path d="M18.5 80C21 71 31 68 38 66L50 82L62 66C69 68 79 71 81.5 80C74 87 63 91 50 91C37 91 26 87 18.5 80Z" />
      </g>
      <g className="camp-token__cut">
        <path d="M35 47.5C42 46 47 48 50 50C53 48 58 46 65 47.5V52C64 58 54 59 50 54C46 59 36 58 35 52Z" />
        <path d="M34.5 31.5H65.5V35H34.5Z" />
      </g>
      <g className="camp-token__figure">
        <path d="M39 52C41 50 45 50.5 46.5 53C44 55 41 54.5 39 52Z" />
        <path d="M61 52C59 50 55 50.5 53.5 53C56 55 59 54.5 61 52Z" />
      </g>
    </svg>
  );
}
