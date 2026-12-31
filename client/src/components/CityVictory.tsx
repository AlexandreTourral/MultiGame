import type { CSSProperties, ReactNode } from 'react';
import darkCity from '../assets/cards/ville-eteinte.svg';
import { REFLECTIONS, WINDOWS } from '../game/cityLights';
import { GameCard } from './GameCard';

type CityVictoryProps = {
  /** Nom de l'adversaire s'il a gagné, `null` si c'est moi. */
  winnerName: string | null;
  /** Boutons de fin de partie. */
  children: ReactNode;
};

/** Les fenêtres s'allument par petits groupes éparpillés dans toute la ville. */
const LIGHT_GROUPS = Array.from({ length: 9 }, (_, group) => WINDOWS.filter((_, i) => (i * 5 + Math.floor(i / 9)) % 9 === group));
const CLOCK_STEP = LIGHT_GROUPS.length;

const step = (index: number) => ({ '--step': index }) as CSSProperties;

/** Victoire par les 3 quartiers : les cartes claquent l'une contre l'autre, puis la ville reformée s'allume. */
export function CityVictory({ winnerName, children }: CityVictoryProps) {
  const title = winnerName === null ? 'Victoire' : `${winnerName} a gagné`;

  return (
    <div className="city-victory">
      <div className="city__sky" />
      <div className="city__shake">
        <div className="city">
          <div className="city__beam city__beam--left" />
          <div className="city__beam city__beam--right" />
          <div className="city__moon" />
          <h1 className="title city__title" style={{ '--chars': title.length } as CSSProperties}>
            {title}
          </h1>
          <div className="city__water" />
          <img className="city__skyline city__skyline--left" src={darkCity} alt="" />
          <img className="city__skyline city__skyline--right" src={darkCity} alt="" />
          <img className="city__skyline" src={darkCity} alt="" />
          <svg className="city__lights" viewBox="0 0 600 300" aria-hidden="true">
            {LIGHT_GROUPS.map((windows, group) => (
              <g key={group} style={step(group)}>
                {windows.map(([x, y]) => (
                  <rect key={`${x}-${y}`} x={x} y={y} width="6" height="9" />
                ))}
              </g>
            ))}
            <g style={step(CLOCK_STEP)}>
              <circle cx="500" cy="98" r="15" />
              <path d="M500 98L500 88M500 98L507 102" />
            </g>
            <g style={step(CLOCK_STEP + 1)}>
              {REFLECTIONS.map(([x, y, width]) => (
                <rect key={`${x}-${y}`} x={x} y={y} width={width} height="3.5" rx="1.7" opacity="0.8" />
              ))}
            </g>
          </svg>
        </div>

        <div className="city__cards" aria-hidden="true">
          {([1, 2, 3] as const).map((variant) => (
            <div key={variant} className="city__flight">
              <GameCard card={{ id: `quartier-${variant}`, type: 'VILLE', variant }} />
            </div>
          ))}
          <Spark />
          <Spark />
        </div>
      </div>

      <div className="city__footer">
        <p>
          {winnerName === null ? 'Tu as réuni les 3 quartiers.' : `${winnerName} a réuni les 3 quartiers.`}{' '}
          <span>{winnerName === null ? 'La ville t’appartient.' : 'La ville lui appartient.'}</span>
        </p>
        {children}
      </div>
    </div>
  );
}

/** L'éclat qui jaillit de la jointure quand deux cartes se collent. */
function Spark() {
  return (
    <svg className="city__spark" viewBox="-60 -110 120 220">
      <path d="M0 -92V92" />
      <path d="M14 -80L46 -92M-10 -72L-32 -84M10 -45L34 -52M-14 -37L-46 -44M14 -8L46 -10M-10 0L-32 -2M10 30L34 33M-14 38L-46 41M14 66L46 74M-10 74L-32 82" />
    </svg>
  );
}
