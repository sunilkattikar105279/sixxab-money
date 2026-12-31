'use client';
import { useEffect, useState } from 'react';
import type { RiskReport } from '@/lib/portfolio-risk';

type Row = { id: string; label: string; account: string; asset_class: string; sector: string | null; country: string; currency: string; value: number; cost: number | null };
type Data = { missing: true } | { missing: false; holdings: Row[]; report: RiskReport };

const CLASSES: [string, string][] = [
  ['equity', 'Shares'], ['fund', 'Mutual fund'], ['etf', 'ETF'], ['bond', 'Bond or FD'], ['cash', 'Cash or savings'], ['gold', 'Gold'],
  ['retirement', 'EPF, PPF or NPS'], ['property', 'Property'], ['derivative', 'F&O'], ['commodity', 'Commodity'], ['crypto', 'Crypto'], ['other', 'Other'],
];
const nameOf = (k: string) => CLASSES.find((c) => c[0] === k)?.[1] ?? k;
const money = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
const pct = (x: number | null, d = 1) => (x == null ? '—' : `${(x * 100).toFixed(d)}%`);

/** The member's whole portfolio: everything they own in one view, with the risk check-up first. */
export function WholePortfolio() {
  const [data, setData] = useState<Data | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ label: '', asset_class: 'fund', account: 'Main', sector: '', country: 'IN', value: '', cost: '' });

  useEffect(() => { fetch('/api/portfolio').then((r) => r.json()).then(setData).catch(() => setMsg('Could not load your portfolio.')); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg('');
    const body = { ...form, sector: form.sector || null, cost: form.cost === '' ? null : form.cost, currency: form.country === 'US' ? 'USD' : 'INR' };
    const r = await fetch('/api/portfolio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) { setMsg(j.error ?? 'Could not save.'); return; }
    setData(j); setForm({ ...form, label: '', value: '', cost: '', sector: '' });
  }

  async function remove(id: string) {
    const r = await fetch(`/api/portfolio?id=${id}`, { method: 'DELETE' });
    const j = await r.json();
    if (r.ok) setData(j); else setMsg(j.error ?? 'Could not remove.');
  }

  if (!data) return <section className="card"><p className="muted" style={{ margin: 0 }}>{msg || 'Loading your portfolio…'}</p></section>;
  if (data.missing) return <section className="card"><p style={{ margin: 0 }}>The portfolio tables are not set up yet. Run <code>supabase/migrations/0015_book_of_record.sql</code> in Supabase.</p></section>;
  const r = data.report;

  return (
    <>
      {data.holdings.length > 0 && (
        <section className="grid">
          <div className="card"><div className="dim">Everything you own</div><div className="big">{money(r.total)}</div></div>
          <div className="card"><div className="dim">Market sensitivity (beta)</div><div className="big">{r.beta.toFixed(2)}</div><div className="dim">1.00 moves like the index</div></div>
          <div className="card"><div className="dim">Normal bad day (1-day, 95%)</div><div className="big red">−{money(r.oneDayVaR95)}</div></div>
          <div className="card"><div className="dim">Gain on holdings with a cost</div><div className={`big ${(r.gain.pct ?? 0) >= 0 ? 'green' : 'red'}`}>{pct(r.gain.pct)}</div></div>
        </section>
      )}

      {r.concentration.flags.length > 0 && (
        <section className="card" style={{ borderColor: 'var(--gold)' }}>
          <h2>Risk check-up</h2>
          <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>{r.concentration.flags.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>
      )}

      {data.holdings.length > 0 && (
        <section className="cols">
          <div className="main card">
            <h2>Stress tests: what past shocks would do today</h2>
            <div className="scroll"><table><thead><tr><th>Scenario</th><th>Change</th><th>%</th></tr></thead>
              <tbody>{r.stress.map((s) => <tr key={s.name}><td>{s.name}</td><td className={`mono ${s.change < 0 ? 'red' : 'green'}`}>{s.change < 0 ? '−' : '+'}{money(Math.abs(s.change))}</td><td className="mono">{s.pct.toFixed(1)}%</td></tr>)}</tbody>
            </table></div>
            <p className="dim" style={{ margin: '8px 0 0' }}>Approximate moves from past events, for learning. Not a forecast.</p>
          </div>
          <div className="side card">
            <h2>Where your money sits</h2>
            {r.byClass.map((e) => (
              <div key={e.key} style={{ marginTop: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{nameOf(e.key)}</span><span className="mono">{pct(e.share, 0)}</span></div>
                <div className="prog"><div style={{ width: `${Math.round(e.share * 100)}%`, background: 'var(--teal)' }} /></div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card">
        <h2>Your holdings</h2>
        {data.holdings.length === 0 && <p className="muted">Add what you own: funds, shares, gold, PF, property, US holdings. Values stay private to you.</p>}
        {data.holdings.length > 0 && (
          <div className="scroll"><table><thead><tr><th>Name</th><th>Type</th><th>Account</th><th>Value</th><th></th></tr></thead>
            <tbody>{data.holdings.map((h) => <tr key={h.id}><td>{h.label}</td><td>{nameOf(h.asset_class)}</td><td className="dim">{h.account}</td><td className="mono">{money(Number(h.value))}</td><td><button type="button" className="btn btn-line" style={{ minHeight: 32 }} onClick={() => remove(h.id)} aria-label={`Remove ${h.label}`}>Remove</button></td></tr>)}</tbody>
          </table></div>
        )}
        <form onSubmit={add} className="grid" style={{ marginTop: 12, alignItems: 'end' }}>
          <label>Name<input required value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Nifty 50 index fund" /></label>
          <label>Type<select value={form.asset_class} onChange={(e) => setForm({ ...form, asset_class: e.target.value })}>{CLASSES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>Value (₹)<input required inputMode="decimal" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} /></label>
          <label>Cost (₹, optional)<input inputMode="decimal" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} /></label>
          <label>Sector (optional)<input value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} placeholder="Financials" /></label>
          <label>Country<select value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })}><option value="IN">India</option><option value="US">United States</option></select></label>
          <label>Account<input value={form.account} onChange={(e) => setForm({ ...form, account: e.target.value })} placeholder="Groww" /></label>
          <button type="submit" className="btn btn-gold" disabled={busy} style={{ justifyContent: 'center' }}>{busy ? 'Saving…' : 'Add holding'}</button>
        </form>
        {msg && <p role="status" className="red" style={{ margin: '8px 0 0' }}>{msg}</p>}
      </section>
    </>
  );
}
