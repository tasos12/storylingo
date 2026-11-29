import { useLayoutEffect, useRef, useState, type DependencyList } from 'react';

/**
 * Shrinks a block's font size (in rem) step by step until its content fits
 * its own height, so long chapters still fit a small phone without scrolling.
 * The element needs a bounded height (e.g. `flex-1 min-h-0 overflow-hidden`).
 */
export const useFitText = <T extends HTMLElement>(
  max: number,
  min: number,
  deps: DependencyList
) => {
  const ref = useRef<T>(null);
  const [size, setSize] = useState(max);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let next = max;
      el.style.fontSize = `${next}rem`;
      while (el.scrollHeight > el.clientHeight + 1 && next > min) {
        next = Math.max(min, Math.round((next - 0.05) * 100) / 100);
        el.style.fontSize = `${next}rem`;
      }
      setSize(next);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- callers pass what affects the content
  }, [max, min, ...deps]);

  return { ref, size };
};
