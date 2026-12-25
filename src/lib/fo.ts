// SIXXAB F&O Trader: owner-only Nifty options rules. Pure functions, so every cap is tested here and the
// same limits are repeated as Postgres triggers in supabase/migrations/0013_fo_trader.sql.
// Design: https://claude.ai/artifact/BVbfZFXsh3t8XC1F3RCVxd (Dec 25, 2026). Education and self-use only.

export const LOT = 65; // Nifty 50 lot size from the January 2026 series; re-check the NSE contract file on each revision

export type Broker = 'groww' | 'kite';

export interface FoAccountCaps {
  broker: Broker;
  capital: number;
  maxRisk: number;        // ₹ per trade
  weeklyLoss: number;
  monthlyLoss: number;
  drawdownToPaper: number;
  maxLots: number;
}

export const DEFAULT_ACCOUNTS: FoAccountCaps[] = [
  { broker: 'groww', capital: 200_000, maxRisk: 2000, weeklyLoss: 4000, monthlyLoss: 6000, drawdownToPaper: 15_000, maxLots: 1 },
  { broker: 'kite', capital: 100_000, maxRisk: 2000, weeklyLoss: 4000, monthlyLoss: 6000, drawdownToPaper: 10_000, maxLots: 1 },
];

export const COMBINED = { perSignal: 4000, weeklyLoss: 8000, monthlyLoss: 12_000 };
export const TRADE_CAPS = { day: 1, week: 2, month: 5 };
export const WINDOW = { open: 9 * 60 + 45, close: 14 * 60 + 30 }; // entry window, minutes after midnight IST

export interface FoSignal {
  id: number;
  underlying?: string;     // 'NIFTY' or an NSE stock symbol
  lot?: number;            // contract lot size; Nifty is LOT
  grade: 'A' | 'B' | 'C';
  score: number;
  side: 'CE' | 'PE';
  expiry: string;          // YYYY-MM-DD
  strike: number;
  entry: number; stop: number; target: number;   // option premium
  createdAt: string; validUntil: string;
  status: 'sent' | 'approved' | 'skipped' | 'vetoed' | 'logged' | 'expired';
}

export interface FoOrder {
  signalId: number;
  lot?: number;            // contract lot size at the time of the order; Nifty when missing
  account: Broker;
  lots: number;
  entry: number; stop: number;
  exit: number | null;
  status: 'pending' | 'open' | 'closed' | 'cancelled' | 'rejected';
  openedOn: string;        // YYYY-MM-DD (IST)
}

const IST_MS = 330 * 60_000;
/** Date in India as YYYY-MM-DD. */
export const dayIST = (d: Date) => new Date(d.getTime() + IST_MS).toISOString().slice(0, 10);
const minutesIST = (d: Date) => { const t = new Date(d.getTime() + IST_MS); return t.getUTCHours() * 60 + t.getUTCMinutes(); };
/** Monday of the India-time week, YYYY-MM-DD. */
export function weekStartIST(d: Date): string {
  const t = new Date(d.getTime() + IST_MS);
  const back = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - back);
  return t.toISOString().slice(0, 10);
}

/** Lots that fit the rupee budget. Bought options only: the stop must sit below the entry premium. */
export function lotsFor(budget: number, entry: number, stop: number, maxLots = 1, lot = LOT): number {
  const perLot = (entry - stop) * lot;
  if (!(perLot > 0)) return 0;
  return Math.max(0, Math.min(maxLots, Math.floor(budget / perLot)));
}
export const riskOf = (entry: number, stop: number, lots: number, lot = LOT) => Math.round((entry - stop) * lot * lots);

/** Realised loss of closed orders (positive number), optionally from a date on. */
function lossSince(orders: FoOrder[], from: string, account?: Broker): number {
  return orders.filter((o) => o.status === 'closed' && o.exit != null && o.openedOn >= from && (!account || o.account === account))
    .reduce((s, o) => s + Math.max(0, (o.entry - (o.exit as number)) * (o.lot ?? LOT) * o.lots), 0);
}
function netSince(orders: FoOrder[], from: string, account: Broker): number {
  return orders.filter((o) => o.status === 'closed' && o.exit != null && o.openedOn >= from && o.account === account)
    .reduce((s, o) => s + ((o.exit as number) - o.entry) * (o.lot ?? LOT) * o.lots, 0);
}

export interface CheckInput {
  signal: FoSignal;
  accounts: FoAccountCaps[];
  orders: FoOrder[];                      // both accounts, this month at least
  approvedSignals: { createdAt: string }[]; // signals already approved or auto-placed
  killSwitch: boolean;
  pausedUntil: string | null;             // YYYY-MM-DD inclusive
  now: Date;
  peakPnl?: Partial<Record<Broker, number>>; // best cumulative P&L so far, for the drawdown stop
}
export interface CheckResult { allow: boolean; reasons: string[]; lots: Record<Broker, number>; risk: Record<Broker, number> }

/** Every rule a signal must pass before it is sent or placed. Account-level caps zero that account's lots. */
export function checkSignal(i: CheckInput): CheckResult {
  const { signal: s, now } = i;
  const reasons: string[] = [];
  const today = dayIST(now), week = weekStartIST(now), month = today.slice(0, 8) + '01';
  const mins = minutesIST(now);

  if (i.killSwitch) reasons.push('Kill switch is on');
  if (i.pausedUntil && today <= i.pausedUntil) reasons.push(`Signals paused until ${i.pausedUntil}`);
  if (s.grade !== 'A') reasons.push('Only Grade A signals are sent');
  if (mins < WINDOW.open) reasons.push('Entries start at 9:45 IST');
  if (mins > WINDOW.close) reasons.push('Entry window closed at 14:30 IST');
  if (s.expiry === today) reasons.push('No option buying on the contract’s expiry day');
  if (now.getTime() > Date.parse(s.validUntil)) reasons.push('Signal card has expired');

  const taken = i.approvedSignals.map((a) => new Date(a.createdAt));
  if (taken.filter((d) => dayIST(d) === today).length >= TRADE_CAPS.day) reasons.push('Already traded today (1 a day)');
  if (taken.filter((d) => weekStartIST(d) === week).length >= TRADE_CAPS.week) reasons.push('Weekly trade cap reached (2 a week)');
  if (taken.filter((d) => dayIST(d) >= month).length >= TRADE_CAPS.month) reasons.push('Monthly trade cap reached (5 a month)');

  if (lossSince(i.orders, week) >= COMBINED.weeklyLoss) reasons.push('Combined weekly loss cap reached (₹8,000)');
  if (lossSince(i.orders, month) >= COMBINED.monthlyLoss) reasons.push('Combined monthly loss cap reached (₹12,000)');
  for (const a of i.accounts) if (lossSince(i.orders, month, a.broker) >= a.monthlyLoss) reasons.push(`${a.broker === 'kite' ? 'Zerodha' : 'Groww'} hit its monthly loss cap, so both accounts stop`);

  const lots = { groww: 0, kite: 0 } as Record<Broker, number>;
  const risk = { groww: 0, kite: 0 } as Record<Broker, number>;
  for (const a of i.accounts) {
    const weekLoss = lossSince(i.orders, week, a.broker);
    const total = netSince(i.orders, '0000-01-01', a.broker), peak = Math.max(0, i.peakPnl?.[a.broker] ?? 0, total);
    if (weekLoss >= a.weeklyLoss) continue;
    if (peak - total >= a.drawdownToPaper) continue;
    lots[a.broker] = lotsFor(a.maxRisk, s.entry, s.stop, a.maxLots, s.lot ?? LOT);
    risk[a.broker] = riskOf(s.entry, s.stop, lots[a.broker], s.lot ?? LOT);
  }
  if (risk.groww + risk.kite > COMBINED.perSignal) { lots.groww = 0; risk.groww = 0; reasons.push('Combined risk above ₹4,000; Groww card withheld'); }
  if (!lots.groww && !lots.kite && !reasons.length) reasons.push(`Stop too wide: 1 lot of ${s.lot ?? LOT} risks ${riskOf(s.entry, s.stop, 1, s.lot ?? LOT)} rupees, above ₹2,000`);

  const blocking = reasons.filter((r) => !r.includes('Groww card withheld'));
  const allow = blocking.length === 0 && (lots.groww > 0 || lots.kite > 0);
  if (!allow) { lots.groww = 0; lots.kite = 0; risk.groww = 0; risk.kite = 0; }
  return { allow, reasons, lots, risk };
}

/** Zerodha places orders only on days the owner armed it (IST), and never in simulation. Groww is always manual. */
export function canAutoPlace(a: { broker: Broker; armedOn: string | null; simulation: boolean }, now: Date): boolean {
  return a.broker === 'kite' && !a.simulation && a.armedOn === dayIST(now);
}

export interface Stats { closed: number; winRate: number; expectancyR: number; profitFactor: number | null }
/** Results in R (1R = entry minus stop). */
export function tradeStats(orders: FoOrder[]): Stats {
  const rs = orders.filter((o) => o.status === 'closed' && o.exit != null && o.entry > o.stop).map((o) => ((o.exit as number) - o.entry) / (o.entry - o.stop));
  if (!rs.length) return { closed: 0, winRate: 0, expectancyR: 0, profitFactor: null };
  const win = rs.filter((r) => r > 0), loss = rs.filter((r) => r < 0);
  const gl = -loss.reduce((s, r) => s + r, 0);
  return {
    closed: rs.length,
    winRate: Math.round((win.length / rs.length) * 100),
    expectancyR: Math.round((rs.reduce((s, r) => s + r, 0) / rs.length) * 100) / 100,
    profitFactor: gl ? Math.round((win.reduce((s, r) => s + r, 0) / gl) * 100) / 100 : null,
  };
}
