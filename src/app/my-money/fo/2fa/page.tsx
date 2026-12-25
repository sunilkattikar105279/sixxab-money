import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FoTwoFactor } from '@/components/FoTwoFactor';
import { getMember } from '@/lib/member';

export const metadata: Metadata = { title: 'Two-step sign-in · F&O Trader', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function FoTwoFactorPage() {
  const m = await getMember();
  if (m?.member?.role !== 'admin') notFound();
  return (
    <main className="wrap" id="main" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <section className="bar"><span className="tag gold">F&amp;O Trader</span><span>Two-step sign-in protects arming Zerodha, releasing the kill switch and approving trades.</span></section>
      <section className="card"><FoTwoFactor /></section>
    </main>
  );
}
