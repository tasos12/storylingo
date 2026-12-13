import type {
  CommentResponse,
  CompleteRequest,
  CompleteResponse,
  EventRequest,
  InitResponse,
  Lang,
  LanguageResponse,
  NextChapterResponse,
  ProgressRequest,
  StartResponse,
  SubscribeResponse,
} from '../shared/types';

const post = async <T>(path: string, body: unknown): Promise<T> => {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} failed: ${res.status}`);
  const data: T = await res.json();
  return data;
};

const INIT_TIMEOUT_MS = 10_000;

const fetchInitOnce = async (): Promise<InitResponse> => {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), INIT_TIMEOUT_MS);
  try {
    const res = await fetch('/api/init', { signal: controller.signal });
    const text = await res.text();
    try {
      const data: InitResponse = JSON.parse(text);
      return data;
    } catch {
      throw new Error(`Server replied ${res.status}: ${text.slice(0, 120)}`);
    }
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(
        `No reply from the server after ${INIT_TIMEOUT_MS / 1000}s`,
        { cause: error }
      );
    }
    throw error;
  } finally {
    window.clearTimeout(timer);
  }
};

/** Loads the chapter, retrying once so a cold server start doesn't strand the player. */
export const fetchInit = async (): Promise<InitResponse> => {
  try {
    return await fetchInitOnce();
  } catch (first) {
    console.warn('init failed, retrying', first);
    return fetchInitOnce();
  }
};

export const chooseLanguage = (lang: Lang) =>
  post<LanguageResponse>('/api/language', { lang });
export const startJourney = () => post<StartResponse>('/api/start', {});
export const sendProgress = (body: ProgressRequest) =>
  post<{ ok: boolean }>('/api/progress', body);
export const completeDay = (body: CompleteRequest) =>
  post<CompleteResponse>('/api/complete', body);
export const subscribe = () => post<SubscribeResponse>('/api/subscribe', {});
/** The chapter to suggest after this one (null when the player is caught up). */
export const fetchNextChapter = async (): Promise<NextChapterResponse> => {
  const res = await fetch('/api/next-chapter');
  if (!res.ok) throw new Error(`/api/next-chapter failed: ${res.status}`);
  const data: NextChapterResponse = await res.json();
  return data;
};
export const postComment = (text: string) =>
  post<CommentResponse>('/api/comment', { text });

/** Fire-and-forget analytics; never blocks the UI. */
export const trackEvent = (body: EventRequest) => {
  void post('/api/event', body).catch(() => undefined);
};
