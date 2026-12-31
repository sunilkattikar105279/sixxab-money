// Option data without a broker feed: the NSE expiry calendar and a Black-Scholes estimate of the Nifty chain,
// using India VIX as the implied volatility. Used until a live feed (Kite) is connected. Prices are estimates:
// every signal built on them says so, and the live premium must be checked in the broker before entering.
import type { ChainRow, Leg, Side } from './fo-agents';

/** NSE weekday trading holidays (equity and F&O), from NSE circular NSE/FAOP/78112 of 22 Dec 2026.
 *  Add the next year's list when NSE publishes it each December. */
export const NSE_HOLIDAYS = new Set([
  '2027-01-26', '2027-03-10', '2027-03-22', '2027-03-26', '2027-04-14',
  '2027-04-15', '2027-04-19', '2027-05-17', '2027-06-16', '2027-10-29',
]);
const EXPIRY_WEEKDAY = 2; // Nifty weekly and NSE monthly options expire on Tuesday
const STRIKE_STEP = 50, STRIKES_EACH_SIDE = 30;
const RISK_FREE = 0.065;  // approximate Indian short-term rate, used only for the estimate
const HALF_SPREAD = 0.25; // an assumed tight Nifty spread, so the strike picker accepts estimated legs
const YEAR_MS = 365 * 864e5, MIN_T = 3600_000 / YEAR_MS;

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (day: string, n: number) => { const d = new Date(day + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };

export function isTradingDay(day: string): boolean {
  const wd = new Date(day + 'T00:00:00Z').getUTCDay();
  return wd !== 0 && wd !== 6 && !NSE_HOLIDAYS.has(day);
}

/** The next `count` Nifty weekly expiries from `today` (inclusive), each moved back to the previous trading day
 *  when its Tuesday is a holiday. */
export function niftyExpiries(today: string, count = 4): string[] {
  const out: string[] = [];
  let tue = today;
  while (new Date(tue + 'T00:00:00Z').getUTCDay() !== EXPIRY_WEEKDAY) tue = addDays(tue, 1);
  while (out.length < count) {
    let e = tue;
    while (!isTradingDay(e)) e = addDays(e, -1);
    if (e >= today) out.push(e);
    tue = addDays(tue, 7);
  }
  return out;
}

const cdf = (x: number) => {
  // Abramowitz-Stegun 7.1.26 approximation of the normal CDF (error under 1e-7)
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
  return x >= 0 ? (1 + y) / 2 : (1 - y) / 2;
};
const d1Of = (s: number, k: number, t: number, v: number, r: number) => (Math.log(s / k) + (r + v * v / 2) * t) / (v * Math.sqrt(t));

export function bsPrice(side: Side, s: number, k: number, t: number, v: number, r = RISK_FREE): number {
  const d1 = d1Of(s, k, t, v, r), d2 = d1 - v * Math.sqrt(t), disc = k * Math.exp(-r * t);
  return side === 'CE' ? s * cdf(d1) - disc * cdf(d2) : disc * cdf(-d2) - s * cdf(-d1);
}

export function bsDelta(side: Side, s: number, k: number, t: number, v: number, r = RISK_FREE): number {
  const n = cdf(d1Of(s, k, t, v, r));
  return side === 'CE' ? n : n - 1;
}

const tick = (x: number) => Math.max(0.05, Math.round(x * 20) / 20);

/** An estimated Nifty chain for one expiry: strikes every 50 points around spot, India VIX as volatility,
 *  no open-interest data. Empty when spot or VIX is missing. */
export function estimatedChain(spot: number, vix: number, expiry: string, now: Date): ChainRow[] {
  if (!(spot > 0) || !(vix > 0)) return [];
  const expiryAt = Date.parse(expiry + 'T10:00:00Z'); // 15:30 IST
  const t = Math.max(MIN_T, (expiryAt - now.getTime()) / YEAR_MS), v = vix / 100;
  const atm = Math.round(spot / STRIKE_STEP) * STRIKE_STEP;
  const leg = (side: Side, k: number): Leg => {
    const ltp = tick(bsPrice(side, spot, k, t, v));
    return { ltp, bid: Math.max(0, ltp - HALF_SPREAD), ask: ltp + HALF_SPREAD, delta: Math.round(bsDelta(side, spot, k, t, v) * 1000) / 1000, iv: vix, oi: 0, oiChange: 0 };
  };
  const rows: ChainRow[] = [];
  for (let i = -STRIKES_EACH_SIDE; i <= STRIKES_EACH_SIDE; i++) {
    const k = atm + i * STRIKE_STEP;
    rows.push({ strike: k, ce: leg('CE', k), pe: leg('PE', k) });
  }
  return rows;
}
