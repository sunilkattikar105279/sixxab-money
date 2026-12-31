// The SIXXAB Money agent team: one orchestrator routes each request to specialist agents named in financial terms.
// Display names live here so pages, the coach and the daily brief all use the same words.

export type AgentKey = 'quant' | 'sigma' | 'pulse' | 'spread' | 'epoch' | 'delta' | 'pivot' | 'moat' | 'tape' | 'macro' | 'geo' | 'mentor' | 'basis' | 'audit' | 'tide' | 'ledger' | 'basket' | 'remit' | 'spot' | 'twin' | 'gate' | 'house';

export interface Agent { key: AgentKey; name: string; role: string; term: string; does: string; href: string | null }

export const POWERED_BY = 'powered by SIXXAB Money';

export const TEAM: Agent[] = [
  { key: 'quant', name: 'Quant', role: 'Screener', term: 'A quantitative analyst who scores markets with rules and data', does: 'Scores every stock 1–10 from trend, breaks, accumulation, business results, news, industry and market regime, and builds setups.', href: '/screener' },
  { key: 'sigma', name: 'Sigma', role: 'Risk meter', term: 'σ, the symbol for volatility', does: 'Reads VIX and India VIX with index volume, sets the market regime and the position-size rule.', href: '/markets#risk' },
  { key: 'pulse', name: 'Pulse', role: 'Market sentiment', term: 'The heartbeat of the market: fear or greed', does: 'Builds SIXXAB Sentiment, one 0 to 100 fear-and-greed score for the US, India and world markets, from volatility, trend, breadth, credit, the dollar, the rupee and gold. Shows where money is moving between markets and how closely they move together.', href: '/sentiment' },
  { key: 'spread', name: 'Spread', role: 'Credit & profits', term: 'The spread: the extra yield a company pays over the government to borrow', does: 'Follows the corporate bond yield curve, credit spreads from AAA to CCC and corporate profits, checks whether bond and stock investors agree, and maps today’s credit backdrop into scenarios with signposts.', href: '/credit' },
  { key: 'delta', name: 'Delta', role: 'Sector rotation', term: 'Rate of change', does: 'Tracks which sectors are leading, improving, weakening or lagging against the index, with Wyckoff and Elliott phases.', href: '/sectors' },
  { key: 'pivot', name: 'Pivot', role: 'Levels and cycles', term: 'The price levels where trends turn', does: 'Finds break levels, supply and demand zones, the Wyckoff cycle and the Elliott wave count, with the price that cancels it.', href: '/levels' },
  { key: 'moat', name: 'Moat', role: 'Business strength', term: 'A durable business advantage', does: 'Reads the latest annual filings from SEC EDGAR: revenue growth, margins, cash flow and debt.', href: null },
  { key: 'tape', name: 'Tape', role: 'Markets', term: 'Reading the tape: following market action', does: 'Explains what moved and why across US, India and global markets, and writes the daily brief.', href: '/markets' },
  { key: 'macro', name: 'Macro', role: 'Economy', term: 'The big-picture economy', does: 'Covers the Fed, RBI, inflation, jobs, GDP, rates and currencies, and what they mean for your money.', href: '/economy' },
  { key: 'geo', name: 'Geo', role: 'World and policy', term: 'Geopolitical risk', does: 'Trade, tariffs, sanctions, elections and regulation: the facts, each side’s case, and what it means for your money.', href: '/world' },
  { key: 'epoch', name: 'Epoch', role: 'Money history', term: 'An era: a period that shapes everything after it', does: 'Tracks 500 years of empires, money and cycles: how wealth is created, why leaders rise and fall, the mistakes that repeat, and what the data says about the next 200 years and your family’s legacy.', href: '/history' },
  { key: 'tide', name: 'Tide', role: 'Liquidity & M2', term: 'A rising tide lifts all boats: the flow of money through the economy', does: 'Tracks US M2 money supply, real M2 and Fed net liquidity in one Tide score, flags each new M2 release, and explains what the money tide means for stocks, inflation, loans, your cash and India.', href: '/liquidity' },
  { key: 'ledger', name: 'Ledger', role: 'Corporate finance', term: 'The book where every business transaction is recorded', does: 'Helps founders and CFOs with cash flow, working capital, pricing and borrowing costs: works from the company’s own figures, shows the arithmetic and lays out options as scenarios for a person to decide.', href: '/platform#corporate' },
  { key: 'basket', name: 'Basket', role: 'Funds', term: 'A basket of investments bought together: a fund', does: 'Explains mutual funds, ETFs, index funds and SIPs in plain words: fees, overlap between funds, what each holds and how funds are regulated in the US and India. Never picks a fund for you.', href: '/platform#funds' },
  { key: 'remit', name: 'Remit', role: 'Cross-border money', term: 'To remit: to send money across borders', does: 'Explains moving money between the US, India and other countries: the USD/INR rate and the real cost of a transfer, NRE, NRO and FCNR accounts, LRS and FEMA basics, and tax awareness for a move.', href: '/platform#cross-border' },
  { key: 'spot', name: 'Spot', role: 'Metals and energy', term: 'The spot price: the price for delivery today', does: 'Covers gold, silver, copper, crude oil and gas: how they have behaved with rates, the dollar and crises, ways to hold gold in India and the US, and what fuel prices mean for budgets, margins and the rupee.', href: '/platform#metals' },
  { key: 'twin', name: 'Twin', role: 'Money twin', term: 'A digital twin: a working copy used to test a change first', does: 'Builds a what-if copy of your own numbers, or your company’s, and changes one thing at a time (pay the card first or invest, rent or buy, hire or wait) with every assumption shown.', href: '/platform#personal' },
  { key: 'gate', name: 'Gate', role: 'Algo guide', term: 'A gate: a rule a trade must pass before anything happens', does: 'Explains how SIXXAB Money Algo works: its rules, loss limits, paper testing and which of its agents are running. Never shares a trade or a signal.', href: '/ask#algo' },
  { key: 'house', name: 'House', role: 'Capital guide', term: 'The house view: what a research team agrees after debate', does: 'Explains how SIXXAB Capital works: the whole-portfolio risk check, the six research desks and the sign-off every note needs.', href: '/ask#capital' },
  { key: 'mentor', name: 'Mentor', role: 'Money coach', term: 'Your guide through the six stages', does: 'Guides you through the SIXXAB stages with a 90-day plan and monthly check-ins.', href: '/ask' },
  { key: 'basis', name: 'Basis', role: 'Learning', term: 'The foundation (and cost basis, basis points)', does: 'Teaches money basics at your age and stage, with a 12-week track per stage.', href: '/learn' },
  { key: 'audit', name: 'Audit', role: 'Guardrails', term: 'Independent checking', does: 'Checks every answer before you see it: sources cited, both sides on politics, no buy or sell calls.', href: null },
];

export const agent = (k: AgentKey) => TEAM.find((a) => a.key === k)!;
/** "Quant · Screener" */
export const tagOf = (k: AgentKey) => `${agent(k).name} · ${agent(k).role}`;
