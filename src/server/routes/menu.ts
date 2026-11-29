import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { DAYS } from '../../shared/content/index';
import { ensureDailyPost } from '../core/post';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await ensureDailyPost();
    return c.json<UiResponse>(
      {
        showToast: post.created
          ? "Today's chapter is live"
          : "Today's chapter already exists",
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>({ showToast: 'Failed to create post' }, 400);
  }
});

menu.post('/test-chapter', async (c) =>
  c.json<UiResponse>(
    {
      showForm: {
        name: 'testChapterForm',
        form: {
          title: 'Post a test chapter',
          description:
            'Creates a playtest post for any chapter. It saves no streak, stamps or stickers.',
          acceptLabel: 'Create post',
          fields: [
            {
              type: 'select',
              name: 'chapter',
              label: 'Chapter',
              required: true,
              defaultValue: ['1'],
              options: DAYS.map((d) => ({
                label: `Chapter ${d.day} · ${d.chapterTitle}`,
                value: String(d.day),
              })),
            },
          ],
        },
      },
    },
    200
  )
);
