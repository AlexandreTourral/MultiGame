type LampSceneProps = {
  tone?: 'gold' | 'red' | 'grey';
  figures?: 1 | 2;
  flicker?: boolean;
};

const FIGURE =
  'M56 232C58 198 74 186 88 184L88 168C82 162 80 152 82 142L70 140C78 134 82 134 84 132C84 116 90 112 98 114C106 110 116 114 116 132C120 134 124 134 130 138L118 142C120 152 118 162 112 168L112 184C128 188 142 200 144 232L148 300L52 300Z';

/** La signature visuelle du jeu : une lampe suspendue et une ou deux silhouettes dans son faisceau. */
export function LampScene({ tone = 'gold', figures = 1, flicker = false }: LampSceneProps) {
  return (
    <svg className={`lamp lamp--${tone}`} viewBox="0 0 240 300" aria-hidden="true">
      <path className="lamp__cord" d="M120 -900V8" />
      <g className={flicker ? 'lamp__light lamp__light--flicker' : 'lamp__light'}>
        <path d="M120 28L238 300H2Z" opacity="0.24" />
        <path d="M120 28L186 300H54Z" opacity="0.3" />
      </g>
      <path className="lamp__shade" d="M96 28H144L132 4H108Z" />
      <ellipse className="lamp__bulb" cx="120" cy="28" rx="19" ry="5" />
      {figures === 1 ? (
        <path className="lamp__figure" d={FIGURE} transform="translate(35 45) scale(0.85)" />
      ) : (
        <>
          <path className="lamp__figure lamp__figure--second" d={FIGURE} transform="translate(88 75) scale(0.75)" />
          <path className="lamp__figure" d={FIGURE} transform="translate(2 66) scale(0.78)" />
        </>
      )}
    </svg>
  );
}
