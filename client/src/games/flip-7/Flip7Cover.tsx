import { NumberCard } from './Flip7Card';
import './flip7.css';

export function Flip7Cover() {
  return (
    <div className="cover tg-cover tg-cover--flip7" aria-hidden="true">
      {[3, 11, 5, 7].map((value) => (
        <NumberCard key={value} value={value} />
      ))}
    </div>
  );
}
