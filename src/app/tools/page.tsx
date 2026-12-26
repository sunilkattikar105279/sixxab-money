import type { Metadata } from 'next';
import Link from 'next/link';
import { Header, Footer } from '@/components/Header';

export const metadata: Metadata = { title: 'Free money tools', description: 'A growth plan, the real cost of a loan and a scam check for money messages. Free, no sign-up, in English, Hindi and Marathi.', alternates: { canonical: '/tools' } };

const TOOLS = [
  ['/tools/growth-plan', 'Growth plan', 'Where should your next pay go? Five numbers show when you can start growing your money.'],
  ['/tools/loan-cost', 'Real loan cost', 'What a loan costs a year once the fees are counted.'],
  ['/tools/message-check', 'Scam check', 'Paste a loan, bank or insurance message and see its warning signs.'],
  ['/practice/goals', 'Goal planner', 'How much to set aside each month for a home, a course or a trip.'],
  ['/journey', 'Find your money stage', 'Three questions place you on the six stages, with a 12-week track.'],
  ['/practice', 'Practice investing', 'Try a portfolio on paper before any real money. For ages 18 and up.'],
] as const;

export default function Tools() {
  return (
    <>
      <Header active="Tools" />
      <main className="wrap" id="main">
        <header className="page-head"><h1>Free money tools</h1><p>No sign-up. The first three also work in Hindi and Marathi.</p></header>
        <ul className="tool-list">{TOOLS.map(([href, name, what]) => <li key={href}><Link href={href}><b>{name}</b><span>{what}</span></Link></li>)}</ul>
        <Footer note="Free tools from SIXXAB Money and SIXXAB Finserv · Education, not advice" />
      </main>
    </>
  );
}
