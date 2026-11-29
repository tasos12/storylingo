import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';
import { msUntilNextDay } from '../shared/day';
import { LANGS, type InitResponse } from '../shared/types';
import { fetchInit } from './api';
import { LANG_META } from './meta';
import { Suitcase } from './art/Suitcase';

type Ready = Extract<InitResponse, { type: 'init' }>;

const hoursLeft = () =>
  Math.max(1, Math.round(msUntilNextDay(Date.now()) / 3_600_000));

/** Inline feed card: name, day, chapter, streak, one clear call to action. */
export const Splash = () => {
  const [data, setData] = useState<Ready | null>(null);

  useEffect(() => {
    void fetchInit()
      .then((d) => {
        if (d.type !== 'init') return;
        setData(d);
        if (d.profile.lang)
          document.documentElement.dataset.lang = d.profile.lang;
      })
      .catch(() => undefined);
  }, []);

  const done = data?.step === 'done';
  const streak = data?.profile.streak ?? 0;
  const lang = data?.profile.lang;
  const started = data && !done && data.step !== 'warmup' && data.session;
  const readers = data
    ? LANGS.reduce((n, l) => n + data.finishedToday[l], 0)
    : 0;

  return (
    <main className="paper relative flex h-full flex-col items-center justify-center gap-3 overflow-hidden px-6 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
        {data ? `Day ${data.dayIndex} · ${data.dateLabel}` : 'Daily story'}
      </p>
      <Suitcase
        mood={done ? 'sleepy' : 'idle'}
        size={72}
        stickers={data?.stickers ?? []}
        label={
          done ? 'Valise is resting until tomorrow' : 'Valise the suitcase'
        }
        className="text-ink"
      />
      <h1 className="font-serif text-4xl font-semibold leading-none sm:text-5xl">
        Storylingo
      </h1>
      <p className="max-w-xs text-muted">
        Learn 5 words, then use them to finish today's chapter in Spanish,
        French or German.
      </p>

      {data && (
        <div className="mt-1 rounded-2xl border-2 border-line bg-card px-5 py-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
            {data.arc} · Chapter {data.dayIndex}
          </p>
          <p className="font-serif text-2xl font-semibold">
            {data.chapterTitle}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={(e) =>
          requestExpandedMode(e.nativeEvent, 'game', {
            title: data
              ? `Storylingo · Chapter ${data.dayIndex}`
              : 'Storylingo',
          })
        }
        className="mt-1 min-h-12 cursor-pointer rounded-2xl bg-accent px-8 font-extrabold tracking-wide text-card shadow-[0_3px_0_color-mix(in_srgb,var(--accent)_60%,black)] active:translate-y-[2px] active:shadow-none"
      >
        {done
          ? 'See your results'
          : started
            ? 'Continue reading'
            : 'Start chapter'}
      </button>

      <p className="min-h-5 text-sm font-bold text-muted">
        {streak > 0 &&
          `${streak}-day streak${lang ? ` · ${LANG_META[lang].english}` : ''}`}
        {streak > 0 && done && ' · '}
        {done && `Next chapter in ~${hoursLeft()}h`}
        {streak === 0 &&
          !done &&
          readers > 1 &&
          `${readers.toLocaleString()} readers today`}
      </p>
    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
