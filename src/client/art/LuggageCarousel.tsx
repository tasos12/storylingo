import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { luggageFor, sameStats, totalReaders } from '../../shared/live';
import { LANGS, type DayStats, type Lang } from '../../shared/types';
import { LANG_META } from '../meta';

/** Most suitcases on the belt at once (room for each on a phone-width card). */
const MAX_BAGS = 10;
/** Belt positions in the order they fill, so bags spread out as readers arrive. */
const SLOT_ORDER = [0, 5, 3, 8, 1, 6, 4, 9, 2, 7];
/** Seconds for one suitcase to ride the whole belt. */
const RIDE_S = 30;
/** Arrivals animated per update; a burst beyond this just updates the tag. */
const MAX_DROPS = 3;

type Bag = { id: number; lang: Lang; slot: number; arriving: boolean };

const slotAt = (i: number) => SLOT_ORDER[i % SLOT_ORDER.length] ?? 0;

const bagsFor = (stats: DayStats): Bag[] =>
  luggageFor(stats, MAX_BAGS).map((lang, i) => ({
    id: i,
    lang,
    slot: slotAt(i),
    arriving: false,
  }));

/**
 * New readers since `before`: each gets a suitcase dropped onto the belt,
 * filling an empty spot or, once the belt is full, taking an old bag's place.
 * A bag's id is its reader number, so the result only depends on the counts.
 */
const withArrivals = (
  bags: Bag[],
  before: DayStats,
  after: DayStats
): Bag[] => {
  const fresh: Lang[] = [];
  for (const lang of LANGS)
    for (let n = before[lang]; n < after[lang]; n++) fresh.push(lang);
  const next = [...bags];
  let reader = totalReaders(before);
  for (const lang of fresh.slice(-MAX_DROPS)) {
    reader += 1;
    if (next.length < MAX_BAGS) {
      next.push({
        id: reader,
        lang,
        slot: slotAt(next.length),
        arriving: true,
      });
    } else {
      const i = reader % MAX_BAGS;
      const old = next[i];
      if (old) next[i] = { id: reader, lang, slot: old.slot, arriving: true };
    }
  }
  return next;
};

const BAG_COLOR: Record<Lang, string> = {
  es: 'var(--ink-es)',
  fr: 'var(--ink-fr)',
  de: 'var(--ink-de)',
};

/** Three luggage shapes, so the belt looks like real baggage, not a pattern. */
const BagShape = ({ lang, variant }: { lang: Lang; variant: number }) => (
  <svg
    width="22"
    height="20"
    viewBox="0 0 22 20"
    aria-hidden="true"
    style={{ color: BAG_COLOR[lang] }}
    className="block"
  >
    {variant === 0 && (
      <>
        <path
          d="M8 6V3.5h6V6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect x="1" y="6" width="20" height="14" rx="3" fill="currentColor" />
        <path
          d="M7 6v14M15 6v14"
          stroke="var(--card)"
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />
      </>
    )}
    {variant === 1 && (
      <>
        <path
          d="M7 10a4 4 0 0 1 8 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <rect x="1" y="9" width="20" height="11" rx="5.5" fill="currentColor" />
        <path
          d="M5 13.5h12"
          stroke="var(--card)"
          strokeOpacity="0.5"
          strokeWidth="1.2"
          strokeDasharray="1.6 1.2"
        />
      </>
    )}
    {variant === 2 && (
      <>
        <path
          d="M9 4V1h4v3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <rect x="5" y="4" width="12" height="16" rx="2.5" fill="currentColor" />
        <circle cx="11" cy="10" r="2" fill="var(--card)" fillOpacity="0.5" />
      </>
    )}
  </svg>
);

const describe = (stats: DayStats) => {
  const total = totalReaders(stats);
  if (total === 0) return 'No readers have finished this chapter yet';
  const parts = LANGS.filter((l) => stats[l] > 0).map(
    (l) => `${stats[l].toLocaleString()} in ${LANG_META[l].english}`
  );
  return `${total.toLocaleString()} ${total === 1 ? 'reader has' : 'readers have'} finished this chapter: ${parts.join(', ')}`;
};

/**
 * One bag's ride along the belt. Every ride runs on the page's own clock
 * (start time 0) and the slot only shifts it, so a bag dropped on later
 * keeps its spacing instead of starting its loop from where it appeared.
 */
const RidingBag = ({
  slot,
  children,
}: {
  slot: number;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const ride = ref.current?.getAnimations()[0];
    if (ride && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      ride.startTime = 0;
  }, []);
  const style: CSSProperties = {
    animationDuration: `${RIDE_S}s`,
    animationDelay: `${-(slot / MAX_BAGS) * RIDE_S}s`,
  };
  return (
    <span
      ref={ref}
      className="carousel-bag absolute bottom-1.5 left-0"
      style={style}
    >
      {children}
    </span>
  );
};

/**
 * Everyone who finished the chapter, as suitcases riding an airport baggage
 * belt, coloured by the language they read it in. A reader who finishes
 * while you watch drops a new bag onto the belt.
 */
export const LuggageCarousel = ({ stats }: { stats: DayStats }) => {
  const [bags, setBags] = useState(() => bagsFor(stats));
  const [seen, setSeen] = useState(stats);
  if (!sameStats(seen, stats)) {
    setSeen(stats);
    setBags(withArrivals(bags, seen, stats));
  }
  const total = totalReaders(stats);

  return (
    <div
      className="flex items-end gap-2"
      role="img"
      aria-label={describe(stats)}
    >
      <div className="@container relative h-7 min-w-0 flex-1 overflow-hidden">
        <div className="carousel-belt absolute inset-x-0 bottom-0 h-1.5 rounded-full" />
        {bags.map((bag) => (
          <RidingBag key={bag.id} slot={bag.slot}>
            <span className={`block ${bag.arriving ? 'carousel-drop' : ''}`}>
              <BagShape lang={bag.lang} variant={bag.id % 3} />
            </span>
          </RidingBag>
        ))}
      </div>
      <p className="luggage-tag relative flex shrink-0 items-baseline gap-1 bg-pop-soft py-1 pl-4 pr-2.5 text-xs text-pop">
        {total > 0 ? (
          <>
            <span key={total} className="pop inline-block font-extrabold">
              {total.toLocaleString()}
            </span>
            <span className="font-bold">
              {total === 1 ? 'reader' : 'readers'}
            </span>
          </>
        ) : (
          <span className="font-bold">Be the first!</span>
        )}
      </p>
    </div>
  );
};
