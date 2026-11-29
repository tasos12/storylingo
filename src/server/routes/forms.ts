import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { DAYS } from '../../shared/content/index';
import { createTestPost } from '../core/post';

export const forms = new Hono();

type TestChapterValues = { chapter?: string[] };

forms.post('/test-chapter-submit', async (c) => {
  const { chapter } = await c.req.json<TestChapterValues>();
  const dayIndex = Number(chapter?.[0]);
  if (!Number.isInteger(dayIndex) || dayIndex < 1 || dayIndex > DAYS.length) {
    return c.json<UiResponse>({ showToast: 'Pick a chapter' }, 400);
  }
  try {
    const postId = await createTestPost(dayIndex);
    return c.json<UiResponse>(
      {
        showToast: `Test post for chapter ${dayIndex} created`,
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${postId}`,
      },
      200
    );
  } catch (error) {
    console.error('test post failed', error);
    return c.json<UiResponse>({ showToast: 'Failed to create test post' }, 400);
  }
});
