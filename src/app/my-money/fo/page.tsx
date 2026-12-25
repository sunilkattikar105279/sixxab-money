import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FoButton, FoDecide, FoGrowwFill, FoJournal } from '@/components/FoActions';
import { getMember } from '@/lib/member';
import { loadFo, inr, istTime, rOf, contractName } from '@/lib/fo-data';
import { COMBINED, TRADE_CAPS, LOT } from '@/lib/fo';

export const metadata: Metadata = { title: 'F&O Trader', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function FoTrader() {
  const m = await getMember();
  if (m?.member?.role !== 'admin') notFound();
  const d = await loadFo();
  if (!d || d.missing) {
    return <main className="wrap" id="main"><section className="card"><p style={{ margin: 0 }}>{!d ? 'Supabase isn’t configured here.' : 'Run supabase/migrations/0013_fo_trader.sql to create the F&O tables.'}</p></section></main>;
  }
  const kite = d.accounts.find((a) => a.broker === 'kite');
  const armed = kite?.armed_on === d.today && !kite?.simulation;
  const brief = d.agents.find((a) => a.agent === 'Pivot');
  const approvedOpen = d.signals.find((s) => s.status === 'approved' && !d.orders.some((o) => o.signal_id === s.id && o.account === 'groww') && Date.now() - Date.parse(s.created_at) < 6 * 3600_000);
  const closed = d.orders.filter((o) => o.status === 'closed' && o.exit != null);
  const last12 = closed.slice(0, 12).reverse();
  const bars = last12.map((o) => ({ id: o.id, r: rOf(o) ?? 0 }));
  const maxR = Math.max(2, ...bars.map((b) => Math.abs(b.r)));

  const limits = [
    { label: 'Trades this week', used: d.counts.week, max: TRADE_CAPS.week, money: false },
    { label: 'Trades this month', used: d.counts.month, max: TRADE_CAPS.month, money: false },
    { label: 'Weekly loss, both accounts', used: d.loss.week, max: COMBINED.weeklyLoss, money: true },
    { label: 'Monthly loss, both accounts', used: d.loss.month, max: COMBINED.monthlyLoss, money: true },
  ];

  return (
    <main className="wrap" id="main" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="bar">
        <span className="tag gold">F&amp;O Trader</span>
        <span style={{ flex: '1 1 380px' }}>Zerodha {kite?.simulation ? 'in simulation' : armed ? 'armed for today' : 'not armed'} · week {d.counts.week} of {TRADE_CAPS.week} · month {d.counts.month} of {TRADE_CAPS.month}. <Link href="/admin/fo">Admin console</Link> · <Link href="/my-money/fo/2fa">Two-step sign-in</Link></span>
      </section>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
        <div style={{ flex: '999 1 520px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card" aria-label="Signal" style={{ display: 'flex', flexDirection: 'column', gap: 12, borderColor: d.live ? 'var(--gold)' : undefined }}>
            {d.live ? <>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><h2 style={{ margin: 0 }}>Grade {d.live.grade} signal · score {d.live.score} · {d.live.side === 'PE' ? 'PE (put)' : 'CE (call)'}</h2><span className="gold" style={{ fontSize: 14 }}>Valid until {istTime(d.live.valid_until)}</span></div>
              <div className="grid">
                <div className="inset"><div className="dim" style={{ fontSize: 12 }}>Contract</div><b>{contractName(d.live)}</b></div>
                <div className="inset"><div className="dim" style={{ fontSize: 12 }}>Entry · stop · target</div><b>{d.live.entry} · <span className="red">{d.live.stop}</span> · <span className="green">{d.live.target}</span></b></div>
                <div className="inset"><div className="dim" style={{ fontSize: 12 }}>Size and risk</div><b>1 lot ({d.live.lot}) · {inr((d.live.entry - d.live.stop) * d.live.lot)} per account</b></div>
              </div>
              {d.live.gates?.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{d.live.gates.map((g) => <span key={g} className="tag teal">{g}</span>)}</div>}
              {d.live.why && <div className="inset"><b className="gold" style={{ fontSize: 13 }}>Why, from the Explainer (AI)</b><p style={{ margin: '4px 0 0' }}>{d.live.why}</p></div>}
              <FoDecide signalId={d.live.id} />
              <p className="dim" style={{ margin: 0, fontSize: 12 }}>{armed ? 'Zerodha places its order automatically once approved; place Groww yourself and log it below.' : 'Zerodha is not armed today: approving sends no Zerodha order.'}</p>
            </> : <>
              <h2 style={{ margin: 0 }}>No open signal</h2>
              <p className="muted" style={{ margin: 0 }}>Grade A cards appear here between 9:45 and 14:30 IST when all four gates pass. Zero trades is a correct week when no setup qualifies.</p>
            </>}
          </section>

          {approvedOpen && <section className="card" aria-label="Log Groww fill" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ margin: 0 }}>Groww: place it, then log it</h2>
            <p style={{ margin: 0 }}>In the Groww app, buy 1 lot ({approvedOpen.lot}) of {contractName(approvedOpen)} near {approvedOpen.entry} with a stop at {approvedOpen.stop}.</p>
            <FoGrowwFill signalId={approvedOpen.id} entry={approvedOpen.entry} />
          </section>}

          <section className="card" aria-label="Open positions" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ margin: 0 }}>Open positions</h2>
            {d.open.length === 0 ? <p className="muted" style={{ margin: 0 }}>No open position.</p> : d.open.map((o) => (
              <div key={o.id} className="inset" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{o.account === 'kite' ? 'Zerodha' : 'Groww'} · {contractName(d.signals.find((s) => s.id === o.signal_id) ?? { expiry: '', strike: 0, side: '' })} · {o.lots} lot · entry {o.entry} · stop {o.stop}</span>
                <FoButton body={{ action: 'exit', orderId: o.id }} label="Exit now" tone="danger" />
              </div>
            ))}
            <p className="dim" style={{ margin: 0, fontSize: 12 }}>Stop moves to breakeven at +1R · time stop 90 minutes · everything closes by 15:15.</p>
          </section>
        </div>

        <aside style={{ flex: '1 1 300px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="card" aria-label="Brief" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <h2 style={{ margin: 0 }}>Today’s brief</h2>
            <p style={{ margin: 0 }}>{brief?.status === 'ok' && brief.note ? brief.note : 'The pre-market brief appears at 8:30 IST once the agents run.'}</p>
            {kite && !kite.simulation && (armed ? <FoButton body={{ action: 'disarm' }} label="Disarm Zerodha for today" tone="line" /> : <FoButton body={{ action: 'arm' }} label="Arm Zerodha for today (2FA)" />)}
            {kite?.simulation && <p className="dim" style={{ margin: 0, fontSize: 12 }}>Zerodha stays in simulation until validation passes.</p>}
          </section>
          <section className="card" aria-label="My limits" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h2 style={{ margin: 0 }}>My limits</h2>
            {limits.map((l) => (
              <div key={l.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 14 }}><span>{l.label}</span><b>{l.money ? `${inr(l.used)} of ${inr(l.max)}` : `${l.used} of ${l.max}`}</b></div>
                <div className="prog"><div style={{ width: `${Math.min(100, (l.used / l.max) * 100)}%`, background: 'var(--teal)' }} /></div>
              </div>
            ))}
          </section>
        </aside>
      </div>

      <section className="card" aria-label="Results in R" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}><h2 style={{ margin: 0 }}>Last {bars.length || 12} trades, in R</h2>{d.stats20.closed > 0 && <span className="dim" style={{ fontSize: 13 }}>Win rate {d.stats20.winRate}% · {d.stats20.expectancyR >= 0 ? '+' : ''}{d.stats20.expectancyR}R per trade{d.stats20.profitFactor ? ` · profit factor ${d.stats20.profitFactor}` : ''}</span>}</div>
        {bars.length === 0 ? <p className="muted" style={{ margin: 0 }}>Your results will chart here after the first closed trade.</p> : (
          <div role="img" aria-label={`Results of the last ${bars.length} trades in R`} style={{ display: 'grid', gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))`, gap: 8, alignItems: 'end', height: 180 }}>
            {bars.map((b) => <div key={b.id} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 4, height: '100%' }}><span className={b.r >= 0 ? 'green' : 'red'} style={{ fontSize: 12 }}>{b.r > 0 ? '+' : ''}{b.r}R</span><div style={{ width: '100%', maxWidth: 40, height: `${(Math.abs(b.r) / maxR) * 75 + 5}%`, background: b.r >= 0 ? 'var(--green)' : 'var(--red)', borderRadius: '4px 4px 0 0' }} /></div>)}
          </div>
        )}
      </section>

      <section className="card scroll" aria-label="Journal">
        <h2 style={{ marginTop: 0 }}>Journal</h2>
        {closed.length === 0 ? <p className="muted" style={{ margin: 0 }}>Closed trades land here for your note.</p> : (
          <table><thead><tr><th>Date</th><th>Account</th><th>Result</th><th>Note and rules</th></tr></thead><tbody>
            {closed.slice(0, 30).map((o) => { const r = rOf(o); return <tr key={o.id}><td>{o.opened_on}</td><td>{o.account === 'kite' ? 'Zerodha' : 'Groww'}</td><td className={(r ?? 0) >= 0 ? 'green' : 'red'}>{r != null ? `${r > 0 ? '+' : ''}${r}R` : '—'} · {inr(((o.exit ?? o.entry) - o.entry) * (o.lot ?? LOT) * o.lots)}</td><td><FoJournal orderId={o.id} note={o.note} followed={o.rules_followed} /></td></tr>; })}
          </tbody></table>
        )}
      </section>
      <p className="dim" style={{ margin: 0, fontSize: 12 }}>Self-use only. Education, not investment advice; not from a SEBI-registered adviser.</p>
    </main>
  );
}
