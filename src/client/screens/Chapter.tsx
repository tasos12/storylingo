import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChapterPayload } from '../../shared/types';
import { Suitcase, type Mood } from '../art/Suitcase';
import { Button, Hint } from '../ui';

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

export const Chapter = ({
  chapter,
  dayIndex,
  scene,
  showHints,
  onProgress,
  onDone,
  onTranslate,
}: Props) => {
  const gaps = useMemo(
    () =>
      chapter.sentences.flatMap((s) =>
        s.segments.flatMap((seg) => (seg.type === 'gap' ? [seg] : []))
      ),
    [chapter]
  );
  const [filled, setFilled] = useState<Record<number, string>>({});
  const [usedTiles, setUsedTiles] = useState<Set<number>>(new Set());
  const [shakeTile, setShakeTile] = useState<number | null>(null);
  const [missed, setMissed] = useState<Set<string>>(new Set());
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [reaction, setReaction] = useState<{ mood: Mood; beat: number }>({
    mood: 'idle',
    beat: 0,
  });
  const [sceneFailed, setSceneFailed] = useState(false);
  // Last word the player tapped, shown in the meaning strip above the bank.
  const [lookup, setLookup] = useState<{
    key: string;
    word: string;
    gloss: string;
  } | null>(null);
  const [lookups, setLookups] = useState(0);

  const tiles: Tile[] = useMemo(
    () => chapter.bank.map((text, id) => ({ id, text })),
    [chapter]
  );
  const active = gaps.find((g) => filled[g.gapIndex] === undefined);
  const complete = !active;

  // The story unfolds one sentence at a time: everything up to the sentence
  // holding the current gap is visible; the rest appears as gaps are filled.
  const sentenceOfGap = useMemo(() => {
    const map = new Map<number, number>();
    chapter.sentences.forEach((s, i) =>
      s.segments.forEach((seg) => {
        if (seg.type === 'gap') map.set(seg.gapIndex, i);
      })
    );
    return map;
  }, [chapter]);
  const lastVisible = complete
    ? chapter.sentences.length - 1
    : (sentenceOfGap.get(active.gapIndex) ?? 0);
  const newestRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    newestRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [lastVisible]);

  const tapTile = (tile: Tile) => {
    if (!active || usedTiles.has(tile.id)) return;
    if (tile.text === active.answer) {
      const next = { ...filled, [active.gapIndex]: tile.text };
      setFilled(next);
      setUsedTiles(new Set(usedTiles).add(tile.id));
      onProgress(Object.keys(next).length / gaps.length);
      setReaction((r) => ({ mood: 'happy', beat: r.beat + 1 }));
    } else {
      setShakeTile(tile.id);
      setMissed(new Set(missed).add(active.wordId));
      setReaction((r) => ({ mood: 'oops', beat: r.beat + 1 }));
      window.setTimeout(() => setShakeTile(null), 520);
    }
  };

  const lookUp = (key: string, word: string, gloss: string) => {
    setLookup({ key, word, gloss });
    if (lookups === 0) onTranslate();
    setLookups((n) => n + 1);
  };

  const toggleTranslation = (i: number) => {
    const next = new Set(revealed);
    if (next.has(i)) next.delete(i);
    else {
      next.add(i);
      onTranslate();
    }
    setRevealed(next);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-4">
        {scene && !sceneFailed && (
          <img
            src={scene.src}
            alt={scene.alt}
            width={720}
            height={400}
            decoding="async"
            onError={() => setSceneFailed(true)}
            className="rise mx-auto mb-1 h-36 w-auto max-w-full object-contain"
          />
        )}
        <p className="text-center text-xs font-bold uppercase tracking-[0.16em] text-muted">
          Chapter {dayIndex}
        </p>
        <h2 className="text-center font-serif text-3xl font-semibold">
          {chapter.title}
        </h2>
        {chapter.recap && (
          <p className="mx-auto mt-2 max-w-md text-center font-serif text-sm italic text-muted">
            Previously: {chapter.recap}
          </p>
        )}

        <div className="mx-auto mt-5 max-w-md space-y-3 font-serif text-[1.3rem] leading-relaxed">
          {chapter.sentences.slice(0, lastVisible + 1).map((s, i) => (
            <div
              key={i}
              ref={i === lastVisible ? newestRef : undefined}
              className={i > 0 ? 'rise' : undefined}
            >
              <p>
                {s.segments.map((seg, j) => {
                  if (seg.type === 'text')
                    return <span key={j}>{seg.value}</span>;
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
                  const isActive = active?.gapIndex === seg.gapIndex;
                  if (value) {
                    return (
                      <span
                        key={j}
                        className="pop rounded-md bg-good-soft px-1 font-semibold text-good"
                      >
                        {value}
                      </span>
                    );
                  }
                  return (
                    <span
                      key={j}
                      aria-label={isActive ? 'current gap' : 'gap'}
                      className={`inline-block min-w-[4.5rem] rounded-md border-b-[3px] align-baseline ${isActive ? 'border-accent bg-accent-soft' : 'border-line'}`}
                    >
                      &nbsp;
                    </span>
                  );
                })}
                {complete && (
                  <button
                    type="button"
                    aria-expanded={revealed.has(i)}
                    onClick={() => toggleTranslation(i)}
                    className="ml-2 cursor-pointer rounded-full border border-line px-2 align-middle font-sans text-[0.65rem] font-extrabold tracking-wider text-muted"
                  >
                    EN
                  </button>
                )}
              </p>
              {revealed.has(i) && (
                <p className="rise mt-1 font-sans text-base text-muted">
                  {s.en}
                </p>
              )}
            </div>
          ))}
          {!complete && (
            <p
              aria-hidden="true"
              className="text-center font-sans text-xl tracking-[0.4em] text-line"
            >
              • • •
            </p>
          )}
        </div>

        {complete && (
          <div className="rise mx-auto mt-6 max-w-md rounded-2xl border-2 border-dashed border-line p-4 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              To be continued…
            </p>
            <p className="mt-1 font-serif text-lg italic">{chapter.teaser}</p>
          </div>
        )}
      </div>

      <div className="relative border-t border-line bg-card/80 px-4 pt-3 pb-4 backdrop-blur">
        <Suitcase
          mood={complete ? 'cheer' : reaction.mood}
          beat={reaction.beat}
          size={44}
          label="Valise is watching you read"
          className="pointer-events-none absolute -top-10 right-3 text-ink"
        />
        {complete ? (
          <>
            <MeaningStrip
              lookup={lookup}
              fallback="Tap EN to see a whole sentence in English."
            />
            <Button className="w-full" onClick={() => onDone([...missed])}>
              Finish chapter
            </Button>
          </>
        ) : (
          <>
            {showHints && Object.keys(filled).length === 0 && !lookup ? (
              <Hint>Tap a tile to fill the highlighted gap</Hint>
            ) : (
              <MeaningStrip
                lookup={lookup}
                fallback="Stuck? Tap any word in the story to see what it means."
              />
            )}
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {tiles.map((tile) =>
                usedTiles.has(tile.id) ? null : (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => tapTile(tile)}
                    className={`min-h-12 cursor-pointer rounded-xl border-2 border-line bg-card px-4 font-serif text-lg font-semibold shadow-[0_3px_0_var(--line)] active:translate-y-[2px] active:shadow-none ${shakeTile === tile.id ? 'shake border-bad text-bad' : ''}`}
                  >
                    {tile.text}
                  </button>
                )
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/** One line above the word bank showing the meaning of the last tapped word. */
const MeaningStrip = ({
  lookup,
  fallback,
}: {
  lookup: { word: string; gloss: string } | null;
  fallback: string;
}) => (
  <p className="mb-2 min-h-7 text-center text-sm" aria-live="polite">
    {lookup ? (
      <span
        key={lookup.word + lookup.gloss}
        className="pop inline-block rounded-full bg-accent-soft px-3 py-1"
      >
        <span className="font-serif text-base font-semibold text-accent">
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
