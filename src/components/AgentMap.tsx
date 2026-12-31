import Link from 'next/link';
import { JOBS, LINKS, STATES, SYSTEMS, agentsIn, sharedAgents, stateCounts, type AgentState, type SystemAgent, type SystemId } from '@/lib/agents/ecosystem';

// The 360-degree view of SIXXAB's agents: a ring for the shape of it, a card per system, and one table by job.

const SHORT: Record<SystemId, string> = { money: 'Money', algo: 'Algo', capital: 'Capital' };
const STATUS_LINE: Record<SystemId, string> = { money: 'Open to all', algo: 'Private pilot', capital: 'Research in private pilot' };

/** An arc between two angles (degrees, 0 = top, clockwise). */
function arc(cx: number, cy: number, r: number, from: number, to: number): string {
  const p = (d: number) => { const t = ((d - 90) * Math.PI) / 180; return `${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`; };
  return `M${p(from)} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${p(to)}`;
}

function Ring() {
  const C = 220, R = 158, spots: Record<SystemId, { from: number; to: number; x: number; y: number }> = {
    money: { from: -58, to: 58, x: 220, y: 62 }, algo: { from: 62, to: 178, x: 357, y: 299 }, capital: { from: 182, to: 298, x: 83, y: 299 },
  };
  return (
    <svg className="sys-ring" viewBox="0 0 440 440" role="img" aria-labelledby="ring-t ring-d">
      <title id="ring-t">One place to ask, three agent systems</title>
      <desc id="ring-d">{SYSTEMS.map((s) => `${s.name}: ${agentsIn(s.id).length} agent roles, ${STATUS_LINE[s.id].toLowerCase()}`).join('. ')}. In the middle, one router picks the agent and Audit checks every answer.</desc>
      {SYSTEMS.map((s) => <path key={s.id} className={`ring-${s.id}`} d={arc(C, C, R, spots[s.id].from, spots[s.id].to)} fill="none" strokeWidth={104} />)}
      <circle cx={C} cy={C} r={92} className="ring-check" />
      <circle cx={C} cy={C} r={72} className="ring-mid" />
      <text x={C} y={C - 10} className="ring-ask">Ask</text>
      <text x={C} y={C + 14} className="ring-sub">One router</text>
      <text x={C} y={C + 33} className="ring-sub">Audit checks</text>
      {SYSTEMS.map((s) => (
        <g key={s.id} className="ring-label">
          <text x={spots[s.id].x} y={spots[s.id].y - 8} className="ring-name">{SHORT[s.id]}</text>
          <text x={spots[s.id].x} y={spots[s.id].y + 14}>{agentsIn(s.id).length} roles</text>
        </g>
      ))}
    </svg>
  );
}

const Dot = ({ s }: { s: AgentState }) => <i className={`st st-${s}`} aria-hidden="true" />;

const Chip = ({ x }: { x: SystemAgent }) => (
  <li className="sys-agent"><Dot s={x.state} /><span><b>{x.name}</b><small>{x.role}</small>{x.state !== 'working' && <span className="sr">. {STATES[x.state].label}</span>}</span></li>
);

export function AgentMap() {
  const everywhere = sharedAgents().filter((x) => x.systems.length === SYSTEMS.length).map((x) => x.name);
  return (
    <>
      <section className="card sys360" aria-labelledby="map-h">
        <div className="sys-top">
          <Ring />
          <div className="sys-intro">
            <h2 id="map-h">Three systems, one place to ask</h2>
            <p>Money teaches, Algo trades by fixed rules, and Capital looks after the whole portfolio. In each one, agents do the work and a person has the last word.</p>
            <dl>{LINKS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          </div>
        </div>
      </section>

      <div className="sys-cards">
        {SYSTEMS.map((s) => (
          <section key={s.id} id={s.id} className={`card sys-card sys-${s.id}`} aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`}>{s.name}</h2>
            <p>{s.does}</p>
            <p className="sys-open">{s.open}</p>
            <ul className="sys-counts">{stateCounts(s.id).map((c) => <li key={c.state}><Dot s={c.state} /><b>{c.n}</b> {STATES[c.state].label.toLowerCase()}</li>)}</ul>
            <dl><dt>Last word</dt><dd>{s.lastWord}</dd><dt>Never does</dt><dd>{s.never}</dd></dl>
            {s.href.startsWith('/') ? <Link href={s.href}>{s.cta} →</Link> : <a href={s.href}>{s.cta} →</a>}
          </section>
        ))}
      </div>

      <section className="card sys360" aria-labelledby="jobs-h">
        <h2 id="jobs-h">Who does what in each system</h2>
        <p className="sys-lede">{everywhere.slice(0, -1).join(', ')} and {everywhere.at(-1)} have a role in all three. The same name can have a different job, so each role is listed under the system it belongs to.</p>
        <ul className="sys-key" aria-label="What the marks mean">{(Object.keys(STATES) as AgentState[]).map((k) => <li key={k}><Dot s={k} /><span><b>{STATES[k].label}</b> {STATES[k].means}</span></li>)}</ul>
        <table className="sys-table">
          <thead><tr><th scope="col">Job</th>{SYSTEMS.map((s) => <th key={s.id} scope="col" className={`th-${s.id}`}>{SHORT[s.id]}</th>)}</tr></thead>
          <tbody>
            {JOBS.map((j) => (
              <tr key={j.id}>
                <th scope="row">{j.name}<small>{j.asks}</small></th>
                {SYSTEMS.map((s) => {
                  const xs = agentsIn(s.id, j.id);
                  return <td key={s.id} data-label={SHORT[s.id]}>{xs.length ? <ul>{xs.map((x) => <Chip key={x.name} x={x} />)}</ul> : <span className="dim">Not part of {SHORT[s.id]}</span>}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sys-lede">Algo is a private pilot and a set of tools, not advice. Derivatives trading carries a high risk of loss.</p>
      </section>
    </>
  );
}
