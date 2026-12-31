import type { Metadata } from 'next';
import Link from 'next/link';
import { Header, Footer } from '@/components/Header';
import { allBriefs, KIND_LABEL, longDate } from '@/lib/briefs';

export const metadata: Metadata = {
  title: 'Daily market briefs: US, India and the world',
  description: 'Every SIXXAB Money daily brief on its own dated page: what moved in US and Indian markets, why, and the key numbers. Education, not investment advice.',
  alternates: { canonical: '/brief' },
};

export const revalidate = 600;

export default async function Briefs() {
  const list = await allBriefs();
  const dates = [...new Set(list.map((b) => b.date))];
  return (
    <>
      <Header active="Markets" />
      <main className="wrap" id="main">
        <header className="page-head"><h1>Daily market briefs</h1><p>What moved in US and Indian markets, why, and the key numbers, one dated page a day.</p></header>
        {dates.length === 0 && <p className="card">The briefs could not be loaded just now. Please try again in a few minutes.</p>}
        <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 32px', display: 'grid', gap: 10 }}>
          {dates.map((d) => (
            <li key={d} className="card">
              <Link href={`/brief/${d}`} style={{ fontWeight: 700 }}>{longDate(d)}</Link>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                {list.filter((b) => b.date === d).map((b) => <li key={b.id}>{b.title}{b.kind ? <span className="dim"> · {KIND_LABEL[b.kind]}</span> : null}</li>)}
              </ul>
            </li>
          ))}
        </ul>
      </main>
      <Footer note="Daily briefs are education, not investment advice" />
    </>
  );
}
