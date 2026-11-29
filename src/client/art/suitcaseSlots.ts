import type { StickerId } from '../../shared/stickers';

/** Suitcase drawing size in its own units (the SVG viewBox). */
export const SUITCASE_BOX = { width: 120, height: 112 } as const;

export const FRONT_SIZE = 18;
export const SIDE_SIZE = 11;

// Sticker slots [x, y, rotation], best first: front top, front bottom, then the side.
export const SLOTS: readonly [number, number, number][] = [
  [26, 37, -12],
  [90, 38, 9],
  [90, 86, -9],
  [26, 86, 7],
  [103, 49, 4],
  [103, 73, -6],
];

/**
 * The latest stickers that fit, newest first (so the newest gets the best
 * spot on the front), always including the fresh one.
 */
export const visibleStickers = (
  stickers: readonly StickerId[],
  fresh: StickerId | null
): StickerId[] => {
  const latest = stickers.slice(-SLOTS.length);
  const shown =
    !fresh || latest.includes(fresh) || !stickers.includes(fresh)
      ? latest
      : [...stickers.filter((s) => s !== fresh).slice(1 - SLOTS.length), fresh];
  return shown.reverse();
};

/**
 * Where a sticker sits on the suitcase, in viewBox units, so an animation
 * can fly a big copy of it onto exactly that spot.
 */
export const stickerSpot = (
  stickers: readonly StickerId[],
  id: StickerId
): { x: number; y: number; size: number; rotate: number } | null => {
  const slot = SLOTS[visibleStickers(stickers, id).indexOf(id)];
  if (!slot) return null;
  const [x, y, rotate] = slot;
  return { x, y, rotate, size: x > 100 ? SIDE_SIZE : FRONT_SIZE };
};
