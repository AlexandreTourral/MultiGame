import skyline from '../../assets/cards/ville.svg';
import { LampScene } from '../../components/LampScene';

/** Affiche du jeu dans la bibliothèque. */
export function DistrictNoirCover() {
  return (
    <div className="cover" aria-hidden="true">
      <img src={skyline} alt="" />
      <LampScene />
    </div>
  );
}
