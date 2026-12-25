import { describe, expect, it } from 'vitest';
import { LOT, lotsFor, riskOf, checkSignal, canAutoPlace, tradeStats, weekStartIST, DEFAULT_ACCOUNTS, type FoSignal, type FoOrder } from '@/lib/fo';

const sig = (extra: Partial<FoSignal> = {}): FoSignal => ({
  id: 1, grade: 'A', score: 81, side: 'PE', expiry: '2027-01-05', strike: 25250,
  entry: 118, stop: 88, target: 178, createdAt: '2026-12-28T05:12:00Z', validUntil: '2026-12-28T05:27:00Z', status: 'sent', ...extra,
});
const ord = (extra: Partial<FoOrder>): FoOrder => ({ signalId: 9, account: 'kite', lots: 1, entry: 100, stop: 70, exit: null, status: 'closed', openedOn: '2026-12-22', ...extra });
const base = { accounts: DEFAULT_ACCOUNTS, orders: [] as FoOrder[], approvedSignals: [] as { createdAt: string }[], killSwitch: false, pausedUntil: null as string | null, now: new Date('2026-12-28T05:15:00Z') };

describe('sizing', () => {
  it('uses the 65-unit Nifty lot', () => { expect(LOT).toBe(65); });
  it('fits 1 lot when the premium stop is within the ₹2,000 budget', () => {
    expect(lotsFor(2000, 118, 88)).toBe(1);          // 30 × 65 = ₹1,950
    expect(riskOf(118, 88, 1)).toBe(1950);
  });
  it('returns 0 lots when one lot would risk more than the budget', () => { expect(lotsFor(2000, 150, 110)).toBe(0); });
  it('rejects a stop at or above entry for a bought option', () => { expect(lotsFor(2000, 100, 100)).toBe(0); });
});

describe('weeks in IST', () => {
  it('starts the week on Monday in India time', () => {
    expect(weekStartIST(new Date('2026-12-31T10:00:00Z'))).toBe('2026-12-28');
    expect(weekStartIST(new Date('2026-12-27T20:00:00Z'))).toBe('2026-12-28'); // Monday 01:30 IST
  });
});

describe('checkSignal', () => {
  it('passes a clean Grade A signal inside the window', () => {
    const r = checkSignal({ ...base, signal: sig() });
    expect(r.allow).toBe(true);
    expect(r.lots).toEqual({ groww: 1, kite: 1 });
  });
  it('blocks Grade B, the kill switch and a pause', () => {
    expect(checkSignal({ ...base, signal: sig({ grade: 'B' }) }).reasons.join()).toMatch(/Grade A/);
    expect(checkSignal({ ...base, killSwitch: true, signal: sig() }).reasons.join()).toMatch(/kill switch/i);
    expect(checkSignal({ ...base, pausedUntil: '2027-01-03', signal: sig() }).reasons.join()).toMatch(/paused/i);
  });
  it('blocks entries outside 9:45–14:30 IST and on the contract’s expiry day', () => {
    expect(checkSignal({ ...base, now: new Date('2026-12-28T03:50:00Z'), signal: sig() }).reasons.join()).toMatch(/9:45/); // 9:20 IST
    expect(checkSignal({ ...base, now: new Date('2026-12-28T09:30:00Z'), signal: sig() }).reasons.join()).toMatch(/14:30/); // 15:00 IST
    expect(checkSignal({ ...base, now: new Date('2027-01-05T05:15:00Z'), signal: sig({ validUntil: '2027-01-05T05:30:00Z' }) }).reasons.join()).toMatch(/expiry/);
  });
  it('blocks an expired card', () => {
    expect(checkSignal({ ...base, now: new Date('2026-12-28T05:40:00Z'), signal: sig() }).reasons.join()).toMatch(/expired/);
  });
  it('enforces 1 trade a day, 2 a week and 5 a month', () => {
    expect(checkSignal({ ...base, approvedSignals: [{ createdAt: '2026-12-28T04:30:00Z' }], signal: sig() }).reasons.join()).toMatch(/today/);
    const week = [{ createdAt: '2026-12-29T05:00:00Z' }, { createdAt: '2026-12-30T05:00:00Z' }];
    expect(checkSignal({ ...base, now: new Date('2026-12-31T05:15:00Z'), approvedSignals: week, signal: sig({ validUntil: '2026-12-31T05:30:00Z' }) }).reasons.join()).toMatch(/week/);
    const month = ['01', '02', '05', '06', '07'].map((d) => ({ createdAt: `2026-12-${d}T05:00:00Z` }));
    expect(checkSignal({ ...base, approvedSignals: month, signal: sig() }).reasons.join()).toMatch(/month/);
  });
  it('stops an account at its weekly loss cap and both accounts at a monthly cap', () => {
    const lossK = ord({ account: 'kite', entry: 100, stop: 70, exit: 70, openedOn: '2026-12-28' });
    const twoLossK = [lossK, { ...lossK, signalId: 10 }, { ...lossK, signalId: 11 }, { ...lossK, signalId: 12 }].map((o, i) => ({ ...o, openedOn: `2026-12-0${i + 1}` }));
    const r1 = checkSignal({ ...base, orders: [lossK, { ...lossK, signalId: 10 }, { ...lossK, signalId: 11 }], signal: sig() });
    expect(r1.lots.kite).toBe(0);                     // ₹5,850 lost this week on Zerodha, cap ₹4,000
    expect(r1.lots.groww).toBe(1);
    const r2 = checkSignal({ ...base, now: new Date('2026-12-28T05:15:00Z'), orders: twoLossK, signal: sig() });
    expect(r2.allow).toBe(false);                     // Zerodha monthly ₹7,800 > ₹6,000 stops both
    expect(r2.reasons.join()).toMatch(/monthly/);
  });
});

describe('auto mode', () => {
  it('places Zerodha orders only when armed today (IST) and never Groww', () => {
    const now = new Date('2026-12-28T05:15:00Z');
    expect(canAutoPlace({ broker: 'kite', armedOn: '2026-12-28', simulation: false }, now)).toBe(true);
    expect(canAutoPlace({ broker: 'kite', armedOn: '2026-12-24', simulation: false }, now)).toBe(false);
    expect(canAutoPlace({ broker: 'groww', armedOn: '2026-12-28', simulation: false }, now)).toBe(false);
  });
});

describe('tradeStats', () => {
  it('reports win rate, expectancy in R and profit factor', () => {
    const s = tradeStats([ord({ exit: 160 }), ord({ exit: 70 }), ord({ exit: 160 }), ord({ exit: 70 })]);
    expect(s.closed).toBe(4); expect(s.winRate).toBe(50); expect(s.expectancyR).toBe(0.5); expect(s.profitFactor).toBe(2);
  });
  it('is empty with no closed trades', () => { expect(tradeStats([]).closed).toBe(0); });
});

describe('stock options (larger lots)', () => {
  it('sizes with the contract’s own lot', () => {
    expect(lotsFor(2000, 30, 26, 1, 550)).toBe(0);      // 4 × 550 = ₹2,200
    expect(lotsFor(2000, 30, 27, 1, 550)).toBe(1);      // 3 × 550 = ₹1,650
    expect(riskOf(30, 27, 1, 550)).toBe(1650);
  });
  it('checks a stock signal at its lot and counts stock losses at their lot', () => {
    const s = sig({ underlying: 'RELIANCE', lot: 500, entry: 30, stop: 27, target: 36 });
    const r = checkSignal({ ...base, signal: s });
    expect(r.allow).toBe(true); expect(r.risk.kite).toBe(1500);
    const loss = ord({ account: 'kite', lot: 500, entry: 30, stop: 26, exit: 26, openedOn: '2026-12-28' }); // ₹2,000 each
    const r2 = checkSignal({ ...base, orders: [loss, { ...loss, signalId: 10 }], signal: s });
    expect(r2.lots.kite).toBe(0);                           // ₹4,000 weekly cap hit on Zerodha
  });
  it('shares the trade caps with Nifty', () => {
    const r = checkSignal({ ...base, approvedSignals: [{ createdAt: '2026-12-28T04:30:00Z' }], signal: sig({ underlying: 'SBIN', lot: 750, entry: 12, stop: 10, target: 16 }) });
    expect(r.reasons.join()).toMatch(/today/);
  });
});
