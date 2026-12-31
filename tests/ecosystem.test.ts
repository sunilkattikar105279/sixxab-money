import { describe, expect, it } from 'vitest';
import { ALL_AGENTS, JOBS, STATES, SYSTEMS, agentsIn, describeSystem, sharedAgents, stateCounts } from '@/lib/agents/ecosystem';
import { TEAM } from '@/lib/agents/team';
import { DOMAINS, ROUTER_PROMPT } from '@/lib/agents/domains';
import { DESKS } from '@/lib/desks';
import { AGENTS as FO_AGENTS } from '@/lib/fo-data';
import { handshake, envelope } from '@/lib/agents/handshake';
import { guard } from '@/lib/agents/guardrail';
import { domainFor, namedSystem } from '@/lib/agents/orchestrator';
import { runTool, toolSchemas } from '@/lib/agents/tools';
import { bestRoute } from '@/lib/search';

describe('the three-system agent map', () => {
  it('lists every Money agent exactly once', () => {
    expect(agentsIn('money').map((x) => x.name).sort()).toEqual(TEAM.map((t) => t.name).sort());
  });
  it('gives each agent one job per system, and every system someone who checks', () => {
    for (const s of SYSTEMS) {
      const names = agentsIn(s.id).map((x) => x.name);
      expect(new Set(names).size).toBe(names.length);
      expect(agentsIn(s.id, 'check').length).toBeGreaterThan(0);
    }
    for (const x of ALL_AGENTS) { expect(JOBS.some((j) => j.id === x.job)).toBe(true); expect(STATES[x.state]).toBeTruthy(); }
  });
  it('matches the agents the Algo scan reports on (Macro is listed there but never runs)', () => {
    const algo = new Set(agentsIn('algo').map((x) => x.name));
    for (const n of FO_AGENTS.filter((x) => x !== 'Macro')) expect(algo.has(n)).toBe(true);
  });
  it('matches the Capital research desks', () => {
    const capital = new Set(agentsIn('capital').map((x) => x.name));
    for (const n of DESKS.flatMap((d) => d.agents)) expect(capital.has(n)).toBe(true);
  });
  it('is honest about what is not running', () => {
    expect(agentsIn('capital').some((x) => x.state === 'working')).toBe(false);
    expect(agentsIn('capital').filter((x) => x.state === 'pilot').map((x) => x.name).sort()).toEqual(['Audit', 'Macro', 'Tide']);
    expect(agentsIn('algo').some((x) => x.state === 'working')).toBe(false);
    for (const s of SYSTEMS) expect(stateCounts(s.id).reduce((t, x) => t + x.n, 0)).toBe(agentsIn(s.id).length);
  });
  it('finds agents that work in all three systems', () => {
    expect(sharedAgents().find((x) => x.name === 'Audit')?.systems).toEqual(['money', 'algo', 'capital']);
    expect(sharedAgents().some((x) => x.name === 'Strategist')).toBe(false);
  });
});

describe('asking about Algo and Capital', () => {
  it('routes to a guide agent with only its own system tool', () => {
    expect(DOMAINS.algo.label).toBe('Gate');
    expect(DOMAINS.capital.label).toBe('House');
    expect(DOMAINS.algo.tools).toEqual(['get_algo_system']);
    expect(DOMAINS.capital.tools).toEqual(['get_capital_system']);
    expect(toolSchemas(['get_algo_system', 'get_capital_system'])).toHaveLength(2);
    expect(ROUTER_PROMPT).toContain('algo (');
    expect(ROUTER_PROMPT).toContain('capital (');
  });
  it('allows the orchestrator to ask them, and nobody to place an order', () => {
    expect(handshake(envelope('orchestrator', 'algo', 'answer', {})).accepted).toBe(true);
    expect(handshake(envelope('orchestrator', 'capital', 'answer', {})).accepted).toBe(true);
    expect(handshake(envelope('orchestrator', 'algo', 'order', {})).accepted).toBe(false);
    expect(handshake(envelope('algo', 'markets', 'answer', {})).accepted).toBe(false);
  });
  it('sends a question that names either app straight to its guide', () => {
    expect(namedSystem('What signal is SIXXAB Algo giving on Nifty right now and which strike should I buy?')?.domain).toBe('algo');
    expect(namedSystem('What can SIXXAB Capital show me about my risk?')?.domain).toBe('capital');
    expect(namedSystem('How is SIXXAB Money Algo different from SIXXAB Capital?')).toEqual({ domain: 'algo', also: 'capital' });
    expect(namedSystem('How much working capital does my shop need?')).toBeNull();
    expect(namedSystem('What is algo trading?')).toBeNull();
  });
  it('words the refusal properly in both countries', () => {
    const say = (country: 'US' | 'IN') => guard('You should buy this.', { isMinor: false, country, adviceRegistered: false }).text;
    expect(say('US')).toContain('needs an SEC-registered adviser');
    expect(say('IN')).toContain('needs a SEBI-registered adviser');
  });
  it('sends under-18s to the tutor instead of the trading guide', () => {
    expect(domainFor('algo', true)).toBe('tutor');
    expect(domainFor('algo', false)).toBe('algo');
    expect(domainFor('capital', true)).toBe('capital');
  });
  it('shares public facts only: no signals, scores or profit figures', async () => {
    const out = await runTool('get_algo_system', {}, {});
    expect(out.sources[0].name).toContain('algo.sixxab.com');
    const text = JSON.stringify(out.data);
    expect(text).toContain('Private pilot');
    expect(text).not.toMatch(/₹\s?\d|\blots?\b|\bweights?\b/i);
    expect(describeSystem('algo').every((x) => Object.keys(x).join() === 'agent,role,status')).toBe(true);
  });
  it('blocks an answer that names an option contract to buy or sell', () => {
    const ctx = { isMinor: false, country: 'IN' as const, adviceRegistered: false };
    expect(guard('Buy the Nifty 25300 CE at the open.', ctx).ok).toBe(false);
    expect(guard('Buying a call gives you the right to buy at the strike.', ctx).ok).toBe(true);
  });
  it('takes a search for either system to the map', () => {
    expect(bestRoute('algo')).toBe('/ask#algo');
    expect(bestRoute('sixxab capital')).toBe('/ask#capital');
  });
});
