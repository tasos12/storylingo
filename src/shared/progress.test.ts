import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCompletion,
  emptyProfile,
  encodeHistory,
  introduce,
  liveStreak,
  parseHistory,
  passportSlots,
  pickDue,
  review,
} from './progress.ts';
import { contentDayFor, dayIndexAt, LAUNCH_UTC } from './day.ts';

const DAY = 24 * 60 * 60 * 1000;

void test('day index starts at 1 and clamps before launch', () => {
  assert.equal(dayIndexAt(LAUNCH_UTC), 1);
  assert.equal(dayIndexAt(LAUNCH_UTC - 5 * DAY), 1);
  assert.equal(dayIndexAt(LAUNCH_UTC + DAY - 1), 1);
  assert.equal(dayIndexAt(LAUNCH_UTC + DAY), 2);
});

void test('content cycles through the library', () => {
  assert.equal(contentDayFor(1, 3), 1);
  assert.equal(contentDayFor(3, 3), 3);
  assert.equal(contentDayFor(4, 3), 1);
});

void test('streak starts, extends on consecutive days, resets after a gap', () => {
  let p = emptyProfile();
  p = applyCompletion(p, 5, true, 5).profile;
  assert.equal(p.streak, 1);
  p = applyCompletion(p, 6, true, 5).profile;
  assert.equal(p.streak, 2);
  assert.equal(p.bestStreak, 2);
  p = applyCompletion(p, 9, true, 5).profile;
  assert.equal(p.streak, 1);
  assert.equal(p.bestStreak, 2);
  assert.equal(p.totalWords, 15);
});

void test('replaying today or an old post never moves the streak', () => {
  let p = applyCompletion(emptyProfile(), 5, true, 5).profile;
  const again = applyCompletion(p, 5, true, 5);
  assert.equal(again.streakExtended, false);
  assert.equal(again.profile.streak, 1);
  p = applyCompletion(p, 6, false, 5).profile;
  assert.equal(p.streak, 1);
  assert.equal(p.lastCompletedDay, 5);
});

void test('live streak lapses after a missed day', () => {
  const p = applyCompletion(emptyProfile(), 5, true, 5).profile;
  assert.equal(liveStreak(p, 6), 1);
  assert.equal(liveStreak(p, 7), 0);
});

void test('leitner boxes promote, demote and surface due words', () => {
  let map = introduce({}, ['a', 'b', 'c'], 1);
  assert.deepEqual(map.a, { box: 1, due: 2 });
  assert.deepEqual(pickDue(map, 1, 3, []), []);
  assert.equal(pickDue(map, 2, 3, []).length, 3);
  map = review(map, 'a', true, 2);
  assert.deepEqual(map.a, { box: 2, due: 4 });
  map = review(map, 'a', false, 4);
  assert.deepEqual(map.a, { box: 1, due: 5 });
  assert.deepEqual(pickDue(map, 3, 3, ['b']), ['c']);
});

void test('history round-trips and ignores junk', () => {
  const parsed = parseHistory({
    '3': encodeHistory('fr', true),
    '1': encodeHistory('es', false),
    x: 'es|d',
    '4': 'xx|d',
  });
  assert.deepEqual(parsed, [
    { day: 1, lang: 'es', daily: false },
    { day: 3, lang: 'fr', daily: true },
  ]);
});

void test('passport shows the first week early on, then the last 7 days', () => {
  const history = [
    { day: 1, lang: 'es' as const, daily: true },
    { day: 2, lang: 'de' as const, daily: false },
  ];
  const early = passportSlots(history, 2);
  assert.deepEqual(
    early.map((s) => s.day),
    [1, 2, 3, 4, 5, 6, 7]
  );
  assert.equal(early[0]?.lang, 'es');
  assert.equal(early[1]?.lang, undefined, 'replays earn no stamp');
  assert.equal(early[1]?.isToday, true);
  const later = passportSlots(history, 10);
  assert.deepEqual(
    later.map((s) => s.day),
    [4, 5, 6, 7, 8, 9, 10]
  );
  assert.equal(later[6]?.isToday, true);
});
