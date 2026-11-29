import type { Lang } from '../types.ts';
import { GAP_PATTERN } from '../session.ts';

const PUNCTUATION = /[«»„“”"!?¡¿.,:;()…—–]/g;
// French elisions: l'homme → l homme, c'est → c est, qu'il → qu il.
const ELISION = /\b(l|d|j|n|c|s|m|t|qu)['’]/gi;

/** Lowercased words of a chapter sentence, with gaps removed. */
export const tokenize = (sentence: string, lang: Lang): string[] =>
  sentence
    .replace(GAP_PATTERN, ' ')
    .replace(PUNCTUATION, ' ')
    .replace(ELISION, '$1 ')
    .replace(/-/g, ' ')
    .toLocaleLowerCase(lang)
    .split(/\s+/)
    .filter(Boolean);

/** Number of gaps in a sentence. */
export const gapCount = (sentence: string): number =>
  [...sentence.matchAll(GAP_PATTERN)].length;
