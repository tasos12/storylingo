import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { STICKERS, type StickerId } from '../../shared/stickers';
import { Sticker } from '../art/stickers';
import { playSticker } from '../sound';

const REVEAL_PX = 128;
const HOLD_MS = 1700;
const FLY_MS = 650;

/** Where the sticker lands: its centre and size in screen pixels. */
export type LandingSpot = {
  x: number;
  y: number;
  size: number;
  rotate: number;
};

type Props = {
  id: StickerId;
  /** Measured when the flight starts, so it works at any screen size. */
  landingSpot: () => LandingSpot | null;
  onLanded: () => void;
};

/**
 * "New sticker!" moment: the sticker appears big in the middle of the
 * screen, then flies down onto its spot on Valise. Tap to skip ahead.
 */
export const StickerReveal = ({ id, landingSpot, onLanded }: Props) => {
  const [phase, setPhase] = useState<'hold' | 'fly'>('hold');
  const flyer = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    playSticker();
    const t = window.setTimeout(() => setPhase('fly'), HOLD_MS);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase !== 'fly') return;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      onLanded();
    };
    const el = flyer.current;
    const to = landingSpot();
    if (!el || !to) {
      finish();
      return;
    }
    const from = el.getBoundingClientRect();
    const dx = to.x - (from.left + from.width / 2);
    const dy = to.y - (from.top + from.height / 2);
    const scale = to.size / from.width;
    const flight = el.animate(
      [
        { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
        {
          // A slight upward arc before dropping onto the suitcase.
          transform: `translate(${dx * 0.4}px, ${dy * 0.25 - 36}px) scale(${(1 + scale) / 2}) rotate(${to.rotate / 2 - 8}deg)`,
          offset: 0.45,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(${to.rotate}deg)`,
        },
      ],
      {
        duration: FLY_MS,
        easing: 'cubic-bezier(0.45, 0, 0.6, 1)',
        fill: 'forwards',
      }
    );
    flight.onfinish = finish;
    // Backup in case animation frames are throttled (background tab).
    const backup = window.setTimeout(finish, FLY_MS + 400);
    return () => {
      window.clearTimeout(backup);
      flight.onfinish = null;
    };
  }, [phase, landingSpot, onLanded]);

  const flying = phase === 'fly';

  return createPortal(
    <button
      type="button"
      aria-label={`New sticker: ${STICKERS[id]}. Tap to continue.`}
      onClick={() => setPhase('fly')}
      className="fixed inset-0 z-50 block w-full cursor-pointer"
    >
      <span
        className={`absolute inset-0 bg-paper/90 ${flying ? 'fade-out' : 'fade-in-fast'}`}
      />
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center">
        <span
          ref={flyer}
          className="relative block"
          style={{ width: REVEAL_PX, height: REVEAL_PX }}
        >
          {!flying && <span className="reveal-rays" aria-hidden="true" />}
          <span className="reveal-in relative block">
            <span className={`block ${flying ? '' : 'rock'}`}>
              <Sticker id={id} size={REVEAL_PX} className="block" />
            </span>
          </span>
        </span>
        <span className={`block ${flying ? 'fade-out' : 'rise'}`}>
          <span className="block text-xs font-extrabold uppercase tracking-[0.18em] text-accent">
            New sticker!
          </span>
          <span className="mt-1 block font-serif text-3xl font-semibold leading-tight">
            {STICKERS[id]}
          </span>
        </span>
      </span>
    </button>,
    document.body
  );
};
