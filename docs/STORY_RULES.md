# Story rules

How to write a new Storylingo story. Rules marked **[checked]** are enforced by
`npm run validate` (the content checker in `src/shared/content/validate.ts`): a
story that breaks them does not pass the tests. The rest are for the writer.

## Terms

- **Story**: a week-long plot, e.g. *The Lost Suitcase*. Listed in `ARCS` in
  `src/shared/content/index.ts`.
- **Chapter**: one day of a story. One file per chapter:
  `src/shared/content/day-NNN.ts`.

## 1. Structure

- **[checked]** Every story has exactly **7 chapters**, and they run back to back
  (a story is never split by another one).
- One chapter goes live per day. Chapter numbers run on across stories
  (story 2 starts at day 8).
- **[checked]** Every chapter teaches exactly **5 new words**.

- **[checked]** Chapter files are numbered in order with no gaps (`day: 1, 2, 3…`).
- **[checked]** Every chapter has a `chapterTitle`, `recap`, `theme` and `teaser`
  (the type-check fails without them).

## 2. Plot

- Very simple. One main character, one goal, one small mystery per story.
- Each chapter moves the story **one step** and ends on a small hook (`teaser`).
- **[checked]** 5–8 short sentences per chapter.
- Chapter 7 resolves the story. Its teaser says a new story starts tomorrow.
- Use the same few characters all week. Names go in `NAMES` in
  `src/shared/content/core-words.ts`.
- `recap` is one short English sentence of what happened before this chapter.

## 3. Words

- **[checked]** A word is taught **once in the whole game**, never again in another
  chapter or story (same `id` or the same word in any language).
- Taught words are concrete and high-frequency: things you can picture, simple
  verbs, simple adjectives. Use their base form in the gap wherever possible.
- **[checked]** Any word may **repeat** in later chapter text once taught. Core words
  repeat freely.
- Nouns carry an article and gender in all three languages **[checked]**.
- **[checked]** Each taught word is a gap **exactly once** per language in its
  chapter, and every gap is one of that chapter's 5 words.
- **[checked]** No two gaps in a chapter have the same answer.
- Gaps are written `{{id}}` for the base word, or `{{id|form}}` when the
  sentence needs another form (e.g. `{{climb|sube}}`). Both forms count as
  taught.

## 4. Sentences

- **[checked]** Every chapter has the English text and the Spanish, French and
  German text, with the **same number of sentences** in each. The English
  line is what the **EN** button shows after the chapter.

## 5. Language level (A1)

- **[checked]** Every non-gap word is either a core word (`CORE_GLOSS`), a word
  already taught, a character name, or one of at most 3 declared `cognates`.
  If a sentence needs a new everyday word, add it to `CORE_GLOSS` with its
  English meaning. Never add rare words to get around the rule.
- **[checked]** Sentences are at most 7 words in chapters 1–2 of a story and at most
  9 after that. Present tense only, one idea per sentence.
- **[checked]** Every word can be tapped for a meaning.
- **[checked]** Decoy tiles: 1 in chapters 1–2, 2 after that. **[checked]** A
  decoy is never the same word as a gap answer. It also must not *fit* any gap
  (checked by you, not the code). Greetings and numbers work well
  (*hola, gracias, dos*).
- Translations must sound natural in Spanish, French and German. Have a
  native speaker read them before release.

## 6. Art

- **[checked]** Each story has **1 unique Blender emblem**: `public/scenes/arc-<story>.webp`,
  480×360, transparent, shown on the result card. **[checked]** Its `ARCS` entry
  has the emblem file name, `emblemAlt` text and `chapters: 7`.
- **[checked]** Every scene and emblem file named in the content actually exists
  in `public/scenes/`.
- **[checked]** Each chapter has **1 unique Blender scene**: `public/scenes/day-NNN.webp`,
  720×400, transparent, shown above the chapter, with `sceneAlt` text.
- All art is built in code in `scripts/render-scenes.py` with the shared
  palette, low-poly flat shading, and orthographic 3/4 camera. Keep each file
  ≤ 40 KB. Look at every render on a light and a dark background.
- **[checked]** Each chapter awards a unique sticker (`src/shared/stickers.ts`).
  Add new sticker designs to `src/client/art/stickers.tsx`.

## Checklist for a new story

1. Write the 7-step plot in plain English (one line per chapter).
2. Pick 35 new concrete words (5 per chapter) that have never been taught.
3. Write each chapter in English, then Spanish, French and German.
4. Create `day-NNN.ts` files and add them to `DAYS` in `content/index.ts`.
5. Add the story to `ARCS` (emblem, alt text, `chapters: 7`).
6. Add 7 stickers and their designs.
7. Add 7 scene functions and 1 emblem function to `scripts/render-scenes.py`,
   then render them:
   `"C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup -P scripts/render-scenes.py -- day-008 … arc-<story>`
8. Run `npm test`, then playtest every chapter with **Post a test chapter**.
