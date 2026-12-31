import type { Metadata } from 'next';
import Link from 'next/link';
import { Header, Footer } from '@/components/Header';
import { DESKS, CONTROLS } from '@/lib/desks';

export const metadata: Metadata = {
  title: 'Research team: six AI desks and a human sign-off',
  description: 'How SIXXAB Money researches markets, companies, funds, rates and personal finance: six AI desks, a CIO agent, risk and compliance checks, and a human analyst who approves every view.',
  alternates: { canonical: '/research' },
};

export default function Research() {
  return (
    <>
      <Header active="" />
      <main className="wrap" id="main" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span className="tag gold">The 360-degree research team</span>
          <h1 style={{ fontSize: 28 }}>Six AI desks research. A human analyst signs off.</h1>
          <p className="muted" style={{ margin: 0 }}>Our AI agents read data, filings and news, and draft every view with its sources. A risk check and a compliance check can stop any view, and a person approves it before anyone sees it. Every view is scored later against what actually happened.</p>
        </section>

        <section className="grid">
          {DESKS.map((d) => (
            <div key={d.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <h2>{d.name}</h2>
              <div className="teal" style={{ fontSize: 13 }}>{d.agents.join(', ')}</div>
              <p className="muted" style={{ margin: 0 }}>{d.covers}</p>
              <div className="dim" style={{ fontSize: 12 }}>{d.cadence} · scored on {d.scoredOn.toLowerCase()}</div>
            </div>
          ))}
        </section>

        <section className="card">
          <h2>Before anything is published</h2>
          <ol style={{ margin: '8px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {CONTROLS.map((c) => <li key={c.step}><b>{c.step}:</b> <span className="muted">{c.role}</span></li>)}
          </ol>
        </section>

        <section className="card">
          <p className="muted" style={{ margin: 0 }}>Today the team&apos;s public work is the daily <Link href="/history">Global Brief</Link>, the <Link href="/screener">screener</Link> and <Link href="/levels">levels</Link>. Members can see their <Link href="/my-money/portfolio">whole portfolio and risk check-up</Link>. Personal research recommendations start once SIXXAB Money is registered with SEBI as a research analyst. AI tools assist our research; all content is educational, not investment advice.</p>
        </section>
      </main>
      <div className="wrap"><Footer note="Education, not investment advice" /></div>
    </>
  );
}
