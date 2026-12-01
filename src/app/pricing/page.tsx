import type { Metadata } from 'next';
import Link from 'next/link';
import { Header, Footer } from '@/components/Header';
import { BusinessForm } from '@/components/BusinessForm';
import { ShareBar } from '@/components/ShareBar';
import { B2B, B2C, FOUNDING_OFFER, REVENUE, type Plan } from '@/lib/plans';
import { SHARE_PAGES } from '@/lib/share';

export const metadata: Metadata = {
  title: 'Plans for people and companies',
  description: SHARE_PAGES.pricing.text,
  alternates: { canonical: '/pricing' },
  openGraph: { title: SHARE_PAGES.pricing.title, description: SHARE_PAGES.pricing.text, url: '/pricing' },
  twitter: { card: 'summary_large_image', title: SHARE_PAGES.pricing.title, description: SHARE_PAGES.pricing.text },
};

function PlanCard({ p, href }: { p: Plan; href: string }) {
  const custom = p.usd === 'Custom';
  return (
    <article className={`card plan${p.highlight ? ' hi' : ''}`}>
      <div className="hub-head"><h3 style={{ fontSize: 19 }}>{p.name}</h3>{p.highlight && <span className="badge next">Most chosen</span>}</div>
      <div className="dim" style={{ fontSize: 12.5 }}>{p.who}</div>
      <div className="plan-price">{custom ? 'Custom' : <>{p.usd} <small>· {p.inr} in India</small></>}</div>
      <div className="dim" style={{ fontSize: 12.5, marginTop: -6 }}>{p.per}</div>
      <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
      <Link className={p.highlight ? 'btn btn-gold' : 'btn btn-line'} href={href} style={{ marginTop: 'auto', justifyContent: 'center' }}>{p.cta}</Link>
    </article>
  );
}

export default function Pricing() {
  return (
    <>
      <Header active="Pricing" />
      <main className="wrap" id="main">
        <section className="lp-section" aria-labelledby="pr-h">
          <div className="lp-kicker">Plans</div>
          <h1 id="pr-h" style={{ fontSize: 'clamp(24px, 3.2vw, 34px)' }}>Free for people. Depth when you want it. Desks for companies.</h1>
          <p className="lp-lede">Joining is free for everyone. The first {FOUNDING_OFFER.spots} founding members keep free access for good and get {FOUNDING_OFFER.plusFreeMonths} months of Plus free when paid plans start.</p>
          <p className="note">Paid plans are not on sale yet. These are planned launch prices, shown so you can see how SIXXAB Money will work. Nothing is charged today.</p>
        </section>

        <section className="lp-section" aria-labelledby="b2c-h">
          <h2 id="b2c-h" style={{ fontSize: 20 }}>For people and families</h2>
          <div className="plan-grid">{B2C.map((p) => <PlanCard key={p.id} p={p} href="/join" />)}</div>
        </section>

        <section className="lp-section" id="business" aria-labelledby="b2b-h">
          <h2 id="b2b-h" style={{ fontSize: 20 }}>For companies, funds and advisors</h2>
          <div className="plan-grid">{B2B.map((p) => <PlanCard key={p.id} p={p} href="#enquiry" />)}</div>
        </section>

        <section className="card lp-section" id="enquiry" aria-labelledby="enq-h">
          <h2 id="enq-h" style={{ fontSize: 20 }}>Talk to us about your company</h2>
          <p className="muted" style={{ margin: 0 }}>Tell us a little about your team. We’ll reply to set up a short call and a pilot.</p>
          <BusinessForm />
        </section>

        <section className="card lp-section" aria-labelledby="how-earn-h">
          <h2 id="how-earn-h">How SIXXAB Money earns</h2>
          <div className="grid">{REVENUE.map(([t, d]) => <div key={t}><div className="tag gold">{t}</div><p style={{ margin: '4px 0 0', fontSize: 13.5 }}>{d}</p></div>)}</div>
          <p className="dim" style={{ margin: 0, fontSize: 12.5 }}>Prices exclude taxes. Every plan is education and tools, not investment advice; SIXXAB Money is not a registered adviser in the US or India. See <Link href="/platform">how the platform works</Link>.</p>
          <ShareBar page="pricing" />
        </section>
        <Footer note="Planned prices · Paid plans not on sale yet · Education, not investment advice" />
      </main>
    </>
  );
}
