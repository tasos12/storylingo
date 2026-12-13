import { LANGS, type DayStats, type Lang } from './types.ts';

/** Realtime channel that announces how many readers finished a chapter. */
export const readersChannel = (dayIndex: number): string =>
  `readers_day_${dayIndex}`;

/** Readers who finished the chapter, per language. */
export type ReadersMessage = { finished: DayStats };

export const emptyStats = (): DayStats => ({ es: 0, fr: 0, de: 0 });

/** Readers across all three languages. */
export const totalReaders = (stats: DayStats): number =>
  LANGS.reduce((sum, lang) => sum + stats[lang], 0);

/** Counts only grow, so the larger value per language is the freshest. */
export const maxStats = (a: DayStats, b: DayStats): DayStats => ({
  es: Math.max(a.es, b.es),
  fr: Math.max(a.fr, b.fr),
  de: Math.max(a.de, b.de),
});

export const sameStats = (a: DayStats, b: DayStats): boolean =>
  LANGS.every((lang) => a[lang] === b[lang]);

/**
 * The language of each suitcase on the carousel: one per reader up to `max`,
 * shared out in proportion to readers per language and mixed evenly, so the
 * belt never shows all of one colour followed by all of another.
 */
export const luggageFor = (stats: DayStats, max: number): Lang[] => {
  const total = totalReaders(stats);
  const credit = emptyStats();
  const bags: Lang[] = [];
  for (let i = 0; i < Math.min(total, max); i++) {
    let best: Lang = 'es';
    for (const lang of LANGS) {
      credit[lang] += stats[lang];
      if (credit[lang] > credit[best]) best = lang;
    }
    credit[best] -= total;
    bags.push(best);
  }
  return bags;
};
