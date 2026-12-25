'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Body = Record<string, unknown> & { action: string };

function useSend() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const send = async (body: Body) => {
    setBusy(true); setMsg(null);
    try {
      const r = await fetch('/api/fo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) setMsg(j.error ?? 'That did not work. Try again.');
      else router.refresh();
    } catch { setMsg('Network error. Try again.'); }
    setBusy(false);
  };
  return { busy, msg, send };
}

/** One control button. `danger` styles it red; `line` styles it as an outline. */
export function FoButton({ body, label, tone = 'gold' }: { body: Body; label: string; tone?: 'gold' | 'line' | 'danger' }) {
  const { busy, msg, send } = useSend();
  const style = tone === 'danger' ? { background: 'var(--red)', color: '#fff' } : undefined;
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', gap: 4 }}>
      <button type="button" className={`btn ${tone === 'line' ? 'btn-line' : tone === 'gold' ? 'btn-gold' : ''}`} style={style} disabled={busy} onClick={() => send(body)}>{busy ? 'Working…' : label}</button>
      {msg && <span role="alert" className="red" style={{ fontSize: 13, maxWidth: 360 }}>{msg}</span>}
    </span>
  );
}

/** Approve or skip an open signal card. Skipping asks for a short reason, kept for the monthly review. */
export function FoDecide({ signalId }: { signalId: number }) {
  const { busy, msg, send } = useSend();
  const [skipping, setSkipping] = useState(false);
  const [reason, setReason] = useState('');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {!skipping ? (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-gold" disabled={busy} onClick={() => send({ action: 'approve', signalId })}>{busy ? 'Checking caps…' : 'Approve'}</button>
          <button type="button" className="btn btn-line" disabled={busy} onClick={() => setSkipping(true)}>Skip with reason</button>
        </div>
      ) : (
        <form style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} onSubmit={(e) => { e.preventDefault(); send({ action: 'skip', signalId, reason }); }}>
          <label htmlFor="fo-skip" className="dim" style={{ fontSize: 13, flexBasis: '100%' }}>Why skip?</label>
          <input id="fo-skip" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example: news pending, felt rushed" style={{ flex: '1 1 260px' }} required minLength={2} maxLength={200} />
          <button type="submit" className="btn btn-line" disabled={busy}>Skip</button>
        </form>
      )}
      {msg && <span role="alert" className="red" style={{ fontSize: 13 }}>{msg}</span>}
    </div>
  );
}

/** Log the Groww fill after placing the order by hand in the Groww app. */
export function FoGrowwFill({ signalId, entry }: { signalId: number; entry: number }) {
  const { busy, msg, send } = useSend();
  const [price, setPrice] = useState(String(entry));
  return (
    <form style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }} onSubmit={(e) => { e.preventDefault(); send({ action: 'groww-fill', signalId, price: Number(price) }); }}>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '0 1 160px' }}>
        <label htmlFor="fo-fill" className="dim" style={{ fontSize: 13 }}>Groww fill price</label>
        <input id="fo-fill" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} required />
      </span>
      <button type="submit" className="btn btn-gold" disabled={busy}>Placed on Groww: 1 lot</button>
      {msg && <span role="alert" className="red" style={{ fontSize: 13, flexBasis: '100%' }}>{msg}</span>}
    </form>
  );
}

/** Add the journal line for a closed trade. */
export function FoJournal({ orderId, note, followed }: { orderId: number; note: string | null; followed: boolean | null }) {
  const { busy, msg, send } = useSend();
  const [text, setText] = useState(note ?? '');
  const [ok, setOk] = useState(followed ?? true);
  return (
    <form style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }} onSubmit={(e) => { e.preventDefault(); send({ action: 'journal', orderId, note: text, rulesFollowed: ok }); }}>
      <label className="visually-hidden" htmlFor={`fo-note-${orderId}`}>Note</label>
      <input id={`fo-note-${orderId}`} value={text} onChange={(e) => setText(e.target.value)} placeholder="How it felt, one lesson" maxLength={500} style={{ flex: '1 1 220px' }} />
      <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', fontSize: 13 }}><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} style={{ width: 18, minHeight: 18 }} /> Rules followed</label>
      <button type="submit" className="btn btn-line" disabled={busy}>Save</button>
      {msg && <span role="alert" className="red" style={{ fontSize: 13 }}>{msg}</span>}
    </form>
  );
}
