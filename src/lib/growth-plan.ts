// The free growth plan (/tools/growth-plan and the home page): the order money should go in, and how long each step takes.
// One month of costs first, then costly debt, then six months of costs, then grow. No returns are assumed or promised.

export interface PlanInput { income: number; costs: number; saved: number; debt: number; rate: number }
export type PlanStep = 'starter' | 'debt' | 'cushion' | 'grow';
export interface GrowthPlan {
  left: number;
  /** Months from today until each step is done. The last step, grow, starts when the cushion is full. */
  at: { starter: number; debt: number; cushion: number };
  starter: number; cushion: number;
  /** A tenth more a month, and how many months sooner growing starts. */
  extra: number; sooner: number;
}
export type PlanProblem = 'income' | 'costs' | 'debt' | 'short' | 'stuck';

export const CUSHION_MONTHS = 6;
const MAX_MONTHS = 600;

function run(p: PlanInput, left: number): GrowthPlan['at'] | null {
  const starter = p.costs, cushion = p.costs * CUSHION_MONTHS;
  let saved = p.saved, debt = p.debt;
  // Savings above one month of costs clear debt first: the debt costs more than the savings earn.
  const spare = Math.min(Math.max(0, saved - starter), debt); saved -= spare; debt -= spare;
  const at = { starter: saved >= starter ? 0 : -1, debt: debt <= 0 ? 0 : -1, cushion: -1 };
  if (saved >= cushion && debt <= 0) return { starter: 0, debt: 0, cushion: 0 };
  for (let m = 1; m <= MAX_MONTHS; m++) {
    debt *= 1 + p.rate / 1200;
    let money = left;
    const toStarter = Math.min(money, Math.max(0, starter - saved)); saved += toStarter; money -= toStarter;
    if (at.starter < 0 && saved >= starter - 0.005) at.starter = m;
    const toDebt = Math.min(money, debt); debt -= toDebt; money -= toDebt;
    if (at.debt < 0 && at.starter >= 0 && debt <= 0.005) at.debt = m;
    if (at.debt >= 0) saved += money;
    if (at.debt >= 0 && saved >= cushion - 0.005) { at.cushion = m; return at; }
  }
  return null;
}

export function growthPlan(p: PlanInput): GrowthPlan | { problem: PlanProblem; gap?: number } {
  if (!(p.income > 0)) return { problem: 'income' };
  if (!(p.costs > 0)) return { problem: 'costs' };
  if (!(p.debt >= 0) || !(p.saved >= 0) || !(p.rate >= 0) || p.rate > 200) return { problem: 'debt' };
  const left = p.income - p.costs;
  if (left <= 0) return { problem: 'short', gap: -left };
  const at = run(p, left);
  if (!at) return { problem: 'stuck' };
  const extra = Math.max(1, Math.round(left / 10)), faster = run(p, left + extra)!;
  return { left, at, starter: p.costs, cushion: p.costs * CUSHION_MONTHS, extra, sooner: at.cushion - faster.cushion };
}
