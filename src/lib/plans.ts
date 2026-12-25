// SIXXAB Money's founding offer and planned plans for people (B2C) and companies (B2B).
// Paid plans are not on sale yet: there is no checkout. Prices here are the planned launch prices, shown so
// visitors and companies can see the model; a business enquiry is saved as a join request (kind 'b2b').
import { FOUNDING_SPOTS } from './growth';
import { TEAM } from './agents/team';

export const FOUNDING_OFFER = {
  spots: FOUNDING_SPOTS,
  /** Months of Plus that founding members get free once paid plans start. A business choice: change it here. */
  plusFreeMonths: 12,
};

export interface Plan {
  id: string; name: string; who: string; usd: string; inr: string; per: string; points: string[]; cta: string; highlight?: boolean;
}

export const B2C: Plan[] = [
  {
    id: 'free', name: 'Free', who: 'Everyone, for good', usd: '$0', inr: '₹0', per: 'forever',
    points: ['AI money coach (Mentor) with a daily question allowance', 'The 6-stage money journey and a 90-day plan', 'Approved trainings for your stage', `Daily market briefs from ${TEAM.length} agents`, 'Family: ages 11–17 join through a parent'],
    cta: 'Join free',
  },
  {
    id: 'plus', name: 'Plus', who: 'People building savings and first investments', usd: '$9', inr: '₹299', per: 'a month', highlight: true,
    points: ['Everything in Free, with unlimited coach questions (fair use)', 'Full training and AI-clone video library, all stages', 'Money twin: test a decision on a copy of your finances first', 'Paper trading with every model, plus monthly reports', 'Up to 3 family members'],
    cta: 'Founding members get Plus free',
  },
  {
    id: 'pro', name: 'Pro', who: 'Active learners and investors', usd: '$29', inr: '₹999', per: 'a month',
    points: ['Everything in Plus', 'Deep agent reports: Quant, Pivot, Spread, Tide, Spot and Remit', 'Cross-border and NRI money planner (US and India)', 'Live monthly group session with SIXXAB mentors', 'Certificate track through SIXXAB School'],
    cta: 'Join the waitlist',
  },
];

export const B2B: Plan[] = [
  {
    id: 'team', name: 'Team wellness', who: 'Employers and HR', usd: '$6', inr: '₹199', per: 'per employee a month, from 25',
    points: ['The coach, journey and trainings for every employee', 'Private by design: HR sees only anonymous totals', 'US and India payroll, tax and benefit lessons', 'Monthly money-stress pulse for the company'],
    cta: 'Talk to us',
  },
  {
    id: 'cfo', name: 'CFO desk', who: 'Founders, CFOs and finance teams', usd: '$1,500', inr: '₹99,000', per: 'a month, 5 seats', highlight: true,
    points: ['Cash-flow twin of the company: test hiring, pricing and loans first', 'Ledger, Remit and Spot briefs: cash, FX, metals and oil exposure', 'Board-ready monthly finance pack, drafted by agents, checked by you', 'Process robots for reconciliations and reports, through sixxab.ai'],
    cta: 'Book a demo',
  },
  {
    id: 'funds', name: 'Fund and advisor desk', who: 'Funds, family offices and advisors', usd: '$2,500', inr: '₹1,75,000', per: 'a month, 5 seats',
    points: ['Research agents with sources and an audit trail on every answer', 'Basket, Quant, Spread and Tide reports across US, India and global markets', 'White-label client education portal in your brand', 'Guardrail and compliance logs ready for review'],
    cta: 'Book a demo',
  },
  {
    id: 'enterprise', name: 'Enterprise and white-label', who: 'Banks, brokers, fintechs and universities', usd: 'Custom', inr: 'Custom', per: 'annual contract',
    points: ['The full agent platform under your brand', 'Your data stays in your cloud region', 'Custom agents, trainings and guardrails', 'Delivery by the SIXXAB CxO Network'],
    cta: 'Talk to us',
  },
];

/** How SIXXAB Money earns, in plain words, for the landing and pricing pages. */
export const REVENUE = [
  ['People (B2C)', 'Free for everyone, with Plus and Pro subscriptions for more depth. Founding members keep free access for good.'],
  ['Companies (B2B)', 'Per-employee wellness plans and seat-based CFO and fund desks, billed monthly or yearly.'],
  ['Platform and services', 'White-label licences, plus setup and custom agents delivered by the SIXXAB CxO Network.'],
  ['SIXXAB Credits', 'Closed-loop credits members earn by learning and teaching and spend across SIXXAB services. No cash value, not sold, not traded.'],
] as const;
