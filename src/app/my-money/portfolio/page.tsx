import type { Metadata } from 'next';
import { WholePortfolio } from '@/components/WholePortfolio';

export const metadata: Metadata = { title: 'My whole portfolio', robots: { index: false } };
export const dynamic = 'force-dynamic';

/** Step 1 of SIXXAB Money Institutional: one view of everything a member owns, risk first. */
export default function PortfolioPage() {
  return (
    <main className="wrap" id="main" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="bar">
        <span className="tag gold">Whole portfolio</span>
        <span style={{ flex: '1 1 420px' }}>Everything you own in one place, with a risk check-up before any idea: where your money sits, how sensitive it is to the market, and what past shocks would do to it today. Education, not investment advice.</span>
      </section>
      <WholePortfolio />
    </main>
  );
}
