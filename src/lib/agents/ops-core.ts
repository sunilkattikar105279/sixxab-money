// Pure helpers for the owner's live status, tested in tests/ops-core.test.ts.
export interface RunRow { agent: string; kind: string; status: 'ok' | 'waiting' | 'error'; note: string | null; ran_at: string }

/** The newest run of each agent, problems first. Rows must arrive newest first. */
export function latestRuns(rows: RunRow[]): RunRow[] {
  const seen = new Map<string, RunRow>();
  for (const r of rows) if (!seen.has(r.agent)) seen.set(r.agent, r);
  const rank = { error: 0, waiting: 1, ok: 2 } as const;
  return [...seen.values()].sort((x, y) => rank[x.status] - rank[y.status] || x.agent.localeCompare(y.agent));
}

export interface NoteCounts { total: number; toSign: number; published: number }

export const noteStatusCounts = (rows: { status: string }[]): NoteCounts => ({
  total: rows.length,
  toSign: rows.filter((r) => r.status === 'compliance_ok').length,
  published: rows.filter((r) => r.status === 'published').length,
});
