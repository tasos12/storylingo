import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';
import { msUntilNextDay } from '../shared/day';
import { emptyStats } from '../shared/live';
import { fetchInit } from './api';
import { SplashView, type SplashData } from './SplashView';
import { useLiveReaders } from './useLiveReaders';

const hoursLeft = () =>
  Math.max(1, Math.round(msUntilNextDay(Date.now()) / 3_600_000));

/** Inline feed card: loads today's chapter and hands it to the view. */
export const Splash = () => {
  const [data, setData] = useState<SplashData | null>(null);
  const [title, setTitle] = useState('Storylingo');
  const [known, setKnown] = useState(emptyStats);
  const stats = useLiveReaders(data?.dayIndex ?? null, known);

  useEffect(() => {
    void fetchInit()
      .then((d) => {
        if (d.type !== 'init') return;
        const done = d.step === 'done';
        const story = d.arcPosition?.name ?? d.arc;
        const chapter = d.arcPosition ? d.arcPosition.index + 1 : null;
        setTitle(
          chapter === null
            ? `${story} - ${d.chapterTitle}`
            : `${story} - ${chapter}. ${d.chapterTitle}`
        );
        setKnown(d.finishedToday);
        setData({
          dayIndex: d.dayIndex,
          story,
          chapter,
          chapterTitle: d.chapterTitle,
          scene: d.scene,
          words: d.words,
          streak: d.profile.streak,
          stickers: d.stickers,
          lang: d.profile.lang,
          done,
          started: !done && d.step !== 'warmup' && d.session !== null,
          hoursLeft: hoursLeft(),
        });
        if (d.profile.lang)
          document.documentElement.dataset.lang = d.profile.lang;
      })
      .catch(() => undefined);
  }, []);

  return (
    <SplashView
      data={data}
      stats={stats}
      onStart={(e) => requestExpandedMode(e.nativeEvent, 'game', { title })}
    />
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
