import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header, Footer } from '@/components/Header';
import { FoButton } from '@/components/FoActions';
import { getMember } from '@/lib/member';
import { loadFo, inr, istTime, rOf, contractName, type FoAccountRow } from '@/lib/fo-data';
import { COMBINED, TRADE_CAPS } from '@/lib/fo';

export const metadata: Metadata = { title: 'F&O Trader · Admin console', robots: { index: false } };
export const dynamic = 'force-dynamic';

const NAME = { groww: 'Groww', kite: 'Zerodha' } as const;

function Meter({ label, used, max }: { label: string; used: number; max: number }) {
  const pct = Math.min(100, max ? (used / max) * 100 : 0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14 }}><span>{label}</span><b>{inr(used)} of {inr(max)}</b></div>
      <div className="prog" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={used}><div style={{ width: `${pct}%`, background: pct >= 75 ? 'var(--red)' : 'var(--teal)' }} /></div>
    </div>
  );
}

export default async function FoAdmin() {
  const m = await getMember();
  if (m?.member?.role !== 'admin') notFound();
  const d = await loadFo();

  return (
    <>
      <Header active="" />
      <main className="wrap" id="main" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="bar">
          <span className="tag gold">Owner · F&amp;O Trader</span>
          <span style={{ flex: '1 1 420px' }}>Nifty and top-10 stock options, Groww ₹2,00,000 manual and Zerodha ₹1,00,000 automatic. Only you can see this page. <Link href="/my-money/fo">Trader view</Link> · <Link href="/my-money/fo/2fa">Two-step sign-in</Link></span>
        </section>

        {!d && <section className="card"><p className="muted" style={{ margin: 0 }}>Supabase isn’t configured here, so there is nothing to show.</p></section>}
        {d?.missing && <section className="card"><p style={{ margin: 0 }}>Run <code>supabase/migrations/0013_fo_trader.sql</code> in the Supabase SQL editor to create the F&amp;O tables.</p></section>}

        {d && !d.missing && (() => {
          const kite = d.accounts.find((a) => a.broker === 'kite');
          const armed = kite?.armed_on === d.today;
          const paused = !!d.settings.paused_until && d.today <= d.settings.paused_until;
          const acct = (a: FoAccountRow) => ({ week: d.loss[a.broker].week, month: d.loss[a.broker].month, dd: d.drawdown[a.broker] });
          return <>
            <section className="grid" aria-label="Controls">
              <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="tag dim">Zerodha automatic mode</div>
                <div className="big">{kite?.simulation ? 'SIMULATION' : armed ? 'ARMED' : 'DISARMED'}</div>
                <p className="dim" style={{ margin: 0, fontSize: 13 }}>{kite?.simulation ? 'Stays simulated until backtest, walk-forward and paper tests pass.' : armed ? `Armed for ${d.today}. Grade A signals place 1 lot with a broker stop.` : 'Signals arrive as cards only; no orders are placed.'}</p>
                {armed ? <FoButton body={{ action: 'disarm' }} label="Disarm" tone="line" /> : <FoButton body={{ action: 'arm' }} label="Arm for today (2FA)" />}
              </article>
              <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="tag dim">Kill switch</div>
                <div className={`big ${d.settings.kill_switch ? 'red' : 'green'}`}>{d.settings.kill_switch ? 'STOPPED' : 'ready'}</div>
                <p className="dim" style={{ margin: 0, fontSize: 13 }}>Stops every signal and new order in both accounts. Exits keep working.</p>
                {d.settings.kill_switch ? <FoButton body={{ action: 'release' }} label="Release (2FA)" tone="line" /> : <FoButton body={{ action: 'kill' }} label="Stop all trading" tone="danger" />}
              </article>
              <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="tag dim">Signals</div>
                <div className="big">{paused ? 'PAUSED' : 'running'}</div>
                <p className="dim" style={{ margin: 0, fontSize: 13 }}>{paused ? `Paused until ${d.settings.paused_until}. Agents keep scanning and logging.` : 'Grade A cards are sent inside the 9:45–14:30 window.'}</p>
                {paused ? <FoButton body={{ action: 'resume' }} label="Resume signals" tone="line" /> : <FoButton body={{ action: 'pause' }} label="Pause this week" tone="line" />}
              </article>
            </section>

            <section className="grid" aria-label="Key figures">
              <article className="card"><div className="tag dim">This week, both accounts</div><div className={`big ${d.net.week >= 0 ? 'green' : 'red'}`}>{inr(d.net.week)}</div></article>
              <article className="card"><div className="tag dim">Trades</div><div className="big">{d.counts.week} of {TRADE_CAPS.week} · {d.counts.month} of {TRADE_CAPS.month}</div><p className="dim" style={{ margin: 0, fontSize: 13 }}>This week · this month</p></article>
              <article className="card"><div className="tag dim">Last {d.stats20.closed || 20} closed</div><div className="big">{d.stats20.closed ? `${d.stats20.expectancyR >= 0 ? '+' : ''}${d.stats20.expectancyR}R` : '—'}</div><p className="dim" style={{ margin: 0, fontSize: 13 }}>{d.stats20.closed ? `Win rate ${d.stats20.winRate}% · go-live bar +0.3R · stretch goal 70–80% wins` : 'No closed trades yet'}</p></article>
              <article className="card"><div className="tag dim">Rules this month</div><div className="big">{d.rules.followed + d.rules.broken ? `${Math.round((d.rules.followed / (d.rules.followed + d.rules.broken)) * 100)}%` : '—'}</div><p className="dim" style={{ margin: 0, fontSize: 13 }}>{d.rules.broken} breaks logged</p></article>
            </section>

            <section className="grid" aria-label="Accounts and caps">
              {d.accounts.map((a) => { const x = acct(a); return (
                <article key={a.broker} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}><h2 style={{ margin: 0 }}>{NAME[a.broker]} · {inr(a.capital)}</h2><span className="dim" style={{ fontSize: 13 }}>{a.broker === 'kite' ? 'Automatic via Kite Connect' : 'Manual: you place orders'} · {a.max_lots} lot max</span></div>
                  <Meter label="Weekly loss" used={x.week} max={a.weekly_loss} />
                  <Meter label="Monthly loss" used={x.month} max={a.monthly_loss} />
                  <Meter label="Drawdown before paper mode" used={x.dd} max={a.drawdown_to_paper} />
                  <p className="dim" style={{ margin: 0, fontSize: 13 }}>Risk per trade capped at {inr(a.max_risk)}.</p>
                </article>
              ); })}
            </section>
            <p className="dim" style={{ margin: 0, fontSize: 13 }}>Combined: weekly loss {inr(d.loss.week)} of {inr(COMBINED.weeklyLoss)} · monthly loss {inr(d.loss.month)} of {inr(COMBINED.monthlyLoss)} · at most {inr(COMBINED.perSignal)} at risk on one signal. If either account hits its monthly cap, both stop.</p>

            <section className="card" aria-label="Agent health" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 style={{ margin: 0 }}>Agent health</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(190px, 100%), 1fr))', gap: 10 }}>
                {d.agents.map((g) => (
                  <div key={g.agent} className="inset" style={{ display: 'flex', flexDirection: 'column', gap: 2, borderLeft: `3px solid ${g.status === 'ok' ? 'var(--green)' : g.status === 'error' ? 'var(--red)' : 'var(--gold)'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}><b>{g.agent}</b><span className="dim" style={{ fontSize: 12 }}>{g.kind === 'ai' ? 'AI' : 'Code'}</span></div>
                    <span className={g.status === 'ok' ? 'green' : g.status === 'error' ? 'red' : 'gold'} style={{ fontSize: 13 }}>{g.status === 'ok' ? 'Healthy' : g.status === 'error' ? 'Error' : 'Waiting'}</span>
                    <span className="dim" style={{ fontSize: 12 }}>{g.note ?? ''}{g.ran_at ? ` · ${istTime(g.ran_at)}` : ''}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="card scroll" aria-label="Signals and orders">
              <h2 style={{ marginTop: 0 }}>Signals and orders</h2>
              {d.signals.length === 0 ? <p className="muted" style={{ margin: 0 }}>No signals yet. Cards appear here once the agents run.</p> : (
                <table><thead><tr><th>Time (IST)</th><th>Grade</th><th>Contract</th><th>Status</th><th>Zerodha</th><th>Groww</th><th>Result</th></tr></thead><tbody>
                  {d.signals.map((s) => {
                    const os = d.orders.filter((o) => o.signal_id === s.id);
                    const k = os.find((o) => o.account === 'kite'), g = os.find((o) => o.account === 'groww');
                    const pnl = os.reduce((t, o) => t + (o.exit == null ? 0 : (o.exit - o.entry) * (o.lot ?? 65) * o.lots), 0), r = k ? rOf(k) : g ? rOf(g) : null;
                    return <tr key={s.id}><td>{istTime(s.created_at)}</td><td>{s.grade} · {s.score}</td><td>{contractName(s)} · lot {s.lot}</td><td>{s.status}{s.skip_reason ? `: ${s.skip_reason}` : ''}</td><td>{k ? `${k.status} ${k.entry}` : '—'}</td><td>{g ? `${g.status} ${g.entry}` : '—'}</td><td className={pnl >= 0 ? 'green' : 'red'}>{r != null ? `${r > 0 ? '+' : ''}${r}R · ${inr(pnl)}` : '—'}</td></tr>;
                  })}
                </tbody></table>
              )}
            </section>

            <section className="card" aria-label="Rule changes" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <h2 style={{ margin: 0 }}>Rule changes waiting for you</h2>
              <p className="dim" style={{ margin: 0, fontSize: 13 }}>Proposed by the Reviewer from last month’s results. An approved change runs walk-forward and paper tests before it goes live.</p>
              {d.proposals.filter((p) => p.status === 'proposed').length === 0 ? <p className="muted" style={{ margin: 0 }}>Nothing waiting.</p> : d.proposals.filter((p) => p.status === 'proposed').map((p) => (
                <div key={p.id} className="inset" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flex: '999 1 360px' }}><b>{p.title}</b><div className="dim" style={{ fontSize: 13 }}>{p.why}</div></div>
                  <div style={{ display: 'flex', gap: 8 }}><FoButton body={{ action: 'proposal', id: p.id, decision: 'approved' }} label="Approve for testing" /><FoButton body={{ action: 'proposal', id: p.id, decision: 'rejected' }} label="Reject" tone="line" /></div>
                </div>
              ))}
            </section>

            <section className="card scroll" aria-label="Users and access">
              <h2 style={{ marginTop: 0 }}>Users and access</h2>
              <table><thead><tr><th>User</th><th>Role</th><th>Can see</th><th>Security</th></tr></thead><tbody>
                <tr><td>{m.member?.name ?? 'Owner'}</td><td>Admin and trader</td><td>Everything; arms auto mode; approves changes</td><td>Two-step sign-in for arming and approvals</td></tr>
              </tbody></table>
              <p className="dim" style={{ marginBottom: 0, fontSize: 13 }}>Live signals stay with the account owner: sharing them would need SEBI Research Analyst registration.</p>
            </section>

            <section className="card scroll" aria-label="Audit log">
              <h2 style={{ marginTop: 0 }}>Audit log</h2>
              {d.audit.length === 0 ? <p className="muted" style={{ margin: 0 }}>No entries yet.</p> : (
                <table className="compact"><thead><tr><th>Time (IST)</th><th>Actor</th><th>Event</th></tr></thead><tbody>
                  {d.audit.map((e, i) => <tr key={i}><td>{istTime(e.at)}</td><td>{e.actor}</td><td>{e.event}</td></tr>)}
                </tbody></table>
              )}
            </section>
          </>;
        })()}
      </main>
      <div className="wrap"><Footer note="Owner only · Education and self-use, not investment advice" /></div>
    </>
  );
}
