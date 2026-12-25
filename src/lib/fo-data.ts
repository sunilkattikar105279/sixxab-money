import { adminClient } from './supabase/admin';
import { dayIST, weekStartIST, tradeStats, LOT, type Broker, type FoOrder } from './fo';

export interface FoAccountRow { broker: Broker; capital: number; max_risk: number; weekly_loss: number; monthly_loss: number; drawdown_to_paper: number; max_lots: number; simulation: boolean; armed_on: string | null }
export interface FoSignalRow { id: number; underlying: string; lot: number; created_at: string; valid_until: string; grade: string; score: number; side: 'CE' | 'PE'; expiry: string; strike: number; entry: number; stop: number; target: number; gates: string[]; why: string | null; vetoes: string[]; status: string; skip_reason: string | null }
export interface FoOrderRow { id: number; signal_id: number; account: Broker; lots: number; lot: number; entry: number; stop: number; exit: number | null; status: string; placed_by: string; opened_on: string; note: string | null; rules_followed: boolean | null; exit_reason: string | null }
export interface FoAgentRow { agent: string; kind: 'code' | 'ai'; status: 'ok' | 'waiting' | 'error'; note: string | null; ran_at: string }

export const AGENTS = ['Tape', 'Chain', 'Global', 'Pivot', 'Sigma', 'Flow', 'Delta', 'Macro', 'Event', 'Expiry', 'Geo', 'Strategist', 'Explainer', 'Strike', 'Risk', 'Audit', 'Mentor', 'Ledger', 'Reviewer'];
export const AI_AGENTS = new Set(['Geo', 'Explainer', 'Mentor', 'Reviewer']);

const num = (x: unknown) => (x == null ? null : Number(x));

/** Everything both F&O pages show, read with the service role. Null when Supabase isn't configured. */
export async function loadFo() {
  const db = adminClient();
  if (!db) return null;
  const now = new Date(), today = dayIST(now), week = weekStartIST(now), month = today.slice(0, 8) + '01';
  const since = new Date(now.getTime() - 120 * 86_400_000).toISOString().slice(0, 10);
  const [acc, st, sig, ord, ag, pr, au] = await Promise.all([
    db.from('fo_accounts').select('*'),
    db.from('fo_settings').select('*').eq('id', 1).maybeSingle(),
    db.from('fo_signals').select('*').order('created_at', { ascending: false }).limit(40),
    db.from('fo_orders').select('*').gte('opened_on', since).order('opened_on', { ascending: false }).limit(400),
    db.from('fo_agent_runs').select('agent, kind, status, note, ran_at').order('ran_at', { ascending: false }).limit(300),
    db.from('fo_proposals').select('*').order('created_at', { ascending: false }).limit(20),
    db.from('fo_audit').select('at, actor, event').order('at', { ascending: false }).limit(40),
  ]);
  if (acc.error) return { missing: true as const };

  const accounts = (acc.data ?? []).map((a) => ({ ...a, capital: Number(a.capital), max_risk: Number(a.max_risk), weekly_loss: Number(a.weekly_loss), monthly_loss: Number(a.monthly_loss), drawdown_to_paper: Number(a.drawdown_to_paper) })) as FoAccountRow[];
  const signals = (sig.data ?? []).map((s) => ({ ...s, underlying: s.underlying ?? 'NIFTY', lot: s.lot ?? LOT, entry: Number(s.entry), stop: Number(s.stop), target: Number(s.target) })) as FoSignalRow[];
  const orders = (ord.data ?? []).map((o) => ({ ...o, entry: Number(o.entry), stop: Number(o.stop), exit: num(o.exit) })) as FoOrderRow[];
  const latest = new Map<string, FoAgentRow>();
  for (const r of (ag.data ?? []) as FoAgentRow[]) if (!latest.has(r.agent)) latest.set(r.agent, r);

  const asFo = (o: FoOrderRow): FoOrder => ({ signalId: o.signal_id, account: o.account, lots: o.lots, lot: o.lot ?? LOT, entry: o.entry, stop: o.stop, exit: o.exit, status: o.status as FoOrder['status'], openedOn: o.opened_on });
  const loss = (from: string, b?: Broker) => orders.filter((o) => o.status === 'closed' && o.exit != null && o.opened_on >= from && (!b || o.account === b)).reduce((s, o) => s + Math.max(0, (o.entry - (o.exit as number)) * (o.lot ?? LOT) * o.lots), 0);
  const net = (from: string, b?: Broker) => orders.filter((o) => o.status === 'closed' && o.exit != null && o.opened_on >= from && (!b || o.account === b)).reduce((s, o) => s + ((o.exit as number) - o.entry) * (o.lot ?? LOT) * o.lots, 0);
  const tradedSignals = (from: string) => new Set(orders.filter((o) => o.opened_on >= from && o.status !== 'cancelled' && o.status !== 'rejected').map((o) => o.signal_id)).size;

  // Drawdown from the best cumulative P&L, per account, over the loaded window.
  const drawdown = (b: Broker) => {
    let run = 0, peak = 0;
    for (const o of [...orders].reverse()) if (o.account === b && o.status === 'closed' && o.exit != null) { run += (o.exit - o.entry) * (o.lot ?? LOT) * o.lots; peak = Math.max(peak, run); }
    return peak - run;
  };

  const closedBySignal = orders.filter((o) => o.status === 'closed');
  const last20 = closedBySignal.slice(0, 20).map(asFo);
  const live = signals.find((s) => s.status === 'sent' && Date.parse(s.valid_until) > now.getTime()) ?? null;

  return {
    missing: false as const,
    today, week, month,
    accounts, settings: { kill_switch: !!st.data?.kill_switch, paused_until: (st.data?.paused_until as string | null) ?? null },
    signals, orders, live,
    open: orders.filter((o) => o.status === 'open' || o.status === 'pending'),
    agents: AGENTS.map((name) => latest.get(name) ?? { agent: name, kind: AI_AGENTS.has(name) ? 'ai' : 'code', status: 'waiting', note: 'No run yet', ran_at: '' }) as FoAgentRow[],
    proposals: (pr.data ?? []) as { id: number; title: string; why: string; status: string }[],
    audit: (au.data ?? []) as { at: string; actor: string; event: string }[],
    counts: { day: tradedSignals(today), week: tradedSignals(week), month: tradedSignals(month) },
    loss: { week: loss(week), month: loss(month), groww: { week: loss(week, 'groww'), month: loss(month, 'groww') }, kite: { week: loss(week, 'kite'), month: loss(month, 'kite') } },
    net: { week: net(week), month: net(month) },
    drawdown: { groww: drawdown('groww'), kite: drawdown('kite') },
    stats20: tradeStats(last20),
    rules: { followed: orders.filter((o) => o.opened_on >= month && o.rules_followed === true).length, broken: orders.filter((o) => o.opened_on >= month && o.rules_followed === false).length },
  };
}

export type FoData = NonNullable<Awaited<ReturnType<typeof loadFo>>>;
export const inr = (n: number) => (n < 0 ? '−₹' : '₹') + Math.abs(Math.round(n)).toLocaleString('en-IN');
export const istTime = (iso: string) => iso ? new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }) : '—';
export const rOf = (o: { entry: number; stop: number; exit: number | null }) => (o.exit == null || o.entry <= o.stop ? null : Math.round(((o.exit - o.entry) / (o.entry - o.stop)) * 100) / 100);

/** 'NIFTY 2027-01-12 25300 PE' or 'SBIN 2027-01-26 820 CE'. */
export const contractName = (s: { underlying?: string | null; expiry: string; strike: number; side: string }) => `${s.underlying ?? 'NIFTY'} ${s.expiry} ${s.strike} ${s.side}`;
