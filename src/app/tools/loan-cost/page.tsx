import type { Metadata } from 'next';
import { Header, Footer } from '@/components/Header';
import { LoanCost } from '@/components/tools/LoanCost';

const title = 'Real loan cost calculator with fees', description = 'See what a loan really costs a year once fees are counted, and compare it with the rate you were told. Free, in English, Hindi and Marathi.';
export const metadata: Metadata = { title: title, description, alternates: { canonical: '/tools/loan-cost' }, openGraph: { title, description, url: '/tools/loan-cost' } };

export default function Page() {
  return (
    <>
      <Header active="Loan cost" />
      <main className="wrap" id="main">
        <LoanCost />
        <Footer note="A SIXXAB Money and SIXXAB Finserv tool · We are not a lender and name no lenders" />
      </main>
    </>
  );
}
