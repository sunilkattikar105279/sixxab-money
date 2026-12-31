import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header, Footer } from '@/components/Header';
import { allBriefs, briefStory, KIND_LABEL, longDate } from '@/lib/briefs';
import { ldJson } from '@/lib/entity';
import { SITE } from '@/lib/site';

export const revalidate = 600;

type Props = { params: Promise<{ date: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return {};
  const list = (await allBriefs()).filter((b) => b.date === date);
  if (!list.length) return { title: 'Daily brief', robots: { index: false } };
  const lead = list[0];
  return {
    title: `${lead.title.replace(/^(Global|US|India · Asia · Europe) Brief: |^Daily brief: /, '')}: daily brief, ${longDate(date)}`.slice(0, 110),
    description: `${lead.title}. SIXXAB Money's daily market brief for ${longDate(date)}: what moved, why, and the key numbers. Education, not investment advice.`,
    alternates: { canonical: `/brief/${date}` },
    // A brief with no story file is only a title and a reel link: keep it out of search.
    robots: list.some((b) => b.story) ? undefined : { index: false },
    openGraph: lead.thumb ? { images: [{ url: lead.thumb, alt: lead.title }] } : undefined,
  };
}

export default async function Brief({ params }: Props) {
  const { date } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();
  const all = await allBriefs();
  const list = all.filter((b) => b.date === date);
  if (!list.length) notFound();
  const stories = await Promise.all(list.map((b) => (b.story ? briefStory(b.story) : Promise.resolve(null))));
  const dates = [...new Set(all.map((b) => b.date))];
  const i = dates.indexOf(date), newer = dates[i - 1], older = dates[i + 1];
  const url = `${SITE.url}/brief/${date}`;
  const article = ldJson({
    '@type': 'NewsArticle', headline: list[0].title.slice(0, 110), datePublished: date, dateModified: date, url, inLanguage: 'en',
    image: list.map((b) => b.thumb).filter(Boolean),
    author: { '@type': 'Person', '@id': 'https://sunilkattikar.com/#person', name: 'Sunil Kattikar', url: 'https://sunilkattikar.com/' },
    publisher: { '@type': 'Organization', '@id': 'https://money.sixxab.com/#org', name: 'SIXXAB Money', logo: { '@type': 'ImageObject', url: 'https://sixxab.ai/icons/icon-512.png' } },
    articleBody: stories.map((s) => s?.said).filter(Boolean).join(' ') || undefined,
  });
  return (
    <>
      <Header active="Markets" />
      <main className="wrap" id="main" style={{ maxWidth: 860 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: article }} />
        <p className="dim" style={{ margin: '18px 0 0' }}><Link href="/brief">Daily briefs</Link> › {longDate(date)}</p>
        {list.map((b, k) => {
          const s = stories[k];
          return (
            <article key={b.id} style={{ margin: '18px 0 32px' }}>
              <header className="page-head">
                <div className="tag gold">{b.kind ? KIND_LABEL[b.kind] : 'Daily brief'} · {longDate(date)}</div>
                <h1>{b.title}</h1>
                {s?.stage && <p>Market stage now: {s.stage}</p>}
              </header>
              {s?.said && <section className="card" style={{ margin: '14px 0' }}><h2 style={{ fontSize: 18, margin: '0 0 8px' }}>What Sunil says</h2><p style={{ margin: 0, lineHeight: 1.7 }}>{s.said}</p></section>}
              {s && s.cards.length > 0 && (
                <section style={{ margin: '14px 0' }}>
                  <h2 style={{ fontSize: 18, margin: '0 0 8px' }}>The numbers</h2>
                  <div className="grid">
                    {s.cards.map((c) => <div key={c.big} className="card"><div className="tag dim">{c.label}</div><p style={{ fontWeight: 700, margin: '6px 0' }}>{c.big}</p>{c.rows.length > 0 && <ul style={{ margin: 0, paddingLeft: 18 }}>{c.rows.map((r) => <li key={r}>{r}</li>)}</ul>}</div>)}
                  </div>
                </section>
              )}
              <p><a href={b.url} target="_blank" rel="noopener noreferrer">Watch the reel on Instagram</a>{s?.footer ? <span className="dim"> · {s.footer}</span> : null}</p>
            </article>
          );
        })}
        <p className="dim">Education, not investment advice. SIXXAB Money is not a registered investment adviser in the US or India, and it never tells you to buy or sell.</p>
        <nav style={{ display: 'flex', justifyContent: 'space-between', gap: 12, margin: '20px 0 40px' }} aria-label="Other briefs">
          {older ? <Link href={`/brief/${older}`}>← {longDate(older)}</Link> : <span />}
          {newer ? <Link href={`/brief/${newer}`}>{longDate(newer)} →</Link> : <span />}
        </nav>
      </main>
      <Footer note="Daily briefs are education, not investment advice" />
    </>
  );
}
