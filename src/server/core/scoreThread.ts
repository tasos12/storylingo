import { reddit, type Comment } from '@devvit/web/server';
import { isT1, isT3, type T3 } from '@devvit/web/shared';
import { SCORE_THREAD_TEXT } from '../../shared/share';
import {
  claimScoreThread,
  getScoreThreadId,
  releaseScoreThread,
  setScoreThreadId,
} from './store';

/** The stored pinned comment, unless it is gone or can no longer take replies. */
const liveThread = async (postId: T3): Promise<Comment | null> => {
  const id = await getScoreThreadId(postId);
  if (!isT1(id)) return null;
  try {
    const comment = await reddit.getCommentById(id);
    if (comment.removed || comment.locked || comment.authorName === '[deleted]')
      return null;
    return comment;
  } catch {
    return null;
  }
};

/** Posts the app's score comment on `postId`; pinning happens in `ensurePinned`. */
const createScoreThread = async (postId: T3): Promise<Comment> => {
  const comment = await reddit.submitComment({
    id: postId,
    text: SCORE_THREAD_TEXT,
    runAs: 'APP',
  });
  await setScoreThreadId(postId, comment.id);
  return comment;
};

/**
 * Pins the comment again if it isn't pinned (never pinned, unpinned by a
 * moderator, or replaced by another pinned comment). Throws when pinning
 * fails, e.g. the app isn't a moderator, so no score is posted unpinned.
 */
const ensurePinned = async (comment: Comment): Promise<void> => {
  if (comment.stickied) return;
  await comment.distinguish(true);
};

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const WAIT_TRIES = 6;
const WAIT_MS = 400;

/** The live score comment on `postId`, created if it has none; one request creates it, others wait. */
const findOrCreateScoreThread = async (postId: T3): Promise<Comment> => {
  const existing = await liveThread(postId);
  if (existing) return existing;
  if (await claimScoreThread(postId)) {
    try {
      return await createScoreThread(postId);
    } finally {
      await releaseScoreThread(postId);
    }
  }
  for (let i = 0; i < WAIT_TRIES; i++) {
    await sleep(WAIT_MS);
    const made = await liveThread(postId);
    if (made) return made;
  }
  throw new Error('score comment unavailable');
};

/**
 * The pinned score comment on `postId`, created on first use (older posts,
 * playtest posts, or a pinned comment a moderator removed) and pinned again
 * if it lost its pin. Throws rather than return an unpinned comment.
 */
export const getOrCreateScoreThread = async (postId: T3): Promise<Comment> => {
  const thread = await findOrCreateScoreThread(postId);
  await ensurePinned(thread);
  return thread;
};

/** Pins the score comment on a new post; never fails the post itself. */
export const tryPinScoreThread = async (postId: string): Promise<void> => {
  if (!isT3(postId)) return;
  try {
    await getOrCreateScoreThread(postId);
  } catch (error) {
    console.warn('score comment setup failed', error);
  }
};
