import { loadOps } from '@/lib/agents/ops';

const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const show = (n: number | null) => (n == null ? 'Not available' : n.toLocaleString('en-US'));

/** Live status of the three systems. The page renders this for the owner only. */
export async function OwnerOps() {
  const o = await loadOps();
  if (!o) return null;
  const runs = o.algo.runs ?? [];
  const last = runs.reduce((m, r) => (r.ran_at > m ? r.ran_at : m), '');
  const attention = runs.filter((r) => r.status !== 'ok');
  return (
    <section className="card sys360" aria-labelledby="ops-h">
      <h2 id="ops-h">Live status</h2>
      <p className="sys-lede">Only you can see this part.</p>
      <div className="ops">
        <div><h3>Money, last 7 days</h3><dl><dt>Questions answered</dt><dd>{show(o.money.asked)}</dd><dt>Agent calls refused</dt><dd>{show(o.money.refused)}</dd></dl></div>
        <div><h3>Algo</h3><dl><dt>Last run</dt><dd>{last ? `${when(last)} IST` : 'No runs yet'}</dd><dt>Agents reporting OK</dt><dd>{runs.length ? `${runs.length - attention.length} of ${runs.length}` : 'Not available'}</dd><dt>Kill switch</dt><dd>{o.algo.killSwitch == null ? 'Not available' : o.algo.killSwitch ? 'On: trading stopped' : 'Off'}</dd><dt>Signals so far</dt><dd>{show(o.algo.signals)}</dd></dl></div>
        <div><h3>Capital</h3><dl><dt>Research notes</dt><dd>{show(o.capital.notes?.total ?? null)}</dd><dt>Waiting for your sign-off</dt><dd>{show(o.capital.notes?.toSign ?? null)}</dd><dt>Published</dt><dd>{show(o.capital.notes?.published ?? null)}</dd></dl></div>
      </div>
      {attention.length > 0 && (
        <details><summary>{attention.length} Algo {attention.length === 1 ? 'agent needs' : 'agents need'} attention</summary><ul className="ops-list">{attention.map((r) => <li key={r.agent}><b>{r.agent}</b> {r.status === 'error' ? 'Error: ' : ''}{r.note ?? 'No note'}</li>)}</ul></details>
      )}
      <p className="ops-links"><a href="https://algo.sixxab.com/systems">Algo systems</a><a href="https://capital.sixxab.com/systems">Capital systems</a></p>
    </section>
  );
}
