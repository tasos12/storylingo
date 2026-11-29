import type {
  AlbumStory,
  ArcInfo,
  ArcPosition,
  DayContent,
  HistoryEntry,
  VocabEntry,
} from '../types.ts';
import type { StickerId } from '../stickers.ts';
import { contentDayFor } from '../day.ts';
import { day001 } from './day-001.ts';
import { day002 } from './day-002.ts';
import { day003 } from './day-003.ts';
import { day004 } from './day-004.ts';
import { day005 } from './day-005.ts';
import { day006 } from './day-006.ts';
import { day007 } from './day-007.ts';
import { day008 } from './day-008.ts';
import { day009 } from './day-009.ts';
import { day010 } from './day-010.ts';
import { day011 } from './day-011.ts';
import { day012 } from './day-012.ts';
import { day013 } from './day-013.ts';
import { day014 } from './day-014.ts';
import { day015 } from './day-015.ts';
import { day016 } from './day-016.ts';
import { day017 } from './day-017.ts';
import { day018 } from './day-018.ts';
import { day019 } from './day-019.ts';
import { day020 } from './day-020.ts';
import { day021 } from './day-021.ts';
import { day022 } from './day-022.ts';
import { day023 } from './day-023.ts';
import { day024 } from './day-024.ts';
import { day025 } from './day-025.ts';
import { day026 } from './day-026.ts';
import { day027 } from './day-027.ts';
import { day028 } from './day-028.ts';

/** Ordered story library. Add new days here; `npm run validate` checks them. */
export const DAYS: readonly DayContent[] = [
  day001,
  day002,
  day003,
  day004,
  day005,
  day006,
  day007,
  day008,
  day009,
  day010,
  day011,
  day012,
  day013,
  day014,
  day015,
  day016,
  day017,
  day018,
  day019,
  day020,
  day021,
  day022,
  day023,
  day024,
  day025,
  day026,
  day027,
  day028,
];

export const LIBRARY: readonly VocabEntry[] = DAYS.flatMap((d) => d.vocab);

/** Story arcs: emblem art (rendered by scripts/render-scenes.py) and length. */
export const ARCS: Record<string, ArcInfo> = {
  'The Lost Suitcase': {
    emblem: 'arc-lost-suitcase.webp',
    emblemAlt:
      'A small suitcase resting on a rock by the sea, with a lighthouse behind it.',
    chapters: 7,
  },
  'The Lost Recipe': {
    emblem: 'arc-lost-recipe.webp',
    emblemAlt:
      'A loaf of bread and a small white cat on a round bakery counter.',
    chapters: 7,
  },
  'The Storm': {
    emblem: 'arc-storm.webp',
    emblemAlt: 'A small dog under a red umbrella with a rainbow behind it.',
    chapters: 7,
  },
  'The Birthday Cake': {
    emblem: 'arc-birthday-cake.webp',
    emblemAlt: 'A chocolate birthday cake with a candle and two balloons.',
    chapters: 7,
  },
};

export const getDay = (contentDay: number): DayContent | undefined =>
  DAYS.find((d) => d.day === contentDay);

export const dayForIndex = (dayIndex: number): DayContent | undefined =>
  getDay(contentDayFor(dayIndex, DAYS.length));

export const arcPositionFor = (day: DayContent): ArcPosition | null => {
  const arc = ARCS[day.arc];
  if (!arc) return null;
  const index = DAYS.filter((d) => d.arc === day.arc && d.day < day.day).length;
  return {
    name: day.arc,
    index,
    chapters: arc.chapters,
    emblem: { src: `/scenes/${arc.emblem}`, alt: arc.emblemAlt },
  };
};

/** Every story's stickers in chapter order, stories in library order. */
export const albumFor = (days: readonly DayContent[]): AlbumStory[] => {
  const album: AlbumStory[] = [];
  for (const day of [...days].sort((a, b) => a.day - b.day)) {
    let row = album.find((r) => r.story === day.arc);
    if (!row) {
      row = { story: day.arc, stickers: [] };
      album.push(row);
    }
    if (!row.stickers.includes(day.sticker)) row.stickers.push(day.sticker);
  }
  return album;
};

export const ALBUM: readonly AlbumStory[] = albumFor(DAYS);

/** Stickers earned from finished chapters, oldest first, no duplicates. */
export const stickersFromHistory = (
  history: readonly HistoryEntry[]
): StickerId[] => {
  const out: StickerId[] = [];
  for (const entry of [...history].sort((a, b) => a.day - b.day)) {
    const sticker = dayForIndex(entry.day)?.sticker;
    if (sticker && !out.includes(sticker)) out.push(sticker);
  }
  return out;
};
