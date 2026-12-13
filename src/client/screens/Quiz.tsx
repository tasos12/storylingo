import { useState } from 'react';
import type { ChoiceQuestion } from '../../shared/types';
import { Suitcase } from '../art/Suitcase';
import { playCorrect, playWrong } from '../sound';
import { Button, Hint, SoundToggle } from '../ui';

export type QuizResult = {
  /** First-attempt outcome per question, keyed by word id. */
  correct: string[];
  wrong: string[];
};

type Props = {
  questions: ChoiceQuestion[];
  title: string;
  /** Wrong answers come back at the end of the queue (practice), or not (warm-up). */
  requeue: boolean;
  showHints: boolean;
  onProgress: (fraction: number) => void;
  onDone: (result: QuizResult) => void;
};

const PRAISE = ['Nice!', 'Exactly.', 'Spot on.', 'Yes!', 'Perfect.'];

export const Quiz = ({
  questions,
  title,
  requeue,
  showHints,
  onProgress,
  onDone,
}: Props) => {
  const [queue, setQueue] = useState(questions);
  const [picked, setPicked] = useState<string | null>(null);
  const [answeredOnce, setAnsweredOnce] = useState<Set<ChoiceQuestion>>(
    new Set()
  );
  const [result, setResult] = useState<QuizResult>({ correct: [], wrong: [] });
  const [cleared, setCleared] = useState(0);
  // Questions sent back to the end of the queue after a wrong answer.
  const [retrying, setRetrying] = useState<Set<ChoiceQuestion>>(new Set());
  const q = queue[0];

  if (!q) return null;
  const isCorrect = picked === q.answer;
  const isGender = q.kind === 'gender';
  const isRetry = retrying.has(q);

  const choose = (option: string) => {
    if (picked) return;
    setPicked(option);
    if (option === q.answer) playCorrect();
    else playWrong();
    if (!answeredOnce.has(q)) {
      setAnsweredOnce(new Set(answeredOnce).add(q));
      setResult((r) =>
        option === q.answer
          ? { ...r, correct: [...r.correct, q.wordId] }
          : { ...r, wrong: [...r.wrong, q.wordId] }
      );
    }
  };

  const next = () => {
    const [head, ...rest] = queue;
    if (!head) return;
    const nextQueue = !isCorrect && requeue ? [...rest, head] : rest;
    if (!isCorrect && requeue) setRetrying(new Set(retrying).add(head));
    const nextCleared = isCorrect || !requeue ? cleared + 1 : cleared;
    setCleared(nextCleared);
    onProgress(nextCleared / questions.length);
    setPicked(null);
    if (nextQueue.length === 0) {
      onDone(result);
      return;
    }
    setQueue(nextQueue);
  };

  const optionClass = (option: string) => {
    if (!picked) return 'border-line bg-card hover:border-accent';
    if (option === q.answer) return 'border-good bg-good-soft text-good';
    if (option === picked) return 'border-bad bg-bad-soft text-bad';
    return 'border-line bg-card opacity-50';
  };

  return (
    <div className="relative flex min-h-0 flex-1 flex-col px-4 pb-4">
      <SoundToggle className="absolute right-3 top-1 z-10" />
      <p className="px-10 text-center font-serif text-lg italic text-muted">
        {title}
      </p>

      <div
        key={`${q.wordId}-${q.kind}-${cleared}-${isRetry ? 'retry' : 'first'}`}
        className="rise flex flex-1 min-h-0 flex-col justify-center"
      >
        {isRetry && (
          <p className="mx-auto mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-bad-soft px-3 py-1 text-sm font-bold text-bad">
            <svg
              width="14"
              height="14"
              viewBox="0 0 16 16"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M13 8a5 5 0 1 1-1.5-3.6" />
              <path d="M13 2.5v3h-3" />
            </svg>
            Second try: you missed this one
          </p>
        )}
        <p className="text-center text-sm font-bold uppercase tracking-[0.14em] text-muted">
          {q.hint}
        </p>
        <p className="mt-2 text-center font-serif text-4xl font-semibold leading-tight [@media(max-height:640px)]:text-3xl">
          {isGender ? (
            <>
              <span className="text-accent">___</span> {q.prompt}
            </>
          ) : (
            q.prompt
          )}
        </p>
        {showHints && cleared === 0 && !picked && <Hint>Pick one answer</Hint>}

        <div
          className={`mt-6 grid gap-3 [@media(max-height:640px)]:mt-4 [@media(max-height:640px)]:gap-2 ${isGender ? (q.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2') : 'grid-cols-1 sm:grid-cols-2'}`}
        >
          {q.options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => choose(option)}
              disabled={picked !== null}
              className={`min-h-14 cursor-pointer rounded-2xl border-2 px-4 py-3 [@media(max-height:640px)]:min-h-12 [@media(max-height:640px)]:py-2 text-left text-lg font-bold transition-colors ${isGender ? 'text-center' : ''} ${optionClass(option)}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div
        className="min-h-[7.5rem] [@media(max-height:640px)]:min-h-[6.5rem]"
        aria-live="polite"
      >
        {picked && (
          <div
            className={`pop rounded-2xl p-4 [@media(max-height:640px)]:p-3 ${isCorrect ? 'bg-good-soft' : 'bg-bad-soft'}`}
          >
            <div className="flex items-center gap-3">
              <Suitcase
                mood={isCorrect ? 'happy' : 'oops'}
                beat={`${q.wordId}-${cleared}`}
                size={42}
                label={isCorrect ? 'Valise is happy' : 'Valise winces'}
                className="shrink-0 text-ink"
              />
              <div>
                <p
                  className={`font-extrabold ${isCorrect ? 'text-good' : 'text-bad'}`}
                >
                  {isCorrect
                    ? isRetry
                      ? 'Got it this time!'
                      : PRAISE[cleared % PRAISE.length]
                    : `It's “${q.answer}”`}
                </p>
                {!isCorrect && requeue && (
                  <p className="text-sm text-muted">
                    You'll see this one again in a moment.
                  </p>
                )}
              </div>
            </div>
            <Button
              className="mt-3 w-full [@media(max-height:640px)]:mt-2"
              onClick={next}
            >
              Continue
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
