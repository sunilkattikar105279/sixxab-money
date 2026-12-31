import { describe, expect, it } from 'vitest';
import { researchFacts, type FactSeries } from '@/lib/research-facts';

const monthly = (from: number, step: number, n = 25) => Array.from({ length: n }, (_, i) => ({ date: new Date(Date.UTC(2024, 10 + i, 1)).toISOString().slice(0, 10), value: from + step * i }));
const empty: FactSeries = { m2: [], m2real: [], walcl: [], rrp: [], tga: [], cpi: [], corepce: [], payems: [], unrate: [], fedfunds: [], t10y2y: [], hy: [], usdinr: [] };

describe('research facts', () => {
  it('gives every number a date and a FRED series', () => {
    const facts = researchFacts({ ...empty, m2: monthly(20000, 100), fedfunds: monthly(5, -0.05), payems: monthly(150000, 120), usdinr: monthly(84, 0.2) });
    expect(facts.length).toBeGreaterThan(5);
    for (const f of facts) { expect(f.source).toMatch(/^FRED [A-Z0-9]/); expect(f.date).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
    const get = (k: string) => facts.find((f) => f.key === k)?.value;
    expect(get('m2_yoy')).toBe(5.7);
    expect(get('fed_funds')).toBe(3.8);
    expect(get('fed_funds_chg12')).toBe(-0.6);
    expect(get('jobs_avg3')).toBe(120);
  });
  it('leaves out anything it has no data for', () => {
    expect(researchFacts(empty)).toEqual([]);
  });
});
