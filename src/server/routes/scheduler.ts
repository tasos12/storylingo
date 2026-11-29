import { Hono } from 'hono';
import { ensureDailyPost } from '../core/post';

export const scheduler = new Hono();

/** Cron (00:00 UTC): publish today's chapter post. Idempotent per day. */
scheduler.post('/daily-post', async (c) => {
  try {
    const post = await ensureDailyPost();
    console.log(
      `daily post ${post.created ? 'created' : 'exists'}: ${post.id}`
    );
    return c.json({ status: 'ok', postId: post.id }, 200);
  } catch (error) {
    console.error('daily post failed', error);
    return c.json({ status: 'error' }, 500);
  }
});
