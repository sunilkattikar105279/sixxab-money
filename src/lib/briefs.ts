// Daily brief pages (/brief and /brief/2026-12-31): each posted brief gets a dated page with its title, the words
// Sunil says in the reel, the key numbers from its cards and the reel itself. Read from the same brief manifest the
// home page uses (reel-media/briefs.json) and each brief's story file, so a new brief gets its page with no copying.
import { readBriefs, type PostedBrief } from './media';

const BASE = 'https://raw.githubusercontent.com/sunilkattikar105279/sixxab-ai/reel-media/';

export interface BriefCard { label: string; big: string; rows: string[] }
export interface BriefStory { said: string; cards: BriefCard[]; footer: string | null; stage: string | null }
export interface BriefEntry extends PostedBrief { kind: 'global' | 'us' | 'india' | null; story: string | null }

async function getJson(url: string): Promise<unknown> {
  try {
    const res = await fetch(url, { next: { revalidate: 600 }, signal: AbortSignal.timeout(5000) });
    return res.ok ? await res.json() : null;
  } catch { return null; }
}

/** Every posted brief, newest first. The story path is kept only when it is a plain relative path in the manifest. */
export async function allBriefs(): Promise<BriefEntry[]> {
  const raw = await getJson(BASE + 'briefs.json');
  if (!Array.isArray(raw)) return [];
  const byId = new Map(raw.filter((e) => e && typeof e.id === 'string').map((e) => [e.id, e]));
  return readBriefs(raw).map((b) => {
    const e = byId.get(b.id) ?? {};
    const story = typeof e.story === 'string' && /^daily-brief\/[\w-]+\/story\.json$/.test(e.story) ? e.story : null;
    const kind = e.type === 'global' || e.type === 'us' || e.type === 'india' ? e.type : null;
    return { ...b, kind, story };
  }).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

/** Dates that have at least one brief with a story file: these pages carry enough text to be indexed. */
export function datesWithStory(list: BriefEntry[]): string[] {
  return [...new Set(list.filter((b) => b.story).map((b) => b.date))];
}

const clean = (s: unknown) => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : '');

/** Turns a story file into what the page shows: the spoken words and the numbers on the cards. */
export function readStory(raw: unknown): BriefStory | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const lines = Array.isArray(r.lines) ? r.lines : [];
  const said = lines.map((l) => (l && Array.isArray((l as { words?: unknown }).words) ? (l as { words: { w?: unknown }[] }).words.map((w) => clean(w?.w)).filter(Boolean).join(' ') : '')).filter(Boolean).join(' ');
  const cards = (Array.isArray(r.cards) ? r.cards : []).flatMap((c): BriefCard[] => {
    if (!c || typeof c !== 'object' || (c as { kind?: unknown }).kind !== 'card') return [];
    const x = c as { role?: unknown; big?: unknown; rows?: unknown };
    const big = clean(x.big);
    return big ? [{ label: clean(x.role), big, rows: Array.isArray(x.rows) ? x.rows.map(clean).filter(Boolean) : [] }] : [];
  });
  if (!said && !cards.length) return null;
  return { said, cards, footer: clean(r.footer) || null, stage: clean(r.stage_now) || null };
}

export async function briefStory(path: string): Promise<BriefStory | null> {
  return readStory(await getJson(BASE + path));
}

export const KIND_LABEL = { global: 'Global brief', us: 'US brief', india: 'India, Asia and Europe brief' } as const;

/** "2026-12-31" as "Thursday, December 31, 2026", read as a calendar date (no time zone shift). */
export function longDate(d: string): string {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}
