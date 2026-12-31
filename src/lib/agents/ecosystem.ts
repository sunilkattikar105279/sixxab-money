// One list of every SIXXAB finance agent across the three apps: Money (learn), Algo (trade by rules) and Capital
// (research and portfolio risk). The Ask page, the agents page and the two guide agents (Gate and House) all read it,
// so what we say about the system cannot drift apart. Only facts the apps already show in public belong here: no
// signals, scores, profit figures or rule settings.
import { TEAM, type AgentKey } from './team';

export type SystemId = 'money' | 'algo' | 'capital';
export type AgentState = 'working' | 'pilot' | 'connect' | 'ready' | 'planned';
export type JobId = 'market' | 'economy' | 'setups' | 'business' | 'decide' | 'check' | 'learn';

export const STATES: Record<AgentState, { label: string; means: string }> = {
  working: { label: 'Working', means: 'In use on SIXXAB Money today' },
  pilot: { label: 'Private pilot', means: 'Runs for the owner only' },
  connect: { label: 'Needs a connection', means: 'Built, but waiting for a data feed or key' },
  ready: { label: 'Not started', means: 'Role and rules are set; no research note drafted yet' },
  planned: { label: 'Not built yet', means: 'Planned' },
};

export interface SystemInfo { id: SystemId; name: string; does: string; href: string; cta: string; open: string; lastWord: string; never: string }

export const SYSTEMS: SystemInfo[] = [
  { id: 'money', name: 'SIXXAB Money', does: 'Explains money, markets and the economy, and coaches you through six stages.', href: '/agents', cta: 'Meet the Money agents', open: 'Open to everyone', lastWord: 'You decide. Money agents teach and never move money.', never: 'Buy or sell calls' },
  { id: 'algo', name: 'SIXXAB Money Algo', does: 'Checks Nifty and top F&O stocks against fixed rules, with loss limits and a kill switch.', href: 'https://algo.sixxab.com', cta: 'See Algo', open: 'Private pilot, owner only', lastWord: 'The owner decides, inside fixed loss limits and a kill switch.', never: 'Tips, promised returns or holding your money' },
  { id: 'capital', name: 'SIXXAB Capital', does: 'Shows everything you own and its risk, with six research desks behind it.', href: 'https://capital.sixxab.com', cta: 'See Capital', open: 'Portfolio open to members', lastWord: 'A person signs off every note. Publishing stays locked until SEBI registration.', never: 'Placing trades or showing your holdings to other members' },
];

export const JOBS: { id: JobId; name: string; asks: string }[] = [
  { id: 'market', name: 'Read the market', asks: 'What moved, and what is the mood?' },
  { id: 'economy', name: 'Watch the economy and world', asks: 'What changed around the market?' },
  { id: 'setups', name: 'Study price and cycles', asks: 'Where could the trend turn?' },
  { id: 'business', name: 'Study companies and funds', asks: 'Is the business behind it strong?' },
  { id: 'decide', name: 'Bring it together', asks: 'What are the options?' },
  { id: 'check', name: 'Check it', asks: 'Is it safe, sourced and allowed?' },
  { id: 'learn', name: 'Learn from it', asks: 'What do we do better next time?' },
];

export interface SystemAgent { system: SystemId; name: string; role: string; job: JobId; state: AgentState }

const MONEY_JOB: Record<AgentKey, JobId> = {
  tape: 'market', pulse: 'market', sigma: 'market', delta: 'market',
  macro: 'economy', tide: 'economy', spread: 'economy', geo: 'economy', remit: 'economy', spot: 'economy',
  pivot: 'setups', quant: 'setups', epoch: 'setups',
  moat: 'business', ledger: 'business', basket: 'business',
  mentor: 'decide', twin: 'decide', gate: 'decide', house: 'decide',
  audit: 'check', basis: 'learn',
};

const a = (system: SystemId, job: JobId, state: AgentState) => (name: string, role: string): SystemAgent => ({ system, name, role, job, state });

const ALGO: SystemAgent[] = [
  ...([['Tape', 'Nifty price and session'], ['Global', 'US futures before India opens'], ['Sigma', 'India VIX'], ['Delta', 'How many heavyweights are rising']] as const).map(([n, r]) => a('algo', 'market', 'pilot')(n, r)),
  ...([['Chain', 'Option chain'], ['Flow', 'Foreign and domestic fund flows']] as const).map(([n, r]) => a('algo', 'market', 'connect')(n, r)),
  a('algo', 'economy', 'pilot')('Event', 'India event calendar'),
  a('algo', 'economy', 'connect')('Geo', 'World shocks; can only block a trade'),
  a('algo', 'setups', 'pilot')('Pivot', 'Trend on every timeframe'),
  a('algo', 'setups', 'pilot')('Stocks', 'Top F&O stocks by value traded'),
  a('algo', 'setups', 'pilot')('Strike', 'Picks the option contract to test'),
  a('algo', 'setups', 'connect')('Expiry', 'Picks the expiry date'),
  a('algo', 'decide', 'pilot')('Strategist', 'Scores a setup with fixed rules'),
  a('algo', 'decide', 'pilot')('Explainer', 'Writes the reason in plain words'),
  a('algo', 'check', 'pilot')('Risk', 'Loss and trade-count limits'),
  a('algo', 'check', 'pilot')('Audit', 'Logs every run'),
  a('algo', 'learn', 'planned')('Ledger', 'Trade book and profit and loss'),
  a('algo', 'learn', 'planned')('Reviewer', 'Weekly review of trades and rules'),
  a('algo', 'learn', 'planned')('Mentor', 'Discipline coach for the trader'),
];

const CAPITAL: SystemAgent[] = [
  a('capital', 'market', 'ready')('Tape', 'Markets desk'),
  a('capital', 'economy', 'pilot')('Macro', 'Macro and geopolitics desk'),
  a('capital', 'economy', 'pilot')('Tide', 'Macro and geopolitics desk'),
  a('capital', 'economy', 'ready')('Geo', 'Macro and geopolitics desk'),
  a('capital', 'economy', 'planned')('Carry', 'Rates, FX and commodities desk'),
  a('capital', 'setups', 'ready')('Pivot', 'Markets desk'),
  a('capital', 'setups', 'ready')('Epoch', 'Markets desk'),
  a('capital', 'business', 'ready')('Quant', 'Equity and corporate desk'),
  a('capital', 'business', 'ready')('Moat', 'Equity and corporate desk'),
  a('capital', 'business', 'ready')('Delta', 'Equity and corporate desk'),
  a('capital', 'business', 'planned')('Fund', 'Funds and ETFs desk'),
  a('capital', 'decide', 'planned')('CIO', 'Runs the bull and bear debate'),
  a('capital', 'decide', 'ready')('Mentor', 'Personal finance desk'),
  a('capital', 'check', 'ready')('Sigma', 'Blocks views that break risk limits'),
  a('capital', 'check', 'pilot')('Audit', 'Blocks wording SEBI does not allow'),
  a('capital', 'learn', 'ready')('Basis', 'Personal finance desk'),
];

export const ALL_AGENTS: SystemAgent[] = [
  ...TEAM.map((t): SystemAgent => ({ system: 'money', name: t.name, role: t.role, job: MONEY_JOB[t.key], state: 'working' })),
  ...ALGO, ...CAPITAL,
];

export const agentsIn = (system: SystemId, job?: JobId) => ALL_AGENTS.filter((x) => x.system === system && (!job || x.job === job));

/** Names used in more than one system, with the systems that use them. */
export function sharedAgents(): { name: string; systems: SystemId[] }[] {
  const by = new Map<string, Set<SystemId>>();
  for (const x of ALL_AGENTS) by.set(x.name, (by.get(x.name) ?? new Set<SystemId>()).add(x.system));
  return [...by].filter(([, s]) => s.size > 1).map(([name, s]) => ({ name, systems: SYSTEMS.map((y) => y.id).filter((id) => s.has(id)) }));
}

/** Roles in a system by state, in the order of STATES, leaving out states nobody is in. */
export function stateCounts(system: SystemId): { state: AgentState; n: number }[] {
  return (Object.keys(STATES) as AgentState[]).map((state) => ({ state, n: agentsIn(system).filter((x) => x.state === state).length })).filter((x) => x.n > 0);
}

/** How the three systems really connect today. */
export const LINKS = [
  ['One account', 'The same sign-in works on Money, Algo and Capital.'],
  ['One front door', 'Ask here about any of the three. Gate explains Algo and House explains Capital.'],
  ['One portfolio record', 'What you own is saved once, and Money and Capital show the same risk check.'],
  ['Kept apart on purpose', 'The Ask agents can’t see trades, signals or your holdings, and can’t place an order.'],
] as const;

/** What Gate may say about Algo: the same rules algo.sixxab.com shows in public. */
export const ALGO_FACTS = {
  status: 'Private pilot. Only the owner can use the trading screens. It is a set of tools and education, not advice.',
  steps: [
    'Rules check every setup: trend, volume, volatility, price structure, option flows and event risk. Hard rules must pass before any score counts.',
    'A person approves or skips. The numbers on a card cannot be edited.',
    'Orders go through the owner’s own broker account, with the stop and target placed as soon as the order fills.',
    'Every trade is scored on drawdown, Calmar, Sharpe, expectancy and profit factor. A strategy must pass on paper first, over 20 or more trades.',
  ],
  limits: ['A fixed rupee risk on each trade', 'At most one trade a day, two a week and five a month', 'Weekly and monthly loss caps stop new trades', 'Back to paper trading after a deep fall', 'One-tap kill switch; two-step sign-in to turn trading back on', 'Every approval, skip and order is logged'],
  aiRole: 'Fixed rules make the trading decision. AI writes the plain-words reason and can block a trade for a news shock; it can never create one.',
};

/** What House may say about Capital. */
export const CAPITAL_FACTS = {
  status: 'The portfolio view and risk check are open to members. One desk, Macro and geopolitics, drafts private notes for the owner on US money supply, inflation, rates and the rupee. The other five desks have not started, and publishing stays locked until SEBI research analyst registration.',
  portfolio: ['Everything a member owns in one private view', 'Five limit checks: largest holding, sector, country, cash buffer and worst stress loss', 'Five stress tests, including 2008 and the Covid crash', 'Value at risk and yearly return (XIRR)'],
  never: 'Capital never places trades.',
};

/** Status for the guide agents: plain labels, no internal notes. */
export const describeSystem = (system: SystemId) => agentsIn(system).map((x) => ({ agent: x.name, role: x.role, status: STATES[x.state].label }));
