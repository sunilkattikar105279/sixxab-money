import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Header, Footer } from '@/components/Header';
import { GrowthPlan } from '@/components/tools/GrowthPlan';
import { JoinButton } from '@/components/JoinButton';
import { JoinForm } from '@/components/JoinForm';
import { StageIcon } from '@/components/StageIcon';
import { BriefMini } from '@/components/TopPromos';
import { PROMOS, briefThumb, videos } from '@/lib/media';
import { getMember } from '@/lib/member';
import { loanCost } from '@/lib/money-check';
import { STAGES, stageOf } from '@/lib/sixs';
import { ldJson } from '@/lib/entity';
import { MONEY_CLEAN_HTML } from './moneyClean';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export const revalidate = 300;

const STAGE_LINE = ['Track it for 30 days', 'Live on a budget', 'Clear debt, build six months', 'Save a fifth of what you earn', 'Give with a plan', 'Pass it on'];
const ASK = ['How do I start an emergency fund?', 'Should I pay the card first or save?', 'What is an index fund?'];
const FAQ = [
  ['Is it really free?', 'Yes. Joining is free for everyone, and the first 100 founding members keep free access for good. Paid plans with more depth come later.'],
  ['Will you tell me what to buy?', 'No. SIXXAB Money teaches and shows its sources. It is not a registered adviser in the US or India, and it never tells you to buy or sell.'],
  ['What happens to my data?', 'It stays private. We never sell it and there are no ads. What you type in the free tools is not sent to us at all.'],
  ['Who can join?', 'Adults in the US and India, and ages 11 to 17 through a parent.'],
] as const;
// The FAQ on the clean landing page that signed-out visitors see (S's Dec 31 standard: simple, clean, teal).
const CLEAN_FAQ = [
  ['Is SIXXAB Money free?', 'Yes. Joining is free for everyone. Paid plans come later, and founding members get 12 months of Plus free.'],
  ['Is this investment advice?', 'No. SIXXAB Money is education only, not investment advice.'],
  ['Who is it for?', 'Anyone in India or the US who wants a plan for their next pay, their loans and their savings.'],
  ['Do I need to link my bank?', 'No. You put in your own numbers.'],
] as const;

export default async function Home({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  if (m) redirect(`/markets?m=${m === 'IN' || m === 'GLOBAL' ? m : 'US'}`); // old links to a market's dashboard
  const me = await getMember();
  if (!me?.member) {
    // Signed-out visitors get the clean landing page; every tool stays one click away in its header and cards.
    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ '@type': 'FAQPage', mainEntity: CLEAN_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) }} />
        <div dangerouslySetInnerHTML={{ __html: MONEY_CLEAN_HTML }} />
      </>
    );
  }
  const [brief] = await videos({ topic: 'daily-brief', limit: 1 });
  const thumb = brief ? await briefThumb(brief.id) : null;
  const member = me?.member ?? null, coach = PROMOS.find((p) => p.id === 'coach');
  const flat = loanCost({ amount: 100000, pay: 5000, months: 24, fees: 3000 });
  return (
    <>
      <Header active="Home" />
      <main id="main" className="home">
        <section className="home-hero">
          <div className="wrap home-hero-in">
            <div className="home-copy">
              <h1>Spend smarter.<br /> Save more. <span>One free money coach.</span></h1>
              {member ? (
                <><p>Welcome back{member.name ? `, ${member.name.split(' ')[0]}` : ''}. You are at stage {member.stage}, {stageOf(member.stage).name}.</p>
                  <div className="home-cta"><Link href="/my-money/journey" className="btn btn-gold">Continue my journey</Link><Link href="/ask" className="btn btn-clear">Ask the coach</Link></div></>
              ) : (
                <><p>Start with your next pay. Put in your numbers and see what to do first. Join when you want a coach to keep you on track.</p>
                  <div className="home-cta"><JoinButton label="Join free" /><Link href="/tools" className="btn btn-clear">See all free tools</Link></div></>
              )}
              <p className="home-small">Education only, not investment advice.</p>
            </div>
            <GrowthPlan hero />
          </div>
        </section>

        <section className="wrap home-tools" aria-label="Free loan and scam checks">
          <Link href="/tools/loan-cost" className="home-tool loan">
            <h2>Told 10%. Really {'error' in flat ? '21' : Math.round(flat.apr)}%.</h2>
            <p>That is a ₹1,00,000 loan at “10% flat” with a ₹3,000 fee. Check what yours costs.</p>
            <span className="home-go">Check my loan</span>
          </Link>
          <Link href="/tools/message-check" className="home-tool scam">
            <h2>Got a strange money message?</h2>
            <p className="bubble">Loan approved! <mark>Pay processing fee</mark> ₹2,499 <mark>within 2 hours</mark>. <mark>Send OTP</mark> to confirm.</p>
            <span className="home-go">Check it before you reply</span>
          </Link>
        </section>

        <section className="wrap home-stages" aria-labelledby="stages-h">
          <h2 id="stages-h">Six stages, one step at a time</h2>
          <p>You move up by habits and savings, not by age.</p>
          <ol>{STAGES.map((s, i) => <li key={s.key}><StageIcon n={s.n} size={40} /><b>{s.name}</b><span>{STAGE_LINE[i]}</span></li>)}</ol>
          <Link href="/journey" className="btn btn-line">Find my stage in 3 questions</Link>
        </section>

        <section className="home-coach">
          <div className="wrap home-coach-in">
            {coach && <video src={coach.url} poster={coach.poster} controls playsInline preload="none" aria-label={coach.title} />}
            <div>
              <h2>Ask a money question</h2>
              <p>Get a plain answer with its sources. No question is too small.</p>
              <form action="/ask"><label className="sr" htmlFor="home-q">Your money question</label><input id="home-q" name="q" type="text" required placeholder="How much should I save each month?" /><button className="btn btn-gold" type="submit">Ask</button></form>
              <ul>{ASK.map((q) => <li key={q}><Link href={`/ask?q=${encodeURIComponent(q)}`}>{q}</Link></li>)}</ul>
            </div>
          </div>
        </section>

        <section className="wrap home-today">
          <div><h2>One minute on what moved</h2><p>A short brief each market day, in plain English. Charts, sectors and the economy are under Markets.</p><Link href="/markets" className="btn btn-line">Open Markets</Link></div>
          <BriefMini brief={brief} thumb={thumb} />
        </section>

        <section className="wrap home-end">
          <div className="home-faq"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) }} /><h2>Before you join</h2>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          {!member && <div className="card home-join"><h2>Join free</h2><JoinForm cta="Join free" /></div>}
        </section>
        <div className="wrap"><Footer note="SIXXAB Money · Education, not investment advice" /></div>
      </main>
    </>
  );
}
