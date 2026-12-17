import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commentUrl, scoreLine, type ScoreLineInput } from './share.ts';

const base: ScoreLineInput = {
  dayIndex: 12,
  lang: 'es',
  wordsToday: 5,
  accuracy: 90,
  streak: 7,
};

void test('score line names the day, language, words, accuracy and streak', () => {
  assert.equal(
    scoreLine(base),
    '📖 Storylingo Day 12 in Spanish: 5 new words, 90% correct, 🔥 7-day streak'
  );
});

void test('score line leaves out a streak of one day or less', () => {
  assert.equal(
    scoreLine({ ...base, lang: 'de', streak: 1 }),
    '📖 Storylingo Day 12 in German: 5 new words, 90% correct'
  );
});

void test('comment links become full reddit.com URLs', () => {
  assert.equal(
    commentUrl('/r/storylingo/comments/abc/x/def/'),
    'https://www.reddit.com/r/storylingo/comments/abc/x/def/'
  );
  assert.equal(
    commentUrl('https://www.reddit.com/r/a/comments/b/'),
    'https://www.reddit.com/r/a/comments/b/'
  );
});
