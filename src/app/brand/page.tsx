import type { Metadata } from 'next';
import { Header, Footer } from '@/components/Header';
import { SxLogo, SxMark } from '@/components/SxLogo';
import { SOCIAL, taggedUrl } from '@/lib/share';

// Brand kit for SIXXAB Money: logo, colours, type, voice and ready-to-paste social bios. Kept out of search.
export const metadata: Metadata = {
  title: 'Brand kit',
  description: 'SIXXAB Money logo, colours, fonts, voice and social bios.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/brand' },
};

const COLOURS = [
  ['Morning sky', '#F3F7FD', 'Page background'],
  ['White', '#FFFFFF', 'Cards and panels'],
  ['Pale blue', '#E9EFF9', 'Inputs, raised panels'],
  ['Navy ink', '#0B1F44', 'Main text'],
  ['Slate', '#475569', 'Secondary text'],
  ['Money blue', '#1D4ED8', 'Links, active tabs, highlights'],
  ['Sun yellow', '#F5B800', 'Main buttons'],
  ['Gold leaf', '#C9A227', 'The SIXXAB logo'],
  ['Growth green', '#047857', 'Gains, done'],
  ['Alert red', '#B42318', 'Losses, warnings'],
] as const;

const TYPE = [
  ['Manrope', 'Headings', 'var(--head)'],
  ['DM Sans', 'Body text and buttons', 'var(--body)'],
  ['IBM Plex Mono', 'Numbers, tags and data', 'var(--mono)'],
  ['Montserrat', 'The SIXXAB wordmark only', 'Montserrat, var(--body)'],
] as const;

const VOICE_DO = [
  'Plain words a 15-year-old can follow; explain every term once',
  'A source and date with every number',
  'Examples in both dollars and rupees, for the US and India',
  'Calm and steady, even on a bad market day',
  'Both sides, fairly, on policy and politics',
  'Real stories and real numbers; show the work',
];
const VOICE_DONT = [
  'Promise returns, “get rich” or “guaranteed”',
  'Tell anyone to buy or sell, or give price targets',
  'Fear headlines or countdown pressure',
  'Unexplained jargon or acronyms',
  'Stock-photo gloss or filler that sounds machine-written',
  'Share anyone’s personal data or results without consent',
];

const BIOS: { key: string; label: string; limit: string; text: string }[] = [
  { key: 'instagram', label: 'Instagram bio', limit: '150 characters', text: 'AI for your money · US and India\nBudgets, saving, investing basics and markets in plain words\nEducation, not advice\nJoin free below' },
  { key: 'youtube', label: 'YouTube channel description', limit: 'up to 1,000 characters', text: 'SIXXAB Money teaches money with AI, in plain words, for the US and India.\n\nEvery week: short lessons on budgets, debt, saving and investing basics, what moved in the markets and why, and real stories of how people build wealth step by step through six money stages.\n\nEvery number comes with its source. We never tell you to buy or sell anything: this channel is education, not investment advice.\n\nJoin free and get your own AI money coach and 90-day plan:' },
  { key: 'linkedin', label: 'LinkedIn page tagline', limit: '120 characters', text: 'AI agents for personal finance, corporate finance and funds, with education built in. US and India.' },
  { key: 'linkedin', label: 'LinkedIn page about', limit: 'up to 2,000 characters', text: 'SIXXAB Money is AI for money: a team of specialist agents and a distributed education model for people, families, companies and funds in the US and India.\n\nFor people: a free AI money coach, a six-stage money journey, stage trainings and plain-English market briefs.\nFor companies: financial wellness for staff, a CFO desk with a cash-flow twin, and research desks for funds and advisors, with a source and an audit trail on every answer.\n\nPart of the SIXXAB family with SIXXAB School, the SIXXAB CxO Network and sixxab.ai. Education and tools, not investment advice.' },
  { key: 'whatsapp', label: 'WhatsApp channel description', limit: 'up to 500 characters', text: 'One short money lesson a day from SIXXAB Money: budgets, saving, debt, investing basics and the markets in plain words, for the US and India. No tips, no buy or sell calls: education, not investment advice.' },
  { key: 'facebook', label: 'Facebook page intro', limit: '255 characters', text: 'AI for your money. Plain-English money lessons, market briefs and a free AI money coach for the US and India. Education, not investment advice.' },
];

export default function Brand() {
  return (
    <>
      <Header active="" />
      <main className="wrap" id="main">
        <section className="lp-section" aria-labelledby="bk-h">
          <div className="lp-kicker">Brand kit · not listed in search</div>
          <h1 id="bk-h" style={{ fontSize: 30 }}>SIXXAB Money brand</h1>
          <p className="lp-lede">Name: <b>SIXXAB Money</b>. Line: <b>AI for your money</b>. Longer line: <b>Learn money with AI. Practise it safely. Prove it, and teach it on.</b></p>
        </section>

        <section className="card lp-section" aria-labelledby="logo-h">
          <h2 id="logo-h">Logo</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center' }}>
            <div className="inset" style={{ padding: 24 }}><span className="sx-logo"><SxLogo unit="MONEY" height={64} /></span></div>
            <div className="inset" style={{ padding: 24 }}><SxMark height={64} /></div>
            <div className="inset" style={{ padding: 24, background: '#FFFFFF' }}><span className="sx-logo"><SxLogo unit="MONEY" height={48} /></span></div>
          </div>
          <p className="muted" style={{ margin: 0 }}>Use the gold SX mark with the SIXXAB wordmark and the MONEY unit line. Keep clear space the height of the X around it, keep it on light backgrounds where you can, and never stretch, recolour or add effects. The square SX mark is the profile picture on every social channel.</p>
        </section>

        <section className="card lp-section" aria-labelledby="col-h">
          <h2 id="col-h">Colours</h2>
          <div className="swatches">{COLOURS.map(([n, hex, use]) => <div key={hex} className="swatch"><div style={{ background: hex }} /><p><b style={{ color: 'var(--text)' }}>{n}</b><br />{hex}<br /><span className="dim">{use}</span></p></div>)}</div>
        </section>

        <section className="card lp-section" aria-labelledby="type-h">
          <h2 id="type-h">Type</h2>
          <div className="grid">{TYPE.map(([n, use, ff]) => <div key={n} className="inset"><div style={{ fontFamily: ff, fontSize: 22, color: 'var(--text)' }}>{n}</div><div className="dim">{use}</div></div>)}</div>
        </section>

        <section className="card lp-section" aria-labelledby="voice-h">
          <h2 id="voice-h">Voice</h2>
          <div className="grid">
            <div><div className="tag green">We do</div><ul className="hero-points" style={{ marginTop: 6 }}>{VOICE_DO.map((v) => <li key={v}>{v}</li>)}</ul></div>
            <div><div className="tag red">We don’t</div><ul className="hero-points" style={{ marginTop: 6 }}>{VOICE_DONT.map((v) => <li key={v}>{v}</li>)}</ul></div>
          </div>
        </section>

        <section className="card lp-section" aria-labelledby="soc-h">
          <h2 id="soc-h">Social profiles</h2>
          <div className="scroll">
            <table>
              <thead><tr><th scope="col">Channel</th><th scope="col">Name</th><th scope="col">Status</th><th scope="col">Link in bio</th></tr></thead>
              <tbody>
                {SOCIAL.map((s) => (
                  <tr key={s.key}>
                    <td>{s.label}</td><td className="mono">{s.handle}</td>
                    <td>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer"><span className="badge live">Live</span></a> : <span className="badge concept">To create</span>}</td>
                    <td className="mono" style={{ fontSize: 12, wordBreak: 'break-all' }}>{taggedUrl('join', s.key, 'social')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="dim" style={{ margin: 0, fontSize: 12.5 }}>Each link in bio is tagged with its channel, so the growth page shows which channel brings members.</p>
        </section>

        <section className="lp-section" aria-labelledby="bio-h">
          <h2 id="bio-h">Ready-to-paste bios</h2>
          <div className="uc-grid">
            {BIOS.map((b) => (
              <article key={b.label} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="hub-head"><h3 style={{ fontSize: 16 }}>{b.label}</h3><span className="dim" style={{ fontSize: 12 }}>{b.limit}</span></div>
                <pre className="copy-block">{b.text}{b.key === 'youtube' ? `\n${taggedUrl('join', 'youtube', 'social')}` : ''}</pre>
              </article>
            ))}
          </div>
        </section>
        <Footer note="SIXXAB Money brand kit" />
      </main>
    </>
  );
}
