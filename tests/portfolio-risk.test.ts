import { describe, expect, it } from 'vitest';
import { riskReport, concentration, stress, valueAtRisk, betaVaR, xirr, SCENARIOS, type Holding } from '@/lib/portfolio-risk';

const book: Holding[] = [
  { label: 'Nifty 50 index fund', assetClass: 'fund', value: 400000, country: 'IN', sector: null, beta: 1 },
  { label: 'RELIANCE', assetClass: 'equity', value: 150000, country: 'IN', sector: 'Energy', cost: 120000 },
  { label: 'HDFCBANK', assetClass: 'equity', value: 100000, country: 'IN', sector: 'Financials', cost: 110000 },
  { label: 'S&P 500 ETF', assetClass: 'etf', value: 150000, country: 'US', currency: 'USD' },
  { label: 'Gold ETF', assetClass: 'gold', value: 100000, country: 'IN' },
  { label: 'Savings', assetClass: 'cash', value: 100000, country: 'IN' },
];

describe('riskReport', () => {
  const r = riskReport(book, [], '2026-12-31');

  it('totals and splits the whole portfolio', () => {
    expect(r.total).toBe(1000000);
    expect(r.byClass[0]).toEqual({ key: 'fund', value: 400000, share: 0.4 });
    expect(r.byCountry.find((c) => c.key === 'US')?.share).toBe(0.15);
  });

  it('computes a value-weighted beta', () => {
    expect(r.beta).toBeGreaterThan(0.7);
    expect(r.beta).toBeLessThan(0.9);
  });

  it('runs every stress scenario, and a crash hurts', () => {
    expect(r.stress).toHaveLength(SCENARIOS.length);
    expect(r.stress[0].pct).toBeLessThan(-20);
  });

  it('reports gain on holdings that have a cost', () => {
    expect(r.gain.cost).toBe(230000);
    expect(r.gain.pct).toBeCloseTo(250000 / 230000 - 1, 6);
  });
});

describe('concentration', () => {
  it('flags one name above 20% and thin cash', () => {
    const c = concentration([{ label: 'ONE', assetClass: 'equity', value: 900, sector: 'IT' }, { label: 'TWO', assetClass: 'equity', value: 100, sector: 'Energy' }]);
    expect(c.topLabel).toBe('ONE');
    expect(c.flags.some((f) => f.startsWith('ONE is 90%'))).toBe(true);
    expect(c.flags.some((f) => f.startsWith('cash is'))).toBe(true);
  });
  it('is quiet for an empty book', () => {
    expect(concentration([]).flags).toEqual([]);
  });
});

describe('stress', () => {
  it('a weaker rupee lifts foreign holdings in rupees', () => {
    const r = stress([{ label: 'US ETF', assetClass: 'etf', value: 100, country: 'US' }], { name: 'rupee', usdInr: 5 });
    expect(r.change).toBeCloseTo(5, 6);
  });
  it('cash does not move in an equity crash', () => {
    expect(stress([{ label: 'Cash', assetClass: 'cash', value: 100 }], { name: 'crash', equityIN: -50 }).change).toBe(0);
  });
});

describe('value at risk', () => {
  it('reads the 5% tail of daily returns', () => {
    const rets = Array.from({ length: 100 }, (_, i) => (i - 50) / 1000);
    const v = valueAtRisk(rets);
    expect(v?.var).toBeCloseTo(0.046, 3);
    expect(v && v.es >= v.var).toBe(true);
    expect(valueAtRisk([0.01, 0.02])).toBeNull();
  });
  it('beta VaR scales with value and beta', () => {
    expect(betaVaR([{ label: 'X', assetClass: 'equity', value: 100000, beta: 1 }])).toBeCloseTo(100000 * 0.011 * 1.645, 2);
  });
});

describe('xirr', () => {
  it('is about 10% for 100 that becomes 110 in a year', () => {
    expect(xirr([{ date: '2026-01-01', amount: -100 }, { date: '2027-01-01', amount: 110 }])).toBeCloseTo(0.1, 3);
  });
});
