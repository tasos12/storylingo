/**
 * Day 1 of the story. Every UTC midnight after this starts a new day/chapter.
 * Days before launch clamp to day 1 so playtesting works early.
 */
export const LAUNCH_UTC = Date.UTC(2026, 10, 20);
const DAY_MS = 24 * 60 * 60 * 1000;

export const dayIndexAt = (nowMs: number): number =>
  Math.max(1, Math.floor((nowMs - LAUNCH_UTC) / DAY_MS) + 1);

/** Maps an ever-growing day index onto the finite content library (cycles). */
export const contentDayFor = (dayIndex: number, contentDays: number): number =>
  ((Math.max(1, dayIndex) - 1) % contentDays) + 1;

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export const dateLabelFor = (dayIndex: number): string => {
  const d = new Date(LAUNCH_UTC + (dayIndex - 1) * DAY_MS);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};

/** Milliseconds until the next UTC midnight (next chapter). */
export const msUntilNextDay = (nowMs: number): number =>
  DAY_MS - (nowMs % DAY_MS);
