import { Header, Footer } from '@/components/Header';
import { AgentAsk } from '@/components/AgentAsk';
import { STAGES } from '@/lib/sixs';
import { StageIcon } from '@/components/StageIcon';
import Link from 'next/link';
import { loadTrainings } from '@/lib/trainings-server';
import { FORMAT_LABEL } from '@/lib/trainings';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Money lessons for every stage of life', description: 'Short money lessons from your first budget to estate planning, matched to your SIXXAB money stage. Education, not investment advice.', alternates: { canonical: '/learn' } };

export const revalidate = 300;

// Starter curriculum: three lessons per stage. India lessons avoid live stock prices (SEBI 30-day rule for education).
const LESSONS: Record<string, string[]> = {
  startup: ['Needs vs wants', 'Your first savings goal', 'Where money comes from'],
  struggle: ['Build a simple budget', 'Good debt, bad debt', 'Your first bank account'],
  scale: ['Emergency fund: how much?', 'What an index fund is', 'Compounding in plain words'],
  success: ['Savings rate and freedom', 'Insurance basics', 'Taxes: US and India'],
  significance: ['Giving with a plan', 'Mentoring someone with money', 'Protecting wealth'],
  sixxab: ['Estate planning basics', 'Community funds', 'Leading with money'],
};

export default async function Learn() {
  const approved = (await loadTrainings()).list.filter((t) => t.status === 'approved');
  return (
    <>
      <Header active="Learn" />
      <main className="wrap" id="main">
        <section className="bar"><span className="tag teal">Basis · Learning agent</span><span style={{ flex: '1 1 480px' }}>Short lessons matched to your age and stage. Each ends with one question to check you got it.</span></section>
        <section className="grid">
          {STAGES.map((s) => (
            <article key={s.key} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><StageIcon n={s.n} /><div className="tag gold">Stage {s.n} · {s.name}</div></div>
              <ul style={{ margin: 0, paddingLeft: 18 }}>{LESSONS[s.key].map((l) => <li key={l}>{l}</li>)}</ul>
              {approved.some((t) => t.stage === s.n) && (
                <>
                  <div className="tag dim" style={{ marginTop: 4 }}>Member trainings</div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13 }}>{approved.filter((t) => t.stage === s.n).map((t) => <li key={t.id}>{t.title} <span className="dim">· {FORMAT_LABEL[t.format]}</span></li>)}</ul>
                </>
              )}
            </article>
          ))}
        </section>
        <section className="bar"><span style={{ flex: '1 1 420px' }}>Members open the trainings for their stage in their console: lessons, worksheets and AI-clone videos as they are released, each linked to the tools for doing it.</span><Link href="/join" className="btn btn-gold">Join free</Link><Link href="/my-money/trainings" className="btn btn-line">Open my trainings</Link></section>
        <AgentAsk title="Ask the tutor" suggestions={['Explain compounding like I’m 12', 'What is inflation?', 'What is a SIP?']} />
        <Footer note="Lessons are education, not advice · India lessons use no stock price data from the last 30 days" />
      </main>
    </>
  );
}
