import { Hono, type Context } from 'hono';
import { context, realtime, reddit, type Comment } from '@devvit/web/server';
import { isT3 } from '@devvit/web/shared';
import { dateLabelFor } from '../../shared/day';
import { readersChannel, type ReadersMessage } from '../../shared/live';
import {
  ALBUM,
  arcPositionFor,
  DAYS,
  LIBRARY,
  stickersFromHistory,
} from '../../shared/content/index';
import {
  applyCompletion,
  emptyProfile,
  introduce,
  liveStreak,
  pickDue,
  review,
} from '../../shared/progress';
import { nextChapterCandidates } from '../../shared/next';
import { commentUrl } from '../../shared/share';
import { buildSession } from '../../shared/session';
import {
  isLang,
  MAX_SHARE_LENGTH,
  type CompleteRequest,
  type CompleteResponse,
  type DayContent,
  type DayStats,
  type HistoryEntry,
  type EventRequest,
  type InitResponse,
  type Lang,
  type LanguageRequest,
  type LanguageResponse,
  type NextChapter,
  type NextChapterResponse,
  type Profile,
  type ProgressRequest,
  type ResultSummary,
  type SessionPayload,
  type ShareRequest,
  type ShareResponse,
  type StartResponse,
  type SubscribeResponse,
} from '../../shared/types';
import {
  contentFor,
  dayIndexForPost,
  isLive,
  isTestPost,
  todayIndex,
} from '../core/post';
import {
  appReady,
  endJourney,
  journeyInteraction,
  journeyProgress,
  startJourney,
} from '../core/journey';
import { getOrCreateScoreThread } from '../core/scoreThread';
import {
  bumpStats,
  cacheAvatar,
  getCachedAvatar,
  getDailyPostIds,
  getProfile,
  getResult,
  getSrs,
  getStats,
  getStep,
  getHistory,
  addHistory,
  claimShare,
  getSharedLink,
  isSubscribed,
  markSubscribed,
  releaseShare,
  saveProfile,
  saveResult,
  saveSharedLink,
  saveSrs,
  setStep,
} from '../core/store';

export const api = new Hono();

const REVIEW_COUNT = 3;

const withLiveStreak = (p: Profile, today: number): Profile => ({
  ...p,
  streak: liveStreak(p, today),
});

const sessionFor = async (
  uid: string | undefined,
  day: DayContent,
  lang: Lang,
  today: number
): Promise<SessionPayload> => {
  const todaysIds = day.vocab.map((v) => v.id);
  const reviewIds = uid
    ? pickDue(await getSrs(uid, lang), today, REVIEW_COUNT, todaysIds)
    : [];
  return buildSession({
    day,
    lang,
    library: [...LIBRARY],
    reviewIds,
    days: DAYS,
  });
};

/** The player's snoovatar image, cached for a day; null when they have none. */
const avatarFor = async (
  uid: string | undefined,
  username: string | undefined
): Promise<string | null> => {
  if (!uid || !username) return null;
  try {
    const cached = await getCachedAvatar(uid);
    if (cached !== undefined) return cached || null;
    const url = (await reddit.getSnoovatarUrl(username)) ?? '';
    await cacheAvatar(uid, url);
    return url || null;
  } catch (error) {
    console.warn('snoovatar lookup failed', error);
    return null;
  }
};

api.get('/init', async (c) => {
  const started = Date.now();
  try {
    return await initHandler(c);
  } catch (error) {
    console.error('init failed', error);
    return c.json<InitResponse>(
      {
        type: 'missing',
        message: `Server error: ${error instanceof Error ? error.message : String(error)}`,
      },
      500
    );
  } finally {
    const ms = Date.now() - started;
    if (ms > 2000) console.warn(`slow init: ${ms}ms`);
  }
});

const initHandler = async (c: Context) => {
  const dayIndex = dayIndexForPost();
  const today = todayIndex();
  const day = contentFor(dayIndex);
  if (!day)
    return c.json<InitResponse>(
      { type: 'missing', message: 'No chapter for this day yet.' },
      404
    );

  const uid = context.userId;
  const test = isTestPost();
  const postId = context.postId;
  const [
    profile,
    finishedToday,
    step,
    result,
    subscribed,
    history,
    avatarUrl,
    sharedLink,
  ] = await Promise.all([
    uid ? getProfile(uid) : Promise.resolve(emptyProfile()),
    getStats(dayIndex),
    uid && !test ? getStep(uid, dayIndex) : Promise.resolve('warmup' as const),
    uid && !test ? getResult(uid, dayIndex) : Promise.resolve(null),
    uid ? isSubscribed(uid) : Promise.resolve(false),
    uid ? getHistory(uid) : Promise.resolve<HistoryEntry[]>([]),
    avatarFor(uid, context.username),
    uid && postId ? getSharedLink(uid, postId) : Promise.resolve(null),
  ]);
  const session = profile.lang
    ? await sessionFor(uid, day, profile.lang, today)
    : null;
  void appReady();

  return c.json<InitResponse>({
    type: 'init',
    username: context.username ?? null,
    avatarUrl,
    dayIndex,
    todayIndex: today,
    dateLabel: dateLabelFor(dayIndex),
    chapterTitle: day.chapterTitle,
    arc: day.arc,
    profile: withLiveStreak(profile, today),
    finishedToday,
    session,
    step: result ? 'done' : step,
    result,
    subscribed,
    history,
    stickers: stickersFromHistory(history),
    album: ALBUM.map((row) => ({ ...row, stickers: [...row.stickers] })),
    arcPosition: arcPositionFor(day),
    scene: day.scene
      ? { src: `/scenes/${day.scene}`, alt: day.sceneAlt ?? '' }
      : null,
    words: day.vocab.map(({ en, es, fr, de }) => ({ en, es, fr, de })),
    sharedLink: sharedLink ? commentUrl(sharedLink) : null,
  });
};

api.post('/language', async (c) => {
  const body = await c.req.json<LanguageRequest>();
  if (!isLang(body.lang)) return c.json({ error: 'unknown language' }, 400);
  const day = contentFor(dayIndexForPost());
  if (!day) return c.json({ error: 'missing day' }, 404);

  const uid = context.userId;
  const today = todayIndex();
  let profile = emptyProfile();
  if (uid) {
    profile = { ...(await getProfile(uid)), lang: body.lang };
    await saveProfile(uid, profile);
  } else {
    profile.lang = body.lang;
  }
  const session = await sessionFor(uid, day, body.lang, today);
  return c.json<LanguageResponse>({
    session,
    profile: withLiveStreak(profile, today),
  });
});

api.post('/start', async (c) => {
  const journeyId = await startJourney();
  return c.json<StartResponse>({ journeyId });
});

const STEP_PROGRESS = {
  warmup: 0,
  learn: 0.25,
  practice: 0.5,
  chapter: 0.75,
  done: 1,
} as const;

api.post('/progress', async (c) => {
  const body = await c.req.json<ProgressRequest>();
  const uid = context.userId;
  if (uid && !isTestPost() && body.step !== 'done')
    await setStep(uid, dayIndexForPost(), body.step);
  await journeyProgress(
    body.journeyId,
    STEP_PROGRESS[body.step] ?? 0,
    `step_${body.step}`
  );
  return c.json({ ok: true });
});

api.post('/complete', async (c) => {
  const body = await c.req.json<CompleteRequest>();
  const dayIndex = dayIndexForPost();
  const today = todayIndex();
  const day = contentFor(dayIndex);
  if (!day) return c.json({ error: 'missing day' }, 404);

  const uid = context.userId;
  // Playtest posts compute a full result but never write anything.
  const persist = Boolean(uid) && !isTestPost();
  const isToday = dayIndex === today;
  const accuracy =
    body.total > 0 ? Math.round((body.correct / body.total) * 100) : 100;
  const wordsToday = day.vocab.length;

  const stored = uid ? await getProfile(uid) : emptyProfile();
  const lang: Lang = stored.lang ?? 'es';
  const previous = uid && persist ? await getResult(uid, dayIndex) : null;
  const historyBefore = uid ? await getHistory(uid) : [];
  const newSticker = stickersFromHistory(historyBefore).includes(day.sticker)
    ? null
    : day.sticker;

  let profile = stored;
  let streakExtended = false;
  if (!previous) {
    const outcome = applyCompletion(stored, today, isToday, wordsToday);
    profile = outcome.profile;
    streakExtended = outcome.streakExtended;
  }

  if (uid && persist && !previous) {
    let srs = await getSrs(uid, lang);
    srs = introduce(
      srs,
      day.vocab.map((v) => v.id),
      today
    );
    for (const id of body.reviewCorrect) srs = review(srs, id, true, today);
    for (const id of body.reviewWrong) srs = review(srs, id, false, today);
    await Promise.all([
      saveSrs(uid, lang, srs),
      saveProfile(uid, profile),
      setStep(uid, dayIndex, 'done'),
      bumpStats(dayIndex, lang),
      addHistory(uid, dayIndex, lang, isToday),
    ]);
    if (streakExtended) void setStreakFlair(profile.streak, lang);
  }

  const finishedToday = await getStats(dayIndex);
  if (uid && persist && !previous)
    await announceReaders(dayIndex, finishedToday);

  const result: ResultSummary = previous ?? {
    streak: liveStreak(profile, today),
    bestStreak: profile.bestStreak,
    streakExtended,
    totalWords: profile.totalWords,
    accuracy,
    wordsToday,
    finishedToday,
    teaser: day.teaser,
    chapterTitle: day.chapterTitle,
    isToday,
    newSticker,
  };
  if (uid && persist && !previous) await saveResult(uid, dayIndex, result);
  await endJourney(body.journeyId, accuracy);

  const history =
    uid && persist
      ? await getHistory(uid)
      : [...historyBefore, { day: dayIndex, lang, daily: isToday }];
  return c.json<CompleteResponse>({
    result,
    profile: withLiveStreak(profile, today),
    history,
    stickers: stickersFromHistory(history),
  });
});

/** Tells every open view of this chapter the new reader counts. */
const announceReaders = async (dayIndex: number, finished: DayStats) => {
  try {
    await realtime.send<ReadersMessage>(readersChannel(dayIndex), {
      finished,
    });
  } catch (error) {
    console.warn('realtime send failed', error);
  }
};

const FLAIR_LABEL: Record<Lang, string> = { es: 'ES', fr: 'FR', de: 'DE' };

const setStreakFlair = async (streak: number, lang: Lang) => {
  const username = context.username;
  if (!username) return;
  try {
    await reddit.setUserFlair({
      subredditName: context.subredditName,
      username,
      text: `🔥 ${streak}-day streak (${FLAIR_LABEL[lang]})`,
      backgroundColor: '#F4E9D8',
      textColor: 'dark',
    });
  } catch (error) {
    console.warn('flair update failed', error);
  }
};

/** Candidates checked before giving up, in case some posts were removed. */
const NEXT_TRIES = 3;

const describeChapter = (
  dayIndex: number,
  postId: string
): NextChapter | null => {
  const day = contentFor(dayIndex);
  if (!day) return null;
  const position = arcPositionFor(day);
  return {
    postId,
    dayIndex,
    story: position?.name ?? day.arc,
    chapter: position ? position.index + 1 : null,
    chapterTitle: day.chapterTitle,
  };
};

/**
 * The chapter the result card suggests next: a missed chapter of the story
 * the player is reading, else the newest one they haven't played.
 */
api.get('/next-chapter', async (c) => {
  if (isTestPost()) return c.json<NextChapterResponse>({ next: null });
  try {
    const uid = context.userId;
    const today = todayIndex();
    const [history, posts] = await Promise.all([
      uid ? getHistory(uid) : Promise.resolve<HistoryEntry[]>([]),
      getDailyPostIds(today),
    ]);
    const candidates = nextChapterCandidates({
      today,
      current: dayIndexForPost(),
      played: new Set(history.map((h) => h.day)),
      posted: new Set(posts.keys()),
    });
    for (const dayIndex of candidates.slice(0, NEXT_TRIES)) {
      const postId = posts.get(dayIndex);
      if (!postId || postId === context.postId || !(await isLive(postId)))
        continue;
      const next = describeChapter(dayIndex, postId);
      if (next) return c.json<NextChapterResponse>({ next });
    }
  } catch (error) {
    console.warn('next chapter lookup failed', error);
  }
  return c.json<NextChapterResponse>({ next: null });
});

api.post('/subscribe', async (c) => {
  const uid = context.userId;
  try {
    await reddit.subscribeToCurrentSubreddit();
    if (uid) await markSubscribed(uid);
    return c.json<SubscribeResponse>({ subscribed: true });
  } catch (error) {
    console.warn('subscribe failed', error);
    return c.json<SubscribeResponse>({ subscribed: false }, 500);
  }
});

/**
 * Posts the player's share from their own account, only when they tap
 * Share: whatever text they left in the form (prefilled with their score),
 * always as a reply to the pinned score comment.
 */
api.post('/share', async (c) => {
  const body = await c.req.json<ShareRequest>();
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const { postId, userId } = context;
  if (!isT3(postId) || !userId) {
    return c.json<ShareResponse>(
      { posted: false, error: 'Log in to share' },
      401
    );
  }
  if (!text || text.length > MAX_SHARE_LENGTH) {
    return c.json<ShareResponse>(
      {
        posted: false,
        error: `Write something under ${MAX_SHARE_LENGTH} characters`,
      },
      400
    );
  }
  // Playtest posts save no result, so only real posts check for one.
  if (!isTestPost() && !(await getResult(userId, dayIndexForPost()))) {
    return c.json<ShareResponse>(
      { posted: false, error: 'Finish the chapter first' },
      400
    );
  }
  if (!(await claimShare(userId, postId))) {
    return c.json<ShareResponse>(
      { posted: false, error: 'Already shared' },
      409
    );
  }
  let thread: Comment;
  try {
    thread = await getOrCreateScoreThread(postId);
  } catch (error) {
    // Never post a score anywhere but under the pinned comment.
    console.error('score comment not pinned', error);
    await releaseShare(userId, postId);
    return c.json<ShareResponse>(
      { posted: false, error: 'Sharing is unavailable on this post right now' },
      503
    );
  }
  try {
    const comment = await thread.reply({ text, runAs: 'USER' });
    await saveSharedLink(userId, postId, comment.permalink);
    return c.json<ShareResponse>({
      posted: true,
      link: commentUrl(comment.permalink),
    });
  } catch (error) {
    console.error('share failed', error);
    await releaseShare(userId, postId);
    return c.json<ShareResponse>(
      { posted: false, error: 'Could not post your comment' },
      500
    );
  }
});

api.post('/event', async (c) => {
  const body = await c.req.json<EventRequest>();
  await journeyInteraction(body.journeyId, body.action, body.detail ?? '');
  return c.json({ ok: true });
});
