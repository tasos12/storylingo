import type { MouseEvent, ReactNode } from 'react';
import type { Gender, Lang } from '../shared/types';
import { LANG_META } from './meta';

const GENDER_META: Record<
  Gender,
  { label: string; className: string; glyph: ReactNode }
> = {
  m: {
    label: 'masculine',
    className: 'text-masc',
    glyph: <path d="M6 1 L11 6 L6 11 L1 6 Z" />,
  },
  f: {
    label: 'feminine',
    className: 'text-fem',
    glyph: <circle cx="6" cy="6" r="5" />,
  },
  n: {
    label: 'neuter',
    className: 'text-neut',
    glyph: <rect x="1.5" y="1.5" width="9" height="9" rx="1" />,
  },
};

/** Gender cue that never relies on colour alone: shape + colour + label. */
export const GenderMark = ({
  gender,
  showLabel = false,
}: {
  gender: Gender;
  showLabel?: boolean;
}) => {
  const meta = GENDER_META[gender];
  return (
    <span className={`inline-flex items-center gap-1 ${meta.className}`}>
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="currentColor"
        aria-hidden="true"
      >
        {meta.glyph}
      </svg>
      {showLabel ? (
        <span className="text-xs font-bold uppercase tracking-wide">
          {meta.label}
        </span>
      ) : (
        <span className="sr-only">{meta.label}</span>
      )}
    </span>
  );
};

type ButtonProps = {
  children: ReactNode;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  variant?: 'primary' | 'ghost' | 'soft';
  disabled?: boolean;
  className?: string;
};

export const Button = ({
  children,
  onClick,
  variant = 'primary',
  disabled,
  className = '',
}: ButtonProps) => {
  const styles = {
    primary:
      'bg-accent text-card shadow-[0_3px_0_color-mix(in_srgb,var(--accent)_60%,black)] active:translate-y-[2px] active:shadow-none',
    soft: 'bg-accent-soft text-accent',
    ghost: 'bg-transparent text-muted underline underline-offset-4',
  }[variant];
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-12 rounded-2xl px-5 font-extrabold tracking-wide transition-transform disabled:opacity-40 cursor-pointer ${styles} ${className}`}
    >
      {children}
    </button>
  );
};

export type StepId = 'warmup' | 'learn' | 'practice' | 'chapter';

const STEP_LABELS: Record<StepId, string> = {
  warmup: 'Warm-up',
  learn: 'Learn',
  practice: 'Practice',
  chapter: 'Chapter',
};

/** Top bar during play: which step you're on plus progress inside it. */
export const StepBar = ({
  steps,
  current,
  fraction,
  lang,
}: {
  steps: StepId[];
  current: StepId;
  fraction: number;
  lang: Lang;
}) => {
  const currentIndex = steps.indexOf(current);
  return (
    <header className="px-4 pt-3 pb-2">
      <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.12em] text-muted">
        <span>
          {STEP_LABELS[current]} · {currentIndex + 1}/{steps.length}
        </span>
        <span className="rounded-full border border-line px-2 py-0.5 text-accent">
          {LANG_META[lang].code}
        </span>
      </div>
      <div
        className="mt-2 flex gap-1.5"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(
          ((currentIndex + fraction) / steps.length) * 100
        )}
      >
        {steps.map((s, i) => {
          const fill = i < currentIndex ? 1 : i === currentIndex ? fraction : 0;
          return (
            <div
              key={s}
              className="h-2 flex-1 overflow-hidden rounded-full bg-line"
            >
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-300"
                style={{ width: `${fill * 100}%` }}
              />
            </div>
          );
        })}
      </div>
    </header>
  );
};

/** Contextual first-time hint; shown only to new players. */
export const Hint = ({ children }: { children: ReactNode }) => (
  <p className="rise mx-auto mt-3 w-fit rounded-full bg-accent-soft px-3 py-1 text-center text-sm font-bold text-accent">
    {children}
  </p>
);
