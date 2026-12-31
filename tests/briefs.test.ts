// Daily brief pages: reading a story file into the words said and the card numbers.
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { readStory, datesWithStory, longDate, type BriefEntry } from '../src/lib/briefs';

test('readStory joins the spoken words and keeps only number cards', () => {
  const s = readStory({ footer: 'Educational, not financial advice', stage_now: 'The lower high', lines: [{ words: [{ w: "I'm" }, { w: 'Sunil.' }] }, { words: [{ w: 'Nifty' }, { w: 'slipped.' }] }], cards: [{ kind: 'card', role: 'US close', big: 'S&P 500 7,331 · −0.8%', rows: ['Third straight losing day'] }, { kind: 'radar', items: [] }] });
  assert.ok(s);
  assert.equal(s.said, "I'm Sunil. Nifty slipped.");
  assert.equal(s.cards.length, 1);
  assert.equal(s.cards[0].big, 'S&P 500 7,331 · −0.8%');
  assert.equal(s.stage, 'The lower high');
});

test('readStory returns null for an empty or broken file', () => {
  assert.equal(readStory(null), null);
  assert.equal(readStory({ lines: [], cards: [] }), null);
});

test('only dates with a story file are listed for the sitemap', () => {
  const b = (id: string, date: string, story: string | null) => ({ id, date, story, url: '', title: '', topics: [], account: 'sixxab_money', thumb: null, kind: null }) as unknown as BriefEntry;
  assert.deepEqual(datesWithStory([b('a', '2026-12-31', 'daily-brief/g-1231/story.json'), b('b', '2026-12-02', null), b('c', '2026-12-31', null)]), ['2026-12-31']);
});

test('longDate reads the date without a time zone shift', () => {
  assert.equal(longDate('2026-12-31'), 'Thursday, December 31, 2026');
});
