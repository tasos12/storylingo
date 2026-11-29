import { LANGS, type ArcInfo, type DayContent, type Lang } from '../types.ts';
import { isStickerId } from '../stickers.ts';
import { GAP_PATTERN } from '../session.ts';
import { CORE, NAMES } from './core-words.ts';
import { gapCount, tokenize } from './tokens.ts';

/** Story rules (see docs/STORY_RULES.md): every story is 7 chapters of 5 new words. */
export const CHAPTERS_PER_STORY = 7;
export const WORDS_PER_CHAPTER = 5;
/** A chapter's plot stays tiny: 5–8 short sentences. */
const SENTENCES = { min: 5, max: 8 };

/** Chapters 1–2 of an arc are the gentlest: shorter sentences, fewer decoys. */
const EASY_CHAPTERS = 2;
const MAX_WORDS = { easy: 7, normal: 9 };
const DECOYS = { easy: 1, normal: 2 };
const MAX_COGNATES = 3;

/** Returns human-readable problems; an empty list means the library is valid. */
export const validateDays = (
  days: readonly DayContent[],
  arcs: Record<string, ArcInfo> = {}
): string[] => {
  const errors: string[] = [];
  const seenIds = new Map<string, number>();
  const seenStickers = new Map<string, number>();
  const arcCounts = new Map<string, number>();
  // Story order as it appears in the library, to catch a story split in two.
  const arcOrder: string[] = [];
  // Every taught word, per language: never teach the same word twice.
  const taught: Record<Lang, Map<string, string>> = {
    es: new Map(),
    fr: new Map(),
    de: new Map(),
  };
  // Vocab learned so far (base words and gap forms), per language.
  const learned: Record<Lang, Set<string>> = {
    es: new Set(),
    fr: new Set(),
    de: new Set(),
  };

  days.forEach((day, index) => {
    const at = `day ${day.day}`;
    if (day.day !== index + 1)
      errors.push(`${at}: expected day number ${index + 1}`);
    if (day.vocab.length !== WORDS_PER_CHAPTER)
      errors.push(`${at}: needs exactly ${WORDS_PER_CHAPTER} vocab words`);
    const sentences = day.chapter.en.length;
    if (sentences < SENTENCES.min || sentences > SENTENCES.max)
      errors.push(
        `${at}: has ${sentences} sentences; keep the plot to ${SENTENCES.min}–${SENTENCES.max}`
      );
    if (arcOrder.at(-1) !== day.arc) {
      if (arcOrder.includes(day.arc))
        errors.push(
          `${at}: story "${day.arc}" must be one unbroken run of chapters`
        );
      arcOrder.push(day.arc);
    }

    if (!isStickerId(day.sticker))
      errors.push(`${at}: unknown sticker "${day.sticker}"`);
    const stickerDay = seenStickers.get(day.sticker);
    if (stickerDay !== undefined)
      errors.push(
        `${at}: sticker "${day.sticker}" already used on day ${stickerDay}`
      );
    seenStickers.set(day.sticker, day.day);
    const expectedScene = `day-${String(day.day).padStart(3, '0')}.webp`;
    if (day.scene !== expectedScene)
      errors.push(`${at}: needs its own Blender scene "${expectedScene}"`);
    if (!day.sceneAlt) errors.push(`${at}: scene needs sceneAlt text`);
    const arcIndex = arcCounts.get(day.arc) ?? 0;
    arcCounts.set(day.arc, arcIndex + 1);
    const easy = arcIndex < EASY_CHAPTERS;
    errors.push(...checkA1(day, at, easy, learned));

    for (const v of day.vocab) {
      const first = seenIds.get(v.id);
      if (first !== undefined)
        errors.push(`${at}: vocab id "${v.id}" already used on day ${first}`);
      seenIds.set(v.id, day.day);
      for (const lang of LANGS) {
        const w = v[lang];
        if (!w.word.trim())
          errors.push(`${at}: "${v.id}" missing ${lang} word`);
        const key = w.word.toLocaleLowerCase(lang);
        const earlier = taught[lang].get(key);
        if (earlier && earlier !== v.id)
          errors.push(
            `${at}: ${lang} "${w.word}" is already taught as "${earlier}"`
          );
        taught[lang].set(key, v.id);
        if (v.pos === 'noun' && (!w.article || !w.gender)) {
          errors.push(
            `${at}: noun "${v.id}" needs article and gender in ${lang}`
          );
        }
      }
    }

    const sentenceCount = day.chapter.en.length;
    for (const lang of LANGS) {
      const sentences = day.chapter[lang];
      if (sentences.length !== sentenceCount) {
        errors.push(
          `${at}: ${lang} has ${sentences.length} sentences, en has ${sentenceCount}`
        );
      }
      const gapIds = sentences.flatMap((s) =>
        [...s.matchAll(GAP_PATTERN)].map((m) => m[1] ?? '')
      );
      for (const v of day.vocab) {
        const count = gapIds.filter((id) => id === v.id).length;
        if (count !== 1)
          errors.push(
            `${at}: ${lang} uses "${v.id}" as a gap ${count} times (need 1)`
          );
      }
      for (const id of gapIds) {
        if (!day.vocab.some((v) => v.id === id))
          errors.push(`${at}: ${lang} gap "${id}" is not today's vocab`);
      }
      const answers = sentences.flatMap((s) =>
        [...s.matchAll(GAP_PATTERN)].map((m) =>
          (
            m[2] ??
            day.vocab.find((v) => v.id === m[1])?.[lang].word ??
            ''
          ).toLowerCase()
        )
      );
      for (const decoy of day.decoys[lang]) {
        if (answers.includes(decoy.toLowerCase()))
          errors.push(`${at}: ${lang} decoy "${decoy}" is also an answer`);
      }
      if (new Set(answers).size !== answers.length)
        errors.push(`${at}: ${lang} has duplicate gap answers`);
    }
  });

  const seenEmblems = new Map<string, string>();
  for (const [arc, count] of arcCounts) {
    const info = arcs[arc];
    if (!info) {
      errors.push(`story "${arc}" has no entry in ARCS (emblem, chapters)`);
      continue;
    }
    if (info.chapters !== CHAPTERS_PER_STORY || count !== CHAPTERS_PER_STORY)
      errors.push(
        `story "${arc}" must have exactly ${CHAPTERS_PER_STORY} chapters (has ${count}, ARCS says ${info.chapters})`
      );
    const other = seenEmblems.get(info.emblem);
    if (other) errors.push(`story "${arc}" reuses the emblem of "${other}"`);
    seenEmblems.set(info.emblem, arc);
    if (!/^arc-[a-z0-9-]+\.webp$/.test(info.emblem))
      errors.push(`story "${arc}" emblem must be named arc-<story>.webp`);
  }

  return errors;
};

/**
 * A1 readability: every non-gap word is core, already-learned vocab, a name,
 * or one of the day's few declared cognates; sentences stay short; early
 * chapters offer fewer decoy tiles.
 */
const checkA1 = (
  day: DayContent,
  at: string,
  easy: boolean,
  learned: Record<Lang, Set<string>>
): string[] => {
  const errors: string[] = [];
  const maxWords = easy ? MAX_WORDS.easy : MAX_WORDS.normal;
  const decoys = easy ? DECOYS.easy : DECOYS.normal;

  for (const lang of LANGS) {
    for (const v of day.vocab)
      tokenize(v[lang].word, lang).forEach((w) => learned[lang].add(w));
    for (const sentence of day.chapter[lang]) {
      for (const match of sentence.matchAll(GAP_PATTERN)) {
        if (match[2])
          tokenize(match[2], lang).forEach((w) => learned[lang].add(w));
      }
    }

    const cognates = new Set(
      Object.keys(day.cognates?.[lang] ?? {}).map((c) =>
        c.toLocaleLowerCase(lang)
      )
    );
    if (cognates.size > MAX_COGNATES)
      errors.push(
        `${at}: ${lang} declares ${cognates.size} cognates (max ${MAX_COGNATES})`
      );

    day.chapter[lang].forEach((sentence, i) => {
      const words = tokenize(sentence, lang);
      const unknown = words.filter(
        (w) =>
          !CORE[lang].has(w) &&
          !NAMES.has(w) &&
          !learned[lang].has(w) &&
          !cognates.has(w)
      );
      if (unknown.length > 0) {
        errors.push(
          `${at}: ${lang} sentence ${i + 1} has non-A1 words: ${[...new Set(unknown)].join(', ')}`
        );
      }
      const length =
        words.filter((w) => !NAMES.has(w)).length + gapCount(sentence);
      if (length > maxWords)
        errors.push(
          `${at}: ${lang} sentence ${i + 1} has ${length} words (max ${maxWords})`
        );
    });

    if (day.decoys[lang].length !== decoys) {
      errors.push(
        `${at}: ${lang} needs ${decoys} decoy tile${decoys === 1 ? '' : 's'}, has ${day.decoys[lang].length}`
      );
    }
  }
  return errors;
};
