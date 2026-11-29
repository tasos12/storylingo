import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
  albumFor,
  ARCS,
  DAYS,
  LIBRARY,
  stickersFromHistory,
} from './content/index.ts';
import { validateDays } from './content/validate.ts';
import { buildSession, plainSentence } from './session.ts';
import { LANGS } from './types.ts';

void test('content library is valid', () => {
  assert.deepEqual(validateDays(DAYS, ARCS), []);
});

void test('validator reports every non-A1 word and long sentences', () => {
  const hard = {
    ...DAYS[0]!,
    chapter: {
      ...DAYS[0]!.chapter,
      es: [
        'Un desconocido sonríe junto al mar en la {{night}} fría.',
        ...DAYS[0]!.chapter.es.slice(1),
      ],
    },
  };
  const errors = validateDays([hard, ...DAYS.slice(1)], ARCS).join('\n');
  assert.match(errors, /non-A1 words: desconocido, sonríe, mar, fría/);
  assert.match(errors, /sentence 1 has 10 words \(max 7\)/);
});

void test('every referenced scene and story emblem image exists', () => {
  for (const arc of Object.values(ARCS)) {
    assert.ok(
      existsSync(`public/scenes/${arc.emblem}`),
      `missing public/scenes/${arc.emblem}`
    );
  }
  for (const day of DAYS) {
    if (day.scene)
      assert.ok(
        existsSync(`public/scenes/${day.scene}`),
        `missing public/scenes/${day.scene}`
      );
  }
});

void test('stickers come from finished chapters, once each, oldest first', () => {
  const stickers = stickersFromHistory([
    { day: 2, lang: 'fr', daily: true },
    { day: 1, lang: 'es', daily: false },
    { day: 1 + DAYS.length, lang: 'de', daily: true },
  ]);
  assert.deepEqual(stickers, [DAYS[0]!.sticker, DAYS[1]!.sticker]);
});

void test('album lists every story once with its 7 stickers in chapter order', () => {
  const album = albumFor(DAYS);
  assert.deepEqual(
    album.map((row) => row.story),
    Object.keys(ARCS)
  );
  for (const row of album) {
    const chapters = DAYS.filter((d) => d.arc === row.story).sort(
      (a, b) => a.day - b.day
    );
    assert.equal(row.stickers.length, 7, row.story);
    assert.deepEqual(
      row.stickers,
      chapters.map((d) => d.sticker)
    );
  }
  // Shuffled input gives the same album.
  assert.deepEqual(albumFor([...DAYS].reverse()), album);
});

for (const lang of LANGS) {
  void test(`builds a complete ${lang} session for every day`, () => {
    for (const day of DAYS) {
      const s = buildSession({
        day,
        lang,
        library: [...LIBRARY],
        days: DAYS,
        reviewIds: ['station', 'key'],
      });
      assert.equal(s.cards.length, 5);
      assert.ok(
        s.cards.every((c) => c.example),
        `day ${day.day} cards need example sentences`
      );
      assert.ok(s.practice.length >= 5);
      for (const q of [...s.practice, ...s.warmup]) {
        assert.ok(
          q.options.includes(q.answer),
          `answer present for ${q.wordId}`
        );
        assert.equal(
          new Set(q.options).size,
          q.options.length,
          `options unique for ${q.wordId}`
        );
      }
      const gaps = s.chapter.sentences.flatMap((x) =>
        x.segments.filter((g) => g.type === 'gap')
      );
      assert.equal(gaps.length, 5);
      assert.equal(s.chapter.bank.length, 5 + day.decoys[lang].length);
      assert.ok(
        s.chapter.sentences.every((x) => !plainSentence(x).includes('{{'))
      );
    }
  });
}

void test('sessions are deterministic per day and language', () => {
  const day = DAYS[0]!;
  const a = buildSession({
    day,
    lang: 'de',
    library: [...LIBRARY],
    days: DAYS,
    reviewIds: [],
  });
  const b = buildSession({
    day,
    lang: 'de',
    library: [...LIBRARY],
    days: DAYS,
    reviewIds: [],
  });
  assert.deepEqual(a, b);
});

void test('every word in every chapter can be tapped for a meaning', () => {
  for (const day of DAYS) {
    for (const lang of LANGS) {
      const s = buildSession({
        day,
        lang,
        library: [...LIBRARY],
        days: DAYS,
        reviewIds: [],
      });
      const missing = s.chapter.sentences.flatMap((x) =>
        x.segments.flatMap((seg) =>
          seg.type === 'word' && !seg.gloss ? [seg.value] : []
        )
      );
      assert.deepEqual(
        missing,
        [],
        `day ${day.day} ${lang} words without a meaning`
      );
    }
  }
});

void test('glosses: articles, elisions and gap forms resolve', () => {
  const fr = buildSession({
    day: DAYS[0]!,
    lang: 'fr',
    library: [...LIBRARY],
    days: DAYS,
    reviewIds: [],
  });
  const words = fr.chapter.sentences.flatMap((x) =>
    x.segments.flatMap((seg) =>
      seg.type === 'word' ? [[seg.value, seg.gloss]] : []
    )
  );
  assert.ok(words.some(([w, g]) => w === "C'" && g?.includes('it')));
  assert.ok(words.some(([w, g]) => w === 'retard' && g?.includes('late')));
  assert.ok(words.some(([w, g]) => w === 'Mia' && g === 'a name'));
});

void test('story rules: complete 7-chapter stories, own scenes, words taught once', () => {
  const [d1, d2] = [DAYS[0]!, DAYS[1]!];
  const reTaught = {
    ...d2,
    vocab: [
      { ...d2.vocab[0]!, id: 'old_again', es: { word: 'noche' } },
      ...d2.vocab.slice(1),
    ],
  };
  const noScene = { ...d1, scene: 'day-002.webp' };
  const errors = (days: typeof DAYS, arcs = ARCS) =>
    validateDays(days, arcs).join('\n');

  assert.match(
    errors([d1, reTaught, ...DAYS.slice(2)]),
    /es "noche" is already taught as "night"/
  );
  assert.match(
    errors([noScene, ...DAYS.slice(1)]),
    /needs its own Blender scene "day-001\.webp"/
  );
  assert.match(
    errors(DAYS.slice(0, 6)),
    /must have exactly 7 chapters \(has 6/
  );
  const otherArc = { 'Second Story': { ...ARCS['The Lost Suitcase']! } };
  assert.match(
    errors([...DAYS.slice(0, 7)], { ...ARCS, ...otherArc }),
    /^$/,
    'unused stories are fine'
  );
});
