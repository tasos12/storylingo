import type { StickerId } from './stickers.ts';

export const LANGS = ['es', 'fr', 'de'] as const;
export type Lang = (typeof LANGS)[number];

export const isLang = (value: unknown): value is Lang =>
  typeof value === 'string' && (LANGS as readonly string[]).includes(value);

export const LANG_NAMES: Record<Lang, string> = {
  es: 'Spanish',
  fr: 'French',
  de: 'German',
};

export type Gender = 'm' | 'f' | 'n';
export type PartOfSpeech = 'noun' | 'verb' | 'adj' | 'adv' | 'phrase';

/** A word as it appears in one target language. */
export type LangWord = {
  word: string;
  /** Article shown on the flashcard, e.g. "la", "l'", "der". Nouns only. */
  article?: string;
  gender?: Gender;
};

export type VocabEntry = {
  id: string;
  en: string;
  pos: PartOfSpeech;
  es: LangWord;
  fr: LangWord;
  de: LangWord;
};

/**
 * Chapter sentences. Gaps are written as `{{vocabId}}` (uses the base word)
 * or `{{vocabId|inflected form}}` when the sentence needs a conjugation.
 */
export type ChapterText = {
  en: string[];
  es: string[];
  fr: string[];
  de: string[];
};

export type DayContent = {
  day: number;
  arc: string;
  chapterTitle: string;
  /** One-line English "story so far" shown above the chapter. */
  recap: string;
  theme: string;
  vocab: VocabEntry[];
  chapter: ChapterText;
  /** See-through words beyond the A1 core, word → English (e.g. radio), max 3 per language. */
  cognates?: Partial<Record<Lang, Record<string, string>>>;
  /** Extra word-bank tiles per language that fit nowhere. */
  decoys: Record<Lang, string[]>;
  /** English teaser for tomorrow, shown on the result card. */
  teaser: string;
  /** Collectible awarded for finishing this chapter. */
  sticker: StickerId;
  /** Pre-rendered header art in `public/scenes/`, e.g. "day-001.webp". */
  scene?: string;
  sceneAlt?: string;
};

/** A story arc: its emblem art and how many chapters it runs. */
export type ArcInfo = {
  /** Pre-rendered story emblem in `public/scenes/`, e.g. "arc-lost-suitcase.webp". */
  emblem: string;
  emblemAlt: string;
  chapters: number;
};

/** Where today's chapter sits in its story, for the result card. */
export type ArcPosition = {
  name: string;
  /** 0-based index of this chapter within the story. */
  index: number;
  chapters: number;
  emblem: { src: string; alt: string };
};

/** One row of the sticker album: a story and its stickers in chapter order. */
export type AlbumStory = { story: string; stickers: StickerId[] };

/** One finished chapter. `daily` = played on its own day (counts for stamps). */
export type HistoryEntry = { day: number; lang: Lang; daily: boolean };

// ---------- Session payload built by the server ----------

export type Flashcard = {
  id: string;
  word: string;
  article?: string;
  gender?: Gender;
  en: string;
  /** The chapter sentence the word appears in, with the word highlighted. */
  example?: { before: string; word: string; after: string };
};

export type ChoiceQuestion = {
  kind: 'to-en' | 'from-en' | 'gender';
  wordId: string;
  prompt: string;
  /** Short helper line, e.g. "Which article?" */
  hint: string;
  options: string[];
  answer: string;
};

export type GapSegment =
  | { type: 'text'; value: string }
  /** A readable word; `gloss` is its English meaning, shown on tap. */
  | { type: 'word'; value: string; gloss?: string }
  | { type: 'gap'; gapIndex: number; answer: string; wordId: string };

export type ChapterSentence = {
  segments: GapSegment[];
  en: string;
};

export type ChapterPayload = {
  title: string;
  recap: string;
  sentences: ChapterSentence[];
  bank: string[];
  teaser: string;
};

export type SessionStep = 'warmup' | 'learn' | 'practice' | 'chapter' | 'done';

export type Profile = {
  lang: Lang | null;
  streak: number;
  bestStreak: number;
  /** Day index of the last completed *daily* chapter, -1 if never. */
  lastCompletedDay: number;
  totalWords: number;
  daysPlayed: number;
};

export type DayStats = Record<Lang, number>;

export type ResultSummary = {
  streak: number;
  bestStreak: number;
  streakExtended: boolean;
  totalWords: number;
  accuracy: number;
  wordsToday: number;
  finishedToday: DayStats;
  teaser: string;
  chapterTitle: string;
  isToday: boolean;
  /** Set when this chapter's sticker was new to the player. */
  newSticker?: StickerId | null;
};

// ---------- API contracts ----------

export type InitResponse =
  | {
      type: 'init';
      username: string | null;
      /** The player's snoovatar (full-body image), null if they have none. */
      avatarUrl: string | null;
      dayIndex: number;
      todayIndex: number;
      dateLabel: string;
      chapterTitle: string;
      arc: string;
      profile: Profile;
      finishedToday: DayStats;
      /** null when the user still has to choose a language. */
      session: SessionPayload | null;
      step: SessionStep;
      result: ResultSummary | null;
      subscribed: boolean;
      history: HistoryEntry[];
      stickers: StickerId[];
      /** Every sticker there is to collect, by story. */
      album: AlbumStory[];
      arcPosition: ArcPosition | null;
      scene: { src: string; alt: string } | null;
      /** Today's words in every language, for the feed card's word flip. */
      words: PreviewWord[];
      /** Link to the comment the player shared from this post, if any. */
      sharedLink: string | null;
    }
  | { type: 'missing'; message: string };

export type PreviewWord = Pick<VocabEntry, 'en' | 'es' | 'fr' | 'de'>;

export type SessionPayload = {
  lang: Lang;
  warmup: ChoiceQuestion[];
  cards: Flashcard[];
  practice: ChoiceQuestion[];
  chapter: ChapterPayload;
};

export type LanguageRequest = { lang: Lang };
export type LanguageResponse = { session: SessionPayload; profile: Profile };

export type ProgressRequest = {
  step: SessionStep;
  journeyId?: string;
};

export type CompleteRequest = {
  journeyId?: string;
  /** Word ids answered correctly / incorrectly in warm-up review. */
  reviewCorrect: string[];
  reviewWrong: string[];
  /** Word ids missed at least once in practice or chapter. */
  missed: string[];
  correct: number;
  total: number;
};

export type CompleteResponse = {
  result: ResultSummary;
  profile: Profile;
  history: HistoryEntry[];
  stickers: StickerId[];
};

export type StartResponse = { journeyId: string };

/** The chapter the result card suggests playing next. */
export type NextChapter = {
  postId: string;
  dayIndex: number;
  story: string;
  /** 1-based chapter number within the story; null if unknown. */
  chapter: number | null;
  chapterTitle: string;
};

export type NextChapterResponse = { next: NextChapter | null };

export type EventRequest = {
  journeyId?: string;
  action:
    | 'share_cta'
    | 'subscribe_cta'
    | 'continue_cta'
    | 'language_switch'
    | 'translate_tap';
  detail?: string;
};

export type SubscribeResponse = { subscribed: boolean };

/** The comment text as the player left it in the share form. */
export type ShareRequest = { text: string };
export type ShareResponse = {
  posted: boolean;
  /** Link to the player's new comment. */
  link?: string;
  error?: string;
};

/** Longest comment a player can share from the result card. */
export const MAX_SHARE_LENGTH = 1000;
