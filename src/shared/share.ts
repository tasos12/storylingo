import { LANG_NAMES, type Lang } from './types.ts';

/**
 * Score sharing follows Reddit's rules for game comments: the player taps a
 * button, edits the prefilled text as they like, and it is posted from their
 * own account as a reply to one pinned app comment on the post.
 */

/** The app's pinned comment that every shared result replies to. */
export const SCORE_THREAD_TEXT =
  "**Share your result here.** Finish today's chapter and tap **Share result**: your score is posted from your account as a reply to this comment. Edit it first to add your own guess for tomorrow.";

export type ScoreLineInput = {
  dayIndex: number;
  lang: Lang;
  wordsToday: number;
  accuracy: number;
  streak: number;
};

/** The one-line summary of a finished chapter that the share form starts with. */
export const scoreLine = ({
  dayIndex,
  lang,
  wordsToday,
  accuracy,
  streak,
}: ScoreLineInput): string => {
  const parts = [`${wordsToday} new words`, `${accuracy}% correct`];
  if (streak > 1) parts.push(`🔥 ${streak}-day streak`);
  return `📖 Storylingo Day ${dayIndex} in ${LANG_NAMES[lang]}: ${parts.join(', ')}`;
};

/** A comment permalink as a full reddit.com URL. */
export const commentUrl = (permalink: string): string =>
  permalink.startsWith('http')
    ? permalink
    : `https://www.reddit.com${permalink.startsWith('/') ? '' : '/'}${permalink}`;
