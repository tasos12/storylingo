# Storylingo

A daily language-learning story game for Reddit (Devvit Web). Every day there's a new chapter of an
ongoing story. Players learn 5 words, practise them, then use them to fill the gaps in the chapter in
**Spanish, French or German** (always paired with English).

## Daily loop
1. **Warm-up** (from day 2): 3 spaced-repetition review words from earlier chapters
2. **Learn**: 5 flashcards, each with its sentence from the chapter
3. **Practice**: multiple choice in both directions plus noun-gender picks; wrong answers come back at the end
4. **Chapter**: fill the gaps from a word bank, then read the full chapter with tap-to-translate
5. **Result card**: streak, stats, tomorrow's teaser, comment and subscribe CTAs

## Layout
- `src/shared/`: types, day math, streak and Leitner SRS logic, session builder, and the content library (`content/day-NNN.ts`)
- `src/server/`: Hono API (`/api/*`), Redis store, daily-post scheduler, flair, Journeys telemetry
- `src/client/`: `splash.tsx` (inline feed card) and `game.tsx` (expanded play view)

## Writing a new story
Follow [docs/STORY_RULES.md](docs/STORY_RULES.md). The content checker enforces most of the rules.

## Adding a day
Copy `src/shared/content/day-003.ts`, register it in `content/index.ts`, then run `npm run validate`.
Gaps are `{{vocabId}}`, or `{{vocabId|inflected form}}` when the sentence needs a conjugated form.

## Art
- **Valise** (the suitcase mascot), stickers, passport stamps and the journey map are inline SVG in `src/client/art/`. They have no image requests, and every animation respects reduced motion.
- **Chapter scenes** are low-poly dioramas built in code by `scripts/render-scenes.py` and rendered to `public/scenes/day-NNN.webp`. Each is 720×400 with a transparent background and must be 40 KB or smaller. To re-render, run:
  `"C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup -P scripts/render-scenes.py -- day-004`
- Each new day needs a `sticker` and a `scene` with `sceneAlt`. Each new story needs an `ARCS` entry with its emblem, rendered by the same script.

## Commands
- `npm run dev`: playtest on Reddit
- `npm run build`: build client and server
- `npm run type-check`, `npm run lint`, `npm test`
- `npm run deploy`: checks, then `devvit upload`. **Do not publish during the hackathon.**
