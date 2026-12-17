import { redis } from '@devvit/web/server';
import {
  decodeSrs,
  emptyProfile,
  encodeHistory,
  encodeSrs,
  parseHistory,
  type SrsMap,
} from '../../shared/progress';
import {
  LANGS,
  isLang,
  type DayStats,
  type HistoryEntry,
  type Lang,
  type Profile,
  type ResultSummary,
  type SessionStep,
} from '../../shared/types';

const keys = {
  profile: (uid: string) => `user:${uid}:profile`,
  srs: (uid: string, lang: Lang) => `user:${uid}:srs:${lang}`,
  step: (uid: string, day: number) => `user:${uid}:step:${day}`,
  result: (uid: string, day: number) => `user:${uid}:result:${day}`,
  subscribed: (uid: string) => `user:${uid}:subscribed`,
  history: (uid: string) => `user:${uid}:history`,
  stats: (day: number) => `day:${day}:stats`,
  dailyPost: (day: number) => `day:${day}:post`,
  flaired: (day: number) => `day:${day}:flaired`,
  avatar: (uid: string) => `user:${uid}:avatar`,
  scoreThread: (postId: string) => `post:${postId}:scoreThread`,
  scoreThreadClaim: (postId: string) => `post:${postId}:scoreThreadClaim`,
  shared: (uid: string, postId: string) => `user:${uid}:shared:${postId}`,
};

const toInt = (v: string | undefined, fallback: number) => {
  const n = Number(v);
  return Number.isFinite(n) && v !== undefined && v !== '' ? n : fallback;
};

export const getProfile = async (uid: string): Promise<Profile> => {
  const raw = await redis.hGetAll(keys.profile(uid));
  const base = emptyProfile();
  return {
    lang: isLang(raw.lang) ? raw.lang : null,
    streak: toInt(raw.streak, base.streak),
    bestStreak: toInt(raw.bestStreak, base.bestStreak),
    lastCompletedDay: toInt(raw.lastCompletedDay, base.lastCompletedDay),
    totalWords: toInt(raw.totalWords, base.totalWords),
    daysPlayed: toInt(raw.daysPlayed, base.daysPlayed),
  };
};

export const saveProfile = async (uid: string, p: Profile): Promise<void> => {
  await redis.hSet(keys.profile(uid), {
    lang: p.lang ?? '',
    streak: String(p.streak),
    bestStreak: String(p.bestStreak),
    lastCompletedDay: String(p.lastCompletedDay),
    totalWords: String(p.totalWords),
    daysPlayed: String(p.daysPlayed),
  });
};

export const getSrs = async (uid: string, lang: Lang): Promise<SrsMap> => {
  const raw = await redis.hGetAll(keys.srs(uid, lang));
  const map: SrsMap = {};
  for (const [id, value] of Object.entries(raw)) {
    const entry = decodeSrs(value);
    if (entry) map[id] = entry;
  }
  return map;
};

export const saveSrs = async (
  uid: string,
  lang: Lang,
  map: SrsMap
): Promise<void> => {
  const fields: Record<string, string> = {};
  for (const [id, entry] of Object.entries(map)) fields[id] = encodeSrs(entry);
  if (Object.keys(fields).length > 0)
    await redis.hSet(keys.srs(uid, lang), fields);
};

const STEPS: readonly SessionStep[] = [
  'warmup',
  'learn',
  'practice',
  'chapter',
  'done',
];
export const getStep = async (
  uid: string,
  day: number
): Promise<SessionStep> => {
  const raw = await redis.get(keys.step(uid, day));
  return STEPS.find((s) => s === raw) ?? 'warmup';
};
export const setStep = async (
  uid: string,
  day: number,
  step: SessionStep
): Promise<void> => {
  await redis.set(keys.step(uid, day), step);
};

export const getResult = async (
  uid: string,
  day: number
): Promise<ResultSummary | null> => {
  const raw = await redis.get(keys.result(uid, day));
  if (!raw) return null;
  try {
    const parsed: ResultSummary = JSON.parse(raw);
    return parsed;
  } catch {
    return null;
  }
};
export const saveResult = async (
  uid: string,
  day: number,
  r: ResultSummary
): Promise<void> => {
  await redis.set(keys.result(uid, day), JSON.stringify(r));
};

export const getStats = async (day: number): Promise<DayStats> => {
  const raw = await redis.hGetAll(keys.stats(day));
  const stats: DayStats = { es: 0, fr: 0, de: 0 };
  for (const lang of LANGS) stats[lang] = toInt(raw[lang], 0);
  return stats;
};
export const bumpStats = async (day: number, lang: Lang): Promise<void> => {
  await redis.hIncrBy(keys.stats(day), lang, 1);
};

export const isSubscribed = async (uid: string): Promise<boolean> =>
  (await redis.get(keys.subscribed(uid))) === '1';
export const markSubscribed = async (uid: string): Promise<void> => {
  await redis.set(keys.subscribed(uid), '1');
};

export const getDailyPostId = async (
  day: number
): Promise<string | undefined> => redis.get(keys.dailyPost(day));
export const setDailyPostId = async (
  day: number,
  postId: string
): Promise<void> => {
  await redis.set(keys.dailyPost(day), postId);
};

/** Daily post ids for days 1..`upTo` that have one, read in one batch. */
export const getDailyPostIds = async (
  upTo: number
): Promise<Map<number, string>> => {
  const days = Array.from({ length: Math.max(0, upTo) }, (_, i) => i + 1);
  if (days.length === 0) return new Map();
  const ids = await redis.mGet(days.map(keys.dailyPost));
  const found = new Map<number, string>();
  ids.forEach((id, i) => {
    const day = days[i];
    if (id && day !== undefined) found.set(day, id);
  });
  return found;
};

export const isFlaired = async (day: number): Promise<boolean> =>
  (await redis.get(keys.flaired(day))) === '1';
export const markFlaired = async (day: number): Promise<void> => {
  await redis.set(keys.flaired(day), '1');
};

const AVATAR_TTL_MS = 24 * 60 * 60 * 1000;
/** '' means "this user has no snoovatar", cached like a URL. */
export const getCachedAvatar = async (
  uid: string
): Promise<string | undefined> => redis.get(keys.avatar(uid));
export const cacheAvatar = async (uid: string, url: string): Promise<void> => {
  await redis.set(keys.avatar(uid), url, {
    expiration: new Date(Date.now() + AVATAR_TTL_MS),
  });
};

export const getHistory = async (uid: string): Promise<HistoryEntry[]> =>
  parseHistory(await redis.hGetAll(keys.history(uid)));

/** Records a finished chapter; the first completion of a day wins. */
export const addHistory = async (
  uid: string,
  day: number,
  lang: Lang,
  daily: boolean
): Promise<void> => {
  await redis.hSetNX(
    keys.history(uid),
    String(day),
    encodeHistory(lang, daily)
  );
};

/** Id of the pinned comment that collects score replies on a post. */
export const getScoreThreadId = async (
  postId: string
): Promise<string | undefined> => redis.get(keys.scoreThread(postId));
export const setScoreThreadId = async (
  postId: string,
  commentId: string
): Promise<void> => {
  await redis.set(keys.scoreThread(postId), commentId);
};

const CLAIM_MS = 30_000;
/** Lets one request create a post's pinned comment; the claim expires on its own. */
export const claimScoreThread = async (postId: string): Promise<boolean> =>
  Boolean(
    await redis.set(keys.scoreThreadClaim(postId), '1', {
      nx: true,
      expiration: new Date(Date.now() + CLAIM_MS),
    })
  );
export const releaseScoreThread = async (postId: string): Promise<void> => {
  await redis.del(keys.scoreThreadClaim(postId));
};

const SHARE_PENDING = 'pending';
/** Link to the player's shared comment on a post; null while none (or one is still posting). */
export const getSharedLink = async (
  uid: string,
  postId: string
): Promise<string | null> => {
  const raw = await redis.get(keys.shared(uid, postId));
  return raw && raw !== SHARE_PENDING ? raw : null;
};
/** Reserves the player's one share per post, so a double tap can't post twice. */
export const claimShare = async (
  uid: string,
  postId: string
): Promise<boolean> =>
  Boolean(
    await redis.set(keys.shared(uid, postId), SHARE_PENDING, {
      nx: true,
      expiration: new Date(Date.now() + CLAIM_MS),
    })
  );
export const saveSharedLink = async (
  uid: string,
  postId: string,
  link: string
): Promise<void> => {
  await redis.set(keys.shared(uid, postId), link);
};
export const releaseShare = async (
  uid: string,
  postId: string
): Promise<void> => {
  await redis.del(keys.shared(uid, postId));
};
