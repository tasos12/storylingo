import { context, reddit } from '@devvit/web/server';
import { isT3 } from '@devvit/web/shared';
import { dateLabelFor, dayIndexAt } from '../../shared/day';
import { dayForIndex } from '../../shared/content/index';
import { flairDailyPost } from './flair';
import { tryPinScoreThread } from './scoreThread';
import {
  getDailyPostId,
  isFlaired,
  markFlaired,
  setDailyPostId,
} from './store';

export const todayIndex = (): number => dayIndexAt(Date.now());

export const contentFor = dayForIndex;

/** Day index stored on the post at creation; falls back to today. */
export const dayIndexForPost = (): number => {
  const raw = context.postData?.dayIndex;
  return typeof raw === 'number' && raw >= 1 ? raw : todayIndex();
};

export type DailyPost = { id: string; created: boolean };

/** True when the stored post can still be played (not removed, spammed or deleted). */
export const isLive = async (postId: string): Promise<boolean> => {
  if (!isT3(postId)) return false;
  try {
    const post = await reddit.getPostById(postId);
    return !post.removed && !post.spam && !post.removedByCategory;
  } catch {
    return false;
  }
};

/** Creates the post for `dayIndex` once; repeated calls return the existing post unless it was removed. */
export const ensureDailyPost = async (
  dayIndex = todayIndex()
): Promise<DailyPost> => {
  const existing = await getDailyPostId(dayIndex);
  if (existing && (await isLive(existing)))
    return { id: existing, created: false };

  const day = contentFor(dayIndex);
  const title = `Day ${dayIndex}: ${day?.chapterTitle ?? 'A new chapter'} (${dateLabelFor(dayIndex)}) | Learn Spanish, French or German in 4 minutes`;
  const post = await reddit.submitCustomPost({
    subredditName: context.subredditName,
    title,
    entry: 'default',
    postData: { dayIndex },
    textFallback: {
      text: `Chapter ${dayIndex} of today's story. Learn 5 words, then use them to finish the chapter.`,
    },
  });
  await setDailyPostId(dayIndex, post.id);
  if (await flairDailyPost(post.id, dayIndex)) await markFlaired(dayIndex);
  await tryPinScoreThread(post.id);
  return { id: post.id, created: true };
};

/** Gives earlier daily posts their story flair, once each (run after an upgrade). */
export const flairPastDailyPosts = async (): Promise<number> => {
  let flaired = 0;
  for (let day = 1; day <= todayIndex(); day++) {
    const id = await getDailyPostId(day);
    if (!id || !isT3(id) || (await isFlaired(day))) continue;
    if (await flairDailyPost(id, day)) {
      await markFlaired(day);
      flaired++;
    }
  }
  return flaired;
};

/** Playtest posts carry `test: true`; they never save progress. */
export const isTestPost = (): boolean => context.postData?.test === true;

/** Moderator tool: a fresh post for any chapter, for playtesting. */
export const createTestPost = async (dayIndex: number): Promise<string> => {
  const day = contentFor(dayIndex);
  const post = await reddit.submitCustomPost({
    subredditName: context.subredditName,
    title: `[Test] Chapter ${dayIndex}: ${day?.chapterTitle ?? 'Unknown'}`,
    entry: 'default',
    postData: { dayIndex, test: true },
    textFallback: { text: `Playtest post for chapter ${dayIndex}.` },
  });
  await tryPinScoreThread(post.id);
  return post.id;
};
