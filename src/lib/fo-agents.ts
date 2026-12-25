// SIXXAB F&O Trader agents: the rule-based parts that decide a Nifty option signal. Pure functions, tested in
// tests/fo-agents.test.ts. The scan (scripts/fo-scan.ts) feeds them data and writes the results to Supabase.
// AI models never decide here: Explainer writes the "why" text and Geo can only add a veto.

import type { Bar } from './ta/bars';
import { trend, type Zone } from './ta/structure';
import { ema, atr } from './ta/indicators';

export type Dir = 'up' | 'down' | 'sideways';
export type Side = 'CE' | 'PE';
export interface GateResult { pass: boolean; reason: string }

const IST_MS = 330 * 60_000;
const istMinutes = (t: number) => { const d = new Date(t + IST_MS); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const istDay = (t: number) => new Date(t + IST_MS).toISOString().slice(0, 10);
const r05 = (x: number) => Math.round(x * 20) / 20;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Trend of a chart in three words, from the shared structure read (EMAs plus swing highs and lows). */
export const dirOf = (bars: Bar[]): Dir => ({ UP: 'up', DOWN: 'down', RANGE: 'sideways' } as const)[trend(bars)];

/** Gate 1. CE needs daily up and neither weekly nor monthly down; PE the reverse. Anything else: no trade. */
export function gate1(monthly: Dir, weekly: Dir, daily: Dir): Side | null {
  if (daily === 'up' && weekly !== 'down' && monthly !== 'down') return 'CE';
  if (daily === 'down' && weekly !== 'up' && monthly !== 'up') return 'PE';
  return null;
}

/** Two 4-hour candles per NSE session: 9:15–13:15 and 13:15–15:30 IST. */
export function fourHour(h1: Bar[]): Bar[] {
  const out: (Bar & { k: string })[] = [];
  for (const b of [...h1].sort((a, z) => a.t - z.t)) {
    const k = istDay(b.t) + (istMinutes(b.t) < 13 * 60 + 15 ? 'a' : 'b');
    const last = out.at(-1);
    if (last && last.k === k) { last.h = Math.max(last.h, b.h); last.l = Math.min(last.l, b.l); last.c = b.c; last.v += b.v; }
    else out.push({ k, t: b.t, o: b.o, h: b.h, l: b.l, c: b.c, v: b.v });
  }
  return out.map(({ k: _k, ...b }) => b);
}

/** Gate 2. The last closed 4H candle is a major move: a wide close through a level, or a rejection at a daily zone. */
export function gate2(h4: Bar[], level: { up: number | null; down: number | null }, side: Side, dailyZones: Zone[]): GateResult {
  if (h4.length < 15) return { pass: false, reason: 'Not enough 4H history' };
  const last = h4.at(-1)!, a = atr(h4.slice(0, -1), 14), range = last.h - last.l;
  const wide = range >= 1.2 * a;
  if (side === 'PE' && level.down != null && wide && last.c < level.down) return { pass: true, reason: `4H closed below ${Math.round(level.down)} on a wide candle` };
  if (side === 'CE' && level.up != null && wide && last.c > level.up) return { pass: true, reason: `4H closed above ${Math.round(level.up)} on a wide candle` };
  for (const z of dailyZones) {
    if (side === 'PE' && z.kind === 'supply' && last.h >= z.low && last.c < z.low && last.h - last.c >= 0.6 * range) return { pass: true, reason: `4H rejected the daily supply zone at ${Math.round(z.low)}` };
    if (side === 'CE' && z.kind === 'demand' && last.l <= z.high && last.c > z.high && last.c - last.l >= 0.6 * range) return { pass: true, reason: `4H rejected the daily demand zone at ${Math.round(z.high)}` };
  }
  return { pass: false, reason: wide ? '4H candle was wide but did not close through a level' : '4H candle too narrow for a major move' };
}

/** Gate 3. The last two 1H closes sit on the trade's side of the 1H 20 EMA, and the 1H trend does not point the other way. */
export function gate3(h1: Bar[], side: Side): GateResult {
  if (h1.length < 25) return { pass: false, reason: 'Not enough 1H history' };
  const e = ema(h1.map((b) => b.c), 20);
  const [p, l] = [h1.at(-2)!, h1.at(-1)!], [ep, el] = [e.at(-2)!, e.at(-1)!];
  const d = dirOf(h1);
  if (side === 'CE' && p.c > ep && l.c > el && d !== 'down') return { pass: true, reason: '1H holding above its 20 EMA' };
  if (side === 'PE' && p.c < ep && l.c < el && d !== 'up') return { pass: true, reason: '1H holding below its 20 EMA' };
  return { pass: false, reason: '1H trend does not confirm' };
}

/** Session VWAP; index candles carry no volume, so fall back to the average typical price. */
export function vwapOf(bars: Bar[]): number {
  const vol = bars.reduce((s, b) => s + b.v, 0);
  const tp = (b: Bar) => (b.h + b.l + b.c) / 3;
  return vol > 0 ? bars.reduce((s, b) => s + tp(b) * b.v, 0) / vol : bars.reduce((s, b) => s + tp(b), 0) / bars.length;
}

/** Gate 4. Today's 5m chart retests VWAP and closes back in the trade's direction. The stop goes beyond the last 6 bars. */
export function gate4(m5Today: Bar[], side: Side, buffer = 5): GateResult & { stopLevel: number | null } {
  if (m5Today.length < 6) return { pass: false, reason: 'Waiting for 30 minutes of 5m data', stopLevel: null };
  const v = vwapOf(m5Today), last = m5Today.at(-1)!, recent = m5Today.slice(-3), six = m5Today.slice(-6);
  if (side === 'PE' && Math.max(...recent.map((b) => b.h)) >= v * 0.9995 && last.c < v && last.c < last.o)
    return { pass: true, reason: `5m retested VWAP ${Math.round(v)} from below and closed red`, stopLevel: Math.max(...six.map((b) => b.h)) + buffer };
  if (side === 'CE' && Math.min(...recent.map((b) => b.l)) <= v * 1.0005 && last.c > v && last.c > last.o)
    return { pass: true, reason: `5m retested VWAP ${Math.round(v)} from above and closed green`, stopLevel: Math.min(...six.map((b) => b.l)) - buffer };
  return { pass: false, reason: 'No 5m VWAP retest yet', stopLevel: null };
}

export const WEIGHTS = { trend: 30, chain: 15, flows: 15, breadth: 15, vol: 10, global: 10, room: 5 } as const;
export type Factors = Partial<Record<keyof typeof WEIGHTS, number>>; // each 0–1; leave out what has no data

/** Score 0–100 over the factors that have data. Grade A needs 75+ and at least 70 points of the weights covered. */
export function scoreOf(f: Factors): { score: number; grade: 'A' | 'B' | 'C'; available: number; note: string | null } {
  let got = 0, available = 0;
  for (const [k, w] of Object.entries(WEIGHTS) as [keyof typeof WEIGHTS, number][]) {
    const v = f[k]; if (v == null || !Number.isFinite(v)) continue;
    available += w; got += w * clamp01(v);
  }
  const score = available ? Math.round((got / available) * 100) : 0;
  const thin = available < 70;
  const grade = score >= 75 && !thin ? 'A' : score >= 60 ? 'B' : 'C';
  return { score, grade, available, note: thin ? `Only ${available} of 100 points of data available` : null };
}

/** Vetoes override any score. */
export function vetoesOf(i: { vix: number | null; vixPrevClose: number | null; events: string[]; shock: boolean; dataAgeMin: number; expiryToday: boolean }): string[] {
  const v: string[] = [];
  if (i.vix != null && i.vix > 20) v.push(`India VIX above 20 (${i.vix.toFixed(1)})`);
  if (i.vix != null && i.vixPrevClose) { const ch = (i.vix / i.vixPrevClose - 1) * 100; if (ch > 10) v.push(`India VIX up ${Math.round(ch)}% today`); }
  for (const e of i.events) v.push(`High-impact event within 2 hours: ${e}`);
  if (i.shock) v.push('News shock alert from Geo');
  if (i.dataAgeMin > 2) v.push(`Market data is stale (${Math.round(i.dataAgeMin)} min old)`);
  if (i.expiryToday) v.push('Weekly expiry today');
  return v;
}

/** Nearest expiry with at least 3 trading days after today (weekdays; NSE holidays not yet subtracted). */
export function pickExpiry(expiries: string[], today: string): string | null {
  const tradingDays = (to: string) => {
    let n = 0; const d = new Date(today + 'T00:00:00Z'), end = Date.parse(to + 'T00:00:00Z');
    for (d.setUTCDate(d.getUTCDate() + 1); d.getTime() <= end; d.setUTCDate(d.getUTCDate() + 1)) if (d.getUTCDay() % 6 !== 0) n++;
    return n;
  };
  return [...expiries].sort().find((e) => e > today && tradingDays(e) >= 3) ?? null;
}

export interface Leg { ltp: number; bid: number; ask: number; delta: number; iv: number; oi: number; oiChange: number }
export interface ChainRow { strike: number; ce: Leg; pe: Leg }

/** Strike with |delta| nearest 0.55 inside 0.50–0.62, with a bid-ask spread of ₹1 or less (or, for stock options,
 *  within maxSpreadPct of the premium). */
export function pickStrike(rows: ChainRow[], side: Side, opts: { maxSpreadPct?: number } = {}): { strike: number; ltp: number; delta: number; iv: number } | null {
  const tight = (l: Leg) => l.ask - l.bid <= 1 || (opts.maxSpreadPct != null && l.ask - l.bid <= opts.maxSpreadPct * l.ltp);
  const legs = rows.map((r) => ({ strike: r.strike, leg: side === 'CE' ? r.ce : r.pe }))
    .filter(({ leg }) => leg && Math.abs(leg.delta) >= 0.5 && Math.abs(leg.delta) <= 0.62 && leg.ask > leg.bid && tight(leg) && leg.ltp > 0)
    .sort((a, b) => Math.abs(Math.abs(a.leg.delta) - 0.55) - Math.abs(Math.abs(b.leg.delta) - 0.55));
  const x = legs[0];
  return x ? { strike: x.strike, ltp: x.leg.ltp, delta: x.leg.delta, iv: x.leg.iv } : null;
}

/** Chart stop distance (Nifty points) → option stop by delta; target at 2R. Prices on the 0.05 tick. */
export function premiumPlan(entry: number, delta: number, underlyingStopDist: number): { entry: number; stop: number; target: number } | null {
  const risk = Math.abs(delta) * underlyingStopDist;
  const stop = r05(entry - risk);
  if (!(stop > 0) || risk <= 0) return null;
  return { entry: r05(entry), stop, target: r05(entry + 2 * (entry - stop)) };
}

/** Option chain: fresh call OI above price (writers capping it) favours PE; fresh put OI below favours CE. */
export function chainFactor(i: { callOiAddAbove: number; putOiAddBelow: number }, side: Side): number | undefined {
  const c = Math.max(0, i.callOiAddAbove), p = Math.max(0, i.putOiAddBelow), t = c + p;
  if (!t) return undefined;
  return Math.round(((side === 'PE' ? c : p) / t) * 100) / 100;
}

/** Bought options do best in calm volatility. */
export const volFactor = (vix: number | null): number | undefined => (vix == null ? undefined : vix < 13 ? 1 : vix < 16 ? 0.7 : vix < 20 ? 0.4 : 0);

/** US futures overnight: a fall helps PE, a rise helps CE. 1% either way maps to 0 or 1. */
export const globalFactor = (changePct: number | null, side: Side): number | undefined => (changePct == null ? undefined : clamp01(0.5 + (side === 'CE' ? changePct : -changePct) / 2));

/** Share of heavyweights on the trade's side of their daily 20 EMA. */
export const breadthFactor = (above: number, total: number, side: Side): number | undefined => (!total ? undefined : side === 'CE' ? above / total : (total - above) / total);

/** Most-traded stocks first, by the last day's traded value (close × volume). */
export function rankByValue(stocks: { symbol: string; bars: Bar[] }[], n: number): string[] {
  return stocks.filter((s) => s.bars.length).map((s) => ({ s: s.symbol, v: s.bars.at(-1)!.c * s.bars.at(-1)!.v }))
    .filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, n).map((x) => x.s);
}

/** A stock trade with Nifty's allowed side scores 1, against it 0, Nifty undecided 0.5. */
export const marketFactor = (niftySide: Side | null, side: Side): number => (niftySide == null ? 0.5 : niftySide === side ? 1 : 0);
