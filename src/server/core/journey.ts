import { telemetry } from '@devvit/analytics/server/reddit';

/**
 * Devvit Journeys wrapper. Telemetry must never break gameplay, so every call
 * is best-effort (playtest and un-approved maps return denied receipts).
 */
const safe = async <T>(
  label: string,
  fn: () => Promise<T>
): Promise<T | undefined> => {
  try {
    return await fn();
  } catch (error) {
    console.warn(`journey ${label} failed`, error);
    return undefined;
  }
};

export const startJourney = async (): Promise<string> => {
  const res = await safe('start', () => telemetry.startJourney());
  return res?.journeyId ?? '';
};

export const journeyProgress = async (
  journeyId: string | undefined,
  progress: number,
  action: string
) => {
  if (!journeyId) return;
  await safe('progress', () =>
    telemetry.journeyProgress({ journeyId, progress, action })
  );
};

export const journeyInteraction = async (
  journeyId: string | undefined,
  action: string,
  actionDetails = ''
) => {
  if (!journeyId) return;
  await safe('interaction', () =>
    telemetry.journeyInteraction({ journeyId, action, actionDetails })
  );
};

export const endJourney = async (
  journeyId: string | undefined,
  score: number
) => {
  if (!journeyId) return;
  await safe('end', () =>
    telemetry.endJourney({
      journeyId,
      complete: true,
      game: { win: true, score },
    })
  );
};

export const appReady = async () => {
  await safe('appReady', () => telemetry.appReady());
};
