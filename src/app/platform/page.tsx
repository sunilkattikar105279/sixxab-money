import type { Metadata } from 'next';
import Link from 'next/link';
import { Header, Footer } from '@/components/Header';
import { ShareBar } from '@/components/ShareBar';
import { SocialLinks } from '@/components/SocialLinks';
import { TEAM } from '@/lib/agents/team';
import { DOMAINS } from '@/lib/agents/domains';
import { REVENUE } from '@/lib/plans';
import { AUTONOMY, CONCEPT_NOTE, CREDIT_LOOP, HORIZONS, LAYERS, MODEL, TECH, TRUST, USE_CASES } from '@/lib/platform';
import { SHARE_PAGES } from '@/lib/share';

export const metadata: Metadata = {
  title: 'AI for money: how SIXXAB Money works',
  description: SHARE_PAGES.platform.text,
  alternates: { canonical: '/platform' },
  openGraph: { title: SHARE_PAGES.platform.title, description: SHARE_PAGES.platform.text, url: '/platform' },
  twitter: { card: 'summary_large_image', title: SHARE_PAGES.platform.title, description: SHARE_PAGES.platform.text },
};

const BADGE: Record<string, string> = { Live: 'live', Next: 'next', Concept: 'concept' };

/** Splits a label into short lines so it fits inside an SVG box (SVG text does not wrap). */
function lines(text: string, max = 24, cap = 3): string[] {
  const out: string[] = [];
  let cur = '';
  for (const w of text.split(' ')) {
    if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) out.push(cur);
  if (out.length > cap) { out.length = cap; out[cap - 1] = out[cap - 1].replace(/\s*\S*$/, '') + '…'; }
  return out;
}

function Architecture() {
  const W = 1040, left = 200, gap = 10, H = 74, top = 40;
  const total = top + LAYERS.length * (H + gap) + 20;
  return (
    <svg className="arch" viewBox={`0 0 ${W} ${total}`} role="img" aria-labelledby="arch-t arch-d">
      <title id="arch-t">SIXXAB Money architecture</title>
      <desc id="arch-d">Seven layers from top to bottom: {LAYERS.map((l) => `${l.name} (${l.parts.join(', ')})`).join('; ')}.</desc>
      <text x={left} y={22} className="arch-note" fill="#9fb0c8" fontSize="12">A question travels down the layers; the checked answer travels back up.</text>
      <defs>
        <marker id="arch-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#C9A227" />
        </marker>
      </defs>
      <line x1={W - 18} y1={top + 6} x2={W - 18} y2={total - 26} stroke="#C9A227" strokeWidth="2" markerStart="url(#arch-arrow)" markerEnd="url(#arch-arrow)" />
      {LAYERS.map((l, i) => {
        const y = top + i * (H + gap);
        const trust = l.name.startsWith('Trust');
        const n = l.parts.length;
        const pw = (W - left - 40 - (n - 1) * 8) / n;
        return (
          <g key={l.name}>
            <rect x={0} y={y} width={W - 34} height={H} rx={12} fill={trust ? 'rgba(201,162,39,.16)' : i % 2 ? '#13305a' : '#0f2747'} stroke={trust ? '#C9A227' : 'rgba(201,162,39,.34)'} strokeWidth={trust ? 2 : 1} />
            <text x={16} y={y + 30} fill="#F3EBD8" fontSize="16" fontWeight="700" fontFamily="Playfair Display, Georgia, serif">{l.name}</text>
            {lines(l.role, 26, 2).map((t, k) => <text key={k} x={16} y={y + 50 + k * 14} fill="#9fb0c8" fontSize="11.5">{t}</text>)}
            {l.parts.map((p, j) => {
              const x = left + j * (pw + 8);
              const ls = lines(p, Math.max(14, Math.floor(pw / 6.6)));
              const ty = y + H / 2 - ((ls.length - 1) * 14) / 2 + 4;
              return (
                <g key={p}>
                  <rect x={x} y={y + 9} width={pw} height={H - 18} rx={8} fill="rgba(7,20,38,.55)" stroke="rgba(201,162,39,.28)" />
                  {ls.map((t, k) => <text key={k} x={x + pw / 2} y={ty + k * 14} textAnchor="middle" fill="#F3EBD8" fontSize="11.5">{t}</text>)}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

export default function Platform() {
  const domainCount = Object.keys(DOMAINS).length;
  return (
    <>
      <Header active="Platform" />
      <main className="wrap" id="main">
        <section className="card hero" aria-labelledby="pl-h">
          <div className="hero-copy">
            <div className="lp-kicker">SIXXAB Money · AI for money, finance and funds</div>
            <h1 id="pl-h">Learn money with AI. Practise it safely. <em className="gold" style={{ fontStyle: 'normal' }}>Prove it, and teach it on.</em></h1>
            <p className="muted">SIXXAB Money is a team of {TEAM.length} AI agents and a distributed education model for people, families, companies and funds in the US and India. Every answer comes with its sources, and every agent stops at education: no buy or sell calls, ever.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link className="btn btn-gold" href="/join">Join free</Link>
              <Link className="btn btn-line" href="/pricing">Plans for people and companies</Link>
              <Link className="btn btn-line" href="/agents">Meet the agents</Link>
            </div>
          </div>
          <div className="hero-meter">
            <div className="tag dim">At a glance</div>
            <div className="hub-stats" style={{ marginTop: 10, gridTemplateColumns: '1fr 1fr' }}>
              <div><div className="big">{TEAM.length}</div><div className="dim">AI agents</div></div>
              <div><div className="big">6</div><div className="dim">money stages</div></div>
              <div><div className="big">{USE_CASES.length}</div><div className="dim">business uses</div></div>
              <div><div className="big">2</div><div className="dim">countries: US, India</div></div>
            </div>
          </div>
        </section>

        <section className="lp-section" aria-labelledby="model-h">
          <div className="lp-kicker">The model</div>
          <h2 id="model-h">Distributed money education</h2>
          <p className="lp-lede">One hub of agents and approved trainings, and many spokes: members, families, mentors and workplaces who learn, then teach. Each step earns closed-loop SIXXAB Credits that work across SIXXAB businesses.</p>
          <ol className="loop">
            {MODEL.map((m) => <li key={m.step}><b>{m.step}</b><span>{m.what}</span><span className="dim" style={{ fontSize: 12, marginTop: 'auto' }}>{m.where}</span></li>)}
          </ol>
        </section>

        <section className="lp-section" aria-labelledby="tech-h">
          <div className="lp-kicker">The technology</div>
          <h2 id="tech-h">AI, digital twins, robotics and a verifiable ledger</h2>
          <div className="grid">
            {TECH.map((t) => (
              <article key={t.name} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="hub-head"><h3 style={{ fontSize: 17 }}>{t.name}</h3><span className={`badge ${BADGE[t.now]}`}>{t.now}</span></div>
                <p style={{ margin: 0, fontSize: 13.5 }}>{t.what}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="card lp-section" aria-labelledby="credits-h">
          <div className="lp-kicker">SIXXAB Credits</div>
          <h2 id="credits-h">One credit, earned and spent across SIXXAB</h2>
          <div className="scroll">
            <table>
              <thead><tr><th scope="col">Business</th><th scope="col">Earn credits by</th><th scope="col">Spend credits on</th></tr></thead>
              <tbody>{CREDIT_LOOP.map((c) => <tr key={c.biz}><td><b>{c.biz}</b></td><td>{c.earn}</td><td>{c.spend}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="note">{CONCEPT_NOTE}</p>
        </section>

        <section className="lp-section" aria-labelledby="uc-h">
          <div className="lp-kicker">Use cases</div>
          <h2 id="uc-h">AI for money, in six areas</h2>
          <div className="uc-grid">
            {USE_CASES.map((u) => (
              <article key={u.id} id={u.id} className="card uc">
                <h3>{u.title}</h3>
                <div className="dim" style={{ fontSize: 12.5 }}>{u.who}</div>
                <p style={{ margin: 0 }}><b>The problem:</b> {u.problem}</p>
                <ul>{u.does.map((d) => <li key={d}>{d}</li>)}</ul>
                <div className="agent-chips" aria-label="Agents">{u.agents.map((a) => <span key={a}>{a}</span>)}</div>
                <dl className="uc-meta">
                  <dt>Data</dt><dd>{u.data}</dd>
                  <dt>You get</dt><dd>{u.output}</dd>
                  <dt>Plans</dt><dd>{u.plans}</dd>
                </dl>
              </article>
            ))}
          </div>
          <p className="dim" style={{ margin: 0, fontSize: 12.5 }}>Past patterns and scenarios only: no forecasts, price targets or buy and sell calls. Tax and legal points are general education; check your own case with a qualified professional.</p>
        </section>

        <section className="card lp-section" aria-labelledby="arch-h">
          <div className="lp-kicker">Architecture</div>
          <h2 id="arch-h">How the platform fits together</h2>
          <div className="arch-wrap"><Architecture /></div>
          <div className="layer-list">
            {HORIZONS.map((h) => (
              <article key={h.when} className="card" style={{ background: 'var(--panel2)' }}>
                <h3>{h.when}</h3>
                <ul>{h.items.map((i) => <li key={i}>{i}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>

        <section className="lp-section" aria-labelledby="ag-h">
          <div className="lp-kicker">Agentic AI</div>
          <h2 id="ag-h">{TEAM.length} agents, one orchestrator, clear limits</h2>
          <p className="lp-lede">The orchestrator sends each question to one of {domainCount} domain agents and, when the answer needs facts from another area, consults a second one. Data agents run every night; Mentor, Basis and Twin coach you; Audit checks every answer before you see it.</p>
          <div className="grid">
            {AUTONOMY.map((a) => (
              <article key={a.level} className="card"><div className="tag gold">{a.level} · {a.name}</div><p style={{ margin: '6px 0 0', fontSize: 13.5 }}>{a.what}</p></article>
            ))}
          </div>
          <p style={{ margin: 0 }}><Link href="/agents">See every agent and what it does</Link></p>
        </section>

        <section className="card lp-section" aria-labelledby="bm-h">
          <div className="lp-kicker">Business model</div>
          <h2 id="bm-h">Free for people, paid depth, and desks for companies</h2>
          <div className="grid">{REVENUE.map(([t, d]) => <div key={t}><div className="tag gold">{t}</div><p style={{ margin: '4px 0 0', fontSize: 13.5 }}>{d}</p></div>)}</div>
          <p style={{ margin: 0 }}><Link href="/pricing">See plans and planned prices</Link></p>
        </section>

        <section className="lp-section" aria-labelledby="trust-h">
          <div className="lp-kicker">Trust</div>
          <h2 id="trust-h">Built to teach, not to sell</h2>
          <div className="grid">{TRUST.map(([t, d]) => <article key={t} className="card"><h3 style={{ fontSize: 16 }}>{t}</h3><p style={{ margin: '6px 0 0', fontSize: 13.5 }}>{d}</p></article>)}</div>
        </section>

        <section className="card" aria-labelledby="pl-social-h" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 id="pl-social-h" style={{ fontSize: 20 }}>Start free, and learn with us every day</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <Link className="btn btn-gold" href="/join">Claim a free founding spot</Link>
            <Link className="btn btn-line" href="/pricing#business">Talk to us about your company</Link>
          </div>
          <SocialLinks />
          <ShareBar page="platform" />
        </section>
        <Footer note="SIXXAB Money · AI for money education · Not investment advice" />
      </main>
    </>
  );
}
