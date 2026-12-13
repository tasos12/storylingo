## Inspiration

Language apps teach word lists. Books keep you reading with a story. We wanted both: the daily habit of Duolingo, built around a story you want to continue tomorrow. Reddit's one-post-a-day format fits that well, with one chapter a day and a comment section for guessing what happens next.

## What it does

Every day there's a new chapter of a story in **Spanish, French or German**. A session takes about 3 minutes:

1. **Review** words from earlier days (spaced repetition)
2. **Learn** today's 5 new words on flashcards
3. **Practice** with quick multiple-choice questions
4. **Read the chapter** one sentence at a time, filling each gap. Tap any word to see its meaning.
5. **Collect** a passport stamp for your streak and a sticker for your suitcase, then post your guess for tomorrow

There are 28 chapters ready, in 4 week-long stories. There's no leaderboard: you only compete with your own streak.

## How we built it

- **Devvit Web:** React, TypeScript, Tailwind on the client; Hono and Redis on the server. A scheduler posts each new chapter, and Devvit Journeys tracks every step of the session.
- **Content as code:** chapters are typed modules, and tests enforce the story rules: beginner (A1) vocabulary only, 5 new words per chapter, and no word taught twice.
- **Art and sound:** low-poly scenes generated in Blender (about 9 KB each), plus SVG characters and sound effects synthesized in the browser. There are no image or audio files to slow the game down.

## Challenges we ran into

- **Keeping it beginner-level.** Our first drafts were far too hard. We rewrote every chapter and made "A1 words only" a test that fails the build.
- **One story, three languages:** the same plot and the same gaps, each with its own grammar and genders.
- **No scrolling.** Every screen fits a 360 × 600 phone, checked automatically across all 28 chapters and all 3 languages.

## Accomplishments that we're proud of

- A month of daily content a real beginner can read
- Reading one sentence at a time turns a fill-in-the-blanks exercise into a story
- A complete visual identity in under 300 KB of art

## What we learned

A cliffhanger brings players back better than a streak counter. And content rules work best as tests.

## What's next for Storylingo

- More stories and an A2 level
- Spoken pronunciation
- Letting the community's guesses shape later chapters
