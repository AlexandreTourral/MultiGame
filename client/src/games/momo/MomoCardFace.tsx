import type { MomoCard } from '@district-noir/shared';
import { CardFrame } from '../../table/components/CardFrame';
import { artByName } from '../cardArt';

const ART = artByName(import.meta.glob<string>('../../assets/momo/*.svg', { eager: true, query: '?no-inline', import: 'default' }));
const THEME_ART = artByName(import.meta.glob<string>('../../assets/momo/themes/*.svg', { eager: true, query: '?no-inline', import: 'default' }));

/** « Fruit ou légume » → « fruit-ou-legume », le nom du dessin. */
const themeArt = (theme: string) =>
  THEME_ART[theme.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll(' ', '-')];

export function MomoCardFace({ card }: { card: MomoCard }) {
  switch (card.kind) {
    case 'required':
      return (
        <CardFrame className="momo-card momo-card--required" label={`${card.letter} obligatoire`} art={ART.obligatoire}>
          <b>{card.letter}</b>
        </CardFrame>
      );
    case 'forbidden':
      return (
        <CardFrame className="momo-card momo-card--forbidden" label={`${card.letter} interdit`} art={ART.interdit}>
          <b>{card.letter}</b>
        </CardFrame>
      );
    case 'theme':
      return (
        <CardFrame className="momo-card momo-card--theme" label={`Thème : ${card.themes.join(' ou ')}`} art={ART.theme}>
          <span className="momo-card__icons">
            {card.themes.map((theme) => (
              <img key={theme} src={themeArt(theme)} alt="" />
            ))}
          </span>
          <i>{card.themes.join(' ou ')}</i>
        </CardFrame>
      );
    case 'inversion':
      return (
        <CardFrame className="momo-card" label="Inversion" art={ART.inversion}>
          <i>Inversion</i>
        </CardFrame>
      );
    case 'flash':
      return (
        <CardFrame className="momo-card" label="Flash" art={ART.flash}>
          <i>Flash</i>
        </CardFrame>
      );
  }
}
