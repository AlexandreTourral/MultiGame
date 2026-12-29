import type { MomoAction, MomoView } from '@district-noir/shared';
import { MOMO_ROUNDS_TO_WIN } from '@district-noir/shared';
import { Notice } from '../../table/components/Notice';
import { PlayerStrip } from '../../table/components/PlayerStrip';
import { ScoreSheet } from '../../table/components/ScoreSheet';
import { fromMySeat, seatName } from '../../table/seats';
import type { BoardProps } from '../../table/types';
import { MomoCardFace } from './MomoCardFace';
import { WordForm } from './WordForm';

/** Durée de recherche d'un tour, pour que la barre raccourcisse d'un coup au premier mot trouvé. */
const SEARCH_MS = 45_000;

/** Contraintes résumées une fois les inversions appliquées. */
function Constraints({ view }: { view: MomoView }) {
  const { required, forbidden, themes } = view;
  return (
    <p className="momo-constraints">
      {required.length > 0 && (
        <span className="momo-constraints__with">
          Avec <b>{required.join(' ')}</b>
        </span>
      )}
      {forbidden.length > 0 && (
        <span className="momo-constraints__without">
          Sans <b>{forbidden.join(' ')}</b>
        </span>
      )}
      {themes.length > 0 && (
        <span className="momo-constraints__theme">
          Thème <b>{themes.join(' ou ')}</b>
        </span>
      )}
      {required.length + forbidden.length + themes.length === 0 && <span>N’importe quel mot !</span>}
    </p>
  );
}

function promptFor(view: MomoView): string {
  if (view.phase === 'GIVE') return 'Touche le joueur qui ramasse les cartes.';
  return view.wordsNeeded === 2 ? 'Trouve deux mots avant l’autre.' : 'Vite, un mot !';
}

export function MomoBoard({ table, view, act }: BoardProps<MomoView, MomoAction>) {
  const players = fromMySeat(view.players, table.myId);
  const me = players[0];
  const { result } = view;
  const giving = view.phase === 'GIVE' && view.giverId === me.id;
  const ranking = [...view.players].sort((a, b) => b.roundsWon - a.roundsWon || a.collected - b.collected);

  return (
    <>
      <PlayerStrip
        table={table}
        players={players}
        activeIds={view.waitingFor}
        selectable={giving ? players.slice(1).map((p) => p.id) : []}
        onSelect={(targetId) => act({ type: 'GIVE', targetId })}
        className="momo-players"
      >
        {(player) => (
          <>
            <span className="momo-word">{player.words.join(', ') || '…'}</span>
            <span className="tg-player__info">
              {player.collected} carte{player.collected > 1 ? 's' : ''}
              {result?.taken[player.id] ? <b className="momo-taken"> +{result.taken[player.id]}</b> : null}
              {player.roundsWon > 0 && ` · ${player.roundsWon} manche${player.roundsWon > 1 ? 's' : ''}`}
            </span>
          </>
        )}
      </PlayerStrip>

      <section className="tg-center momo-center">
        <div className="momo-cards" key={`${view.round}-${view.turn}`}>
          {view.cards.map((card, i) => (
            <MomoCardFace key={i} card={card} />
          ))}
        </div>
        <Constraints view={view} />
        {view.pot > 0 && <p className="tg-player__info">{view.pot} cartes en attente pour le prochain perdant</p>}
      </section>

      {view.remainingMs !== null && (
        <div className="momo-timer" key={view.notice.id} aria-hidden="true">
          <span
            style={{
              animationDuration: `${view.remainingMs}ms`,
              width: view.phase === 'SEARCH' ? `${Math.min(100, (view.remainingMs / SEARCH_MS) * 100)}%` : '100%',
            }}
          />
        </div>
      )}

      {view.phase === 'REVEAL' && result ? (
        <div className="momo-result">
          <p className="momo-result__reason">{result.reason}</p>
          {result.fault && (
            <p>
              « {result.fault.word} » : {result.fault.why}.
            </p>
          )}
          {result.contestable && (
            <div className="momo-contest">
              <p>Un mot hors thème ? Conteste-le.</p>
              {players.slice(1).map((p) =>
                p.words.length === 0 ? null : (
                  <button
                    key={p.id}
                    type="button"
                    className="btn btn--secondary"
                    disabled={result.contests[p.id]?.includes(me.id)}
                    onClick={() => act({ type: 'CONTEST', targetId: p.id })}
                  >
                    {p.words.join(', ')} ({seatName(table, p.id)})
                  </button>
                ),
              )}
            </div>
          )}
          {!result.contestable && (
            <button type="button" className="btn btn--primary" onClick={() => act({ type: 'NEXT_TURN' })}>
              Continuer
            </button>
          )}
        </div>
      ) : (
        <>
          <Notice table={table} view={view} prompt={promptFor(view)} />
          {view.phase === 'SEARCH' && (
            <WordForm
              key={`${view.round}-${view.turn}`}
              disabled={me.words.length >= view.wordsNeeded}
              onSubmit={(word) => act({ type: 'WORD', word })}
            />
          )}
        </>
      )}

      {view.phase === 'ROUND_END' && (
        <ScoreSheet
          key={view.round}
          table={table}
          view={view}
          title={`Fin de la manche ${view.round}`}
          rows={ranking.map((p) => ({
            id: p.id,
            gain: view.roundWinnerIds.includes(p.id) ? '+1' : undefined,
            total: `${p.roundsWon} / ${MOMO_ROUNDS_TO_WIN}`,
            detail: `${p.collected} cartes ramassées`,
          }))}
          onNextRound={() => act({ type: 'NEXT_ROUND' })}
        />
      )}
    </>
  );
}
