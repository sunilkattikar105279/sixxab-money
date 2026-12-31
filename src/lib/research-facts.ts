// The macro numbers SIXXAB Capital's research desk may quote. Each one carries its unit, its date and its FRED series,
// so a note can only use figures that have a source. Pure functions: the fetching is in lib/data/research-facts.ts.
import { ago, diff, last, netLiquidity, yoy, type Obs } from './macro';

export interface ResearchFact { key: string; label: string; value: number; unit: '%' | 'points' | 'thousand jobs' | '₹ per $'; date: string; source: string }

export interface FactSeries { m2: Obs[]; m2real: Obs[]; walcl: Obs[]; rrp: Obs[]; tga: Obs[]; cpi: Obs[]; corepce: Obs[]; payems: Obs[]; unrate: Obs[]; fedfunds: Obs[]; t10y2y: Obs[]; hy: Obs[]; usdinr: Obs[] }

const round = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;

export function researchFacts(s: FactSeries): ResearchFact[] {
  const out: ResearchFact[] = [];
  const add = (key: string, label: string, o: Obs | null | undefined, unit: ResearchFact['unit'], series: string, d = 1) => {
    if (o && Number.isFinite(o.value)) out.push({ key, label, value: round(o.value, d), unit, date: o.date, source: `FRED ${series}` });
  };
  /** Change between the latest reading and the one `n` periods earlier. */
  const change = (xs: Obs[], n: number, pct = false): Obs | null => {
    const now = last(xs), then = ago(xs, n);
    if (!now || !then || (pct && !then.value)) return null;
    return { date: now.date, value: pct ? ((now.value - then.value) / Math.abs(then.value)) * 100 : now.value - then.value };
  };
  const m2y = yoy(s.m2);
  add('m2_yoy', 'M2 money supply, change on a year ago', last(m2y), '%', 'M2SL');
  add('m2_yoy_chg3', 'M2 growth, change over 3 months', change(m2y, 3), 'points', 'M2SL');
  add('real_m2_yoy', 'M2 after inflation, change on a year ago', last(yoy(s.m2real)), '%', 'M2REAL');
  add('netliq_chg3', 'Fed net liquidity, change over 3 months', change(netLiquidity(s.walcl, s.rrp, s.tga), 3, true), '%', 'WALCL, RRPONTSYD, WTREGEN');
  add('cpi_yoy', 'CPI inflation', last(yoy(s.cpi)), '%', 'CPIAUCSL');
  add('core_pce_yoy', 'Core PCE inflation', last(yoy(s.corepce)), '%', 'PCEPILFE');
  add('fed_funds', 'Fed funds rate, monthly average', last(s.fedfunds), '%', 'DFF', 2);
  add('fed_funds_chg12', 'Fed funds rate, change in a year', change(s.fedfunds, 12), 'points', 'DFF', 2);
  add('unrate', 'US unemployment rate', last(s.unrate), '%', 'UNRATE');
  const jobs = diff(s.payems).slice(-3);
  if (jobs.length === 3) add('jobs_avg3', 'US jobs added a month, 3-month average', { date: jobs[2].date, value: jobs.reduce((t, o) => t + o.value, 0) / 3 }, 'thousand jobs', 'PAYEMS', 0);
  add('curve', 'US yield curve, 10-year minus 2-year', last(s.t10y2y), 'points', 'T10Y2Y', 2);
  add('hy_spread', 'US high-yield credit spread', last(s.hy), 'points', 'BAMLH0A0HYM2', 2);
  add('usdinr', 'Rupees per dollar, monthly average', last(s.usdinr), '₹ per $', 'DEXINUS', 2);
  add('usdinr_yoy', 'Rupees per dollar, change on a year ago', last(yoy(s.usdinr)), '%', 'DEXINUS');
  return out;
}
