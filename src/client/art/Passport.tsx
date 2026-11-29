import type { Lang } from '../../shared/types';

export type StampSlot = {
  day: number;
  /** Language played that day; undefined = missed / not yet. */
  lang?: Lang | undefined;
  isToday: boolean;
};

const CODE: Record<Lang, string> = { es: 'ES', fr: 'FR', de: 'DE' };

/** Deterministic tilt so stamps look hand-pressed but never jump around. */
const tilt = (day: number) => ((day * 37) % 23) - 11;

export const Stamp = ({
  day,
  lang,
  slam = false,
}: {
  day: number;
  lang: Lang;
  slam?: boolean;
}) => (
  <svg
    viewBox="0 0 48 48"
    aria-label={`Day ${day} stamped in ${CODE[lang]}`}
    className={`block w-full stamp-${lang} ${slam ? 'stamp-slam' : ''}`}
  >
    <g transform={`rotate(${tilt(day)} 24 24)`}>
      <g fill="none" stroke="currentColor" opacity="0.92">
        <circle
          cx="24"
          cy="24"
          r="21"
          strokeWidth="2.4"
          strokeDasharray="5 0.8"
        />
        <circle cx="24" cy="24" r="16.5" strokeWidth="0.9" />
      </g>
      <text
        x="24"
        y="27.5"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="var(--font-serif)"
        fontWeight="700"
        fontSize="14"
      >
        {day}
      </text>
      <text
        x="24"
        y="37.5"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="var(--font-sans)"
        fontWeight="800"
        fontSize="6.5"
        letterSpacing="1"
      >
        {CODE[lang]}
      </text>
      <text
        x="24"
        y="14.5"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="var(--font-sans)"
        fontWeight="800"
        fontSize="5"
        letterSpacing="1.2"
      >
        DAY
      </text>
    </g>
  </svg>
);

const EmptySlot = ({ isToday }: { isToday: boolean }) => (
  <svg
    viewBox="0 0 48 48"
    aria-hidden="true"
    className={`block w-full ${isToday ? 'text-accent' : 'text-line'}`}
  >
    <circle
      cx="24"
      cy="24"
      r="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeDasharray="3 4"
    />
  </svg>
);

/**
 * The streak, as a passport page: the last 7 days as stamp slots, with
 * today's stamp slamming down when it is earned.
 */
export const Passport = ({
  slots,
  streak,
  slamToday = false,
}: {
  slots: StampSlot[];
  streak: number;
  slamToday?: boolean;
}) => (
  <div className="overflow-hidden rounded-2xl border-2 border-line bg-card">
    <div className="flex items-center justify-between bg-[#4b2a5e] px-4 py-2 text-[#fbd5e2]">
      <span className="text-[0.68rem] font-extrabold uppercase tracking-[0.28em]">
        Passport
      </span>
      <span className="font-serif text-lg font-semibold">
        {streak} {streak === 1 ? 'day' : 'days'}
      </span>
    </div>
    <div
      className="passport-page grid grid-cols-7 gap-1 px-2 py-3"
      aria-label={`${streak} day streak`}
    >
      {slots.map((slot) => (
        <div key={slot.day} className="mx-auto w-full max-w-[46px]">
          {slot.lang ? (
            <Stamp
              day={slot.day}
              lang={slot.lang}
              slam={slamToday && slot.isToday}
            />
          ) : (
            <EmptySlot isToday={slot.isToday} />
          )}
        </div>
      ))}
    </div>
  </div>
);
