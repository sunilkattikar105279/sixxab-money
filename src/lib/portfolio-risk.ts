// Whole-portfolio risk engine (SIXXAB Money Institutional, step 1). Pure functions: exposures, concentration,
// performance, value at risk and stress tests over everything a member owns. The risk view comes before any idea.

export const ASSET_CLASSES = ['equity', 'fund', 'etf', 'bond', 'cash', 'gold', 'commodity', 'derivative', 'property', 'retirement', 'crypto', 'other'] as const;
export type AssetClass = (typeof ASSET_CLASSES)[number];

export interface Holding {
  label: string;
  assetClass: AssetClass;
  value: number;           // in the portfolio's base currency
  sector?: string | null;
  country?: string | null; // 'IN', 'US', ...
  currency?: string | null;
  beta?: number | null;    // equity-like sensitivity to its home index; defaults by asset class
  cost?: number | null;
}

export interface Exposure { key: string; value: number; share: number }

const sumBy = (hs: Holding[], key: (h: Holding) => string): Exposure[] => {
  const total = hs.reduce((s, h) => s + h.value, 0);
  const m = new Map<string, number>();
  for (const h of hs) m.set(key(h), (m.get(key(h)) ?? 0) + h.value);
  return [...m.entries()].map(([k, v]) => ({ key: k, value: v, share: total > 0 ? v / total : 0 })).sort((a, b) => b.value - a.value);
};

// Typical sensitivity of each asset class to a 1% move in its home equity index, used when a holding has no beta.
export const DEFAULT_BETA: Record<AssetClass, number> = {
  equity: 1, fund: 0.9, etf: 1, bond: 0.05, cash: 0, gold: -0.05, commodity: 0.3, derivative: 1.5, property: 0.3, retirement: 0.35, crypto: 1.8, other: 0.5,
};

export const betaOf = (h: Holding) => (h.beta ?? DEFAULT_BETA[h.assetClass]);

export interface Concentration { hhi: number; topShare: number; topLabel: string | null; flags: string[] }

export const LIMITS = { singleName: 0.2, sector: 0.35, country: 0.85, cashMin: 0.03 } as const;

/** Herfindahl index on single holdings (0..1; 1 = everything in one place) and plain-language flags. */
export function concentration(hs: Holding[]): Concentration {
  const total = hs.reduce((s, h) => s + h.value, 0);
  if (total <= 0) return { hhi: 0, topShare: 0, topLabel: null, flags: [] };
  const names = sumBy(hs.filter((h) => !['cash', 'retirement', 'property'].includes(h.assetClass)), (h) => h.label);
  const hhi = names.reduce((s, e) => s + (e.value / total) ** 2, 0);
  const top = names[0];
  const flags: string[] = [];
  if (top && top.value / total > LIMITS.singleName) flags.push(`${top.key} is ${(100 * top.value / total).toFixed(0)}% of everything (above ${LIMITS.singleName * 100}%)`);
  for (const s of sumBy(hs.filter((h) => h.sector), (h) => h.sector as string)) if (s.share > LIMITS.sector) flags.push(`${s.key} sector is ${(100 * s.share).toFixed(0)}% (above ${LIMITS.sector * 100}%)`);
  for (const c of sumBy(hs, (h) => h.country ?? 'IN')) if (c.share > LIMITS.country && hs.length > 1) flags.push(`${(100 * c.share).toFixed(0)}% sits in one country (${c.key})`);
  const cash = hs.filter((h) => h.assetClass === 'cash').reduce((s, h) => s + h.value, 0) / total;
  if (cash < LIMITS.cashMin) flags.push(`cash is ${(100 * cash).toFixed(1)}%: little room for emergencies or opportunities`);
  return { hhi, topShare: top ? top.value / total : 0, topLabel: top?.key ?? null, flags };
}

export interface Shock { name: string; equityIN?: number; equityUS?: number; usdInr?: number; gold?: number; crude?: number; rates?: number } // % moves; rates in % points

// Historical-style scenarios. Moves are approximate peak-to-trough figures used for education, not forecasts.
export const SCENARIOS: Shock[] = [
  { name: 'Global financial crisis (2008)', equityIN: -55, equityUS: -50, usdInr: 25, gold: 20, crude: -70, rates: -3 },
  { name: 'Covid crash (Mar 2020)', equityIN: -38, equityUS: -34, usdInr: 6, gold: -5, crude: -60, rates: -1.5 },
  { name: 'Nifty falls 15%', equityIN: -15, equityUS: -5, usdInr: 3, gold: 3 },
  { name: 'Rupee falls 5%, crude up 30%', equityIN: -6, usdInr: 5, crude: 30, rates: 0.5 },
  { name: 'Rates up 1 point', equityIN: -5, equityUS: -6, rates: 1 },
];

// Duration-like sensitivity of each class to a 1-point rate rise, in % (bonds lose, cash is flat).
const RATE_SENS: Partial<Record<AssetClass, number>> = { bond: -5, retirement: -2, property: -4, fund: -1 };

/** Portfolio value change (in base currency) under one shock. Foreign holdings also carry the currency move. */
export function stress(hs: Holding[], s: Shock): { change: number; pct: number } {
  const total = hs.reduce((x, h) => x + h.value, 0);
  let change = 0;
  for (const h of hs) {
    const foreign = (h.country ?? 'IN') !== 'IN';
    const eq = foreign ? (s.equityUS ?? 0) : (s.equityIN ?? 0);
    let pct = 0;
    if (h.assetClass === 'gold') pct = s.gold ?? 0;
    else if (h.assetClass === 'commodity') pct = (s.crude ?? 0) * 0.5;
    else if (h.assetClass !== 'cash') pct = betaOf(h) * eq;
    pct += (RATE_SENS[h.assetClass] ?? 0) * (s.rates ?? 0);
    if (foreign) pct += s.usdInr ?? 0; // a weaker rupee lifts the rupee value of foreign holdings
    change += h.value * (pct / 100);
  }
  return { change, pct: total > 0 ? (change / total) * 100 : 0 };
}

/** Historical value at risk and expected shortfall from a list of daily portfolio returns (fractions). */
export function valueAtRisk(returns: number[], level = 0.95): { var: number; es: number } | null {
  if (returns.length < 20) return null;
  const sorted = [...returns].sort((a, b) => a - b);
  const idx = Math.max(0, Math.floor((1 - level) * sorted.length) - 1);
  const tail = sorted.slice(0, idx + 1);
  return { var: -(sorted.at(idx) as number), es: -(tail.reduce((s, r) => s + r, 0) / tail.length) };
}

/** Parametric one-day value at risk from portfolio beta and the index's daily volatility (fallback when there is no history). */
export function betaVaR(hs: Holding[], indexDailyVol = 0.011, z = 1.645): number {
  const total = hs.reduce((s, h) => s + h.value, 0);
  if (total <= 0) return 0;
  const beta = hs.reduce((s, h) => s + betaOf(h) * h.value, 0) / total;
  return total * Math.abs(beta) * indexDailyVol * z;
}

export interface Flow { date: string; amount: number }

/** XIRR from dated flows (put in negative, taken out or current value positive). */
export function xirr(flows: Flow[]): number | null {
  if (flows.length < 2 || !flows.some((f) => f.amount < 0) || !flows.some((f) => f.amount > 0)) return null;
  const sorted = [...flows].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  const t0 = Date.parse(sorted[0].date);
  const npv = (r: number) => sorted.reduce((s, f) => s + f.amount / Math.pow(1 + r, (Date.parse(f.date) - t0) / (365 * 86_400_000)), 0);
  let lo = -0.9999, hi = 10, flo = npv(lo);
  if (flo * npv(hi) > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2, fm = npv(mid);
    if (Math.abs(fm) < 1e-7) return mid;
    if (flo * fm < 0) hi = mid; else { lo = mid; flo = fm; }
  }
  return (lo + hi) / 2;
}

export interface RiskReport {
  total: number;
  byClass: Exposure[]; bySector: Exposure[]; byCountry: Exposure[]; byCurrency: Exposure[];
  beta: number;
  concentration: Concentration;
  stress: { name: string; change: number; pct: number }[];
  oneDayVaR95: number;
  gain: { cost: number; value: number; pct: number | null };
  xirr: number | null;
}

/** The whole-portfolio risk check-up shown on the member's home screen. */
export function riskReport(hs: Holding[], flows: Flow[] = [], asOf = new Date().toISOString().slice(0, 10)): RiskReport {
  const total = hs.reduce((s, h) => s + h.value, 0);
  const withCost = hs.filter((h) => h.cost != null && (h.cost as number) > 0);
  const cost = withCost.reduce((s, h) => s + (h.cost as number), 0), costValue = withCost.reduce((s, h) => s + h.value, 0);
  const x = flows.length ? xirr([...flows, { date: asOf, amount: total }]) : null;
  return {
    total,
    byClass: sumBy(hs, (h) => h.assetClass),
    bySector: sumBy(hs.filter((h) => h.sector), (h) => h.sector as string),
    byCountry: sumBy(hs, (h) => h.country ?? 'IN'),
    byCurrency: sumBy(hs, (h) => h.currency ?? 'INR'),
    beta: total > 0 ? hs.reduce((s, h) => s + betaOf(h) * h.value, 0) / total : 0,
    concentration: concentration(hs),
    stress: SCENARIOS.map((s) => ({ name: s.name, ...stress(hs, s) })),
    oneDayVaR95: betaVaR(hs),
    gain: { cost, value: costValue, pct: cost > 0 ? (costValue - cost) / cost : null },
    xirr: x,
  };
}
