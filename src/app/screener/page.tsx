import { Header, Footer } from '@/components/Header';
import { ScreenerView } from '@/components/ScreenerView';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Stock screener: scores for US and India stocks', description: 'Every stock scored 1 to 10 from trend, accumulation, business results and news, for US and Indian markets. Education, not investment advice.', alternates: { canonical: '/screener' } };

export default function Screener() {
  return (
    <>
      <Header active="Screener" />
      <main className="wrap" id="main">
        <section className="bar"><span className="tag teal">Quant · Screener agent</span><span style={{ flex: '1 1 480px' }}>Quant gives every stock a 1–10 score from trend, breaks, accumulation, business results, news and industry strength. Each mode shows setups that meet its rules. Click a row to see why.</span></section>
        <ScreenerView />
        <Footer note="Data: Alpaca (US), Upstox (India), Twelve Data (global), SEC EDGAR (US results), Finnhub (US news)" />
      </main>
    </>
  );
}
