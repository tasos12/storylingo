import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { msUntilNextDay } from '../../shared/day';
import { passportSlots } from '../../shared/progress';
import { STICKERS, type StickerId } from '../../shared/stickers';
import {
  LANGS,
  type AlbumStory,
  type ArcPosition,
  type HistoryEntry,
  type Lang,
  type NextChapter,
  type ResultSummary,
} from '../../shared/types';
import { Passport } from '../art/Passport';
import { StickerAlbum } from '../art/StickerAlbum';
import { Suitcase } from '../art/Suitcase';
import { stickerSpot, SUITCASE_BOX } from '../art/suitcaseSlots';
import { LANG_META } from '../meta';
import { Button, LiveDot } from '../ui';
import { playSlap } from '../sound';
import { useSwipe } from '../useSwipe';
import { StickerReveal, type LandingSpot } from './StickerReveal';

type Props = {
  result: ResultSummary;
  dayIndex: number;
  todayIndex: number;
  lang: Lang;
  history: HistoryEntry[];
  stickers: StickerId[];
  album: AlbumStory[];
  arcPosition: ArcPosition | null;
  /** True right after finishing (play the stamp and sticker animations). */
  celebrate: boolean;
  subscribed: boolean;
  /** Link to the comment the player shared from this post; null before sharing. */
  sharedLink: string | null;
  subredditName: string | undefined;
  username: string | null;
  avatarUrl: string | null;
  /** Everyone who finished this chapter, kept live. */
  readers: number;
  /** The unplayed chapter to suggest next; null when caught up. */
  nextChapter: NextChapter | null;
  onContinue: () => void;
  onShare: () => void;
  onViewShared: () => void;
  onSubscribe: () => void;
  onSwitchLang: (lang: Lang) => void;
};

type Page = 'you' | 'tomorrow';

const formatCountdown = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  return h > 0 ? `${h}h ${m.toString().padStart(2, '0')}m` : `${m}m`;
};

/**
 * The end of a chapter, as two pages that each fit a phone without scrolling:
 * "Chapter complete" (your progress) and "Tomorrow" (the story hook and
 * community actions). Swipe or use the buttons to move between them.
 */
export const Result = (props: Props) => {
  const [page, setPageState] = useState<Page>('you');
  // Stamp, sticker and reveal play once: not again when coming back to page 1.
  const [celebrated, setCelebrated] = useState(false);
  const setPage = (p: Page) => {
    if (p !== 'you') setCelebrated(true);
    setPageState(p);
  };
  const swipe = useSwipe({
    onLeft: () => setPage('tomorrow'),
    onRight: () => setPage('you'),
  });

  return (
    <div
      className="flex h-full flex-col overflow-hidden px-4 pb-3 pt-4 [touch-action:pan-y]"
      {...swipe}
    >
      <div key={page} className="sentence-in flex min-h-0 flex-1 flex-col">
        {page === 'you' ? (
          <YouPage
            {...props}
            celebrate={props.celebrate && !celebrated}
            onNext={() => setPage('tomorrow')}
          />
        ) : (
          <TomorrowPage {...props} onBack={() => setPage('you')} />
        )}
      </div>
      <div
        className="mt-3 flex justify-center gap-2"
        role="tablist"
        aria-label="Result pages"
      >
        {(['you', 'tomorrow'] as const).map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={page === p}
            aria-label={p === 'you' ? 'Your progress' : 'Tomorrow'}
            onClick={() => setPage(p)}
            className={`h-2.5 cursor-pointer rounded-full transition-all ${page === p ? 'w-6 bg-accent' : 'w-2.5 bg-line'}`}
          />
        ))}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- page 1

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Before the reveal: wait for the passport stamp, then show the sticker. */
type Reveal = 'wait' | 'show' | 'landed';
const REVEAL_DELAY_MS = 800;

const YouPage = ({
  result,
  dayIndex,
  todayIndex,
  history,
  stickers,
  album,
  celebrate,
  username,
  avatarUrl,
  onNext,
}: Props & { onNext: () => void }) => {
  const slots = useMemo(
    () => passportSlots(history, todayIndex),
    [history, todayIndex]
  );
  const fresh = result.newSticker ?? null;
  const [revealing] = useState(
    () => celebrate && fresh !== null && !prefersReducedMotion()
  );
  const [reveal, setReveal] = useState<Reveal>(revealing ? 'wait' : 'landed');
  const [beat, setBeat] = useState(0);
  const [albumOpen, setAlbumOpen] = useState(false);
  const closeAlbum = useCallback(() => setAlbumOpen(false), []);
  const valise = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (reveal !== 'wait') return;
    const t = window.setTimeout(() => setReveal('show'), REVEAL_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [reveal]);

  const landingSpot = useCallback((): LandingSpot | null => {
    const svg = valise.current?.querySelector('svg');
    const spot = fresh ? stickerSpot(stickers, fresh) : null;
    if (!svg || !spot) return null;
    const box = svg.getBoundingClientRect();
    const kx = box.width / SUITCASE_BOX.width;
    const ky = box.height / SUITCASE_BOX.height;
    return {
      x: box.left + spot.x * kx,
      y: box.top + spot.y * ky,
      size: spot.size * kx,
      rotate: spot.rotate,
    };
  }, [stickers, fresh]);

  const onLanded = useCallback(() => {
    setReveal('landed');
    setBeat((b) => b + 1);
    playSlap();
  }, []);

  const landed = reveal === 'landed';
  const onSuitcase =
    landed || !fresh ? stickers : stickers.filter((s) => s !== fresh);
  const total = album.reduce((n, row) => n + row.stickers.length, 0);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-pop">
          Chapter {dayIndex} complete
        </p>
        <h1 className="font-serif text-3xl font-semibold leading-tight">
          {result.chapterTitle}
        </h1>
      </div>

      <Passport
        slots={slots}
        streak={result.streak}
        slamToday={celebrate && result.isToday}
        username={username}
        avatarUrl={avatarUrl}
      />
      {!result.isToday && (
        <p className="-mt-2 text-center text-sm text-muted">
          Older chapters don't change your streak.
        </p>
      )}

      <div className="flex items-center gap-3 rounded-2xl border-2 border-line bg-card py-2 pl-2 pr-4">
        <button
          ref={valise}
          type="button"
          onClick={() => setAlbumOpen(true)}
          aria-label="Open your sticker album"
          className="shrink-0 cursor-pointer rounded-xl"
        >
          <Suitcase
            mood="cheer"
            size={128}
            beat={beat}
            stickers={onSuitcase}
            fresh={celebrate && landed ? fresh : null}
            slapNow={revealing}
            className="block text-ink [@media(max-height:640px)]:h-auto [@media(max-height:640px)]:w-[104px]"
          />
        </button>
        <div className="min-w-0">
          {fresh ? (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
                New sticker
              </p>
              <p className="font-serif text-xl font-semibold leading-tight">
                {STICKERS[fresh]}
              </p>
            </>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
                Stickers
              </p>
              <p className="font-serif text-xl font-semibold leading-tight">
                {stickers.length} of {total}
              </p>
            </>
          )}
          <button
            type="button"
            onClick={() => setAlbumOpen(true)}
            className="mt-1 cursor-pointer text-sm font-bold text-accent underline underline-offset-4"
          >
            Open album{fresh ? ` (${stickers.length} of ${total})` : ''} →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          [`${result.accuracy}%`, 'accuracy'],
          [`${result.totalWords}`, 'words known'],
          [`${result.bestStreak}`, 'best streak'],
        ].map(([value, label]) => (
          <div key={label} className="rounded-2xl bg-card px-2 py-2.5">
            <p className="font-serif text-2xl font-semibold leading-none">
              {value}
            </p>
            <p className="mt-1 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-muted">
              {label}
            </p>
          </div>
        ))}
      </div>

      <Button className="w-full" onClick={onNext}>
        Continue →
      </Button>

      {fresh && reveal === 'show' && (
        <StickerReveal
          id={fresh}
          landingSpot={landingSpot}
          onLanded={onLanded}
        />
      )}
      {albumOpen && (
        <StickerAlbum
          album={album}
          earned={stickers}
          fresh={fresh}
          onClose={closeAlbum}
        />
      )}
    </div>
  );
};

// ---------------------------------------------------------------- page 2

/** "Read chapter 1: The Party" in the same story, else names the story too. */
const continueLabel = (next: NextChapter, currentStory: string | undefined) => {
  if (next.chapter === null) return `Up next: ${next.chapterTitle}`;
  return next.story === currentStory
    ? `Read chapter ${next.chapter}: ${next.chapterTitle}`
    : `Up next: ${next.story} - ${next.chapter}. ${next.chapterTitle}`;
};

const TomorrowPage = ({
  result,
  dayIndex,
  lang,
  history,
  arcPosition,
  subscribed,
  sharedLink,
  subredditName,
  readers,
  nextChapter,
  onContinue,
  onShare,
  onViewShared,
  onSubscribe,
  onSwitchLang,
  onBack,
}: Props & { onBack: () => void }) => {
  const [left, setLeft] = useState(() => msUntilNextDay(Date.now()));
  useEffect(() => {
    const t = window.setInterval(
      () => setLeft(msUntilNextDay(Date.now())),
      30_000
    );
    return () => window.clearInterval(t);
  }, []);
  const [emblemFailed, setEmblemFailed] = useState(false);
  // "Joined ✓" only for a join made on this screen; members we already know about see nothing.
  const [wasSubscribed] = useState(subscribed);
  const joinedNow = subscribed && !wasSubscribed;

  const otherLangs = LANGS.filter((l) => l !== lang);
  const done = useMemo(() => new Set(history.map((h) => h.day)), [history]);
  const chapterDots = useMemo(() => {
    if (!arcPosition) return [];
    const first = dayIndex - arcPosition.index;
    return Array.from({ length: arcPosition.chapters }, (_, i) => {
      const day = first + i;
      return {
        day,
        done: done.has(day) || day === dayIndex,
        current: day === dayIndex,
      };
    });
  }, [arcPosition, dayIndex, done]);

  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-3">
      <button
        type="button"
        onClick={onBack}
        className="-mt-1 self-start cursor-pointer text-sm font-bold text-muted"
      >
        ← Your progress
      </button>

      {arcPosition && (
        <div className="flex items-center gap-3">
          {!emblemFailed && (
            <img
              src={arcPosition.emblem.src}
              alt={arcPosition.emblem.alt}
              width={480}
              height={360}
              decoding="async"
              onError={() => setEmblemFailed(true)}
              className="h-24 w-auto shrink-0 [@media(max-height:640px)]:h-20"
            />
          )}
          <div className="min-w-0">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-muted">
              Story
            </p>
            <p className="font-serif text-xl font-semibold leading-tight">
              {arcPosition.name}
            </p>
            <p className="mt-0.5 text-sm text-muted">
              Chapter {arcPosition.index + 1} of {arcPosition.chapters}
            </p>
            <div
              className="mt-1.5 flex gap-1.5"
              aria-label={`${chapterDots.filter((d) => d.done).length} of ${arcPosition.chapters} chapters read`}
            >
              {chapterDots.map((dot) => (
                <span
                  key={dot.day}
                  className={`h-2.5 w-2.5 rounded-full border-2 border-accent ${dot.done ? 'bg-accent' : 'bg-transparent'} ${dot.current ? 'ring-2 ring-accent-soft ring-offset-1 ring-offset-paper' : ''}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border-2 border-dashed border-line bg-card px-4 py-3">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-pop">
          Chapter {dayIndex + 1} in {formatCountdown(left)}
        </p>
        <p className="mt-1 font-serif text-xl italic leading-snug">
          {result.teaser}
        </p>
      </div>

      {readers > 1 && (
        <p className="flex items-center justify-center gap-2 text-center text-sm text-muted">
          <LiveDot />
          <span>
            <span key={readers} className="pop inline-block font-bold text-ink">
              {readers.toLocaleString()}
            </span>{' '}
            readers finished this chapter
          </span>
        </p>
      )}

      <div className="grid grid-cols-1 gap-2.5">
        {sharedLink ? (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-good-soft px-4 py-3 font-bold text-good">
            <span>Result shared ✓</span>
            <button
              type="button"
              onClick={onViewShared}
              className="cursor-pointer text-sm underline underline-offset-2"
            >
              View your comment
            </button>
          </div>
        ) : (
          <Button onClick={onShare}>Share result</Button>
        )}
        {subredditName && !subscribed && (
          <Button variant="soft" onClick={onSubscribe}>
            Join r/{subredditName}
          </Button>
        )}
        {subredditName && joinedNow && (
          <p className="pop rounded-2xl bg-pop-soft px-4 py-3 text-center font-bold text-pop">
            Joined r/{subredditName} ✓
          </p>
        )}
        {nextChapter && (
          <Button variant="pop" onClick={onContinue}>
            <span className="flex items-center justify-center gap-1.5">
              <span className="min-w-0 truncate">
                {continueLabel(nextChapter, arcPosition?.name)}
              </span>
              <span aria-hidden="true">→</span>
            </span>
          </Button>
        )}
      </div>

      <p className="text-center text-sm text-muted">
        Read it again in{' '}
        {otherLangs.map((l, i) => (
          <span key={l}>
            {i > 0 && ' or '}
            <button
              type="button"
              className="cursor-pointer font-bold text-accent underline underline-offset-4"
              onClick={() => onSwitchLang(l)}
            >
              {LANG_META[l].english}
            </button>
          </span>
        ))}
      </p>
    </div>
  );
};
