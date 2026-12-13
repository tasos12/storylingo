import { Hono } from 'hono';
import type { TriggerResponse } from '@devvit/web/shared';
import { ensureDailyPost, flairPastDailyPosts } from '../core/post';

export const triggers = new Hono();

/** After a new version is installed: flair the daily posts made before flairs existed. */
triggers.post('/on-app-upgrade', async (c) => {
  try {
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
