import { arcPositionFor, dayForIndex } from './content/index.ts';

export type NextChapterInput = {
  /** Today's day index; later days have no post yet. */
  today: number;
  /** The chapter the player is on now. */
  current: number;
  /** Days the player has finished. */
  played: ReadonlySet<number>;
  /** Days that have a daily post. */
  posted: ReadonlySet<number>;
};

/**
 * Chapters to suggest after finishing one, best first: the chapters missed in
 * the story the player is reading, in story order (so the plot makes sense),
 * then every other unplayed chapter, newest first. Empty when all caught up.
 */
export const nextChapterCandidates = ({
  today,
  current,
  played,
  posted,
}: NextChapterInput): number[] => {
  const open = (day: number) =>
    day >= 1 &&
    day <= today &&
    day !== current &&
    !played.has(day) &&
    posted.has(day);

  const candidates: number[] = [];
  const content = dayForIndex(current);
  const position = content ? arcPositionFor(content) : null;
  if (position) {
    const first = current - position.index;
    for (let day = first; day < first + position.chapters; day++)
      if (open(day)) candidates.push(day);
  }
  for (let day = today; day >= 1; day--)
    if (open(day) && !candidates.includes(day)) candidates.push(day);
  return candidates;
};
