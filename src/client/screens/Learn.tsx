import { useState } from 'react';
import type { Flashcard } from '../../shared/types';
import { genderTextClass } from '../meta';
import { Button, GenderMark, Hint } from '../ui';

type Props = {
  cards: Flashcard[];
  showHints: boolean;
  onProgress: (fraction: number) => void;
  onDone: () => void;
};

const wordWithArticle = (c: Flashcard) =>
  c.article
    ? c.article.endsWith("'")
      ? `${c.article}${c.word}`
      : `${c.article} ${c.word}`
    : c.word;

export const Learn = ({ cards, showHints, onProgress, onDone }: Props) => {
  const [queue, setQueue] = useState(cards);
  const [flipped, setFlipped] = useState(false);
  const [learned, setLearned] = useState(0);
  const [flips, setFlips] = useState(0);
  const card = queue[0];

  if (!card) return null;

  const advance = (gotIt: boolean) => {
    const [head, ...rest] = queue;
    if (!head) return;
    setFlipped(false);
    if (gotIt) {
      const nextLearned = learned + 1;
      setLearned(nextLearned);
      onProgress(nextLearned / cards.length);
      if (rest.length === 0) {
        onDone();
        return;
      }
      // Wait for the card to flip back before swapping the content.
      window.setTimeout(() => setQueue(rest), 160);
    } else {
      window.setTimeout(() => setQueue([...rest, head]), 160);
    }
  };

  const flip = () => {
    setFlipped((f) => !f);
    setFlips((n) => n + 1);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col px-4 pb-4">
      <p className="text-center font-serif text-lg italic text-muted">
        Today's words: {learned}/{cards.length}
      </p>

      <div className="flip relative mx-auto mt-3 w-full max-w-sm flex-1 min-h-0 max-h-[26rem]">
        <button
          type="button"
          onClick={flip}
          aria-label={flipped ? 'Show word' : 'Show meaning'}
          className={`flip-inner cursor-pointer ${flipped ? 'flipped' : ''}`}
        >
          <div className="flip-face flex flex-col items-center justify-center rounded-3xl border-2 border-line bg-card p-6 shadow-[0_6px_0_var(--line)]">
            {card.gender && <GenderMark gender={card.gender} showLabel />}
            <p
              className={`mt-3 font-serif text-4xl font-semibold leading-tight ${genderTextClass(card.gender)}`}
            >
              {wordWithArticle(card)}
            </p>
            <p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-pop">
              tap to flip
            </p>
          </div>
          <div className="flip-face flip-back flex flex-col items-center justify-center gap-5 rounded-3xl border-2 border-accent bg-card p-6 shadow-[0_6px_0_var(--accent-soft)]">
            <p className="font-serif text-3xl font-semibold">{card.en}</p>
            {card.example && (
              <p className="text-center font-serif text-lg leading-snug text-muted">
                “{card.example.before}
                <mark className="rounded bg-accent-soft px-1 font-semibold text-accent">
                  {card.example.word}
                </mark>
                {card.example.after}”
              </p>
            )}
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
              from today's chapter
            </p>
          </div>
        </button>
      </div>

      {showHints && flips === 0 && (
        <Hint>Tap the card to see what it means</Hint>
      )}

      <div
        className={`mt-4 grid grid-cols-2 gap-3 transition-opacity ${flipped ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        <Button variant="soft" onClick={() => advance(false)}>
          Again
        </Button>
        <Button onClick={() => advance(true)}>Got it</Button>
      </div>
    </div>
  );
};
