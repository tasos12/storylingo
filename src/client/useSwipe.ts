import { useRef, type PointerEvent } from 'react';

const SWIPE_PX = 60;

/**
 * Swipe detection with pointer events. Spread the returned handlers on the
 * swipeable area. For left/right only, give it `touch-action: pan-y` so
 * vertical gestures stay native; for `onDown`, use `touch-action: none`.
 */
export const useSwipe = ({
  onLeft,
  onRight,
  onDown,
}: {
  onLeft?: () => void;
  onRight?: () => void;
  onDown?: () => void;
}) => {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: (e: PointerEvent) => {
      start.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e: PointerEvent) => {
      const from = start.current;
      start.current = null;
      if (!from) return;
      const dx = e.clientX - from.x;
      const dy = e.clientY - from.y;
      if (Math.abs(dy) > Math.abs(dx)) {
        if (dy > SWIPE_PX) onDown?.();
        return;
      }
      if (Math.abs(dy) > SWIPE_PX) return;
      if (dx < -SWIPE_PX) onLeft?.();
      else if (dx > SWIPE_PX) onRight?.();
    },
  };
};
