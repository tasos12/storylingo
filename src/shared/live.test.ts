import { test } from 'node:test';
import assert from 'node:assert/strict';
import { luggageFor, maxStats, sameStats, totalReaders } from './live.ts';

const count = (bags: string[], lang: string) =>
  bags.filter((b) => b === lang).length;

void test('one suitcase per reader while there are few readers', () => {
  const bags = luggageFor({ es: 2, fr: 1, de: 0 }, 12);
  assert.equal(bags.length, 3);
  assert.equal(count(bags, 'es'), 2);
  assert.equal(count(bags, 'fr'), 1);
  assert.equal(count(bags, 'de'), 0);
  assert.deepEqual(luggageFor({ es: 0, fr: 0, de: 0 }, 12), []);
});

void test('many readers fill the belt in proportion, colours mixed', () => {
  const bags = luggageFor({ es: 400, fr: 400, de: 400 }, 12);
  assert.equal(bags.length, 12);
  for (const lang of ['es', 'fr', 'de']) assert.equal(count(bags, lang), 4);
  // Never three of the same colour in a row when the split is even.
  for (let i = 2; i < bags.length; i++)
    assert.ok(!(bags[i] === bags[i - 1] && bags[i] === bags[i - 2]));

  const skewed = luggageFor({ es: 900, fr: 100, de: 0 }, 10);
  assert.equal(count(skewed, 'es'), 9);
  assert.equal(count(skewed, 'fr'), 1);
  assert.equal(count(skewed, 'de'), 0);
});

void test('stats merge to the freshest count per language', () => {
  const merged = maxStats({ es: 5, fr: 1, de: 3 }, { es: 4, fr: 2, de: 3 });
  assert.deepEqual(merged, { es: 5, fr: 2, de: 3 });
  assert.equal(totalReaders(merged), 10);
  assert.ok(sameStats(merged, { es: 5, fr: 2, de: 3 }));
  assert.ok(!sameStats(merged, { es: 5, fr: 2, de: 4 }));
});
