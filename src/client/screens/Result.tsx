import { useEffect, useMemo, useState } from 'react';
import { msUntilNextDay } from '../../shared/day';
import { passportSlots } from '../../shared/progress';
import { STICKERS, type StickerId } from '../../shared/stickers';
import {
  LANGS,
  type ArcPosition,
  type HistoryEntry,
  type Lang,
  type ResultSummary,
} from '../../shared/types';
import { Passport } from '../art/Passport';
import { Suitcase } from '../art/Suitcase';
import { LANG_META } from '../meta';
import { Button } from '../ui';

type Props = {
  result: ResultSummary;
  dayIndex: number;
  todayIndex: number;
  lang: Lang;
  history: HistoryEntry[];
  stickers: StickerId[];
  arcPosition: ArcPosition | null;
  /** True right after finishing (play the stamp and sticker animations). */
  celebrate: boolean;
  subscribed: boolean;
  /** The player already posted their guess for tomorrow. */
  commented: boolean;
  subredditName: string | undefined;
  onDiscuss: () => void;
  onSubscribe: () => void;
  onSwitchLang: (lang: Lang) => void;
};

const formatCountdown = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  return h > 0 ? `${h}h ${m.toString().padStart(2, '0')}m` : `${m}m`;
};

/** The one and only end screen: passport streak, sticker, story progress + tomorrow's hook, next actions. */
export const Result = ({
  result,
  dayIndex,
  todayIndex,
  lang,
  history,
  stickers,
  arcPosition,
  celebrate,
  subscribed,
  commented,
  subredditName,
  onDiscuss,
  onSubscribe,
  onSwitchLang,
}: Props) => {
  const [left, setLeft] = useState(() => msUntilNextDay(Date.now()));
  useEffect(() => {
    const t = window.setInterval(
      () => setLeft(msUntilNextDay(Date.now())),
      30_000
    );
    return () => window.clearInterval(t);
  }, []);

  const readers = LANGS.reduce((sum, l) => sum + result.finishedToday[l], 0);
  const otherLangs = LANGS.filter((l) => l !== lang);
  const slots = useMemo(
    () => passportSlots(history, todayIndex),
    [history, todayIndex]
  );
  const done = useMemo(() => new Set(history.map((h) => h.day)), [history]);
  // One dot per chapter of the story: finished, today's, or still to come.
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
  const [emblemFailed, setEmblemFailed] = useState(false);
  const fresh = result.newSticker ?? null;

  return (
    <div className="flex h-full flex-col overflow-y-auto px-4 py-4">
      <div className="pop mx-auto w-full max-w-sm space-y-4 rounded-3xl border-2 border-line bg-card p-4 shadow-[0_6px_0_var(--line)]">
        <p className="text-center text-xs font-bold uppercase tracking-[0.16em] text-muted">
          Chapter {dayIndex} complete · {result.chapterTitle}
        </p>

        <Passport
          slots={slots}
          streak={result.streak}
          slamToday={celebrate && result.isToday}
        />
        {!result.isToday && (
          <p className="-mt-2 text-center text-sm text-muted">
            Older chapters don't change your streak.
          </p>
        )}

        <div className="flex items-center gap-3">
          <Suitcase
            mood="cheer"
            size={92}
            stickers={stickers}
            fresh={celebrate ? fresh : null}
            className="shrink-0 text-ink"
          />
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
              <p className="font-serif text-xl font-semibold leading-tight">
                {stickers.length}{' '}
                {stickers.length === 1 ? 'sticker' : 'stickers'} collected
              </p>
            )}
            <p className="mt-1 text-sm text-muted">
              {result.accuracy}% accuracy · {result.totalWords} words known
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border-2 border-line">
          {arcPosition && (
            <div className="flex items-center gap-3 px-3 py-2">
              {!emblemFailed && (
                <img
                  src={arcPosition.emblem.src}
                  alt={arcPosition.emblem.alt}
                  width={480}
                  height={360}
                  decoding="async"
                  onError={() => setEmblemFailed(true)}
                  className="h-24 w-auto shrink-0"
                />
              )}
              <div className="min-w-0">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.16em] text-muted">
                  Story
                </p>
                <p className="font-serif text-lg font-semibold leading-tight">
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
                      className={`h-2.5 w-2.5 rounded-full border-2 border-accent ${dot.done ? 'bg-accent' : 'bg-transparent'} ${dot.current ? 'ring-2 ring-accent-soft ring-offset-1 ring-offset-card' : ''}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div className="border-t-2 border-dashed border-line bg-paper px-3 py-2.5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              Chapter {dayIndex + 1} in {formatCountdown(left)}
            </p>
            <p className="font-serif text-lg italic leading-snug">
              {result.teaser}
            </p>
          </div>
        </div>

        {readers > 1 && (
          <p className="text-center text-sm text-muted">
            {readers.toLocaleString()} readers finished this chapter today
          </p>
        )}

        <div className="grid gap-3">
          {commented ? (
            <p className="rounded-2xl bg-good-soft px-4 py-3 text-center font-bold text-good">
              Your guess is posted. See what others think below the post!
            </p>
          ) : (
            <Button onClick={onDiscuss}>Comment your guess for tomorrow</Button>
          )}
          {!subscribed && subredditName && (
            <Button variant="soft" onClick={onSubscribe}>
              Join r/{subredditName}
            </Button>
          )}
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-muted">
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
