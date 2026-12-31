// The 360-degree research analyst: six AI desks, a CIO agent, risk and compliance gates, and a human sign-off.
// This file is the single source for who does what, and the rules every research note must pass before it is published.

export type DeskId = 'macro' | 'markets' | 'equity' | 'funds' | 'rates_fx' | 'personal';

export interface Desk { id: DeskId; name: string; agents: string[]; covers: string; cadence: string; scoredOn: string }

export const DESKS: Desk[] = [
  { id: 'macro', name: 'Macro and geopolitics', agents: ['Macro', 'Tide', 'Geo'], covers: 'Rates, liquidity (M2), inflation, policy, geopolitics', cadence: 'Daily, plus each central bank meeting', scoredOn: 'Direction of rates and liquidity calls over 3 months' },
  { id: 'markets', name: 'Markets', agents: ['Tape', 'Pivot', 'Epoch'], covers: 'Indices, levels, market cycles, breadth, volatility', cadence: 'Daily (the Global Brief)', scoredOn: 'Cycle stage and level calls over 1 to 4 weeks' },
  { id: 'equity', name: 'Equity and corporate', agents: ['Quant', 'Moat', 'Delta'], covers: 'Companies, sectors, filings, earnings, rotation', cadence: 'Weekly, and after each result', scoredOn: 'Top-scored names vs their index over 3 months' },
  { id: 'funds', name: 'Funds and ETFs', agents: ['Fund'], covers: 'Cost, overlap, style drift, manager consistency, risk-adjusted return', cadence: 'Monthly, after portfolio disclosures', scoredOn: 'Fund ratings vs category average over 12 months' },
  { id: 'rates_fx', name: 'Rates, FX and commodities', agents: ['Carry'], covers: 'Bonds, USD/INR, gold, crude, the US 10-year yield', cadence: 'Daily', scoredOn: 'Direction calls over 1 month' },
  { id: 'personal', name: 'Personal finance', agents: ['Mentor', 'Basis'], covers: 'Goals, budgets, tax, learning, behaviour', cadence: 'On request', scoredOn: 'Members reaching goal milestones' },
];

export const CONTROLS = [
  { step: 'CIO agent', role: 'Runs a bull-versus-bear debate and proposes the house view; cannot override risk or compliance' },
  { step: 'Risk agent (Sigma)', role: 'Blocks views that break exposure, drawdown or stress limits' },
  { step: 'Compliance agent (Audit)', role: 'Blocks wording SEBI does not allow and adds the required disclosures' },
  { step: 'Human analyst', role: 'A SEBI-registered research analyst approves, edits or rejects every view before it is published' },
];

export type NoteStatus = 'draft' | 'risk_ok' | 'compliance_ok' | 'approved' | 'published' | 'rejected';

export interface NoteInput { number: number | string; source: string; asOf: string }

export interface Note {
  desk: DeskId; agent: string; subject: string; title: string; body: string;
  view: 'positive' | 'neutral' | 'negative' | 'info';
  inputs: NoteInput[]; status: NoteStatus; aiDisclosure: string;
  approvedBy?: string | null;
}

export const AI_DISCLOSURE = 'Drafted with AI agents; reviewed and approved by a SEBI-registered research analyst before publication.';

// Words a research note may not use: return promises, pressure, certainty.
const BANNED: [RegExp, string][] = [
  [/\bguarantee(d|s)?\b/i, 'promises a return'],
  [/\b(sure[- ]shot|risk[- ]free|can'?t lose|no risk)\b/i, 'claims there is no risk'],
  [/\b(double|triple) your money\b/i, 'promises a return'],
  [/\b(buy|sell) (now|today|immediately)\b/i, 'pressures the reader to act'],
  [/\b(jackpot|multibagger|rocket)\b/i, 'hype wording'],
  [/\b\d{2,3}% (returns?|profit) (in|within)\b/i, 'promises a return'],
];

/** Compliance agent: every reason a note cannot go out, in plain words. An empty list means it may go to a human. */
export function complianceCheck(n: Pick<Note, 'body' | 'title' | 'inputs' | 'aiDisclosure' | 'desk'>): string[] {
  const reasons: string[] = [];
  const text = `${n.title}\n${n.body}`;
  for (const [re, why] of BANNED) if (re.test(text)) reasons.push(`wording ${why}: "${(text.match(re) as RegExpMatchArray)[0]}"`);
  if (!n.aiDisclosure || !/AI/.test(n.aiDisclosure)) reasons.push('missing the AI-use disclosure SEBI requires');
  if (/\d/.test(n.body) && n.inputs.length === 0) reasons.push('numbers in the note have no recorded source');
  for (const i of n.inputs) if (!i.source || !i.asOf) reasons.push(`input ${String(i.number)} has no source or date`);
  if (!/educational|not (financial|investment) advice/i.test(n.body) && n.desk !== 'personal') reasons.push('missing the "not investment advice" line');
  return reasons;
}

export interface RiskInput { singleNameShare?: number; drawdownPct?: number; stressLossPct?: number }

export const RISK_LIMITS = { singleNameShare: 0.2, drawdownPct: 10, stressLossPct: 25 } as const;

/** Risk agent: blocks a view whose model portfolio would break exposure, drawdown or stress limits. */
export function riskCheck(r: RiskInput): string[] {
  const reasons: string[] = [];
  if ((r.singleNameShare ?? 0) > RISK_LIMITS.singleNameShare) reasons.push(`one name would be ${(r.singleNameShare as number * 100).toFixed(0)}% of the model portfolio`);
  if ((r.drawdownPct ?? 0) > RISK_LIMITS.drawdownPct) reasons.push(`model drawdown ${r.drawdownPct}% is above ${RISK_LIMITS.drawdownPct}%`);
  if ((r.stressLossPct ?? 0) > RISK_LIMITS.stressLossPct) reasons.push(`stress loss ${r.stressLossPct}% is above ${RISK_LIMITS.stressLossPct}%`);
  return reasons;
}

const NEXT: Record<NoteStatus, NoteStatus[]> = {
  draft: ['risk_ok', 'rejected'],
  risk_ok: ['compliance_ok', 'rejected'],
  compliance_ok: ['approved', 'rejected'],
  approved: ['published', 'rejected'],
  published: [],
  rejected: ['draft'],
};

/**
 * Move a note one step. Steps cannot be skipped, risk and compliance must find nothing,
 * approval needs a named human, and nothing is published without that approval.
 */
export function advance(n: Note, to: NoteStatus, ctx: { risk?: RiskInput; approver?: string | null } = {}): { ok: boolean; note: Note; reasons: string[] } {
  if (!NEXT[n.status].includes(to)) return { ok: false, note: n, reasons: [`cannot go from ${n.status} to ${to}`] };
  let reasons: string[] = [];
  if (to === 'risk_ok') reasons = riskCheck(ctx.risk ?? {});
  if (to === 'compliance_ok') reasons = complianceCheck(n);
  if (to === 'approved' && !ctx.approver) reasons = ['a human analyst must approve'];
  if (to === 'published' && !n.approvedBy) reasons = ['not approved by a human analyst'];
  if (reasons.length) return { ok: false, note: n, reasons };
  return { ok: true, note: { ...n, status: to, approvedBy: to === 'approved' ? ctx.approver ?? null : n.approvedBy }, reasons: [] };
}

/** Desk scorecard: share of a desk's published views that turned out right, once their outcome is known. */
export function deskHitRate(outcomes: { desk: DeskId; right: boolean | null }[], desk: DeskId): { n: number; hitRate: number | null } {
  const xs = outcomes.filter((o) => o.desk === desk && o.right != null);
  return { n: xs.length, hitRate: xs.length ? xs.filter((o) => o.right).length / xs.length : null };
}
