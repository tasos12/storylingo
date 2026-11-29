import type { StickerId } from '../../shared/stickers';
import { StickerShape } from './stickers';
import {
  FRONT_SIZE,
  SIDE_SIZE,
  SLOTS,
  SUITCASE_BOX,
  visibleStickers,
} from './suitcaseSlots';

export type Mood = 'idle' | 'happy' | 'oops' | 'cheer' | 'sleepy';

type Props = {
  mood?: Mood;
  size?: number;
  stickers?: readonly StickerId[];
  /** Change this to replay the mood animation (e.g. once per answer). */
  beat?: number | string;
  /** Sticker that just arrived; it slaps on with an animation. */
  fresh?: StickerId | null;
  /** Slap the fresh sticker on at once (it just flew in) instead of after a beat. */
  slapNow?: boolean;
  label?: string;
  className?: string;
};

const Eyes = ({ mood }: { mood: Mood }) => {
  if (mood === 'happy' || mood === 'cheer') {
    return (
      <g fill="none" stroke="#23201c" strokeWidth="3" strokeLinecap="round">
        <path d="M45 54q4-6 8 0" />
        <path d="M63 54q4-6 8 0" />
      </g>
    );
  }
  if (mood === 'sleepy') {
    return (
      <g fill="none" stroke="#23201c" strokeWidth="2.6" strokeLinecap="round">
        <path d="M45 52q4 4 8 0" />
        <path d="M63 52q4 4 8 0" />
      </g>
    );
  }
  const r = mood === 'oops' ? 4.6 : 4;
  return (
    <g>
      <circle cx="49" cy="52" r={r} fill="#23201c" />
      <circle cx="67" cy="52" r={r} fill="#23201c" />
      <circle cx="50.4" cy="50.6" r="1.3" fill="#fffaf2" />
      <circle cx="68.4" cy="50.6" r="1.3" fill="#fffaf2" />
    </g>
  );
};

const Mouth = ({ mood }: { mood: Mood }) => {
  switch (mood) {
    case 'happy':
    case 'cheer':
      return (
        <g>
          <path d="M51 61q7 9 14 0Z" fill="#23201c" />
          <path d="M55 64.5q3 2 6 0" fill="#e0715b" />
        </g>
      );
    case 'oops':
      return <ellipse cx="58" cy="64" rx="3" ry="3.6" fill="#23201c" />;
    case 'sleepy':
      return (
        <path
          d="M55 63h6"
          stroke="#23201c"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      );
    default:
      return (
        <path
          d="M53 62q5 4.5 10 0"
          fill="none"
          stroke="#23201c"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      );
  }
};

/**
 * Valise, the suitcase that travels with Mia. Low-poly faceted body drawn in
 * SVG; moods are CSS animations (see `.mascot-*` in index.css).
 */
export const Suitcase = ({
  mood = 'idle',
  size = 96,
  stickers = [],
  beat,
  fresh = null,
  slapNow = false,
  label,
  className = '',
}: Props) => {
  const shown = visibleStickers(stickers, fresh);
  return (
    <svg
      width={size}
      height={(size * SUITCASE_BOX.height) / SUITCASE_BOX.width}
      viewBox={`0 0 ${SUITCASE_BOX.width} ${SUITCASE_BOX.height}`}
      role="img"
      aria-label={label ?? 'Valise the suitcase'}
      className={`overflow-visible ${className}`}
    >
      <ellipse
        cx="62"
        cy="104"
        rx="42"
        ry="5"
        fill="currentColor"
        opacity="0.12"
      />
      <g key={`${mood}-${beat ?? ''}`} className={`mascot mascot-${mood}`}>
        {/* handle */}
        <path
          d="M46 21v-7q0-5 5-5h18q5 0 5 5v7"
          fill="none"
          stroke="#5e3718"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        {/* top face */}
        <path d="M17 24 27 17h81l-10 7Z" fill="#e3a96c" />
        {/* side face */}
        <path d="M98 24l10-7v72l-10 7Z" fill="#9c602d" />
        {/* front face, split into facets for the low-poly look */}
        <path d="M17 24h81v72H17Z" fill="#cf8c4d" />
        <path d="M17 24h44L17 62Z" fill="#d99a5c" />
        <path d="M98 24 72 96h26Z" fill="#c07e41" />
        <path d="M17 96l26-20 22 20Z" fill="#c38243" />
        {/* straps and buckles */}
        <path d="M33 24h7v72h-7ZM76 24h7v72h-7Z" fill="#7b4a22" />
        <path d="M31.5 70h10v7h-10ZM74.5 70h10v7h-10Z" fill="#e8b84a" />
        <path d="M34 72h5v3h-5ZM77 72h5v3h-5Z" fill="#7b4a22" />
        {/* brass corners */}
        <path
          d="M17 24h7l-7 6ZM98 24h-7l7 6ZM17 96h7l-7-6ZM98 96h-7l7-6Z"
          fill="#e8c77a"
        />

        {shown.map((id, i) => {
          const slot = SLOTS[i];
          if (!slot) return null;
          const [x, y, r] = slot;
          const side = x > 100;
          return (
            <g
              key={id}
              className={
                id === fresh
                  ? `sticker-slap${slapNow ? ' sticker-slap-now' : ''}`
                  : undefined
              }
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              <StickerShape
                id={id}
                x={x}
                y={y}
                size={side ? SIDE_SIZE : FRONT_SIZE}
                rotate={r}
              />
            </g>
          );
        })}

        {/* face */}
        <circle cx="43" cy="61" r="3.6" fill="#f08f74" opacity="0.55" />
        <circle cx="73" cy="61" r="3.6" fill="#f08f74" opacity="0.55" />
        <Eyes mood={mood} />
        <Mouth mood={mood} />
        {mood === 'oops' && (
          <path d="M80 40q3 5 0 7q-3-2 0-7Z" fill="#7fb6e6" />
        )}
        {mood === 'cheer' && (
          <g fill="#e8b84a">
            <path d="M8 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
            <path d="M112 6l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5Z" />
          </g>
        )}
      </g>
      {mood === 'sleepy' && (
        <text
          x="104"
          y="12"
          className="mascot-zz"
          fill="currentColor"
          fontFamily="var(--font-serif)"
          fontSize="13"
          fontWeight="600"
          opacity="0.6"
        >
          z
        </text>
      )}
    </svg>
  );
};
