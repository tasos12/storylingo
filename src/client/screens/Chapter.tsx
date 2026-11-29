import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ChapterPayload, ChapterSentence } from '../../shared/types';
import { Suitcase, type Mood } from '../art/Suitcase';
import { isMuted, playCorrect, playWrong, setMuted } from '../sound';
import { Button, Hint } from '../ui';
import { useFitText } from '../useFitText';
import { useSwipe } from '../useSwipe';

type Props = {
  chapter: ChapterPayload;
  dayIndex: number;
  scene: { src: string; alt: string } | null;
  showHints: boolean;
  onProgress: (fraction: number) => void;
  /** Word ids that needed more than one try. */
  onDone: (missed: string[]) => void;
  onTranslate: () => void;
};

type Tile = { id: number; text: string };
type Phase = 'intro' | 'sentence' | 'done';
type Lookup = { key: string; word: string; gloss: string };

/** Pause after a correct answer so the green moment lands before the next sentence. */
const ADVANCE_MS = 1000;
const LEAVE_MS = 280;

/**
 * The story, one sentence at a time: an intro recap, then each sentence fades
 * in and waits for its gap to be filled, then the whole chapter at the end.
 */
export const Chapter = ({
  chapter,
  dayIndex,
  scene,
  showHints,
  onProgress,
  onDone,
  onTranslate,
}: Props) => {
  const sentences = chapter.sentences;
  const gaps = useMemo(
    () =>
      sentences.flatMap((s) =>
        s.segments.flatMap((seg) => (seg.type === 'gap' ? [seg] : []))
      ),
    [sentences]
  );
  const tiles: Tile[] = useMemo(
    () => chapter.bank.map((text, id) => ({ id, text })),
    [chapter]
  );

  const [phase, setPhase] = useState<Phase>('intro');
  const [index, setIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [locked, setLocked] = useState(false);
  const [filled, setFilled] = useState<Record<number, string>>({});
  const [usedTiles, setUsedTiles] = useState<Set<number>>(new Set());
  const [wrongTiles, setWrongTiles] = useState<Set<number>>(new Set());
  const [missed, setMissed] = useState<Set<string>>(new Set());
  const [justFilled, setJustFilled] = useState<number | null>(null);
  const [flash, setFlash] = useState(0);
  const [reaction, setReaction] = useState<{ mood: Mood; beat: number }>({
    mood: 'idle',
    beat: 0,
  });
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [lookups, setLookups] = useState(0);
  const [showEnglish, setShowEnglish] = useState(false);
  const [muted, setMutedState] = useState(isMuted);
  const [sceneFailed, setSceneFailed] = useState(false);

  // Timers must not fire after the screen unmounts.
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const current = sentences[index];
  const activeGap =
    phase === 'sentence' && current
      ? current.segments.find(
          (seg) => seg.type === 'gap' && filled[seg.gapIndex] === undefined
        )
      : undefined;
  const active = activeGap?.type === 'gap' ? activeGap : undefined;
  const canAdvance =
    (phase === 'intro' || (phase === 'sentence' && !active)) &&
    !leaving &&
    !locked;

  /** Slides the current sentence out, then shows the next one (or the full story). */
  const advance = useCallback(() => {
    setLeaving(true);
    setLookup(null);
    timers.current.push(
      window.setTimeout(() => {
        setLeaving(false);
        setLocked(false);
        setJustFilled(null);
        setWrongTiles(new Set());
        if (phase === 'intro') {
          setPhase('sentence');
          setIndex(0);
        } else if (index < sentences.length - 1) {
          setIndex(index + 1);
        } else {
          setPhase('done');
        }
      }, LEAVE_MS)
    );
  }, [phase, index, sentences.length]);

  // Desktop: Enter / → move on when there is nothing to fill.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === 'ArrowRight') && canAdvance)
        advance();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advance, canAdvance]);

  // Swipe left to continue.
  const swipe = useSwipe({
    onLeft: () => {
      if (canAdvance) advance();
    },
  });

  // The final story shrinks its text until every sentence fits the screen.
  const { ref: storyRef, size: storySize } = useFitText<HTMLDivElement>(
    1.25,
    0.9,
    [phase, showEnglish]
  );

  const tapTile = (tile: Tile) => {
    if (!active || locked || leaving || usedTiles.has(tile.id)) return;
    if (tile.text === active.answer) {
      const next = { ...filled, [active.gapIndex]: tile.text };
      setFilled(next);
      setUsedTiles(new Set(usedTiles).add(tile.id));
      setWrongTiles(new Set());
      setJustFilled(active.gapIndex);
      setFlash((n) => n + 1);
      setReaction((r) => ({ mood: 'happy', beat: r.beat + 1 }));
      playCorrect();
      onProgress(Object.keys(next).length / gaps.length);
      const sentenceDone = current?.segments.every(
        (seg) => seg.type !== 'gap' || next[seg.gapIndex] !== undefined
      );
      if (sentenceDone) {
        setLocked(true);
        later(advance, ADVANCE_MS);
      }
    } else {
      setWrongTiles(new Set(wrongTiles).add(tile.id));
      setMissed(new Set(missed).add(active.wordId));
      setReaction((r) => ({ mood: 'oops', beat: r.beat + 1 }));
      playWrong();
    }
  };

  const lookUp = (key: string, word: string, gloss: string) => {
    setLookup({ key, word, gloss });
    if (lookups === 0) onTranslate();
    setLookups((n) => n + 1);
  };

  const toggleEnglish = () => {
    if (!showEnglish) onTranslate();
    setShowEnglish(!showEnglish);
  };

  const toggleSound = () => {
    setMuted(!muted);
    setMutedState(!muted);
  };

  const renderSentence = (s: ChapterSentence, i: number) =>
    s.segments.map((seg, j) => {
      if (seg.type === 'text') return <span key={j}>{seg.value}</span>;
      if (seg.type === 'word') {
        const key = `${i}-${j}`;
        if (!seg.gloss) return <span key={j}>{seg.value}</span>;
        const gloss = seg.gloss;
        return (
          <button
            key={j}
            type="button"
            onClick={() => lookUp(key, seg.value, gloss)}
            className={`cursor-pointer rounded-md px-[1px] align-baseline transition-colors hover:bg-accent-soft ${lookup?.key === key ? 'bg-accent-soft text-accent' : ''}`}
          >
            {seg.value}
          </button>
        );
      }
      const value = filled[seg.gapIndex];
      if (value) {
        return (
          <span
            key={j}
            className="pop relative inline-block rounded-md bg-good-soft px-1 font-semibold text-good"
          >
            {value}
            {justFilled === seg.gapIndex && <Burst />}
          </span>
        );
      }
      const isActive = active?.gapIndex === seg.gapIndex;
      return (
        <span
          key={j}
          aria-label={isActive ? 'gap to fill' : 'gap'}
          className={`inline-block min-w-[4.5rem] rounded-md border-b-[3px] align-baseline ${isActive ? 'border-accent bg-accent-soft' : 'border-line'}`}
        >
          &nbsp;
        </span>
      );
    });

  return (
    <div className="relative flex h-full flex-col">
      {flash > 0 && (
        <div key={flash} className="flash-good" aria-hidden="true" />
      )}
      <button
        type="button"
        onClick={toggleSound}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        className="absolute right-3 top-1 z-10 grid h-9 w-9 cursor-pointer place-items-center rounded-full text-muted hover:bg-card"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 9h4l5-4v14l-5-4H4Z" fill="currentColor" stroke="none" />
          {muted ? (
            <path d="m16 9 5 6m0-6-5 6" />
          ) : (
            <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
          )}
        </svg>
      </button>

      <div
        className="flex min-h-0 flex-1 flex-col overflow-hidden px-5 pb-10 [touch-action:pan-y]"
        {...swipe}
      >
        {phase === 'intro' && (
          <div
            className={`m-auto flex w-full max-w-md flex-col items-center py-4 text-center ${leaving ? 'sentence-out' : 'fade-in'}`}
          >
            {scene && !sceneFailed && (
              <img
                src={scene.src}
                alt={scene.alt}
                width={720}
                height={400}
                decoding="async"
                onError={() => setSceneFailed(true)}
                className="h-40 w-auto max-w-full object-contain [@media(max-height:640px)]:h-28"
              />
            )}
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.16em] text-muted">
              Chapter {dayIndex}
            </p>
            <h2 className="font-serif text-3xl font-semibold">
              {chapter.title}
            </h2>
            {chapter.recap && (
              <div className="mt-4 w-full rounded-2xl border-2 border-dashed border-line bg-card/70 px-4 py-3">
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-pop">
                  Previously
                </p>
                <p className="mt-1 font-serif text-lg italic leading-snug">
                  {chapter.recap}
                </p>
              </div>
            )}
          </div>
        )}

        {phase === 'sentence' && current && (
          <div className="m-auto flex w-full max-w-md flex-col items-center py-4">
            <SentenceDots total={sentences.length} index={index} />
            <div
              key={index}
              className={`mt-5 w-full rounded-3xl border-2 border-line bg-card px-5 py-6 text-center font-serif text-[1.55rem] leading-relaxed shadow-[0_6px_0_var(--line)] ${leaving ? 'sentence-out' : 'sentence-in'}`}
            >
              {renderSentence(current, index)}
            </div>
          </div>
        )}

        {phase === 'done' && (
          <div className="fade-in mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col pt-2">
            <p className="text-center text-xs font-bold uppercase tracking-[0.16em] text-muted">
              Chapter {dayIndex}
            </p>
            <h2 className="text-center font-serif text-2xl font-semibold leading-tight">
              {chapter.title}
            </h2>
            <div className="mt-2 flex justify-center">
              <button
                type="button"
                onClick={toggleEnglish}
                aria-pressed={showEnglish}
                className="cursor-pointer rounded-full border-2 border-pop px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-pop"
              >
                {showEnglish ? 'Back to the story' : 'Show English'}
              </button>
            </div>
            {/* English replaces each line instead of adding one, so the height never grows. */}
            <div
              ref={storyRef}
              style={{ fontSize: `${storySize}rem` }}
              className="mt-3 min-h-0 flex-1 space-y-[0.55em] overflow-hidden leading-snug"
            >
              {sentences.map((s, i) =>
                showEnglish ? (
                  <p key={i} className="fade-in font-sans text-ink">
                    {s.en}
                  </p>
                ) : (
                  <p key={i} className="font-serif">
                    {renderSentence(s, i)}
                  </p>
                )
              )}
            </div>
          </div>
        )}
      </div>

      <div className="relative border-t border-line bg-card/80 px-4 pb-4 pt-3 backdrop-blur">
        <Suitcase
          mood={phase === 'done' ? 'cheer' : reaction.mood}
          beat={reaction.beat}
          size={44}
          label="Valise is reading along"
          className="pointer-events-none absolute -top-10 right-3 text-ink"
        />
        {phase === 'intro' && (
          <>
            {showHints && <Hint>Tap Begin or swipe left</Hint>}
            <Button className="mt-2 w-full" onClick={advance}>
              Begin chapter →
            </Button>
          </>
        )}

        {phase === 'sentence' && (
          <BottomForSentence
            active={Boolean(active)}
            locked={locked || leaving}
            lookup={lookup}
            hint={showHints && Object.keys(filled).length === 0 && !lookup}
            onNext={advance}
          >
            {tiles.map((tile) =>
              usedTiles.has(tile.id) ? null : (
                <button
                  key={tile.id}
                  type="button"
                  disabled={locked || leaving}
                  onClick={() => tapTile(tile)}
                  className={`min-h-12 cursor-pointer rounded-xl border-2 px-4 font-serif text-lg font-semibold shadow-[0_3px_0_var(--line)] active:translate-y-[2px] active:shadow-none disabled:opacity-50 ${
                    wrongTiles.has(tile.id)
                      ? 'shake border-bad bg-bad-soft text-bad'
                      : 'border-line bg-card'
                  }`}
                >
                  {tile.text}
                </button>
              )
            )}
          </BottomForSentence>
        )}

        {phase === 'done' && (
          <>
            <MeaningStrip
              lookup={lookup}
              fallback="Tap any word to see what it means."
            />
            <Button className="w-full" onClick={() => onDone([...missed])}>
              Finish chapter
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

/** Bottom panel while reading: tiles for a gap, or "Next" for a sentence without one. */
const BottomForSentence = ({
  active,
  locked,
  lookup,
  hint,
  onNext,
  children,
}: {
  active: boolean;
  locked: boolean;
  lookup: Lookup | null;
  hint: boolean;
  onNext: () => void;
  children: ReactNode;
}) => {
  if (!active && !locked) {
    return (
      <>
        <MeaningStrip
          lookup={lookup}
          fallback="No gap here. Read it, then swipe left."
        />
        <Button className="w-full" onClick={onNext}>
          Next sentence →
        </Button>
      </>
    );
  }
  return (
    <>
      {hint ? (
        <Hint>Tap the word that fits the gap</Hint>
      ) : (
        <MeaningStrip
          lookup={lookup}
          fallback="Stuck? Tap any word to see what it means."
        />
      )}
      <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>
    </>
  );
};

/** One dot per sentence: read, current, still to come. */
const SentenceDots = ({ total, index }: { total: number; index: number }) => (
  <div
    className="flex items-center gap-1.5"
    aria-label={`Sentence ${index + 1} of ${total}`}
  >
    {Array.from({ length: total }, (_, i) => (
      <span
        key={i}
        className={`h-2 rounded-full transition-all ${i < index ? 'w-2 bg-accent' : i === index ? 'w-5 bg-accent' : 'w-2 bg-line'}`}
      />
    ))}
  </div>
);

/** Eight dots flying out of a correctly filled word. */
const Burst = () => (
  <span className="burst" aria-hidden="true">
    {Array.from({ length: 8 }, (_, i) => (
      <i key={i} style={{ rotate: `${i * 45}deg` }} />
    ))}
  </span>
);

/** One line above the word bank showing the meaning of the last tapped word. */
const MeaningStrip = ({
  lookup,
  fallback,
}: {
  lookup: Lookup | null;
  fallback: string;
}) => (
  <p className="mb-2 min-h-7 text-center text-sm" aria-live="polite">
    {lookup ? (
      <span
        key={lookup.word + lookup.gloss}
        className="pop inline-block rounded-full bg-pop-soft px-3 py-1"
      >
        <span className="font-serif text-base font-semibold text-pop">
          {lookup.word}
        </span>
        <span className="text-muted"> · </span>
        <span className="font-bold">{lookup.gloss}</span>
      </span>
    ) : (
      <span className="text-muted">{fallback}</span>
    )}
  </p>
);
