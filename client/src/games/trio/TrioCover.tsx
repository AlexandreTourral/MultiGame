import { TrioCard } from './TrioCard';
import './trio.css';

export function TrioCover() {
  return (
    <div className="cover tg-cover tg-cover--trio" aria-hidden="true">
      {[12, 9, 5, 7].map((value) => (
        <TrioCard key={value} value={value} />
      ))}
    </div>
  );
}
