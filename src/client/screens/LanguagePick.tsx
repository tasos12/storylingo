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
  es: 'hover:border-[#b5532a] focus-visible:border-[#b5532a]',
  fr: 'hover:border-[#2f4ba8] focus-visible:border-[#2f4ba8]',
  de: 'hover:border-[#23725a] focus-visible:border-[#23725a]',
};

// The last-played language keeps its colour so it stands out at a glance.
const LAST: Record<Lang, string> = {
  es: 'border-[#b5532a]',
  fr: 'border-[#2f4ba8]',
  de: 'border-[#23725a]',
};
const LAST_BADGE: Record<Lang, string> = {
  es: 'bg-[#b5532a]',
  fr: 'bg-[#2f4ba8]',
  de: 'bg-[#23725a]',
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
            <span>
              <span className="flex items-center gap-2">
                <span className="font-serif text-2xl font-semibold">
                  {LANG_META[lang].native}
                </span>
                {isLast && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-sans text-[0.65rem] font-extrabold uppercase tracking-wider text-white ${LAST_BADGE[lang]}`}
                  >
                    Last played
                  </span>
                )}
              </span>
              <span className="text-sm font-bold text-muted">
                {LANG_META[lang].english}
              </span>
            </span>
            <span className="font-serif text-lg italic text-muted">
              {LANG_META[lang].hello}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);
