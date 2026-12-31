import { describe, it, expect } from 'vitest';
import { niftyExpiries, isTradingDay, bsPrice, bsDelta, estimatedChain } from '../src/lib/estimated-options';
import { pickStrike } from '../src/lib/fo-agents';

describe('NSE expiry calendar', () => {
  it('treats weekends and NSE 2027 holidays as closed', () => {
    expect(isTradingDay('2027-01-25')).toBe(true);   // Monday
    expect(isTradingDay('2027-01-26')).toBe(false);  // Republic Day
    expect(isTradingDay('2027-01-30')).toBe(false);  // Saturday
  });

  it('lists Nifty weekly expiries on Tuesdays, soonest first', () => {
    const e = niftyExpiries('2027-01-01', 3);
    expect(e).toEqual(['2027-01-05', '2027-01-12', '2027-01-19']);
  });

  it('moves an expiry that falls on a holiday to the trading day before it', () => {
    const e = niftyExpiries('2027-01-20', 2);
    expect(e).toEqual(['2027-01-25', '2027-02-02']);   // Tue 26 Jan is Republic Day
  });

  it('includes today when today is an expiry day', () => {
    expect(niftyExpiries('2027-01-05', 1)).toEqual(['2027-01-05']);
  });
});

describe('Black-Scholes estimate', () => {
  it('prices an at-the-money call near the textbook value', () => {
    // S=K=100, 1 year, 20% vol, 0% rate: about 7.97
    expect(bsPrice('CE', 100, 100, 1, 0.2, 0)).toBeCloseTo(7.97, 1);
  });

  it('keeps put-call parity', () => {
    const c = bsPrice('CE', 25000, 25100, 7 / 365, 0.14, 0.065);
    const p = bsPrice('PE', 25000, 25100, 7 / 365, 0.14, 0.065);
    expect(c - p).toBeCloseTo(25000 - 25100 * Math.exp(-0.065 * 7 / 365), 0);
  });

  it('gives call deltas between 0 and 1 and put deltas between -1 and 0', () => {
    expect(bsDelta('CE', 25000, 25000, 7 / 365, 0.14, 0.065)).toBeGreaterThan(0.5);
    expect(bsDelta('PE', 25000, 25000, 7 / 365, 0.14, 0.065)).toBeLessThan(0);
  });
});

describe('estimated Nifty chain', () => {
  const rows = estimatedChain(25012, 14, '2027-01-12', new Date('2027-01-05T05:00:00Z'));

  it('builds 50-point strikes around spot', () => {
    expect(rows.length).toBeGreaterThan(20);
    expect(rows.every((r) => r.strike % 50 === 0)).toBe(true);
  });

  it('carries no open-interest data, so the chain factor is left out of the score', () => {
    expect(rows.every((r) => r.ce.oiChange === 0 && r.pe.oiChange === 0)).toBe(true);
  });

  it('lets pickStrike find a strike with delta near 0.55 on either side', () => {
    const ce = pickStrike(rows, 'CE'), pe = pickStrike(rows, 'PE');
    expect(ce && Math.abs(ce.delta)).toBeGreaterThanOrEqual(0.5);
    expect(pe && Math.abs(pe.delta)).toBeGreaterThanOrEqual(0.5);
    expect(ce!.strike).toBeLessThanOrEqual(25050);
    expect(pe!.strike).toBeGreaterThanOrEqual(24950);
  });

  it('returns nothing without a spot price or volatility', () => {
    expect(estimatedChain(0, 14, '2027-01-12', new Date())).toEqual([]);
    expect(estimatedChain(25000, 0, '2027-01-12', new Date())).toEqual([]);
  });
});
