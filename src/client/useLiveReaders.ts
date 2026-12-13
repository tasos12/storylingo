import { useEffect, useMemo, useState } from 'react';
import { connectRealtime, disconnectRealtime } from '@devvit/web/client';
import {
  emptyStats,
  maxStats,
  readersChannel,
  type ReadersMessage,
} from '../shared/live';
import { LANGS, type DayStats } from '../shared/types';

const isStats = (value: unknown): value is DayStats =>
  typeof value === 'object' &&
  value !== null &&
  LANGS.every((lang) => typeof Reflect.get(value, lang) === 'number');

/**
 * Readers who finished this chapter, per language, updated live as others
 * finish. `known` is the latest count from the server; live values only add to it.
 */
export const useLiveReaders = (
  dayIndex: number | null,
  known: DayStats
): DayStats => {
  const [live, setLive] = useState<DayStats>(emptyStats);

  useEffect(() => {
    if (dayIndex === null) return;
    const channel = readersChannel(dayIndex);
    try {
      connectRealtime<ReadersMessage>({
        channel,
        onMessage: (msg) => {
          const finished: unknown = msg.finished;
          if (isStats(finished)) setLive((prev) => maxStats(prev, finished));
        },
      });
    } catch (error) {
      // Live updates are a bonus: the count from the server still shows.
      console.warn('realtime unavailable', error);
      return;
    }
    return () => disconnectRealtime(channel);
  }, [dayIndex]);

  const { es, fr, de } = known;
  return useMemo(() => maxStats({ es, fr, de }, live), [es, fr, de, live]);
};
