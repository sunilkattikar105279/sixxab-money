import type { Metadata } from 'next';
import { Header, Footer } from '@/components/Header';
import { GrowthPlan } from '@/components/tools/GrowthPlan';

const title = 'Free money growth plan: where should your next pay go?', description = 'Put in five numbers and see the order: one month safe, costly debt gone, six months safe, then grow. Free, in English, Hindi and Marathi.';
export const metadata: Metadata = { title: title, description, alternates: { canonical: '/tools/growth-plan' }, openGraph: { title, description, url: '/tools/growth-plan' } };

export default function Page() {
  return (
    <>
      <Header active="Growth plan" />
      <main className="wrap" id="main">
        <GrowthPlan />
        <Footer note="Growth plan · Education, not personal advice" />
      </main>
    </>
  );
}
