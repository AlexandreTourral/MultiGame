import type { BaseView, TableState } from '@district-noir/shared';

type NoticeProps = {
  table: TableState;
  view: BaseView;
  /** Consigne quand c'est à moi de jouer. */
  prompt: string;
};

/** Ce qui vient de se passer, et ce qu'on attend de moi. */
export function Notice({ table, view, prompt }: NoticeProps) {
  const mine = view.waitingFor.includes(table.myId);
  return (
    <div className={mine ? 'tg-notice tg-notice--mine' : 'tg-notice'}>
      <p key={view.notice.id} className="tg-notice__event" role="status">
        {view.notice.text}
      </p>
      {mine && <p className="tg-notice__prompt">{prompt}</p>}
    </div>
  );
}
