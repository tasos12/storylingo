import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arcPositionFor, dayForIndex } from './content/index.ts';
import { nextChapterCandidates } from './next.ts';

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** First day index of the story that `day` belongs to. */
const storyStart = (day: number) => {
  const content = dayForIndex(day);
  const position = content ? arcPositionFor(content) : null;
  assert.ok(position, `day ${day} belongs to a story`);
  return day - position.index;
};

void test('catches up the current story first, in story order', () => {
  // Today is the 2nd chapter of a story; the player missed its 1st chapter
  // and the whole previous story.
  const first = storyStart(23);
  const today = first + 1;
  const next = nextChapterCandidates({
    today,
    current: today,
    played: new Set([today]),
    posted: new Set(range(1, today)),
  });
  assert.equal(next[0], first);
  // Then the rest, newest first, without repeats or the current chapter.
  assert.equal(next[1], first - 1);
  assert.equal(new Set(next).size, next.length);
  assert.ok(!next.includes(today));
});

void test('a finished story falls back to the newest unplayed chapter', () => {
  const first = storyStart(23);
  const today = first + 1;
  const next = nextChapterCandidates({
    today,
    current: today,
    played: new Set([first, today, first - 1]),
    posted: new Set(range(1, today)),
  });
  assert.equal(next[0], first - 2);
});

void test('an older chapter continues with the next chapter of its story', () => {
  const first = storyStart(10);
  const next = nextChapterCandidates({
    today: 25,
    current: first + 2,
    played: new Set([first, first + 1, first + 2]),
    posted: new Set(range(1, 25)),
  });
  assert.equal(next[0], first + 3);
});

void test('skips days without a post, future days, and returns none when caught up', () => {
  const next = nextChapterCandidates({
    today: 5,
    current: 5,
    played: new Set([5]),
    posted: new Set([2, 5, 6]),
  });
  assert.deepEqual(next, [2]);

  assert.deepEqual(
    nextChapterCandidates({
      today: 5,
      current: 5,
      played: new Set(range(1, 5)),
      posted: new Set(range(1, 5)),
    }),
    []
  );
});

void test('works after the stories repeat (day 29 onwards)', () => {
  const first = storyStart(30);
  assert.ok(first > 28);
  const next = nextChapterCandidates({
    today: first + 3,
    current: first + 3,
    played: new Set([first + 3]),
    posted: new Set(range(1, first + 3)),
  });
  assert.equal(next[0], first);
});
