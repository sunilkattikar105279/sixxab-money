import { describe, expect, it } from 'vitest';
import type { Bar } from '@/lib/ta/bars';
import { gate1, fourHour, gate2, gate3, gate4, scoreOf, vetoesOf, pickExpiry, pickStrike, premiumPlan, chainFactor, volFactor, rankByValue, marketFactor, type ChainRow } from '@/lib/fo-agents';

// 9:15 IST on Mon Dec 28, 2026 = 03:45 UTC
const T0 = Date.parse('2026-12-28T03:45:00Z');
const bar = (t: number, o: number, h: number, l: number, c: number, v = 0): Bar => ({ t, o, h, l, c, v });

describe('Gate 1: direction from monthly, weekly, daily', () => {
  it('allows PE when daily is down and neither weekly nor monthly is up', () => {
    expect(gate1('sideways', 'down', 'down')).toBe('PE');
    expect(gate1('up', 'down', 'down')).toBeNull();
  });
  it('allows CE when daily is up and neither weekly nor monthly is down', () => {
    expect(gate1('up', 'sideways', 'up')).toBe('CE');
    expect(gate1('down', 'up', 'up')).toBeNull();
  });
  it('blocks mixed or sideways daily', () => { expect(gate1('up', 'up', 'sideways')).toBeNull(); });
});

describe('4-hour candles in IST sessions', () => {
  it('splits a day of 1-hour candles into 9:15–13:15 and 13:15–15:30', () => {
    const h1 = Array.from({ length: 7 }, (_, i) => bar(T0 + i * 3600_000, 100 + i, 101 + i, 99 + i, 100.5 + i));
    const h4 = fourHour(h1);
    expect(h4).toHaveLength(2);
    expect(h4[0].o).toBe(100); expect(h4[0].c).toBe(103.5); expect(h4[0].h).toBe(104);
    expect(h4[1].o).toBe(104); expect(h4[1].c).toBe(106.5);
  });
});

describe('Gate 2: 4H major move', () => {
  const quiet = Array.from({ length: 16 }, (_, i) => bar(T0 + i * 4 * 3600_000, 25500, 25550, 25450, 25500));
  it('passes a wide 4H close below the weekly low for PE', () => {
    const h4 = [...quiet, bar(T0 + 16 * 4 * 3600_000, 25480, 25490, 25300, 25320)];
    const g = gate2(h4, { up: 25600, down: 25400 }, 'PE', []);
    expect(g.pass).toBe(true); expect(g.reason).toMatch(/below/);
  });
  it('fails a narrow candle or a close back above the level', () => {
    expect(gate2([...quiet, bar(T0, 25420, 25440, 25380, 25390)], { up: 25600, down: 25400 }, 'PE', []).pass).toBe(false);
    expect(gate2([...quiet, bar(T0, 25480, 25490, 25300, 25420)], { up: 25600, down: 25400 }, 'PE', []).pass).toBe(false);
  });
  it('passes a 4H rejection at a daily supply zone for PE', () => {
    const h4 = [...quiet, bar(T0, 25560, 25700, 25540, 25560)];
    expect(gate2(h4, { up: null, down: null }, 'PE', [{ kind: 'supply', low: 25650, high: 25750, t: 0, fresh: true }]).pass).toBe(true);
  });
});

describe('Gate 3: 1H trend', () => {
  const rising = Array.from({ length: 40 }, (_, i) => bar(T0 + i * 3600_000, 25000 + i * 10, 25008 + i * 10, 24995 + i * 10, 25005 + i * 10));
  it('confirms CE on a rising 1H chart and rejects PE', () => {
    expect(gate3(rising, 'CE').pass).toBe(true);
    expect(gate3(rising, 'PE').pass).toBe(false);
  });
});

describe('Gate 4: 5m entry at VWAP', () => {
  it('passes a PE retest of VWAP from below with a red close, and sets the stop above the recent high', () => {
    const m5 = [
      bar(T0, 25400, 25410, 25360, 25370), bar(T0 + 3e5, 25370, 25375, 25330, 25340), bar(T0 + 6e5, 25340, 25350, 25300, 25310),
      bar(T0 + 9e5, 25310, 25345, 25305, 25340), bar(T0 + 12e5, 25340, 25362, 25330, 25355), bar(T0 + 15e5, 25355, 25358, 25320, 25325),
    ];
    const g = gate4(m5, 'PE');
    expect(g.pass).toBe(true);
    expect(g.stopLevel).toBeGreaterThan(25362);
  });
  it('fails when price is still above VWAP for PE', () => {
    const up = Array.from({ length: 6 }, (_, i) => bar(T0 + i * 3e5, 25300 + i * 20, 25325 + i * 20, 25295 + i * 20, 25320 + i * 20));
    expect(gate4(up, 'PE').pass).toBe(false);
  });
});

describe('score', () => {
  it('weights the factors to 100 and grades 75+ as A', () => {
    const s = scoreOf({ trend: 1, chain: 0.8, flows: 0.6, breadth: 0.7, vol: 1, global: 0.5, room: 1 });
    expect(s.score).toBe(Math.round(30 + 12 + 9 + 10.5 + 10 + 5 + 5)); expect(s.grade).toBe('A');
  });
  it('rescales over the factors it has, but never gives A with under 70 points of data', () => {
    const s = scoreOf({ trend: 1, chain: 1, vol: 1, room: 1 });   // 60 points of data
    expect(s.score).toBe(100); expect(s.grade).toBe('B'); expect(s.note).toMatch(/data/);
    expect(scoreOf({ trend: 1, chain: 0.9, vol: 0.7, global: 0.8, room: 1 }).grade).toBe('A');
  });
});

describe('vetoes', () => {
  it('lists every veto that applies', () => {
    const v = vetoesOf({ vix: 21, vixPrevClose: 18, events: ['RBI policy'], shock: true, dataAgeMin: 5, expiryToday: true });
    expect(v.join()).toMatch(/VIX above 20/); expect(v.join()).toMatch(/up 1[0-9]%/); expect(v.join()).toMatch(/RBI/); expect(v.join()).toMatch(/shock/); expect(v.join()).toMatch(/stale/); expect(v.join()).toMatch(/expiry/);
    expect(vetoesOf({ vix: 13, vixPrevClose: 13.2, events: [], shock: false, dataAgeMin: 1, expiryToday: false })).toEqual([]);
  });
});

describe('contract choice', () => {
  it('takes the nearest weekly with at least 3 trading days left', () => {
    expect(pickExpiry(['2026-12-29', '2027-01-05', '2027-01-12'], '2026-12-28')).toBe('2027-01-05');
    expect(pickExpiry(['2027-01-05'], '2026-12-31')).toBe('2027-01-05');
    expect(pickExpiry(['2027-01-05'], '2027-01-01')).toBeNull();
  });
  const rows: ChainRow[] = [25100, 25200, 25300, 25400].map((k, i) => ({
    strike: k,
    ce: { ltp: 200 - i * 50, bid: 199.5 - i * 50, ask: 200.5 - i * 50, delta: 0.7 - i * 0.12, iv: 13, oi: 1e6, oiChange: 1e5 },
    pe: { ltp: 60 + i * 50, bid: 59.5 + i * 50, ask: 60.5 + i * 50, delta: -0.3 - i * 0.12, iv: 13, oi: 1e6, oiChange: 1e5 },
  }));
  it('picks the strike with delta nearest 0.55 inside 0.50–0.62 and a spread within ₹1', () => {
    expect(pickStrike(rows, 'CE')?.strike).toBe(25200);   // delta 0.58
    expect(pickStrike(rows, 'PE')?.strike).toBe(25300);   // delta -0.54
  });
  it('turns the chart stop into option prices at 2R', () => {
    expect(premiumPlan(118, 0.55, 54)).toEqual({ entry: 118, stop: 88.3, target: 177.4 });
    expect(premiumPlan(20, 0.55, 54)).toBeNull();
  });
});

describe('factor scores', () => {
  it('reads the option chain: call OI added above price favours PE', () => {
    expect(chainFactor({ callOiAddAbove: 3e6, putOiAddBelow: 1e6 }, 'PE')).toBe(0.75);
    expect(chainFactor({ callOiAddAbove: 3e6, putOiAddBelow: 1e6 }, 'CE')).toBe(0.25);
  });
  it('prefers calm volatility for buying options', () => {
    expect(volFactor(12.5)).toBe(1); expect(volFactor(17)).toBe(0.4); expect(volFactor(22)).toBe(0);
  });
});

describe('stock options', () => {
  it('ranks stocks by last day’s traded value and keeps the top N', () => {
    const b = (c: number, v: number): Bar[] => [bar(0, c, c, c, c, v)];
    expect(rankByValue([{ symbol: 'A', bars: b(100, 1e6) }, { symbol: 'B', bars: b(2000, 1e6) }, { symbol: 'C', bars: b(500, 1e6) }, { symbol: 'D', bars: [] }], 2)).toEqual(['B', 'C']);
  });
  it('allows a wider spread on cheap stock options as a share of premium', () => {
    const rows: ChainRow[] = [{ strike: 800, ce: { ltp: 40, bid: 39.5, ask: 40.5, delta: 0.55, iv: 25, oi: 1, oiChange: 1 }, pe: { ltp: 30, bid: 29, ask: 31, delta: -0.55, iv: 25, oi: 1, oiChange: 1 } }];
    expect(pickStrike(rows, 'PE')).toBeNull();                          // ₹2 spread fails the ₹1 rule
    expect(pickStrike(rows, 'PE', { maxSpreadPct: 0.07 })?.strike).toBe(800); // 2 / 30 = 6.7%
  });
  it('scores a stock trade by whether Nifty points the same way', () => {
    expect(marketFactor('PE', 'PE')).toBe(1); expect(marketFactor(null, 'PE')).toBe(0.5); expect(marketFactor('CE', 'PE')).toBe(0);
  });
});
