import { useState } from 'react';
import type { PresagesAction, PresagesPending, PresagesStep, PresagesView } from '@district-noir/shared';
import { PRESAGES_LAW_VALUE, PRESAGES_ROUNDS_TO_WIN, presagesCard } from '@district-noir/shared';
import { CardFan } from '../../table/components/CardFan';
import { Notice } from '../../table/components/Notice';
import { ScoreSheet } from '../../table/components/ScoreSheet';
import { seatName } from '../../table/seats';
import type { BoardProps } from '../../table/types';
import { PresagesCard } from './PresagesCard';
import { PresagesCardSheet } from './PresagesCardSheet';
import { PresagesTable } from './PresagesTable';

const PROMPTS: Record<PresagesStep, string> = {
  PLAY: 'Choisis une carte à jouer.',
  FORCED: 'Tu dois jouer une carte tout de suite.',
  LAW: 'Que doivent jouer les suivants ?',
  TRADE_HANDS: 'Choisis une carte à donner, puis touche un joueur.',
  GIVE_BACK: 'Choisis la carte que tu donnes en échange.',
  SHOW: 'Touche un joueur pour voir une carte, ou choisis d’abord une des tiennes à lui montrer.',
  SHOW_BACK: 'Choisis la carte que tu montres.',
  TRADE_WITH_PLAYED: 'Choisis une carte de ta main, puis touche la carte posée à prendre.',
  SWAP_PLACES: 'Touche la carte à échanger avec La Jalousie.',
  TAKE_BACK: 'Touche le joueur qui doit reprendre sa carte.',
  PASS_ON: 'Touche le joueur devant qui poser Le Rêve, ou garde-le devant toi.',
  EXTRA_DISCARD: 'Choisis une carte de ta main à défausser aussi.',
};

/** Étapes qui se valident avec une carte seule, et le texte du bouton. */
const CONFIRM: Partial<Record<PresagesStep, string>> = {
  PLAY: 'Jouer',
  FORCED: 'Jouer',
  GIVE_BACK: 'Donner',
  SHOW_BACK: 'Montrer',
  EXTRA_DISCARD: 'Défausser',
};
const NEEDS_BOTH: PresagesStep[] = ['TRADE_HANDS', 'TRADE_WITH_PLAYED'];

function promptFor(pending: PresagesPending, selected: number | null): string {
  if (selected === null) return PROMPTS[pending.step];
  const { name } = presagesCard(selected);
  if (NEEDS_BOTH.includes(pending.step)) return `Touche le joueur avec qui échanger ${name}.`;
  if (pending.step === 'SHOW') return `Touche le joueur à qui montrer ${name}.`;
  return PROMPTS[pending.step];
}

export function PresagesBoard({ table, view, act }: BoardProps<PresagesView, PresagesAction>) {
  const [touched, setTouched] = useState<number | null>(null);
  const [inspected, setInspected] = useState<{ value: number; showEffect: boolean } | null>(null);
  const pending = view.pending?.byId === table.myId ? view.pending : null;
  const hand = [...view.hand].sort((a, b) => a - b);
  // La carte lue reste choisie tant qu'elle est dans la main
  const selected = touched !== null && hand.includes(touched) ? touched : null;
  const allowed = selected !== null && pending !== null && pending.cards.includes(selected);
  const confirm = pending && CONFIRM[pending.step];
  const selectable = pending && (!NEEDS_BOTH.includes(pending.step) || allowed) ? pending.targetIds : [];
  const me = view.players.find((p) => p.id === table.myId)!;
  const ranking = [...view.players].sort((a, b) => b.wins - a.wins || a.team - b.team);

  const send = (action: PresagesAction) => {
    act(action);
    setTouched(null);
  };
  const submit = () => {
    if (!pending || selected === null) return;
    if (pending.step === 'PLAY' || pending.step === 'FORCED') send({ type: 'PLAY', value: selected });
    else send({ type: 'CHOOSE', value: selected });
  };

  return (
    <>
      <PresagesTable
        table={table}
        view={view}
        selectable={selectable}
        onSelect={(targetId) => send({ type: 'CHOOSE', targetId, value: allowed ? selected : undefined })}
        onInspect={(value) => setInspected({ value, showEffect: false })}
      />

      {(view.law || view.shown) && (
        <div className="presages-notes">
          {view.law && (
            <span>
              La Loi : plus {view.law === 'LOWER' ? 'faible' : 'fort'} que {PRESAGES_LAW_VALUE}
            </span>
          )}
          {view.shown && (
            <button type="button" onClick={() => setInspected({ value: view.shown!.value, showEffect: false })}>
              {view.shown.toId === table.myId ? `${seatName(table, view.shown.byId)} t’a montré ` : `Tu as montré à ${seatName(table, view.shown.toId)} `}
              <b>
                {presagesCard(view.shown.value).name} ({view.shown.value})
              </b>
            </button>
          )}
        </div>
      )}

      <Notice table={table} view={view} prompt={pending ? promptFor(pending, selected) : ''} />

      <CardFan cards={hand.map((id) => ({ id }))}>
        {({ id }) => (
          <PresagesCard
            value={id}
            selected={selected === id}
            dimmed={pending !== null && pending.cards.length > 0 && !pending.cards.includes(id)}
            onClick={() => setTouched(selected === id ? null : id)}
          />
        )}
      </CardFan>

      <div className="presages-footer">
        {selected !== null ? (
          <button type="button" className="btn btn--secondary" onClick={() => setInspected({ value: selected, showEffect: true })}>
            Voir les effets
          </button>
        ) : (
          <p className="presages-hint">Touche une carte pour la choisir ou voir ses effets.</p>
        )}
        {confirm && (
          <button type="button" className="btn btn--primary" disabled={!allowed} onClick={submit}>
            {confirm}
          </button>
        )}
        {pending?.step === 'PASS_ON' && (
          <button type="button" className="btn btn--primary" onClick={() => send({ type: 'CHOOSE' })}>
            Le garder
          </button>
        )}
        {pending?.step === 'LAW' && (
          <span className="presages-law">
            <button type="button" className="btn btn--primary" onClick={() => send({ type: 'LAW', law: 'HIGHER' })}>
              Plus fort
            </button>
            <button type="button" className="btn btn--primary" onClick={() => send({ type: 'LAW', law: 'LOWER' })}>
              Plus faible
            </button>
          </span>
        )}
      </div>

      {inspected && <PresagesCardSheet value={inspected.value} showEffect={inspected.showEffect} onClose={() => setInspected(null)} />}

      {view.phase === 'ROUND_END' && (
        <ScoreSheet
          key={view.round}
          table={table}
          view={view}
          title={view.winnerIds.length === 0 ? `Fin de la manche ${view.round}` : 'Fin de la partie'}
          teams
          rows={ranking.map((p) => ({
            id: p.id,
            total: `${p.wins} / ${PRESAGES_ROUNDS_TO_WIN}`,
            detail: `${p.team === me.team ? 'Ton équipe' : 'Adversaire'} · ${p.cardCount} carte${p.cardCount > 1 ? 's' : ''} en main`,
          }))}
          onNextRound={() => act({ type: 'NEXT_ROUND' })}
        />
      )}
    </>
  );
}
