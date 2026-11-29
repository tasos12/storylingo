import type { ReactNode } from 'react';
import type { StickerId } from '../../shared/stickers';

/**
 * Sticker art, drawn in a 24×24 box. Each sits on a white die-cut backing
 * so it reads as a physical sticker on the suitcase.
 */
const ART: Record<StickerId, ReactNode> = {
  ticket: (
    <>
      <path d="M2 7h20v3a2 2 0 0 0 0 4v3H2v-3a2 2 0 0 0 0-4Z" fill="#b5532a" />
      <path
        d="M8 7v10"
        stroke="#fffaf2"
        strokeWidth="1"
        strokeDasharray="1.5 1.5"
      />
      <path
        d="M11 10.5h7M11 13.5h5"
        stroke="#fffaf2"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </>
  ),
  key: (
    <>
      <circle cx="12" cy="12" r="10" fill="#2f4ba8" />
      <circle
        cx="8.5"
        cy="12"
        r="3"
        fill="none"
        stroke="#e8b84a"
        strokeWidth="2"
      />
      <path
        d="M11.5 12h7.5M17 12v2.5M19 12v2"
        stroke="#e8b84a"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  ),
  letter: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="1.5" fill="#f3e3c3" />
      <path
        d="M2.5 6 12 13l9.5-7"
        fill="none"
        stroke="#b9a27c"
        strokeWidth="1.2"
      />
      <circle cx="12" cy="13" r="2.6" fill="#a8365a" />
    </>
  ),
  anchor: (
    <>
      <circle cx="12" cy="12" r="10" fill="#23725a" />
      <path
        d="M12 6.5v11M9 9h6M7 14a5 5 0 0 0 10 0"
        fill="none"
        stroke="#fffaf2"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle
        cx="12"
        cy="6"
        r="1.4"
        fill="none"
        stroke="#fffaf2"
        strokeWidth="1.4"
      />
    </>
  ),
  lighthouse: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" fill="#2b3f66" />
      <path d="M10 19l.8-10h2.4l.8 10Z" fill="#fffaf2" />
      <path d="M10.4 13.5h3.2" stroke="#b5532a" strokeWidth="1.6" />
      <path d="M9.5 8h5l-1-2h-3Z" fill="#e8b84a" />
      <path d="M14.5 7 20 5M14.5 7.5 20 9.5" stroke="#e8b84a" strokeWidth="1" />
    </>
  ),
  shell: (
    <>
      <circle cx="12" cy="12" r="10" fill="#f1c7b5" />
      <path d="M5.5 15.5C6 9 9 6.5 12 6.5s6 2.5 6.5 9Z" fill="#fffaf2" />
      <path
        d="M12 7v8.5M9 8.5l1.5 7M15 8.5l-1.5 7"
        stroke="#d58f73"
        strokeWidth="1"
      />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="10" fill="#e8b84a" />
      <circle cx="12" cy="12" r="7" fill="#fffaf2" />
      <path d="M12 6.5 14 12h-4Z" fill="#b5532a" />
      <path d="M12 17.5 10 12h4Z" fill="#23201c" />
    </>
  ),
  radio: (
    <>
      <rect x="3" y="7" width="18" height="12" rx="2" fill="#7a5a3a" />
      <circle cx="9" cy="13" r="3" fill="#e2d6c3" />
      <path d="M14 11h4M14 13h4M14 15h4" stroke="#e2d6c3" strokeWidth="1" />
      <path
        d="M8 7 15 3"
        stroke="#23201c"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </>
  ),
  bread: (
    <>
      <path d="M3 13c0-5 4-8 9-8s9 3 9 8v5H3Z" fill="#d9a05b" />
      <path
        d="M7 10l2 3M11 9l2 3M15 9l2 3"
        stroke="#8a5527"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </>
  ),
  paw: (
    <>
      <circle cx="12" cy="12" r="10" fill="#f3e3c3" />
      <ellipse cx="12" cy="15" rx="4" ry="3.2" fill="#6b4a2f" />
      <circle cx="7.6" cy="10.4" r="1.6" fill="#6b4a2f" />
      <circle cx="10.4" cy="8" r="1.6" fill="#6b4a2f" />
      <circle cx="13.6" cy="8" r="1.6" fill="#6b4a2f" />
      <circle cx="16.4" cy="10.4" r="1.6" fill="#6b4a2f" />
    </>
  ),
  leaf: (
    <>
      <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16Z" fill="#5f8f5a" />
      <path
        d="M5 19 16 8"
        stroke="#d6eadf"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </>
  ),
  scroll: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="1.5" fill="#f3e3c3" />
      <path
        d="M8 8h8M8 11h8M8 14h5"
        stroke="#9c6a3f"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M13 17l3 2"
        stroke="#a8365a"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </>
  ),
  lamp: (
    <>
      <circle cx="12" cy="12" r="10" fill="#2b3f66" />
      <path d="M8 13h8l-2-6h-4Z" fill="#ffd78a" />
      <path
        d="M12 13v4M9 18h6"
        stroke="#e2d6c3"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </>
  ),
  bell: (
    <>
      <circle cx="12" cy="12" r="10" fill="#b03a2e" />
      <path d="M8 15c0-4 1-7 4-7s4 3 4 7Z" fill="#e8b84a" />
      <circle cx="12" cy="16.5" r="1.3" fill="#e8b84a" />
    </>
  ),
  mug: (
    <>
      <rect x="5" y="8" width="11" height="11" rx="2" fill="#b5532a" />
      <path
        d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"
        fill="none"
        stroke="#b5532a"
        strokeWidth="1.8"
      />
      <path
        d="M8.5 6c0-1 1-1 1-2M12 6c0-1 1-1 1-2"
        stroke="#9c8f7c"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </>
  ),
  bone: (
    <>
      <circle cx="12" cy="12" r="10" fill="#8fb3d9" />
      <path
        d="M8.5 15.5l7-7"
        stroke="#fffaf2"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="7.3" cy="14.6" r="1.7" fill="#fffaf2" />
      <circle cx="9.4" cy="16.7" r="1.7" fill="#fffaf2" />
      <circle cx="14.6" cy="7.3" r="1.7" fill="#fffaf2" />
      <circle cx="16.7" cy="9.4" r="1.7" fill="#fffaf2" />
    </>
  ),
  cloud: (
    <>
      <path
        d="M6 16a4 4 0 0 1 .5-8A5 5 0 0 1 16 7a4 4 0 0 1 2 9Z"
        fill="#8a93a3"
      />
      <path
        d="M12 15l-2 4h3l-1.5 3"
        fill="none"
        stroke="#e8b84a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </>
  ),
  umbrella: (
    <>
      <path d="M3 12a9 9 0 0 1 18 0Z" fill="#b03a2e" />
      <path
        d="M12 12v6a2 2 0 0 1-4 0"
        fill="none"
        stroke="#23201c"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </>
  ),
  boot: (
    <>
      <path d="M8 3h6v11l5 2v4H6V5Z" fill="#e8b84a" />
      <path d="M6 18h13" stroke="#9c6a3f" strokeWidth="1.4" />
    </>
  ),
  car: (
    <>
      <path d="M3 15v-3l3-4h9l4 4h2v3Z" fill="#2f4ba8" />
      <path d="M8 9h3v3H7Zm5 0h2l2 3h-4Z" fill="#cfe1e3" />
      <circle cx="7.5" cy="16" r="2" fill="#23201c" />
      <circle cx="17" cy="16" r="2" fill="#23201c" />
    </>
  ),
  soup: (
    <>
      <path d="M3 11h18a9 7 0 0 1-18 0Z" fill="#e2d6c3" />
      <path d="M5 11h14" stroke="#c96d3a" strokeWidth="2.4" />
      <path
        d="M9 8c0-1 1-1 1-2M13 8c0-1 1-1 1-2"
        stroke="#9c8f7c"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </>
  ),
  rainbow: (
    <>
      <path
        d="M3 17a9 9 0 0 1 18 0"
        fill="none"
        stroke="#d9534f"
        strokeWidth="2.2"
      />
      <path
        d="M6 17a6 6 0 0 1 12 0"
        fill="none"
        stroke="#e8b84a"
        strokeWidth="2.2"
      />
      <path
        d="M9 17a3 3 0 0 1 6 0"
        fill="none"
        stroke="#5f8f5a"
        strokeWidth="2.2"
      />
    </>
  ),
  cake: (
    <>
      <rect x="4" y="11" width="16" height="9" rx="1.5" fill="#7a4a2a" />
      <path
        d="M4 13c2 1 3 1 4 0s3-1 4 0 3 1 4 0 3-1 4 0"
        fill="none"
        stroke="#f1c7b5"
        strokeWidth="1.6"
      />
      <path d="M12 6v5" stroke="#fffaf2" strokeWidth="1.6" />
      <path d="M12 3c1 1 1 2 0 3-1-1-1-2 0-3Z" fill="#e8b84a" />
    </>
  ),
  clock: (
    <>
      <circle
        cx="12"
        cy="12"
        r="10"
        fill="#fffaf2"
        stroke="#23201c"
        strokeWidth="1.6"
      />
      <path
        d="M12 6.5V12l3.5 2"
        stroke="#23201c"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </>
  ),
  strawberry: (
    <>
      <path
        d="M5 9c0-1 3-2 7-2s7 1 7 2c0 6-4 11-7 11S5 15 5 9Z"
        fill="#d9363e"
      />
      <path d="M8 7l4-3 4 3-4 1Z" fill="#5f8f5a" />
      <circle cx="9.5" cy="12" r=".7" fill="#ffd78a" />
      <circle cx="14" cy="11.5" r=".7" fill="#ffd78a" />
      <circle cx="12" cy="15.5" r=".7" fill="#ffd78a" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" fill="#6e4527" />
      <path d="M14 11h7v4h-7a2 2 0 0 1 0-4Z" fill="#9c6a3f" />
      <circle cx="15.5" cy="13" r="1" fill="#e8b84a" />
    </>
  ),
  bus: (
    <>
      <rect x="3" y="5" width="18" height="13" rx="2.5" fill="#d9534f" />
      <rect x="5" y="7" width="14" height="5" rx="1" fill="#cfe1e3" />
      <circle cx="7.5" cy="18.5" r="1.8" fill="#23201c" />
      <circle cx="16.5" cy="18.5" r="1.8" fill="#23201c" />
    </>
  ),
  balloon: (
    <>
      <ellipse cx="12" cy="10" rx="6.5" ry="7.5" fill="#a8365a" />
      <path d="M12 17.5l-1 1.5h2Z" fill="#a8365a" />
      <path
        d="M12 19c-1 2 1 2 0 4"
        fill="none"
        stroke="#6b6257"
        strokeWidth="1"
      />
      <ellipse cx="9.5" cy="7.5" rx="1.4" ry="2" fill="#f1c7b5" />
    </>
  ),
  star: (
    <>
      <circle cx="12" cy="12" r="10" fill="#26314a" />
      <path
        d="M12 5l2 4.4 4.8.6-3.5 3.3.9 4.7L12 15.7 7.8 18l.9-4.7L5.2 10l4.8-.6Z"
        fill="#e8b84a"
      />
    </>
  ),
};

const round = <circle cx="12" cy="12" r="11.8" />;
/** Slightly larger silhouette behind each sticker, so it reads as die-cut. */
const BACKING: Record<StickerId, ReactNode> = {
  ticket: <rect x="0.4" y="5.2" width="23.2" height="13.6" rx="2" />,
  key: round,
  letter: <rect x="0.4" y="3.4" width="23.2" height="17.2" rx="2.6" />,
  anchor: round,
  lighthouse: <rect x="1.2" y="1.2" width="21.6" height="21.6" rx="5.5" />,
  shell: round,
  compass: round,
  radio: (
    <>
      <rect x="1.2" y="5.2" width="21.6" height="15.6" rx="3.2" />
      <path
        d="M7 7.5 15.5 2.5"
        stroke="#fffaf2"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </>
  ),
  bread: <path d="M1.5 13C1.5 7 6 3.5 12 3.5S22.5 7 22.5 13v6.5h-21Z" />,
  paw: round,
  leaf: (
    <path d="M2.2 21.8C2.2 9.5 9.5 2.2 21.8 2.2c0 12.3-7.3 19.6-19.6 19.6Z" />
  ),
  scroll: <rect x="3.6" y="1.6" width="16.8" height="20.8" rx="2.4" />,
  lamp: round,
  bell: round,
  mug: <rect x="3.4" y="2.6" width="18.6" height="18" rx="3" />,
  bone: round,
  cloud: (
    <path d="M5.5 22.5 4.6 17.6A5.6 5.6 0 0 1 5.8 6.6 6.6 6.6 0 0 1 17 5.4a5.6 5.6 0 0 1 1.4 11.6l-2.6 5.5Z" />
  ),
  umbrella: (
    <path d="M1.4 13.4a10.6 10.6 0 0 1 21.2 0v.2h-8.4V18a3.4 3.4 0 0 1-6.8 0v-4.4H1.4Z" />
  ),
  boot: <path d="M6.6 1.6h8.8v11.4l5 2v6.4H4.6V4Z" />,
  car: <rect x="1.4" y="6.4" width="21.2" height="13" rx="3.4" />,
  soup: <path d="M1.4 9.4h21.2v1.6a10.6 8.4 0 0 1-21.2 0Z" />,
  rainbow: <path d="M1.4 18.6a10.6 10.6 0 0 1 21.2 0Z" />,
  cake: <rect x="2.4" y="1.6" width="19.2" height="20" rx="2.6" />,
  clock: round,
  strawberry: (
    <path d="M3.4 9c0-2 3.6-3.6 8.6-3.6S20.6 7 20.6 9c0 7-4.8 12.6-8.6 12.6S3.4 16 3.4 9Z" />
  ),
  wallet: <rect x="1.4" y="4.4" width="21.2" height="16.2" rx="3" />,
  bus: <rect x="1.4" y="3.4" width="21.2" height="18" rx="3.6" />,
  balloon: <ellipse cx="12" cy="11.4" rx="8" ry="11" />,
  star: round,
};

/** Renders one sticker inside an existing SVG, centred at (x, y). */
export const StickerShape = ({
  id,
  x,
  y,
  size,
  rotate = 0,
}: {
  id: StickerId;
  x: number;
  y: number;
  size: number;
  rotate?: number;
}) => (
  <g
    transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size / 24}) translate(-12 -12)`}
  >
    {/* white die-cut backing */}
    <g fill="#fffaf2">{BACKING[id]}</g>
    {ART[id]}
  </g>
);

/** Standalone sticker, e.g. "New sticker!" on the result card. */
export const Sticker = ({
  id,
  size = 48,
  className = '',
}: {
  id: StickerId;
  size?: number;
  className?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={`overflow-visible drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)] ${className}`}
  >
    <StickerShape id={id} x={12} y={12} size={24} />
  </svg>
);
