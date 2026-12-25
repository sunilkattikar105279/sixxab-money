import { describe, expect, it } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Bar } from '@/lib/ta/bars';
import type { ChainRow } from '@/lib/fo-agents';
import { runScan, type ScanDeps } from '@/lib/fo-scan';

// A made-up market: a long Nifty decline, a fresh daily supply zone about 500 points above price (the spike reaches 650), and a Monday
// morning 4H candle that spikes into it and closes far below. Everything else is set so a PE setup qualifies.
const DAY = 86_400_000, HOUR = 3_600_000;
const NOW = new Date('2027-01-04T08:20:00Z');            // Mon 13:50 IST
const OPEN = Date.parse('2027-01-04T03:45:00Z');          // Mon 9:15 IST

function weekdaysBack(endISO: string, n: number): number[] {
  const out: number[] = []; let t = Date.parse(endISO + 'T00:00:00Z');
  while (out.length < n) { const d = new Date(t).getUTCDay(); if (d !== 0 && d !== 6) out.unshift(t); t -= DAY; }
  return out;
}
function daily(): Bar[] {
  const days = weekdaysBack('2027-01-01', 900);
  let prev = 30000;
  return days.map((t, i) => {
    let c = 30000 - 5 * i + 60 * Math.sin((2 * Math.PI * i) / 12);
    if (i >= 881) c -= 400;                               // the strong drop after day 880 leaves a supply zone above
    const o = prev; prev = c;
    return { t, o, h: Math.max(o, c) + 20 - i * 0.01, l: Math.min(o, c) - 20 - i * 0.01, c, v: 0 };
  });
}
const D1 = daily();
const S = D1.at(-1)!.c;                                   // spot around today's open

function hourly(): Bar[] {
  const out: Bar[] = [];
  const days = weekdaysBack('2026-12-31', 30).map((t) => t + 3 * HOUR + 45 * 60_000).concat([Date.parse('2027-01-01T03:45:00Z')]);
  days.forEach((d, di) => {
    for (let k = 0; k < 7; k++) {
      const c = S + 300 - (di * 7 + k) * 1.4;
      out.push({ t: d + k * HOUR, o: c + 2, h: c + 8, l: c - 8, c, v: 0 });
    }
  });
  const today = [[S, S + 650, S - 20, S - 10], [S - 10, S, S - 40, S - 30], [S - 30, S - 20, S - 60, S - 50], [S - 50, S - 40, S - 80, S - 70], [S - 70, S - 60, S - 90, S - 80]];
  today.forEach(([o, h, l, c], k) => out.push({ t: OPEN + k * HOUR, o, h, l, c, v: 0 }));
  return out;
}
function fiveMin(): Bar[] {
  const out: Bar[] = [];
  for (let k = 0; k < 53; k++) out.push({ t: OPEN + k * 300_000, o: S - 40, h: S - 30, l: S - 50, c: S - 40, v: 0 });
  out.push({ t: OPEN + 53 * 300_000, o: S - 40, h: S - 20, l: S - 45, c: S - 35, v: 0 });
  out.push({ t: OPEN + 54 * 300_000, o: S - 35, h: S - 30, l: S - 50, c: S - 45, v: 0 });
  return out;
}
const chainRows: ChainRow[] = [-200, -100, 0, 100, 200].map((dk, i) => ({
  strike: Math.round(S / 100) * 100 + dk,
  ce: { ltp: 150 - i * 30, bid: 149.8 - i * 30, ask: 150.3 - i * 30, delta: 0.75 - i * 0.12, iv: 12, oi: 1e6, oiChange: dk > 0 ? 9e5 : 1e5 },
  pe: { ltp: 60 + i * 30, bid: 59.8 + i * 30, ask: 60.3 + i * 30, delta: -0.31 - i * 0.12, iv: 12, oi: 1e6, oiChange: dk < 0 ? 2e5 : 1e5 },
}));

const deps = (over: Partial<ScanDeps> = {}): ScanDeps => ({
  bars: async (symbol, tf) => symbol.includes('VIX') ? [{ t: 0, o: 12, h: 13, l: 12, c: 12.4, v: 0 }, { t: 1, o: 12, h: 13, l: 12, c: 12.5, v: 0 }]
    : symbol.includes('Nifty') ? (tf === '1d' ? D1 : tf === '1h' ? hourly() : fiveMin())
    : Array.from({ length: 40 }, (_, i) => ({ t: i * DAY, o: 1000 - i, h: 1002 - i, l: 998 - i, c: 999 - i, v: 1 })),
  usFutures: async () => [{ t: 0, o: 0, h: 0, l: 0, c: 6000, v: 0 }, { t: 1, o: 0, h: 0, l: 0, c: 5976, v: 0 }],
  contracts: async (u) => (u === 'NIFTY' ? { expiries: ['2027-01-05', '2027-01-12'], lot: 65 } : { expiries: ['2027-01-26', '2027-02-23'], lot: 50 }),
  chain: async () => ({ spot: S - 45, rows: chainRows }),
  banList: async () => [],
  geo: async () => ({ shock: false, note: 'No shock alerts' }),
  explain: async () => 'Explainer text',
  ...over,
});

/** Just enough of the Supabase client for the scan: reads return fixtures, inserts are recorded. */
function fakeDb(fixtures: Record<string, unknown[]> = {}) {
  const inserts: Record<string, unknown[]> = {};
  const from = (table: string) => {
    const q: Record<string, unknown> = {};
    const result = () => ({ data: table === 'fo_settings' ? { kill_switch: false, paused_until: null } : (fixtures[table] ?? []), error: null });
    for (const m of ['select', 'eq', 'gte', 'order', 'limit']) q[m] = () => q;
    q.single = async () => result();
    q.maybeSingle = async () => result();
    q.then = (res: (v: unknown) => unknown) => Promise.resolve(result()).then(res);
    q.insert = async (rows: unknown) => { (inserts[table] ??= []).push(...(Array.isArray(rows) ? rows : [rows])); return { error: null }; };
    return q;
  };
  return { db: { from } as unknown as SupabaseClient, inserts };
}

describe('F&O scan', () => {
  it('writes a brief with the allowed side and a row for every agent', async () => {
    const { db, inserts } = fakeDb();
    const r = await runScan(db, NOW, 'brief', deps());
    expect(r.runs.find((x) => x.agent === 'Pivot')!.note).toMatch(/PE trades allowed/);
    expect((inserts.fo_agent_runs ?? []).length).toBe(r.runs.length);
    expect(r.runs.length).toBeGreaterThan(17);
    expect(inserts.fo_signals).toBeUndefined();
  });

  it('sends a Grade A PE card when all four gates, the score, the vetoes and the caps pass', async () => {
    const { db, inserts } = fakeDb();
    const r = await runScan(db, NOW, 'scan', deps());
    const sig = (inserts.fo_signals ?? [])[0] as Record<string, unknown> | undefined;
    expect(r.signal?.status).toBe('sent');
    expect(sig?.side).toBe('PE'); expect(sig?.grade).toBe('A'); expect(sig?.expiry).toBe('2027-01-12'); expect(sig?.why).toBe('Explainer text');
    expect(Number(sig?.stop)).toBeLessThan(Number(sig?.entry));
    expect((Number(sig?.entry) - Number(sig?.stop)) * 65).toBeLessThanOrEqual(2000);
  });

  it('vetoes the same setup when Geo flags a news shock', async () => {
    const { db, inserts } = fakeDb();
    const r = await runScan(db, NOW, 'scan', deps({ geo: async () => ({ shock: true, note: 'War escalation' }) }));
    expect(r.signal?.status).toBe('vetoed');
    expect(((inserts.fo_signals ?? [])[0] as { why: unknown }).why).toBeNull();
  });

  it('does not send a second card while one is open', async () => {
    const { db, inserts } = fakeDb({ fo_signals: [{ id: 1, status: 'sent', side: 'PE', created_at: NOW.toISOString() }] });
    const r = await runScan(db, NOW, 'scan', deps());
    expect(r.signal).toBeNull();
    expect(inserts.fo_signals).toBeUndefined();
  });

  it('sends nothing outside the entry window', async () => {
    const { db, inserts } = fakeDb();
    const r = await runScan(db, new Date('2027-01-04T03:50:00Z'), 'scan', deps());
    expect(r.runs.find((x) => x.agent === 'Strategist')!.note).toMatch(/window|session/);
    expect(inserts.fo_signals).toBeUndefined();
  });
});

// A stock with the same chart as the Nifty case above; Nifty itself has no 5m retest this time.
const flat5m = () => fiveMin().slice(0, 53);
const withVolume = (bars: Bar[]) => bars.map((b) => ({ ...b, v: 1e6 }));
const stockDeps = (lot: number, ban: string[] = []) => deps({
  bars: async (symbol, tf) => symbol.includes('VIX') ? [{ t: 0, o: 12, h: 13, l: 12, c: 12.4, v: 0 }, { t: 1, o: 12, h: 13, l: 12, c: 12.5, v: 0 }]
    : symbol.includes('Nifty') ? (tf === '1d' ? D1 : tf === '1h' ? hourly() : flat5m())
    : symbol === 'SBIN' ? (tf === '1d' ? withVolume(D1) : tf === '1h' ? hourly() : withVolume(fiveMin()))
    : Array.from({ length: 40 }, (_, i) => ({ t: i * DAY, o: 1000 - i, h: 1002 - i, l: 998 - i, c: 999 - i, v: 1 })),
  contracts: async (u) => (u === 'NIFTY' ? { expiries: ['2027-01-05', '2027-01-12'], lot: 65 } : { expiries: ['2027-01-26'], lot }),
  banList: async () => ban,
});

describe('F&O scan on stocks', () => {
  it('sends a stock option card when a top-traded stock qualifies and Nifty does not', async () => {
    const { db, inserts } = fakeDb();
    const r = await runScan(db, NOW, 'scan', stockDeps(50));
    const sig = (inserts.fo_signals ?? [])[0] as Record<string, unknown> | undefined;
    expect(r.signal?.underlying).toBe('SBIN'); expect(r.signal?.status).toBe('sent');
    expect(sig?.lot).toBe(50); expect(sig?.expiry).toBe('2027-01-26');
    expect((Number(sig?.entry) - Number(sig?.stop)) * 50).toBeLessThanOrEqual(2000);
    expect(r.runs.find((x) => x.agent === 'Stocks')!.note).toMatch(/SBIN PE A/);
  });
  it('logs, not sends, a stock setup whose one lot risks more than ₹2,000', async () => {
    const { db } = fakeDb();
    const r = await runScan(db, NOW, 'scan', stockDeps(500));
    expect(r.signal?.status).toBe('logged');
    expect(r.runs.find((x) => x.agent === 'Risk')!.note).toMatch(/above ₹2,000/);
  });
  it('vetoes a stock in the F&O ban period', async () => {
    const { db } = fakeDb();
    const r = await runScan(db, NOW, 'scan', stockDeps(50, ['SBIN']));
    expect(r.signal?.status).toBe('vetoed');
  });
});
