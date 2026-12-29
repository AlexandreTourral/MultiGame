import { SkyjoCard } from './SkyjoCard';
import './skyjo.css';

export function SkyjoCover() {
  return (
    <div className="cover tg-cover tg-cover--skyjo" aria-hidden="true">
      {[12, -2, 7, 0].map((value) => (
        <SkyjoCard key={value} value={value} />
      ))}
    </div>
  );
}
