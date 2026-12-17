@AGENTS.md

## Change process

Every change follows these steps, in order. Don't skip ahead.

1. **Plan and implement** the change. Run the checks before moving on:
   `npx tsc --build`, `npm run test:unit`, and `npx eslint "src/**/*.{ts,tsx}"`.
   (`npm run lint` fails on Windows because of the single quotes around its glob.)
2. **Upload and install for playtesting**: `npx devvit upload` (patch bump,
   private to the owner), then `npx devvit install storylingo_dev` to put that
   new version on the dev subreddit. Tell the user the version number and what
   to test, then stop: the user playtests manually on r/storylingo_dev.
3. **Only after the user approves** the playtest: commit and push to GitHub.
4. **Release**: bump the minor or major version (ask which) and publish for
   Reddit review with `npx devvit publish`.

Never commit before the playtest is approved, and never publish without being asked.
