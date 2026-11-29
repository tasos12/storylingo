import type {
  ChapterPayload,
  ChapterSentence,
  ChoiceQuestion,
  DayContent,
  Flashcard,
  Gender,
  GapSegment,
  Lang,
  LangWord,
  SessionPayload,
  VocabEntry,
} from './types.ts';

export const LANG_NAMES: Record<Lang, string> = {
  es: 'Spanish',
  fr: 'French',
  de: 'German',
};

export const ARTICLES: Record<Lang, Partial<Record<Gender, string>>> = {
  es: { m: 'el', f: 'la' },
  fr: { m: 'le', f: 'la' },
  de: { m: 'der', f: 'die', n: 'das' },
};

import { CORE_GLOSS, NAMES } from './content/core-words.ts';

export const GAP_PATTERN = /\{\{([a-z0-9_]+)(?:\|([^}]+))?\}\}/g;

// ---------- Deterministic randomness (same puzzle for everyone today) ----------

const hashString = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export const seededRandom = (seed: string): (() => number) => {
  let a = hashString(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const shuffle = <T>(items: readonly T[], rand: () => number): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
};

// ---------- Helpers ----------

export const withArticle = (w: LangWord): string => {
  if (!w.article) return w.word;
  return w.article.endsWith("'")
    ? `${w.article}${w.word}`
    : `${w.article} ${w.word}`;
};

const pickDistinct = (
  answer: string,
  candidates: string[],
  count: number,
  rand: () => number
): string[] => {
  const seen = new Set([answer.toLowerCase()]);
  const picked: string[] = [];
  for (const c of shuffle(candidates, rand)) {
    const key = c.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push(c);
    if (picked.length === count) break;
  }
  return picked;
};

/** Distractor candidates: same part of speech first, then anything. */
const candidatePool = (
  target: VocabEntry,
  pool: VocabEntry[],
  map: (v: VocabEntry) => string
): string[] => {
  const others = pool.filter((v) => v.id !== target.id);
  const same = others.filter((v) => v.pos === target.pos).map(map);
  const rest = others.filter((v) => v.pos !== target.pos).map(map);
  return [...same, ...rest];
};

const makeChoice = (
  kind: 'to-en' | 'from-en',
  v: VocabEntry,
  lang: Lang,
  pool: VocabEntry[],
  rand: () => number
): ChoiceQuestion => {
  const target = withArticle(v[lang]);
  if (kind === 'to-en') {
    const distractors = pickDistinct(
      v.en,
      candidatePool(v, pool, (p) => p.en),
      3,
      rand
    );
    return {
      kind,
      wordId: v.id,
      prompt: target,
      hint: 'What does this mean?',
      options: shuffle([v.en, ...distractors], rand),
      answer: v.en,
    };
  }
  const distractors = pickDistinct(
    target,
    candidatePool(v, pool, (p) => withArticle(p[lang])),
    3,
    rand
  );
  return {
    kind,
    wordId: v.id,
    prompt: v.en,
    hint: `Say it in ${LANG_NAMES[lang]}`,
    options: shuffle([target, ...distractors], rand),
    answer: target,
  };
};

const makeGender = (v: VocabEntry, lang: Lang): ChoiceQuestion | null => {
  const w = v[lang];
  const articles = ARTICLES[lang];
  const answer = w.gender ? articles[w.gender] : undefined;
  if (v.pos !== 'noun' || !answer) return null;
  return {
    kind: 'gender',
    wordId: v.id,
    prompt: w.word,
    hint: 'Pick the article',
    options: Object.values(articles),
    answer,
  };
};

// ---------- Glossary (tap a word to see its meaning) ----------

export type Glossary = ReadonlyMap<string, string>;

/** A word, possibly ending in a French elision apostrophe (l', c', qu'…). */
const WORD = /\p{L}+(?:['’](?=\p{L}))?/gu;

const glossKey = (word: string, lang: Lang) =>
  word.toLocaleLowerCase(lang).replace(/['’]$/, '');

/**
 * Every word a chapter may use, mapped to English: the A1 core, all story
 * vocab (base words and today's gap forms), and the day's cognates.
 */
export const buildGlossary = (
  day: DayContent,
  lang: Lang,
  library: readonly VocabEntry[],
  /** Earlier chapters: their inflected gap forms (e.g. "corre") stay readable later. */
  days: readonly DayContent[] = []
): Glossary => {
  const map = new Map<string, string>(Object.entries(CORE_GLOSS[lang]));
  for (const v of [...library, ...day.vocab]) {
    const words = v[lang].word.match(WORD) ?? [];
    for (const w of words) {
      const key = glossKey(w, lang);
      // A multi-word entry ("por fin") must not overwrite "por" itself.
      if (words.length === 1 || !map.has(key)) map.set(key, v.en);
    }
  }
  for (const source of [...days.filter((d) => d.day < day.day), day]) {
    for (const sentence of source.chapter[lang]) {
      for (const [, id, form] of sentence.matchAll(GAP_PATTERN)) {
        const entry = source.vocab.find((v) => v.id === id);
        if (!form || !entry) continue;
        for (const w of form.match(WORD) ?? [])
          map.set(glossKey(w, lang), entry.en);
      }
    }
  }
  for (const [word, en] of Object.entries(day.cognates?.[lang] ?? {})) {
    map.set(glossKey(word, lang), en);
  }
  return map;
};

/** Splits plain text into tappable words and the spacing/punctuation between. */
const splitWords = (
  text: string,
  lang: Lang,
  glossary: Glossary
): GapSegment[] => {
  const out: GapSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(WORD)) {
    if (match.index > last)
      out.push({ type: 'text', value: text.slice(last, match.index) });
    const key = glossKey(match[0], lang);
    const gloss = NAMES.has(key) ? 'a name' : glossary.get(key);
    out.push({ type: 'word', value: match[0], ...(gloss ? { gloss } : {}) });
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
  return out;
};

// ---------- Chapter parsing ----------

export const parseChapter = (
  sentences: string[],
  english: string[],
  vocab: VocabEntry[],
  lang: Lang,
  glossary: Glossary = new Map()
): ChapterSentence[] => {
  let gapIndex = 0;
  return sentences.map((sentence, i) => {
    const segments: GapSegment[] = [];
    let last = 0;
    for (const match of sentence.matchAll(GAP_PATTERN)) {
      const [raw, id, form] = match;
      const start = match.index;
      if (start > last)
        segments.push(
          ...splitWords(sentence.slice(last, start), lang, glossary)
        );
      const entry = vocab.find((v) => v.id === id);
      segments.push({
        type: 'gap',
        gapIndex: gapIndex++,
        answer: form ?? entry?.[lang].word ?? id ?? '',
        wordId: id ?? '',
      });
      last = start + raw.length;
    }
    if (last < sentence.length)
      segments.push(...splitWords(sentence.slice(last), lang, glossary));
    return { segments, en: english[i] ?? '' };
  });
};

const findExample = (
  sentences: ChapterSentence[],
  id: string
): Flashcard['example'] | undefined => {
  for (const s of sentences) {
    const at = s.segments.findIndex(
      (seg) => seg.type === 'gap' && seg.wordId === id
    );
    const hit = s.segments[at];
    if (!hit || hit.type !== 'gap') continue;
    const text = (segs: GapSegment[]) =>
      segs.map((seg) => (seg.type === 'gap' ? seg.answer : seg.value)).join('');
    return {
      before: text(s.segments.slice(0, at)),
      word: hit.answer,
      after: text(s.segments.slice(at + 1)),
    };
  }
  return undefined;
};

// ---------- Session ----------

export type BuildSessionInput = {
  day: DayContent;
  lang: Lang;
  /** Every vocab entry across the library, used for distractors and review. */
  library: VocabEntry[];
  reviewIds: string[];
  /** The whole chapter library, so words taught earlier keep their meaning. */
  days?: readonly DayContent[];
};

export const buildSession = ({
  day,
  lang,
  library,
  reviewIds,
  days = [],
}: BuildSessionInput): SessionPayload => {
  const rand = seededRandom(`${day.day}:${lang}`);
  const pool = [
    ...day.vocab,
    ...library.filter((v) => !day.vocab.some((d) => d.id === v.id)),
  ];
  const byId = new Map(library.map((v) => [v.id, v]));

  const sentences = parseChapter(
    day.chapter[lang],
    day.chapter.en,
    day.vocab,
    lang,
    buildGlossary(day, lang, library, days)
  );
  const cards: Flashcard[] = day.vocab.map((v) => {
    const w = v[lang];
    const example = findExample(sentences, v.id);
    return {
      id: v.id,
      word: w.word,
      en: v.en,
      ...(w.article ? { article: w.article } : {}),
      ...(w.gender ? { gender: w.gender } : {}),
      ...(example ? { example } : {}),
    };
  });

  const recognition = day.vocab.map((v, i) =>
    makeChoice(i % 2 === 0 ? 'to-en' : 'from-en', v, lang, pool, rand)
  );
  const genders = day.vocab
    .map((v) => makeGender(v, lang))
    .filter((q): q is ChoiceQuestion => q !== null)
    .slice(0, 2);
  const practice = [
    ...recognition.slice(0, 3),
    genders[0],
    ...recognition.slice(3),
    genders[1],
  ].filter((q): q is ChoiceQuestion => q !== undefined);

  const warmup = reviewIds
    .map((id) => byId.get(id))
    .filter((v): v is VocabEntry => v !== undefined)
    .map((v) => makeChoice('from-en', v, lang, pool, rand));

  const answers = sentences.flatMap((s) =>
    s.segments.flatMap((seg) => (seg.type === 'gap' ? [seg.answer] : []))
  );
  const chapter: ChapterPayload = {
    title: day.chapterTitle,
    recap: day.recap,
    sentences,
    bank: shuffle([...answers, ...day.decoys[lang]], rand),
    teaser: day.teaser,
  };
  return { lang, warmup, cards, practice, chapter };
};

/** Plain sentence with every gap filled in, for the post-chapter reveal. */
export const plainSentence = (s: ChapterSentence): string =>
  s.segments
    .map((seg) => (seg.type === 'gap' ? seg.answer : seg.value))
    .join('');
