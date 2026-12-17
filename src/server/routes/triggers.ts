import { Hono } from 'hono';
import type { TriggerResponse } from '@devvit/web/shared';
import { ensureDailyPost, flairPastDailyPosts, todayIndex } from '../core/post';
import { tryPinScoreThread } from '../core/scoreThread';
import { getDailyPostId } from '../core/store';

export const triggers = new Hono();

/**
 * After a new version is installed: flair the daily posts made before flairs
 * existed, and pin the score comment on today's post if it has none yet
 * (older posts get theirs when someone first shares a score there).
 */
triggers.post('/on-app-upgrade', async (c) => {
  try {
    const todays = await getDailyPostId(todayIndex());
    if (todays) await tryPinScoreThread(todays);
    const count = await flairPastDailyPosts();
    return c.json<TriggerResponse>(
      { status: 'success', message: `Flaired ${count} daily posts` },
      200
    );
  } catch (error) {
    console.error(`Error flairing posts: ${error}`);
    return c.json<TriggerResponse>(
      { status: 'error', message: 'Failed to flair posts' },
      400
    );
  }
});

triggers.post('/on-app-install', async (c) => {
  try {
    const post = await ensureDailyPost();
    return c.json<TriggerResponse>(
      { status: 'success', message: `Daily post ${post.id} ready` },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<TriggerResponse>(
      { status: 'error', message: 'Failed to create post' },
      400
    );
  }
});
