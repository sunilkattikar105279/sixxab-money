import { describe, expect, it } from 'vitest';
import { DESKS, complianceCheck, riskCheck, advance, deskHitRate, AI_DISCLOSURE, type Note } from '@/lib/desks';

const draft: Note = {
  desk: 'markets', agent: 'Epoch', subject: 'Nifty 50', title: 'Nifty stays in distribution',
  body: 'Nifty closed at 25,078.65, almost 5% below its January top. Educational, not investment advice.',
  view: 'neutral', inputs: [{ number: 25078.65, source: 'NSE close', asOf: '2026-12-30' }], status: 'draft', aiDisclosure: AI_DISCLOSURE,
};

describe('desks', () => {
  it('six desks keep the 13 existing agents plus Fund and Carry', () => {
    expect(DESKS).toHaveLength(6);
    const agents = DESKS.flatMap((d) => d.agents);
    for (const a of ['Macro', 'Tide', 'Geo', 'Tape', 'Pivot', 'Epoch', 'Quant', 'Moat', 'Delta', 'Mentor', 'Basis', 'Fund', 'Carry']) expect(agents).toContain(a);
  });
});

describe('complianceCheck', () => {
  it('passes a clean, sourced note', () => {
    expect(complianceCheck(draft)).toEqual([]);
  });
  it('blocks return promises and pressure', () => {
    const r = complianceCheck({ ...draft, body: 'Guaranteed gains, buy now! Educational, not investment advice.' });
    expect(r.length).toBeGreaterThanOrEqual(2);
  });
  it('needs sources for numbers, the AI disclosure and the advice line', () => {
    const r = complianceCheck({ ...draft, inputs: [], aiDisclosure: '', body: 'Nifty closed at 25,078.' });
    expect(r).toHaveLength(3);
  });
});

describe('riskCheck', () => {
  it('blocks oversized names and deep drawdowns', () => {
    expect(riskCheck({ singleNameShare: 0.3, drawdownPct: 12 })).toHaveLength(2);
    expect(riskCheck({})).toEqual([]);
  });
});

describe('advance', () => {
  it('walks draft to published only through every step with a human approval', () => {
    let n = draft;
    for (const [to, ctx] of [['risk_ok', {}], ['compliance_ok', {}], ['approved', { approver: 'sunil' }], ['published', {}]] as const) {
      const r = advance(n, to, ctx);
      expect(r.ok).toBe(true);
      n = r.note;
    }
    expect(n.status).toBe('published');
    expect(n.approvedBy).toBe('sunil');
  });
  it('refuses to skip steps or publish without approval', () => {
    expect(advance(draft, 'published').ok).toBe(false);
    const r = advance({ ...draft, status: 'compliance_ok' }, 'approved', {});
    expect(r.reasons).toEqual(['a human analyst must approve']);
  });
});

describe('deskHitRate', () => {
  it('counts only views whose outcome is known', () => {
    expect(deskHitRate([{ desk: 'markets', right: true }, { desk: 'markets', right: false }, { desk: 'markets', right: null }, { desk: 'macro', right: true }], 'markets')).toEqual({ n: 2, hitRate: 0.5 });
  });
});
