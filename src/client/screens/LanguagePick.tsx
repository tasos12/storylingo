import { LANGS, type Lang } from '../../shared/types';
import { LANG_META } from '../meta';

type Props = {
  chapterTitle: string;
  dayIndex: number;
  /** Language played last time; highlighted so one tap continues. */
  lastLang: Lang | null;
  busy: boolean;
  onPick: (lang: Lang) => void;
};

const ACCENTS: Record<Lang, string> = {
  es: 'hover:border-[var(--ink-es)] focus-visible:border-[var(--ink-es)]',
  fr: 'hover:border-[var(--ink-fr)] focus-visible:border-[var(--ink-fr)]',
  de: 'hover:border-[var(--ink-de)] focus-visible:border-[var(--ink-de)]',
};

// The last-played language keeps its colour so it stands out at a glance.
const LAST: Record<Lang, string> = {
  es: 'border-[var(--ink-es)]',
  fr: 'border-[var(--ink-fr)]',
  de: 'border-[var(--ink-de)]',
};
const LAST_BADGE: Record<Lang, string> = {
  es: 'bg-[var(--ink-es)]',
  fr: 'bg-[var(--ink-fr)]',
  de: 'bg-[var(--ink-de)]',
};

export const LanguagePick = ({
  chapterTitle,
  dayIndex,
  lastLang,
  busy,
  onPick,
}: Props) => (
  <div className="flex h-full flex-col justify-center px-5 py-6">
    <p className="text-center text-xs font-bold uppercase tracking-[0.16em] text-muted">
      Chapter {dayIndex} · {chapterTitle}
    </p>
    <h1 className="mt-2 text-center font-serif text-3xl font-semibold leading-tight">
      Which language will you read it in?
    </h1>
    <p className="mt-2 text-center text-muted">
      {lastLang
        ? `Keep going in ${LANG_META[lastLang].english}, or try another one today.`
        : 'You can switch any time. Your streak counts in every language.'}
    </p>

    <div className="mx-auto mt-6 grid w-full max-w-sm gap-3">
      {LANGS.map((lang) => {
        const isLast = lang === lastLang;
        return (
          <button
            key={lang}
            type="button"
            disabled={busy}
            aria-current={isLast ? 'true' : undefined}
            onClick={() => onPick(lang)}
            className={`flex min-h-16 cursor-pointer items-center justify-between rounded-2xl border-2 bg-card px-5 py-3 text-left transition-colors disabled:opacity-50 ${isLast ? `${LAST[lang]} shadow-[0_4px_0_var(--line)]` : 'border-line'} ${ACCENTS[lang]}`}
          >
            <span className="min-w-0">
              <span className="block font-serif text-2xl font-semibold">
                {LANG_META[lang].native}
              </span>
              <span className="flex items-center gap-2">
                <span className="text-sm font-bold text-muted">
                  {LANG_META[lang].english}
                </span>
                {isLast && (
                  <span
                    className={`whitespace-nowrap rounded-full px-2 py-0.5 font-sans text-[0.6rem] font-extrabold uppercase tracking-wider text-card ${LAST_BADGE[lang]}`}
                  >
                    Last played
                  </span>
                )}
              </span>
            </span>
            <span className="shrink-0 whitespace-nowrap pl-2 font-serif text-lg italic text-muted">
              {LANG_META[lang].hello}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);
