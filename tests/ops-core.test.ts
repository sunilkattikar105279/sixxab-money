import { describe, expect, it } from 'vitest';
import { latestRuns, noteStatusCounts, type RunRow } from '@/lib/agents/ops-core';

const run = (agent: string, status: RunRow['status'], ran_at: string): RunRow => ({ agent, kind: 'code', status, note: null, ran_at });

describe('owner live status', () => {
  it('keeps only the newest run of each agent and puts problems first', () => {
    const out = latestRuns([run('Tape', 'ok', '3'), run('Geo', 'waiting', '3'), run('Risk', 'error', '3'), run('Tape', 'error', '2')]);
    expect(out.map((r) => `${r.agent}:${r.status}`)).toEqual(['Risk:error', 'Geo:waiting', 'Tape:ok']);
  });
  it('counts notes waiting for a signature', () => {
    expect(noteStatusCounts([{ status: 'compliance_ok' }, { status: 'draft' }, { status: 'published' }])).toEqual({ total: 3, toSign: 1, published: 1 });
    expect(noteStatusCounts([])).toEqual({ total: 0, toSign: 0, published: 0 });
  });
});
