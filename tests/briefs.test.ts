import { describe, it, expect } from 'vitest';
import { readBriefs, withBriefs, type Video } from '../src/lib/media';

const reel = (x: string) => `https://www.instagram.com/reel/${x}/`;
const entry = { id: 'brief-1225g', date: '2026-12-25', title: 'Global Brief', url: reel('AAA'), account: 'sixxab_money', thumb: 'https://media.example.com/a.jpg' };

describe('posted briefs', () => {
  it('reads complete entries and skips broken or unexpected ones', () => {
    const out = readBriefs([entry, { ...entry, url: 'https://evil.example/x' }, { ...entry, url: 'javascript:alert(1)' }, { ...entry, date: 'soon' }, null, {}]);
    expect(out.length).toBe(1);
    expect(out[0]!.topics.includes('daily-brief')).toBe(true);
    expect(readBriefs([{ ...entry, thumb: "https://a.b/x.jpg') bad" }])[0]!.thumb).toBe(null);
    expect(readBriefs({ not: 'a list' }).length).toBe(0);
  });
  it('adds new briefs once and keeps what the site already has', () => {
    const old: Video = { id: 'brief-1216', url: reel('OLD'), title: 'Old', date: '2026-12-16', topics: ['daily-brief'], account: 'sixxab_money' };
    const list = withBriefs([old], readBriefs([entry, { ...entry, id: 'other-id', url: reel('OLD') }, { ...entry, id: 'brief-1216', url: reel('BBB') }]));
    expect(list.map((v) => v.id).join()).toBe('brief-1225g,brief-1216');
  });
  it('recognises a brief the site has under another tag', () => {
    const tagged = { id: 'brief-1225g', url: reel('AAA'), title: 'Global Brief', date: '2026-12-25', topics: ['global-brief', 'markets'], account: 'sixxab_money' } as unknown as Video;
    const list = withBriefs([tagged], readBriefs([entry]));
    expect(list.length).toBe(1);
    expect(list[0]!.topics.includes('daily-brief')).toBe(true);
  });
});
