import { isLang, type HistoryEntry, type Lang, type Profile } from './types.ts';

export const emptyProfile = (): Profile => ({
  lang: null,
  streak: 0,
  bestStreak: 0,
  lastCompletedDay: -1,
  totalWords: 0,
  daysPlayed: 0,
});

/**
 * The streak a player *currently* holds on `todayIndex`: it survives as long as
 * they completed yesterday or today, otherwise it has lapsed to 0.
 */
export const liveStreak = (profile: Profile, todayIndex: number): number =>
  profile.lastCompletedDay >= todayIndex - 1 ? profile.streak : 0;

export type CompletionOutcome = { profile: Profile; streakExtended: boolean };

/**
 * Applies a finished session. Only today's chapter moves the streak; older
 * posts stay playable for practice but never extend or break it.
 */
export const applyCompletion = (
  profile: Profile,
  todayIndex: number,
  isToday: boolean,
  wordsLearned: number
): CompletionOutcome => {
  const next: Profile = {
    ...profile,
    totalWords: profile.totalWords + wordsLearned,
    daysPlayed: profile.daysPlayed + 1,
  };
  if (!isToday || profile.lastCompletedDay === todayIndex) {
    return { profile: next, streakExtended: false };
  }
  next.streak =
    profile.lastCompletedDay === todayIndex - 1 ? profile.streak + 1 : 1;
  next.bestStreak = Math.max(profile.bestStreak, next.streak);
  next.lastCompletedDay = todayIndex;
  return { profile: next, streakExtended: true };
};

// ---------- Spaced repetition (Leitner boxes) ----------

/** Days until the next review for boxes 1..5. */
export const BOX_INTERVALS = [1, 2, 4, 7, 14] as const;
const MAX_BOX = BOX_INTERVALS.length;

export type SrsEntry = { box: number; due: number };
export type SrsMap = Record<string, SrsEntry>;

export const encodeSrs = (e: SrsEntry): string => `${e.box}:${e.due}`;
export const decodeSrs = (raw: string): SrsEntry | null => {
  const [box, due] = raw.split(':').map(Number);
  if (
    box === undefined ||
    due === undefined ||
    Number.isNaN(box) ||
    Number.isNaN(due)
  ) {
    return null;
  }
  return { box, due };
};

const intervalFor = (box: number): number =>
  BOX_INTERVALS[Math.min(box, MAX_BOX) - 1] ?? 1;

/** New words enter box 1 and come back tomorrow. Known words are left alone. */
export const introduce = (map: SrsMap, ids: string[], day: number): SrsMap => {
  const next = { ...map };
  for (const id of ids) {
    if (!next[id]) next[id] = { box: 1, due: day + intervalFor(1) };
  }
  return next;
};

export const review = (
  map: SrsMap,
  id: string,
  correct: boolean,
  day: number
): SrsMap => {
  const current = map[id] ?? { box: 1, due: day };
  const box = correct ? Math.min(current.box + 1, MAX_BOX) : 1;
  return { ...map, [id]: { box, due: day + intervalFor(box) } };
};

/** Words due on `day`, most overdue first, then weakest box. */
export const pickDue = (
  map: SrsMap,
  day: number,
  count: number,
  exclude: string[]
): string[] =>
  Object.entries(map)
    .filter(([id, e]) => e.due <= day && !exclude.includes(id))
    .sort(([, a], [, b]) => a.due - b.due || a.box - b.box)
    .slice(0, count)
    .map(([id]) => id);

// ---------- Chapter history (passport stamps, stickers, map) ----------

export const encodeHistory = (lang: Lang, daily: boolean): string =>
  `${lang}|${daily ? 'd' : 'r'}`;

export const parseHistory = (raw: Record<string, string>): HistoryEntry[] =>
  Object.entries(raw)
    .flatMap(([day, value]) => {
      const [lang, kind] = value.split('|');
      const n = Number(day);
      return isLang(lang) && Number.isInteger(n)
        ? [{ day: n, lang, daily: kind === 'd' }]
        : [];
    })
    .sort((a, b) => a.day - b.day);

export type PassportSlot = {
  day: number;
  lang?: Lang | undefined;
  isToday: boolean;
};

/**
 * A 7-day passport page ending today (or the first week, early on). Only
 * chapters played on their own day earn a stamp.
 */
export const passportSlots = (
  history: readonly HistoryEntry[],
  today: number
): PassportSlot[] => {
  const start = Math.max(1, today - 6);
  return Array.from({ length: 7 }, (_, i) => {
    const day = start + i;
    const entry = history.find((h) => h.day === day && h.daily);
    return { day, lang: entry?.lang, isToday: day === today };
  });
};
