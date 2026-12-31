import { PresagesCard } from './PresagesCard';
import './presages.css';

export function PresagesCover() {
  return (
    <div className="cover tg-cover tg-cover--presages" aria-hidden="true">
      {[8, 18, 34, 17].map((value) => (
        <PresagesCard key={value} value={value} />
      ))}
    </div>
  );
}
