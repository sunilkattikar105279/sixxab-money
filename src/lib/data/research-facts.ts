import { fredFetch, fredSeries } from '../macro';
import { researchFacts, type ResearchFact } from '../research-facts';

const KEYS = ['m2', 'm2real', 'walcl', 'rrp', 'tga', 'cpi', 'corepce', 'payems', 'unrate', 'fedfunds', 't10y2y', 'hy'] as const;

export async function loadResearchFacts(): Promise<ResearchFact[]> {
  const [usdinr, ...xs] = await Promise.all([
    fredFetch({ id: 'DEXINUS', label: 'USD/INR', units: '₹ per $', agg: 'avg' }, 3),
    ...KEYS.map((k) => fredSeries(k, 3)),
  ]);
  const by = Object.fromEntries(KEYS.map((k, i) => [k, xs[i]])) as Record<(typeof KEYS)[number], typeof usdinr>;
  return researchFacts({ ...by, usdinr });
}
