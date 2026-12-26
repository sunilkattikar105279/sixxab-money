import type { Metadata } from 'next';
import { Header, Footer } from '@/components/Header';
import { MessageCheck } from '@/components/tools/MessageCheck';

const title = 'Scam check for loan, bank and insurance messages', description = 'Paste a loan, bank or insurance message and see the warning signs scams share. Free, in English, Hindi and Marathi.';
export const metadata: Metadata = { title: title, description, alternates: { canonical: '/tools/message-check' }, openGraph: { title, description, url: '/tools/message-check' } };

export default function Page() {
  return (
    <>
      <Header active="Message check" />
      <main className="wrap" id="main">
        <MessageCheck />
        <Footer note="A SIXXAB Money and SIXXAB Finserv tool · No checker catches every scam" />
      </main>
    </>
  );
}
