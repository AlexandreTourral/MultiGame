import { CardFrame } from '../../table/components/CardFrame';
import { artByName } from '../cardArt';

const ART = artByName(import.meta.glob<string>('../../assets/skyjo/*.svg', { eager: true, query: '?no-inline', import: 'default' }));

type SkyjoCardProps = {
  /** `null` : face cachée. */
  value: number | null;
  onClick?: () => void;
  label?: string;
};

export function SkyjoCard({ value, onClick, label }: SkyjoCardProps) {
  return (
    <CardFrame
      className={onClick ? 'skyjo-card skyjo-card--playable' : 'skyjo-card'}
      label={label ?? (value === null ? 'Carte cachée' : `Carte ${value}`)}
      onClick={onClick}
    >
      <span className={value === null ? 'skyjo-card__inner' : 'skyjo-card__inner skyjo-card__inner--up'}>
        <span className="skyjo-card__back">
          <img className="tg-card__art" src={ART.dos} alt="" draggable={false} />
        </span>
        <span className="skyjo-card__front">
          {value !== null && (
            <>
              <img className="tg-card__art" src={ART[value]} alt="" draggable={false} />
              <b className={value >= 9 ? 'skyjo-card__value skyjo-card__value--hot' : 'skyjo-card__value'}>{value}</b>
            </>
          )}
        </span>
      </span>
    </CardFrame>
  );
}
