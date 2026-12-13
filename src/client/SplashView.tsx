import { useEffect, useState, type MouseEvent } from 'react';
import type { StickerId } from '../shared/stickers';
import {
  LANGS,
  type DayStats,
  type Lang,
  type PreviewWord,
} from '../shared/types';
import { LuggageCarousel } from './art/LuggageCarousel';
import { Stamp } from './art/Passport';
import { Suitcase } from './art/Suitcase';
import { genderTextClass, LANG_META } from './meta';

export type SplashData = {
  dayIndex: number;
  /** Story this chapter belongs to, e.g. "The Storm". */
  story: string;
  /** 1-based chapter number within the story; null if unknown. */
  chapter: number | null;
  chapterTitle: string;
  scene: { src: string; alt: string } | null;
  words: PreviewWord[];
  streak: number;
  /** Stickers collected so far; the latest ones ride on Valise. */
  stickers: StickerId[];
  /** Last language played; shown first in the word flip. */
  lang: Lang | null;
  done: boolean;
  started: boolean;
  hoursLeft: number;
};

type Props = {
  data: SplashData | null;
  /** Readers who finished this chapter per language, live. */
  stats: DayStats;
  onStart: (e: MouseEvent<HTMLButtonElement>) => void;
};

const FLIP_MS = 1800;

const PILL_ON: Record<Lang, string> = {
  es: 'bg-[var(--ink-es)]',
  fr: 'bg-[var(--ink-fr)]',
  de: 'bg-[var(--ink-de)]',
};

const withArticle = (w: { word: string; article?: string }) =>
  w.article
    ? w.article.endsWith("'")
      ? `${w.article}${w.word}`
      : `${w.article} ${w.word}`
    : w.word;

/**
 * Flips one of today's words through Spanish, French and German, then moves
 * to the next word. Starts in the player's own language; still when the
 * player prefers reduced motion.
 */
const useWordFlip = (count: number, first: Lang | null) => {
  const order: Lang[] = first
    ? [first, ...LANGS.filter((l) => l !== first)]
    : [...LANGS];
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (count === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setTick((n) => n + 1), FLIP_MS);
    return () => window.clearInterval(t);
  }, [count]);
  return {
    lang: order[tick % order.length] ?? 'es',
    wordIndex: count ? Math.floor(tick / order.length) % count : 0,
  };
};

/** "5. Lightning on the Hill", or just the chapter name when its number is unknown. */
const chapterLabel = (d: SplashData) =>
  d.chapter === null ? d.chapterTitle : `${d.chapter}. ${d.chapterTitle}`;

/** Inline feed card: today's scene, a word flipping between languages, one action. */
export const SplashView = ({ data, stats, onStart }: Props) => {
  const { lang, wordIndex } = useWordFlip(
    data?.words.length ?? 0,
    data?.lang ?? null
  );
  const word = data?.words[wordIndex];
  const shown = word?.[lang];

  const label = data?.done
    ? 'See your results'
    : data?.started
      ? 'Continue reading'
      : 'Start chapter';
  const subtitle = !data
    ? 'A story a day in Spanish, French or German'
    : data.done
      ? `Next chapter in ~${data.hoursLeft}h`
      : data.started
        ? 'Pick up where you left off'
        : data.streak > 0
          ? `${data.streak}-day streak, 5 new words`
          : '5 new words, 1 story chapter';

  return (
    <main className="paper flex h-full flex-col overflow-hidden">
      {/* The scene takes all spare height; the art sits on the word strip, and
          on tall cards the story tag and stamp get a header band above it. */}
      <div className="relative min-h-[80px] flex-1">
        {data?.scene && (
          <img
            src={data.scene.src}
            alt={data.scene.alt}
            className="absolute inset-0 h-full w-full object-contain object-bottom"
          />
        )}
        {data && (
          <div className="absolute left-3 right-16 top-3 flex">
            <p
              className="max-w-full truncate rounded-full bg-pop-soft px-3 py-1 text-sm text-pop"
              title={`${data.story} - ${chapterLabel(data)}`}
            >
              <span className="font-serif font-semibold">{data.story}</span>
              <span className="font-bold"> - {chapterLabel(data)}</span>
            </p>
          </div>
        )}
        {data && data.streak > 0 && (
          <div
            className="absolute right-3 top-2 w-12"
            title={`${data.streak}-day streak`}
          >
            <Stamp day={data.dayIndex} lang={data.lang ?? 'es'} />
          </div>
        )}
      </div>

      {/* Today's word on one line, below the scene so the picture stays whole. */}
      {word && shown && (
        <div className="relative z-10 mx-5 mt-2 flex items-center gap-2.5 rounded-2xl border-2 border-line bg-card px-3 py-1.5 shadow-[0_4px_0_var(--line)]">
          <span
            key={`code-${wordIndex}-${lang}`}
            className={`pop shrink-0 rounded-full px-2 py-0.5 text-[0.65rem] font-extrabold tracking-wider text-card ${PILL_ON[lang]}`}
          >
            {LANG_META[lang].code}
          </span>
          <p className="min-w-0 truncate">
            <span
              key={`${wordIndex}-${lang}`}
              lang={lang}
              className={`pop inline-block font-serif text-xl font-semibold leading-tight ${genderTextClass(shown.gender)}`}
            >
              {withArticle(shown)}
            </span>
            <span className="font-bold text-muted"> = {word.en}</span>
          </p>
        </div>
      )}

      {data && (
        <div className="mx-5 mt-4 [@media(max-height:420px)]:mt-3">
          <LuggageCarousel stats={stats} />
        </div>
      )}

      {/* Short feed cards drop this row; Reddit already shows the post title. */}
      <div className="flex items-center gap-3 px-5 pt-4 [@media(max-height:420px)]:hidden">
        <div className="relative shrink-0">
          <Suitcase
            mood={data?.done ? 'sleepy' : 'idle'}
            size={60}
            stickers={data?.stickers ?? []}
            className="block text-ink"
          />
          {data && data.stickers.length > 0 && (
            <span
              className="absolute -right-1.5 -top-1 min-w-5 rounded-full border-2 border-paper bg-accent px-1 text-center text-[0.65rem] font-extrabold leading-4 text-card"
              title={`${data.stickers.length} stickers collected`}
              aria-label={`${data.stickers.length} stickers collected`}
            >
              {data.stickers.length}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-2xl font-semibold leading-none">
            Storylingo
          </h1>
          <p className="mt-1 truncate text-sm font-bold text-muted">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-4 [@media(max-height:420px)]:pb-3 [@media(max-height:420px)]:pt-3">
        <button
          type="button"
          onClick={onStart}
          className="min-h-12 w-full cursor-pointer rounded-2xl bg-accent px-6 font-extrabold tracking-wide text-card shadow-[0_3px_0_color-mix(in_srgb,var(--accent)_60%,black)] active:translate-y-[2px] active:shadow-none"
        >
          {label}
        </button>
      </div>
    </main>
  );
};
