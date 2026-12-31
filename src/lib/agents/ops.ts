import { adminClient } from '../supabase/admin';
import { noteStatusCounts, latestRuns, type RunRow } from './ops-core';

/** Owner-only live status across the three systems. Call it only after checking the member's role is admin. */
export async function loadOps(now = new Date()) {
  const db = adminClient();
  if (!db) return null;
  const week = new Date(now.getTime() - 7 * 86_400_000).toISOString();
  const [asked, refused, runs, settings, sent, notes] = await Promise.all([
    db.from('agent_ledger').select('id', { count: 'exact', head: true }).gte('created_at', week),
    db.from('handshake_log').select('id', { count: 'exact', head: true }).eq('accepted', false).gte('created_at', week),
    db.from('fo_agent_runs').select('agent, kind, status, note, ran_at').order('ran_at', { ascending: false }).limit(120),
    db.from('fo_settings').select('kill_switch').eq('id', 1).maybeSingle(),
    db.from('fo_signals').select('id', { count: 'exact', head: true }),
    db.from('research_notes').select('status').limit(1000),
  ]);
  return {
    money: { asked: asked.error ? null : asked.count ?? 0, refused: refused.error ? null : refused.count ?? 0 },
    algo: { runs: runs.error ? null : latestRuns((runs.data ?? []) as RunRow[]), killSwitch: settings.error || !settings.data ? null : !!settings.data.kill_switch, signals: sent.error ? null : sent.count ?? 0 },
    capital: { notes: notes.error ? null : noteStatusCounts((notes.data ?? []) as { status: string }[]) },
  };
}
