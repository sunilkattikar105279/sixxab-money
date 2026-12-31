// Content for the SIXXAB Money landing page (/platform): the distributed money-education model, the technologies
// behind it, the business use cases and the architecture. Kept as data so the brand page, agents page and any
// future deck read the same words.

/** The distributed education loop: a hub of agents and content, with spokes run by members, families and companies. */
export const MODEL = [
  { step: 'Learn', what: 'Stage trainings, AI-clone video lessons and agents that explain any money question with sources.', where: 'Hub: SIXXAB agents and the training catalog' },
  { step: 'Practice', what: 'Try decisions safely first: the money twin for your budget or company, and paper trading before real money.', where: 'Sandbox: digital twins and paper accounts' },
  { step: 'Prove', what: 'Move up a stage when the habit and net-worth gates are met, and earn certificates through SIXXAB School.', where: 'Gates and verifiable certificates' },
  { step: 'Teach', what: 'Members at stage 4 and up who certify can run money circles in their city and language, and parents teach their children.', where: 'Spokes: mentors, circles, families, workplaces' },
  { step: 'Earn', what: 'SIXXAB Credits for learning milestones and teaching, spent on Plus months, School courses and CxO Network sessions.', where: 'Closed-loop credits across SIXXAB' },
] as const;

export const TECH = [
  { name: 'AI agents', now: 'Live', what: 'Specialist agents named after the financial idea they work with, routed by one orchestrator and checked by Audit before every answer.' },
  { name: 'Digital twins', now: 'Next', what: 'A money twin is a private copy of your finances, or your company’s cash flow, where you test a decision (pay the card or invest, hire or wait) before you make it.' },
  { name: 'Robotics and automation', now: 'Next', what: 'Process robots do the repeat work of finance: bank reconciliations, invoice matching, monthly reports. A person approves every step that moves money.' },
  { name: 'Blockchain', now: 'Concept', what: 'Tamper-evident records for certificates and the credits ledger, so anyone can verify a SIXXAB certificate. No coin is sold and nothing is traded.' },
  { name: 'SIXXAB Credits', now: 'Next', what: 'Closed-loop credits earned by learning and teaching and spent across SIXXAB businesses. No cash value, not sold, not exchangeable for money.' },
] as const;

/** Where credits can be earned and spent across the SIXXAB family. */
export const CREDIT_LOOP = [
  { biz: 'SIXXAB Money', earn: 'Finish a stage, keep a 3-month habit streak, mentor a circle', spend: 'Plus months, deep agent reports' },
  { biz: 'SIXXAB School', earn: 'Pass a certificate, teach a lesson', spend: 'Courses and certificate exams' },
  { biz: 'SIXXAB CxO Network', earn: 'Deliver a project, refer a client', spend: 'Expert sessions, partner tools' },
  { biz: 'sixxab.ai', earn: 'Build and share an agent template', spend: 'Agent tools for your business' },
] as const;

export const CONCEPT_NOTE = 'Credits stay inside SIXXAB: they have no cash value and cannot be bought, sold or traded. A public token, or exchanging credits for money, is a concept only and would need legal review in the US and India first.';

export interface UseCase {
  id: string; title: string; who: string; problem: string; agents: string[]; does: string[]; data: string; output: string; plans: string;
}

export const USE_CASES: UseCase[] = [
  {
    id: 'personal', title: 'Personal finance', who: 'Individuals and families in the US and India, from age 11 with a parent',
    problem: 'No budget, card debt, no emergency fund, and investing that feels like guessing.',
    agents: ['Mentor', 'Basis', 'Twin', 'Audit'],
    does: ['Places you on one of 6 money stages and builds a 90-day plan for your goal', 'Tracks budget, debts, net worth and the emergency fund in one console', 'Money twin answers “what if”: pay the card first or invest, rent or buy', 'Paper trading with stops and targets before any real money (18+)'],
    data: 'Your own numbers, with your consent; FRED and market data for context', output: 'Plan, monthly check-in, stage trainings', plans: 'Free, Plus, Pro',
  },
  {
    id: 'corporate', title: 'Corporate finance', who: 'Founders, CFOs and small-business finance teams',
    problem: 'Cash surprises, slow month-end close and borrowing or pricing decisions made on gut feel.',
    agents: ['Ledger', 'Spread', 'Macro', 'Twin', 'Audit'],
    does: ['Cash-flow twin: a 13-week cash view to test hiring, pricing and a new loan', 'Explains borrowing costs against today’s credit spreads and rates', 'Drafts the monthly board finance pack for the CFO to check', 'Process robots reconcile bank feeds and invoices through sixxab.ai, with approval'],
    data: 'Company exports (bank, invoices, payroll) by upload or connector; FRED credit and rates', output: 'Cash scenarios, board pack draft, reconciliation report', plans: 'CFO desk',
  },
  {
    id: 'funds', title: 'Funds and investing', who: 'Funds, family offices and advisors, and people learning how funds work',
    problem: 'Fees, overlap and risk are hard to see, and research takes hours with no audit trail.',
    agents: ['Basket', 'Quant', 'Tide', 'Pulse', 'Audit'],
    does: ['Fund X-ray in plain words: fees, overlap between funds and what each one holds', 'Research briefs with a source and time on every number', 'Scenarios for each market regime: fear, calm or greed, and what changes them', 'White-label client education portal with guardrail logs'],
    data: 'Fund factsheets, delayed market data, FRED liquidity, SEC EDGAR filings', output: 'Research brief, scenario sheet, client lesson', plans: 'Pro, Fund and advisor desk',
  },
  {
    id: 'cross-border', title: 'Cross-border money', who: 'NRIs, families moving between the US and India, exporters and global teams',
    problem: 'Moving money across borders means FX costs, account types and tax rules few people understand.',
    agents: ['Remit', 'Macro', 'Geo', 'Ledger', 'Audit'],
    does: ['Explains USD/INR moves and what a transfer really costs, fees and rate together', 'NRE, NRO and FCNR accounts, LRS limits and FEMA basics in plain words', 'US-India tax treaty, FBAR and FATCA awareness, with a checklist for a move', 'For companies: FX exposure and hedging explained as scenarios'],
    data: 'FRED USD/INR and the dollar index, policy briefs, your own plan', output: 'Moving-money checklist, FX scenarios', plans: 'Pro, CFO desk',
  },
  {
    id: 'metals', title: 'Gold, silver and metals', who: 'Households (gold matters to most Indian families), investors and manufacturers',
    problem: 'Gold is bought on emotion and tips, with little sense of how it behaves or what it costs to hold.',
    agents: ['Spot', 'Macro', 'Tide', 'Pulse', 'Audit'],
    does: ['How gold has moved with real interest rates, the dollar and crises: past patterns, not forecasts', 'Ways to hold gold in India and the US compared: physical, ETFs, gold bonds, digital gold', 'Silver and copper as readings of industry and the economy', 'Metal-cost exposure scenarios for manufacturers and jewellers'],
    data: 'Delayed market prices, FRED rates and the dollar', output: 'Metals brief, holding-cost comparison', plans: 'Free, Pro, CFO desk',
  },
  {
    id: 'oil', title: 'Oil and energy', who: 'Households, airlines, logistics and manufacturers, and investors',
    problem: 'Fuel prices hit budgets, margins and inflation, but the causes and links are rarely explained.',
    agents: ['Spot', 'Macro', 'Geo', 'Ledger', 'Audit'],
    does: ['Brent crude explained, with the facts and each side’s case on OPEC+ and sanctions', 'How oil feeds inflation and the rupee, since India imports most of its crude', 'Fuel-cost scenarios for a company’s margin and a family’s monthly budget', 'Energy-sector context from Delta’s sector rotation'],
    data: 'FRED Brent crude, the dollar index, policy briefs', output: 'Energy brief, cost scenarios', plans: 'Free, CFO desk',
  },
];

export interface Layer { name: string; role: string; parts: string[] }

/** The architecture, top (what people touch) to bottom (data and records). */
export const LAYERS: Layer[] = [
  { name: 'Channels', role: 'Where people learn and work', parts: ['money.sixxab.com console', 'Phone and tablet web', 'YouTube and Instagram lessons', 'White-label portals for companies', 'API (planned)'] },
  { name: 'Experience', role: 'What each person sees', parts: ['My Money: journey, manage, grow, trainings', 'Market dashboards', 'CFO desk', 'Fund and advisor desk', 'Admin: trainings, growth, learning'] },
  { name: 'Orchestration', role: 'Who answers and how', parts: ['Router picks the domain agent', 'Second agent consulted for facts', 'Handshake contracts between agents', 'Autonomy levels L0 to L3', 'Calm reads stress first'] },
  { name: 'Agents', role: 'Specialists named for what they do', parts: ['Data: Quant, Sigma, Pulse, Delta, Pivot, Moat', 'Markets: Tape, Macro, Tide, Spread, Geo, Epoch', 'Business: Ledger, Basket, Remit, Spot', 'Coach: Mentor, Basis, Twin', 'Guides: Gate (Algo), House (Capital)', 'Safety: Audit'] },
  { name: 'Trust and governance', role: 'Checks before anything reaches you', parts: ['Guardrail: sources, no buy or sell calls', 'Learning gates with human approval', 'Transparency ledger of every answer', 'Rules for under-18s', 'India 30-day price rule for lessons'] },
  { name: 'Data', role: 'Facts the agents may use', parts: ['Delayed market data', 'FRED economy, credit, liquidity, Brent, USD/INR', 'SEC EDGAR filings', 'Policy briefs', 'Member data, private by row-level security'] },
  { name: 'Records and automation', role: 'What runs in the background', parts: ['Nightly data pipeline', 'Process robots via sixxab.ai', 'AI-clone video studio', 'SIXXAB Credits ledger (next)', 'Verifiable certificates (concept)'] },
];

export const HORIZONS = [
  { when: 'Now', items: ['Agents, journey and console', 'Founding free offer', 'Stage trainings with admin approval', 'Paper trading and models'] },
  { when: 'Next', items: ['Money twin for people and companies', 'SIXXAB Credits ledger', 'Mentor circles and family accounts', 'CFO and fund desk pilots'] },
  { when: 'Later', items: ['Voice coach in local languages', 'Process robots for finance teams at scale', 'Verifiable certificates on a public chain', 'Any token only after US and India legal review'] },
] as const;

/** How far an agent may go on its own. Retail members never go past paper trading. */
export const AUTONOMY = [
  { level: 'L0', name: 'Explain', what: 'Answers and teaches with sources. Every member, every age.' },
  { level: 'L1', name: 'Scenarios', what: 'Shows what could happen under different conditions, with the signposts to watch. No forecasts, no calls.' },
  { level: 'L2', name: 'Draft', what: 'Prepares a plan, a budget, a board pack or a reconciliation for a person to check and change.' },
  { level: 'L3', name: 'Act with approval', what: 'Runs a step only after a named person approves it: paper trades for retail members, approved finance tasks for companies. Real money never moves on its own.' },
] as const;

export const TRUST = [
  ['Education, not advice', 'Agents teach and show scenarios. They never tell anyone to buy or sell, and SIXXAB Money is not a registered adviser in the US or India.'],
  ['A source on every number', 'Each figure names where it came from and when. If a tool returns nothing, the agent says so instead of guessing.'],
  ['Audit checks every answer', 'An independent guardrail agent checks sources, balance on politics and the no-calls rule before you see an answer.'],
  ['Your data stays yours', 'Private by row-level security, never sold, no ads. Companies see only anonymous totals for their staff.'],
  ['Safe for young learners', 'Ages 11–17 join through a parent, with savings, budgeting and learning only.'],
  ['People approve learning', 'Agents improve from feedback only after a person approves the change, and every change is logged.'],
] as const;

/** Agent system v2: how the agents are organised, remember, are tested and learn. */
export const AGENT_SYSTEM = [
  ['Orchestrator and router', 'A fast model picks the domain agent for each question and, when the answer needs facts from another area, a second agent to consult. Every exchange is a checked handshake, logged with a trace id.'],
  ['Tools, not guesses', 'Agents may use only the tools on their list (market data, FRED, filings, policy briefs, your own progress), and every number in an answer names its tool, source and date.'],
  ['Calm first', 'Before routing, Calm reads stress in the question. When someone is in distress, support comes first and market content waits.'],
  ['Memory with consent', 'Mentor and Twin remember your stage, plan and monthly checks so you never repeat yourself. Nothing is shared or sold, and you can ask us to delete it at any time.'],
  ['Evals before release', 'Each agent change runs against a test set of real questions for accuracy, sources, balance and the no-calls rule before it reaches members.'],
  ['Governed learning', 'Ratings and Audit flags become proposals. A person approves each change through the learning gates, and the transparency ledger records it.'],
] as const;
