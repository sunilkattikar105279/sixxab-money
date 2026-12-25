import type { Metadata } from 'next';
import Link from 'next/link';
import { Header, Footer } from '@/components/Header';
import { JoinForm } from '@/components/JoinForm';
import { ShareBar } from '@/components/ShareBar';
import { SocialLinks } from '@/components/SocialLinks';
import { foundingStats } from '@/lib/growth-server';
import { FOUNDING_OFFER } from '@/lib/plans';
import { TEAM } from '@/lib/agents/team';
import { SHARE_PAGES } from '@/lib/share';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Join free: founding members',
  description: SHARE_PAGES.join.text,
  alternates: { canonical: '/join' },
  openGraph: { title: SHARE_PAGES.join.title, description: SHARE_PAGES.join.text, url: '/join' },
  twitter: { card: 'summary_large_image', title: SHARE_PAGES.join.title, description: SHARE_PAGES.join.text },
};

const GETS = [
  ['Free for good', 'No card, no trial clock. Founding retail members keep free access for good.'],
  ['Founding number', 'Your founding member number and badge, #1 to #100, shown in your console.'],
  [`${FOUNDING_OFFER.plusFreeMonths} months of Plus`, `When paid plans start, founding members get ${FOUNDING_OFFER.plusFreeMonths} months of Plus free: unlimited coach, the full video library and the money twin.`],
  ['Trainings for your stage', 'Short lessons and videos matched to your money stage, approved by SIXXAB before you see them.'],
] as const;

const STEPS = [
  ['Enter your email', 'No password. We save your spot straight away.'],
  ['Open the email', 'Tap the link, or type the 6-digit code on any device.'],
  ['One-minute setup', 'Pick your goal and answer 5 quick questions: we place you on your money stage.'],
] as const;

const FAQ = [
  ['Is it really free?', `Yes. Joining is free for everyone, and the first ${FOUNDING_OFFER.spots} founding members keep free access for good. Paid plans for extra depth come later; see the plans page.`],
  ['Is this investment advice?', 'No. SIXXAB Money teaches and shows scenarios with sources. It never tells you to buy or sell anything, and it is not a registered adviser in the US or India.'],
  ['Who is it for?', 'Adults in the US and India, and ages 11–17 through a parent, with savings and learning only for under-18s.'],
  ['What happens to my data?', 'It stays private. We never sell it and there are no ads. You can ask us to delete it at any time.'],
] as const;

export default async function Join() {
  const stats = await foundingStats();
  const left = stats?.left ?? FOUNDING_OFFER.spots;
  const taken = FOUNDING_OFFER.spots - left;
  return (
    <>
      <Header active="" />
      <main className="wrap" id="main">
        <section className="card hero" aria-labelledby="join-h">
          <div className="hero-copy">
            <div className="tag gold">{left > 0 ? `Founding offer · ${left} of ${FOUNDING_OFFER.spots} free spots left` : 'Free to join'}</div>
            <h1 id="join-h">AI for your money. <em className="gold" style={{ fontStyle: 'normal' }}>Free to join.</em></h1>
            <p className="muted">An AI money coach, a 6-stage money journey, trainings for your stage and plain-English market briefs from {TEAM.length} agents, for the US and India.</p>
            <ul className="hero-points">
              <li>Ask anything about money and get an answer with its sources</li>
              <li>A 90-day plan built around your goal, checked in monthly</li>
              <li>Practice investing on paper before any real money (18+)</li>
            </ul>
            {left > 0 && (
              <div aria-label={`${taken} of ${FOUNDING_OFFER.spots} founding spots taken`} style={{ maxWidth: 360 }}>
                <div className="prog"><div style={{ width: `${Math.max(3, taken)}%`, background: 'var(--gold)' }} /></div>
                <div className="dim" style={{ fontSize: 12, marginTop: 4 }}>{taken} founding members have joined</div>
              </div>
            )}
          </div>
          <div className="hero-meter" style={{ flex: '1 1 340px' }}>
            <h2 style={{ marginBottom: 10 }}>Claim your free spot</h2>
            <JoinForm />
          </div>
        </section>

        <section aria-labelledby="gets-h">
          <h2 id="gets-h" style={{ margin: '4px 0 10px', fontSize: 20 }}>What founding members get</h2>
          <div className="grid">{GETS.map(([t, d]) => <article key={t} className="card"><div className="tag gold">{t}</div><p style={{ margin: '6px 0 0' }}>{d}</p></article>)}</div>
        </section>

        <section className="card" aria-labelledby="how-h">
          <h2 id="how-h" style={{ marginBottom: 10 }}>How joining works</h2>
          <ol className="ladder">{STEPS.map(([t, d], i) => <li key={t} className="now"><span className="ladder-n">{i + 1}</span><span><b>{t}.</b> {d}</span></li>)}</ol>
        </section>

        <section className="card" aria-labelledby="social-h" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 id="social-h">Learn with us every day</h2>
          <p className="muted" style={{ margin: 0 }}>Short money lessons, market briefs and stories, on the channels you already use.</p>
          <SocialLinks />
          <ShareBar page="join" label="Invite a friend: share this offer" />
        </section>

        <section className="card" aria-labelledby="faq-h">
          <h2 id="faq-h" style={{ marginBottom: 6 }}>Questions</h2>
          {FAQ.map(([q, a]) => <details key={q} style={{ borderTop: '1px solid var(--line)', padding: '10px 0' }}><summary style={{ cursor: 'pointer', fontWeight: 600, minHeight: 28 }}>{q}</summary><p className="muted" style={{ margin: '6px 0 0' }}>{a}</p></details>)}
          <p style={{ margin: '10px 0 0' }}>Want the bigger picture? <Link href="/platform">See how SIXXAB Money works</Link> or <Link href="/pricing">compare plans for people and companies</Link>.</p>
        </section>
        <Footer note="Free founding offer for retail members · Education, not investment advice" />
      </main>
    </>
  );
}
