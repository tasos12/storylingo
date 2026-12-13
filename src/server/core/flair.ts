import { context, reddit, redis } from '@devvit/web/server';
import type { T3 } from '@devvit/web/shared';
import { dayForIndex } from '../../shared/content/index';

/**
 * Daily posts are flaired with their story's name ("The Storm"), so clicking
 * the flair on Reddit lists every chapter of that story. One mod-only flair
 * template per story, created on first use.
 */
const templateKey = (story: string) => `flair:story:${story}`;

const FLAIR_STYLE = { backgroundColor: '#4B2A5E', textColor: 'light' } as const;

const findOrCreateTemplate = async (story: string): Promise<string> => {
  const subredditName = context.subredditName;
  const existing = (await reddit.getPostFlairTemplates(subredditName)).find(
    (t) => t.text === story
  );
  const template =
    existing ??
    (await reddit.createPostFlairTemplate({
      subredditName,
      text: story,
      modOnly: true,
      allowUserEdits: false,
      allowableContent: 'text',
      ...FLAIR_STYLE,
    }));
  await redis.set(templateKey(story), template.id);
  return template.id;
};

const templateFor = async (story: string): Promise<string> =>
  (await redis.get(templateKey(story))) ?? findOrCreateTemplate(story);

/**
 * Sets the story flair on a daily post and returns whether it worked.
 * Never throws: a missing flair must not block the post.
 */
export const flairDailyPost = async (
  postId: T3,
  dayIndex: number
): Promise<boolean> => {
  const story = dayForIndex(dayIndex)?.arc;
  if (!story) return false;
  const apply = async (flairTemplateId: string) =>
    reddit.setPostFlair({
      subredditName: context.subredditName,
      postId,
      flairTemplateId,
      text: story,
    });
  try {
    await apply(await templateFor(story));
    return true;
  } catch {
    // The cached template may have been deleted by a mod: look it up again once.
    try {
      await redis.del(templateKey(story));
      await apply(await findOrCreateTemplate(story));
      return true;
    } catch (error) {
      console.warn(`post flair failed for day ${dayIndex}`, error);
      return false;
    }
  }
};
