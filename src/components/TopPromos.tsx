import Link from 'next/link';
import { getSentiment } from '@/lib/data/regime';
import { Dial, MOOD_COL } from '@/components/SentimentGauge';
import { getRotation } from '@/lib/data/rotation';
import { PROMOS, type Video, type Promo } from '@/lib/media';

function Card({ tag, title, points, children, actions, video }: { tag: string; title: string; points: string[]; children?: React.ReactNode; actions: React.ReactNode; video?: Promo }) {
  return (
    <article className="card promo-card">
      <div className="tag teal promo-tag">{tag}</div>
      <h2 className="promo-title">{title}</h2>
      <ul className="hero-points" style={{ fontSize: 14 }}>{points.map((p) => <li key={p}>{p}</li>)}</ul>
      <div className="promo-body">
        {video && <video className="promo-video" src={video.url} poster={video.poster} controls autoPlay muted loop playsInline preload="metadata" aria-label={video.title} />}
        {children && <div className="promo-preview">{children}</div>}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 'auto' }}>{actions}</div>
    </article>
  );
}

/** What the market agents do: Quant screener, Delta sector moves, Pulse sentiment. */
export async function MarketPromos() {
  const [rot, mood] = await Promise.all([getRotation('US'), getSentiment()]);
  const promo = (id: Promo['id']) => PROMOS.find((p) => p.id === id);
  const leaders = (rot?.sectors ?? []).filter((s) => s.quadrant === 'leading').slice(0, 2);
  const improving = (rot?.sectors ?? []).filter((s) => s.quadrant === 'improving').slice(0, 1);

  return (
    <section className="promo-grid promo-top" aria-label="Market agents">
      <Card tag="Quant · Screener" title="Stocks worth a closer look"
        points={['Scores US and India stocks every night', 'Plain-English reasons, with sources', 'Earnings and insider-trade alerts']}
        actions={<Link href="/screener" className="btn">Open the screener</Link>} video={promo('quant')}>
        <div className="mini-rows">{['Trend', 'Business strength', 'Market regime'].map((f, i) => <div key={f}><span>{f}</span><span className="bar-mini"><span style={{ width: `${[78, 64, 46][i]}%` }} /></span></div>)}</div>
      </Card>
      <Card tag="Delta · Money-move manager" title="Where the money is moving"
        points={['11 US and 10 Nifty sectors vs the index', 'Leading, improving or lagging', 'Market cycle: Wyckoff and Elliott']}
        actions={<Link href="/sectors" className="btn">See sector rotation</Link>} video={promo('delta')}>
        <div className="mini-rows">{rot ? <>
          <div className="dim" style={{ fontSize: 11 }}>US cycle: {rot.indexPhase}</div>
          {leaders.map((s) => <div key={s.key}><span>{s.name}</span><span className="green mono">Leading</span></div>)}
          {improving.map((s) => <div key={s.key}><span>{s.name}</span><span className="mono" style={{ color: 'var(--teal)' }}>Improving</span></div>)}
        </> : <div className="dim">Sector read appears after tonight’s update.</div>}</div>
      </Card>
      <Card tag="Pulse · Market sentiment" title="Fear or greed, in one number"
        points={['One score for the US, India and the world', 'Where money is moving between markets', 'Volatility, trend, breadth, credit, gold']}
        actions={<Link href="/sentiment" className="btn">Check the market mood</Link>} video={promo('pulse')}>
        {mood ? <div style={{ textAlign: 'center' }}>
          <Dial score={mood.score} size={170} label="SIXXAB Sentiment" />
          <div style={{ color: MOOD_COL[mood.mood], fontWeight: 800, textTransform: 'uppercase', fontSize: 13, letterSpacing: 1 }}>{mood.mood}</div>
          <div className="mini-rows" style={{ marginTop: 6 }}>{mood.regions.map((r) => <div key={r.region}><span>{r.name}</span><span className="mono" style={{ color: MOOD_COL[r.mood] }}>{r.score}</span></div>)}</div>
        </div> : <div className="dim">The first sentiment read appears after tonight’s update.</div>}
      </Card>
    </section>
  );
}

/** The latest daily brief: the clone cover, the headline and a link to the reel (no embed). */
export function BriefMini({ brief, thumb }: { brief?: Video; thumb?: string | null }) {
  if (!brief) return null;
  return (
    <a href={brief.url} target="_blank" rel="noopener noreferrer" className="card brief-mini" aria-label={`Watch the latest daily brief: ${brief.title}`}>
      <div className="brief-thumb" aria-hidden="true" style={thumb ? { backgroundImage: `url(${thumb})` } : undefined}><span className="play">▶</span><span className="thumb-tag">DAILY BRIEF</span></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
        <div className="tag teal">Latest daily brief · {fmtDay(brief.date)}</div>
        <div style={{ font: '700 18px var(--head)', color: 'var(--text)' }}>{brief.title.replace(/^Daily brief:\s*/, '')}</div>
        <div className="muted" style={{ fontSize: 13 }}>About 1 minute · US and India close, risk meter, levels</div>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--teal)' }}>Watch on Instagram →</div>
      </div>
    </a>
  );
}

export const fmtDay = (d: string) => (d ? new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z')) : '—');
