import { useEffect, useState } from 'react';
import type { PublicGameState } from '@district-noir/shared';
import { CAMP_LABELS } from '../game/camps';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { CampToken } from './CampToken';

/** Durée des animations coin-white et coin-black (coin.css). */
const TOSS_MS = 3200;
const RESULT_MS = 2000;
/** Tranches empilées qui donnent son épaisseur au jeton quand il est vu par le côté. */
const EDGE_LAYERS = [-4, -2, 0, 2, 4];

type CoinTossProps = { state: PublicGameState; playerId: string; onDone: () => void };

/** Le lancer du jeton CAMP. Le serveur a déjà tiré le résultat, l'animation y mène. */
export function CoinToss({ state, playerId, onDone }: CoinTossProps) {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [timeUp, setTimeUp] = useState(false);
  const landed = timeUp || reducedMotion;

  useEffect(() => {
    const timer = landed ? setTimeout(onDone, RESULT_MS) : setTimeout(() => setTimeUp(true), TOSS_MS);
    return () => clearTimeout(timer);
  }, [landed, onDone]);

  const me = state.players.find((p) => p.id === playerId);
  const opponent = state.players.find((p) => p.id !== playerId);
  if (!me || !opponent) return null;
  const starter = state.roundStarterId === playerId ? me : opponent;

  return (
    <main className={`toss toss--${state.tossResult.toLowerCase()}${landed ? ' toss--landed' : ''}`}>
      <div className="toss__headline" role="status">
        <h1 className="title">{landed ? `${CAMP_LABELS[state.tossResult]} !` : 'Qui commence ?'}</h1>
        <p>{landed ? (starter === me ? 'Tu commences la partie' : `${starter.name} commence la partie`) : 'Le jeton est lancé'}</p>
      </div>
      <div className="toss__stage" aria-hidden="true">
        <div className="toss__shadow" />
        <div className="toss__flight">
          <div className="toss__coin">
            {EDGE_LAYERS.map((z) => (
              <span key={z} className="toss__edge" style={{ transform: `translateZ(${z}px)` }} />
            ))}
            <span className="toss__face">
              <CampToken camp="BLANC" />
            </span>
            <span className="toss__face toss__face--back">
              <CampToken camp="NOIR" />
            </span>
          </div>
        </div>
      </div>
      <ul className="toss__players">
        {[me, opponent].map((player) => (
          <li key={player.id} className={landed && player !== starter ? 'toss__player toss__player--out' : 'toss__player'}>
            <CampToken camp={player.camp} />
            <span>
              <strong>{player === me ? 'Toi' : player.name}</strong>
              {CAMP_LABELS[player.camp]}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
