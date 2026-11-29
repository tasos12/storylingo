import { useEffect, useMemo, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { STICKERS, type StickerId } from '../../shared/stickers';
import type { AlbumStory } from '../../shared/types';
import { useSwipe } from '../useSwipe';
import { Sticker } from './stickers';

type Props = {
  album: readonly AlbumStory[];
  earned: readonly StickerId[];
  /** Sticker earned just now; gets a sparkle. */
  fresh: StickerId | null;
  onClose: () => void;
};

type Picked = { id: StickerId; story: string; chapter: number };

const CLOSE_MS = 220;

/** Finds which story and chapter a sticker belongs to. */
const locate = (album: readonly AlbumStory[], id: StickerId): Picked | null => {
  for (const row of album) {
    const i = row.stickers.indexOf(id);
    if (i >= 0) return { id, story: row.story, chapter: i + 1 };
  }
  return null;
};

/**
 * Every sticker there is to collect, one row per story: earned ones in
 * colour, the rest as faint silhouettes. Slides up over the result page.
 */
export const StickerAlbum = ({ album, earned, fresh, onClose }: Props) => {
  const [closing, setClosing] = useState(false);
  const [picked, setPicked] = useState<Picked | null>(() =>
    fresh ? locate(album, fresh) : null
  );
  const have = useMemo(() => new Set(earned), [earned]);
  const total = album.reduce((n, row) => n + row.stickers.length, 0);
  const count = album.reduce(
    (n, row) => n + row.stickers.filter((s) => have.has(s)).length,
    0
  );

  const close = () => setClosing(true);
  useEffect(() => {
    if (!closing) return;
    const t = window.setTimeout(onClose, CLOSE_MS);
    return () => window.clearTimeout(t);
  }, [closing, onClose]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setClosing(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const swipe = useSwipe({ onDown: close });
  // Keep gestures in here from also paging the result screen behind.
  const contain = (e: PointerEvent) => e.stopPropagation();

  const caption = !picked
    ? 'Tap a sticker to see its name'
    : have.has(picked.id)
      ? `${STICKERS[picked.id]} · ${picked.story}, chapter ${picked.chapter}`
      : `Not collected yet · ${picked.story}, chapter ${picked.chapter}`;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="album-title"
      onPointerDown={contain}
      onPointerUp={contain}
    >
      <button
        type="button"
        aria-label="Close the album"
        onClick={close}
        className={`absolute inset-0 block w-full cursor-default bg-[#1c0f22]/50 ${closing ? 'fade-out' : 'fade-in-fast'}`}
      />
      <section
        {...swipe}
        className={`relative w-full max-w-sm rounded-t-3xl border-2 border-b-0 border-line bg-card px-4 pb-4 pt-2 [touch-action:none] ${closing ? 'sheet-down' : 'sheet-up'}`}
      >
        <div
          className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-line"
          aria-hidden="true"
        />
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="album-title"
              className="font-serif text-2xl font-semibold leading-tight"
            >
              Sticker album
            </h2>
            <p className="text-sm font-bold text-muted">
              {count} of {total} collected
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-paper text-lg font-bold text-muted"
          >
            ✕
          </button>
        </header>

        <div className="mt-3 grid gap-3 [@media(max-height:640px)]:gap-2">
          {album.map((row) => {
            const got = row.stickers.filter((s) => have.has(s)).length;
            const complete = got === row.stickers.length;
            return (
              <div key={row.story}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-[0.68rem] font-extrabold uppercase tracking-[0.14em] text-muted">
                    {row.story}
                  </p>
                  <p
                    className={`shrink-0 text-xs font-bold ${complete ? 'text-good' : 'text-muted'}`}
                  >
                    {complete
                      ? 'Complete ✓'
                      : `${got} / ${row.stickers.length}`}
                  </p>
                </div>
                <div className="mt-1 grid grid-cols-7 gap-1">
                  {row.stickers.map((id, i) => {
                    const owned = have.has(id);
                    const selected = picked?.id === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-label={
                          owned
                            ? STICKERS[id]
                            : `Chapter ${i + 1}, not collected yet`
                        }
                        aria-pressed={selected}
                        onClick={() =>
                          setPicked({ id, story: row.story, chapter: i + 1 })
                        }
                        className={`relative flex aspect-square cursor-pointer items-center justify-center rounded-xl border-2 ${selected ? 'border-accent bg-accent-soft' : 'border-transparent bg-paper'}`}
                      >
                        <span
                          className={owned ? 'block' : 'sticker-locked block'}
                        >
                          <Sticker
                            id={id}
                            size={32}
                            className="block [@media(max-height:640px)]:h-7 [@media(max-height:640px)]:w-7"
                          />
                        </span>
                        {id === fresh && (
                          <span
                            className="sparkle absolute -right-1 -top-1.5 text-base leading-none text-pop"
                            aria-hidden="true"
                          >
                            ✦
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <p
          className="mt-3 flex min-h-10 items-center justify-center text-center text-sm font-bold leading-snug text-ink"
          aria-live="polite"
        >
          {caption}
        </p>
      </section>
    </div>,
    document.body
  );
};
