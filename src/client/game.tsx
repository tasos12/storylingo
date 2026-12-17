import './index.css';

import {
  Component,
  StrictMode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createRoot } from 'react-dom/client';
import {
  context,
  navigateTo,
  navigateToPost,
  showForm,
  showToast,
} from '@devvit/web/client';
import { isT3 } from '@devvit/web/shared';
import type { StickerId } from '../shared/stickers';
import type {
  HistoryEntry,
  InitResponse,
  Lang,
  NextChapter,
  Profile,
  ResultSummary,
  SessionPayload,
} from '../shared/types';
import { MAX_SHARE_LENGTH } from '../shared/types';
import { emptyStats, maxStats, totalReaders } from '../shared/live';
import { scoreLine } from '../shared/share';
import { useLiveReaders } from './useLiveReaders';
import {
  chooseLanguage,
  completeDay,
  fetchInit,
  fetchNextChapter,
  sendProgress,
  shareResult,
  startJourney,
  subscribe,
  trackEvent,
} from './api';
import { Button, StepBar, type StepId } from './ui';
import { Suitcase } from './art/Suitcase';
import { Learn } from './screens/Learn';
import { Quiz, type QuizResult } from './screens/Quiz';
import { Chapter } from './screens/Chapter';
import { LanguagePick } from './screens/LanguagePick';
import { Result } from './screens/Result';

type Ready = Extract<InitResponse, { type: 'init' }>;
type Phase = 'loading' | 'error' | 'pick' | StepId | 'result';

type Tally = {
  reviewCorrect: string[];
  reviewWrong: string[];
  practiceCorrect: number;
  missed: string[];
};
const emptyTally = (): Tally => ({
  reviewCorrect: [],
  reviewWrong: [],
  practiceCorrect: 0,
  missed: [],
});

const stepsFor = (s: SessionPayload): StepId[] =>
  s.warmup.length > 0
    ? ['warmup', 'learn', 'practice', 'chapter']
    : ['learn', 'practice', 'chapter'];

const setLangTheme = (lang: Lang | null) => {
  if (lang) document.documentElement.dataset.lang = lang;
};

export const App = () => {
  const [init, setInit] = useState<Ready | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [session, setSession] = useState<SessionPayload | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [result, setResult] = useState<ResultSummary | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [fraction, setFraction] = useState(0);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [stickers, setStickers] = useState<StickerId[]>([]);
  const [celebrate, setCelebrate] = useState(false);
  const [sharedLink, setSharedLink] = useState<string | null>(null);
  const [nextChapter, setNextChapter] = useState<NextChapter | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const tally = useRef<Tally>(emptyTally());
  const journeyId = useRef<string | undefined>(undefined);

  const readers = totalReaders(
    useLiveReaders(
      init?.dayIndex ?? null,
      maxStats(
        init?.finishedToday ?? emptyStats(),
        result?.finishedToday ?? emptyStats()
      )
    )
  );

  const steps = useMemo(() => (session ? stepsFor(session) : []), [session]);
  const showHints = (profile?.daysPlayed ?? 0) === 0;

  const beginJourney = useCallback(() => {
    void startJourney()
      .then((r) => {
        journeyId.current = r.journeyId || undefined;
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    void fetchInit()
      .then((data) => {
        if (data.type !== 'init') {
          setLoadError(data.message);
          setPhase('error');
          return;
        }
        setInit(data);
        setProfile(data.profile);
        setSubscribed(data.subscribed);
        setHistory(data.history);
        setStickers(data.stickers);
        setSharedLink(data.sharedLink);
        setLangTheme(data.profile.lang);
        if (data.result) {
          setResult(data.result);
          setSession(data.session);
          setPhase('result');
          return;
        }
        // A fresh chapter always starts on the language picker (the last
        // language is highlighted). Only a chapter already under way resumes.
        const started = data.step !== 'warmup';
        if (!data.session || !started) {
          setSession(data.session);
          setPhase('pick');
          beginJourney();
          return;
        }
        setSession(data.session);
        const available = stepsFor(data.session);
        const resumeAt =
          available.find((s) => s === data.step) ?? available[0] ?? 'learn';
        setPhase(resumeAt);
        beginJourney();
      })
      .catch((error: unknown) => {
        console.error('init failed', error);
        setLoadError(error instanceof Error ? error.message : String(error));
        setPhase('error');
      });
  }, [beginJourney, attempt]);

  // Once the result card shows, look up the unplayed chapter to suggest next
  // (again after a replay in another language, as the history changed).
  const showingResult = phase === 'result';
  useEffect(() => {
    if (!showingResult) return;
    let current = true;
    void fetchNextChapter()
      .then((r) => {
        if (current) setNextChapter(r.next);
      })
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [showingResult, result]);

  // Warm the chapter art while the player is still practising.
  const scene = init?.scene ?? null;
  useEffect(() => {
    if (phase !== 'practice' || !scene) return;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = scene.src;
    document.head.appendChild(link);
    return () => link.remove();
  }, [phase, scene]);

  const goTo = (next: StepId | 'result') => {
    setFraction(0);
    setPhase(next);
    if (next !== 'result')
      void sendProgress({
        step: next,
        ...(journeyId.current ? { journeyId: journeyId.current } : {}),
      }).catch(() => undefined);
  };

  const nextAfter = (step: StepId) => {
    const i = steps.indexOf(step);
    const next = steps[i + 1];
    if (next) goTo(next);
  };

  const startSession = (next: SessionPayload) => {
    setSession(next);
    tally.current = emptyTally();
    setFraction(0);
    setPhase(stepsFor(next)[0] ?? 'learn');
  };

  const pickLanguage = async (lang: Lang) => {
    // Same language as last time: the session is already loaded.
    if (session && session.lang === lang && phase === 'pick') {
      setLangTheme(lang);
      startSession(session);
      return;
    }
    setBusy(true);
    try {
      const res = await chooseLanguage(lang);
      setLangTheme(lang);
      setProfile(res.profile);
      startSession(res.session);
    } catch {
      showToast('Could not load that language. Try again?');
    } finally {
      setBusy(false);
    }
  };

  const switchLanguage = (lang: Lang) => {
    trackEvent({
      action: 'language_switch',
      detail: lang,
      ...(journeyId.current ? { journeyId: journeyId.current } : {}),
    });
    void pickLanguage(lang);
  };

  const finish = async (chapterMissedIds: string[]) => {
    if (!session) return;
    const t = tally.current;
    const gapCount = session.chapter.sentences.reduce(
      (n, s) => n + s.segments.filter((seg) => seg.type === 'gap').length,
      0
    );
    const total = session.warmup.length + session.practice.length + gapCount;
    const correct =
      t.reviewCorrect.length +
      t.practiceCorrect +
      Math.max(0, gapCount - chapterMissedIds.length);
    setBusy(true);
    try {
      const res = await completeDay({
        reviewCorrect: t.reviewCorrect,
        reviewWrong: t.reviewWrong,
        missed: [...new Set([...t.missed, ...chapterMissedIds])],
        correct,
        total,
        ...(journeyId.current ? { journeyId: journeyId.current } : {}),
      });
      setResult(res.result);
      setProfile(res.profile);
      setHistory(res.history);
      setStickers(res.stickers);
      setCelebrate(true);
      goTo('result');
    } catch {
      showToast('Could not save your progress. Tap Finish again.');
    } finally {
      setBusy(false);
    }
  };

  /**
   * Opens the share form prefilled with the player's score. Whatever text
   * they leave there is posted from their account as a reply to the pinned
   * score comment on this post.
   */
  const share = async () => {
    if (!init || !result) return;
    const lang = profile?.lang;
    if (!init.username || !lang) {
      showToast('Log in to share your result');
      return;
    }
    const score = scoreLine({
      dayIndex: init.dayIndex,
      lang,
      wordsToday: result.wordsToday,
      accuracy: result.accuracy,
      streak: result.streak,
    });
    const form = await showForm({
      title: 'Share your result',
      description: `Posts from u/${init.username} as a reply to the pinned comment on this post. Edit it as you like, maybe with your guess for tomorrow.`,
      acceptLabel: 'Post comment',
      fields: [
        {
          type: 'paragraph',
          name: 'text',
          label: 'Your comment',
          defaultValue: score,
          required: true,
        },
      ],
    });
    if (form.action !== 'SUBMITTED') return;
    const text = String(form.values.text ?? '').trim();
    if (!text) return;
    if (text.length > MAX_SHARE_LENGTH) {
      showToast(`Keep it under ${MAX_SHARE_LENGTH} characters`);
      return;
    }
    trackEvent({
      action: 'share_cta',
      detail: text === score ? 'score' : 'edited',
      ...(journeyId.current ? { journeyId: journeyId.current } : {}),
    });
    try {
      const res = await shareResult({ text });
      if (!res.posted || !res.link) {
        showToast(res.error ?? "Couldn't post your comment. Try again.");
        return;
      }
      setSharedLink(res.link);
      showToast('Result shared!');
    } catch {
      showToast("Couldn't post your comment. Try again.");
    }
  };

  /** Opens the suggested chapter's post straight into the game. */
  const continueReading = () => {
    if (!nextChapter || !isT3(nextChapter.postId)) return;
    trackEvent({
      action: 'continue_cta',
      detail: String(nextChapter.dayIndex),
      ...(journeyId.current ? { journeyId: journeyId.current } : {}),
    });
    const { story, chapter, chapterTitle } = nextChapter;
    navigateToPost(nextChapter.postId, {
      presentation: 'expanded',
      title:
        chapter === null
          ? `${story} - ${chapterTitle}`
          : `${story} - ${chapter}. ${chapterTitle}`,
    });
  };

  const join = async () => {
    trackEvent({
      action: 'subscribe_cta',
      ...(journeyId.current ? { journeyId: journeyId.current } : {}),
    });
    try {
      const res = await subscribe();
      if (res.subscribed) {
        setSubscribed(true);
        showToast("You're in. See you at the next chapter!");
      }
    } catch {
      showToast('Could not join right now.');
    }
  };

  if (phase === 'loading') {
    return (
      <div className="paper flex h-full items-center justify-center">
        <p className="font-serif text-xl italic text-muted">
          Opening today's chapter…
        </p>
      </div>
    );
  }

  if (phase === 'error' || !init) {
    return (
      <div className="paper flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
        <Suitcase mood="oops" size={72} className="text-ink" />
        <p className="font-serif text-2xl">Today's chapter didn't load.</p>
        <p className="text-muted">Check your connection and try again.</p>
        <Button
          className="mt-2"
          onClick={() => {
            setLoadError(null);
            setPhase('loading');
            setAttempt((a) => a + 1);
          }}
        >
          Try again
        </Button>
        {loadError && (
          <p className="mt-2 max-w-xs break-words font-mono text-xs text-muted">
            {loadError}
          </p>
        )}
      </div>
    );
  }

  if (phase === 'pick' || !session) {
    return (
      <main className="paper h-full">
        <LanguagePick
          chapterTitle={init.chapterTitle}
          dayIndex={init.dayIndex}
          lastLang={profile?.lang ?? null}
          busy={busy}
          onPick={pickLanguage}
        />
      </main>
    );
  }

  if (phase === 'result' && result) {
    return (
      <main className="paper h-full">
        <Result
          result={result}
          dayIndex={init.dayIndex}
          todayIndex={init.todayIndex}
          lang={session.lang}
          history={history}
          stickers={stickers}
          album={init.album}
          arcPosition={init.arcPosition}
          celebrate={celebrate}
          subscribed={subscribed}
          sharedLink={sharedLink}
          subredditName={context.subredditName}
          username={init.username}
          avatarUrl={init.avatarUrl}
          readers={readers}
          nextChapter={nextChapter}
          onContinue={continueReading}
          onShare={() => void share()}
          onViewShared={() => {
            if (sharedLink) navigateTo(sharedLink);
          }}
          onSubscribe={join}
          onSwitchLang={switchLanguage}
        />
      </main>
    );
  }

  const step: StepId = phase === 'result' ? 'chapter' : phase;

  return (
    <main className="paper mx-auto flex h-full max-w-xl flex-col">
      <StepBar
        steps={steps}
        current={step}
        fraction={fraction}
        lang={session.lang}
      />
      {/* A flex column, so each screen fills it with flex-1 rather than
          h-full: iOS 26 WebKit mis-sizes percentage heights in flex items. */}
      <div className="flex min-h-0 flex-1 flex-col">
        {step === 'warmup' && (
          <Quiz
            key="warmup"
            title="Warm-up: words from earlier chapters"
            questions={session.warmup}
            requeue={false}
            showHints={false}
            onProgress={setFraction}
            onDone={(r: QuizResult) => {
              tally.current.reviewCorrect = r.correct;
              tally.current.reviewWrong = r.wrong;
              nextAfter('warmup');
            }}
          />
        )}
        {step === 'learn' && (
          <Learn
            key="learn"
            cards={session.cards}
            showHints={showHints}
            onProgress={setFraction}
            onDone={() => nextAfter('learn')}
          />
        )}
        {step === 'practice' && (
          <Quiz
            key="practice"
            title="Practice: get them all right"
            questions={session.practice}
            requeue
            showHints={showHints}
            onProgress={setFraction}
            onDone={(r: QuizResult) => {
              tally.current.practiceCorrect = r.correct.length;
              tally.current.missed = r.wrong;
              nextAfter('practice');
            }}
          />
        )}
        {step === 'chapter' && (
          <Chapter
            key={`chapter-${session.lang}`}
            chapter={session.chapter}
            dayIndex={init.dayIndex}
            scene={scene}
            showHints={showHints}
            onProgress={setFraction}
            onDone={(missed) => void finish(missed)}
            onTranslate={() =>
              trackEvent({
                action: 'translate_tap',
                ...(journeyId.current ? { journeyId: journeyId.current } : {}),
              })
            }
          />
        )}
      </div>
    </main>
  );
};

/** Last line of defence: a render crash shows a message instead of a blank or frozen view. */
class CrashGuard extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  override state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  override componentDidCatch(error: Error) {
    console.error('render crash', error);
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="paper flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
        <Suitcase mood="oops" size={72} className="text-ink" />
        <p className="font-serif text-2xl">Something went wrong.</p>
        <p className="max-w-xs break-words font-mono text-xs text-muted">
          {this.state.error.message}
        </p>
      </div>
    );
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CrashGuard>
      <App />
    </CrashGuard>
  </StrictMode>
);
