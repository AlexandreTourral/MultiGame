import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import type { PublicPlayerState } from '@district-noir/shared';
import { SOUTIEN_LABELS } from '@district-noir/shared';
import { SOUTIEN_ORDER } from '../game/cards';
import { summarizeHarvest } from '../game/score';
import { useCountUp } from '../hooks/useCountUp';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { LampScene } from './LampScene';
import { ScoreTable } from './ScoreTable';

type Outcome = 'win' | 'lose' | 'tie';

type PointsResultProps = {
  me: PublicPlayerState;
  opponent: PublicPlayerState;
  outcome: Outcome;
  /** Boutons de fin de partie, cachés jusqu'au verdict pour que personne ne relance avant. */
  children: ReactNode;
};

const ROW_STEP_MS = 500;
/** Les 8 lignes du tableau, puis un temps d'arrêt sur les totaux avant le verdict. */
const VERDICT_DELAY_MS = 8 * ROW_STEP_MS + 900;

const TITLES = { win: 'Victoire', lose: 'Défaite', tie: 'Égalité' };
const TONES = { win: 'gold', lose: 'red', tie: 'grey' } as const;

/** Fin de partie aux points : le décompte d'abord, le verdict ensuite. */
export function PointsResult({ me, opponent, outcome, children }: PointsResultProps) {
  const counted = useVerdict();
  const verdict = counted ? outcome : null;

  return (
    <div className={`gameover gameover--${verdict ?? 'counting'}`}>
      <div className="gameover__intro" role="status">
        <h1 key={verdict} className="title">
          {verdict ? TITLES[verdict] : 'Verdict'}
        </h1>
        <p key={`${verdict}-text`}>{verdict ? explainResult(verdict, me, opponent) : 'À qui revient la ville ?'}</p>
      </div>
      <div className="gameover__scene">
        <LampScene
          tone={verdict ? TONES[verdict] : 'grey'}
          figures={verdict === 'win' || verdict === 'lose' ? 1 : 2}
          flicker={!verdict}
        />
      </div>
      <div className="gameover__panel">
        <div className="gameover__totals">
          <FinalTotal player={me} rival={opponent} isWinner={verdict === 'win'} />
          <FinalTotal player={opponent} rival={me} isWinner={verdict === 'lose'} />
        </div>
        <ScoreTable mine={me.collected} theirs={opponent.collected} myName={me.name} theirName={opponent.name} rowStepMs={ROW_STEP_MS} />
        {children}
      </div>
    </div>
  );
}

/** Passe à `true` quand le décompte est terminé, tout de suite si les animations sont réduites. */
function useVerdict(): boolean {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [elapsed, setElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setElapsed(true), VERDICT_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return elapsed || reducedMotion;
}

function explainResult(outcome: Outcome, me: PublicPlayerState, opponent: PublicPlayerState): string {
  if (outcome === 'tie') return 'Aucune majorité ne départage la partie.';
  if (me.score === opponent.score) {
    const mine = summarizeHarvest(me.collected, opponent.collected);
    const theirs = summarizeHarvest(opponent.collected, me.collected);
    const decisive = [...SOUTIEN_ORDER].reverse().find((t) => mine.soutiens[t].count !== theirs.soutiens[t].count);
    if (decisive) return `Égalité aux points, la majorité de ${SOUTIEN_LABELS[decisive]}s départage.`;
  }
  return outcome === 'win' ? 'La ville est à toi.' : `La ville est à ${opponent.name}.`;
}

/** Le total grimpe au rythme des lignes du tableau et finit sur le score du serveur. */
function FinalTotal({ player, rival, isWinner }: { player: PublicPlayerState; rival: PublicPlayerState; isWinner: boolean }) {
  const { soutiens, serie, alliance, trahison } = summarizeHarvest(player.collected, rival.collected);
  const gains = [...SOUTIEN_ORDER.map((t) => soutiens[t].points), serie, alliance.points, trahison.points];
  const steps = gains.map((_, i) => gains.slice(0, i + 1).reduce((sum, g) => sum + g, 0));
  const total = useCountUp([0, ...steps.slice(0, -1), player.score], ROW_STEP_MS);

  return (
    <div className={isWinner ? 'final-total final-total--winner' : 'final-total'}>
      <span>{player.name}</span>
      <strong aria-label={`${player.score} points`}>{total}</strong>
    </div>
  );
}
