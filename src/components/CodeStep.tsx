'use client';
// Second step of sign-up or sign-in by email: the email carries a link and (once the email template includes
// the code) a one-time code. Typing the code works on any device, so a link opened on another phone or browser
// is no longer a dead end.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { browserClient } from '@/lib/supabase/browser';
import { explainAuthError } from '@/lib/join-client';

export function CodeStep({ email, type, next, onResend, onBack }: { email: string; type: 'email' | 'signup'; next: string; onResend: () => Promise<void>; onBack: () => void }) {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [wait, setWait] = useState(60);
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const token = code.replace(/\D/g, '');
    if (token.length < 6) return setMsg('Enter the code from the email: 6 or more digits.');
    setBusy(true); setMsg(null);
    const { error } = await browserClient().auth.verifyOtp({ email, token, type });
    if (error) { setMsg(explainAuthError(error.message).text); setBusy(false); return; }
    router.push(`/onboarding?next=${encodeURIComponent(next)}`);
    router.refresh();
  }

  return (
    <form onSubmit={verify} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <p style={{ margin: 0 }}>We emailed <b>{email}</b>. Tap the link in that email, or type the code from it here.</p>
      <label htmlFor="otp">Code from the email</label>
      <input id="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={12} value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" style={{ letterSpacing: 4, fontFamily: 'var(--mono)', fontSize: 18 }} />
      <button className="btn btn-gold" type="submit" disabled={busy} style={{ justifyContent: 'center' }}>{busy ? 'Checking…' : 'Continue'}</button>
      {msg && <p role="status" className="muted" style={{ margin: 0 }}>{msg}</p>}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 13 }}>
        <button type="button" className="link-btn" disabled={wait > 0 || busy} onClick={async () => { setMsg(null); await onResend(); setWait(60); }}>{wait > 0 ? `Send a new code in ${wait}s` : 'Send a new code'}</button>
        <button type="button" className="link-btn" onClick={onBack}>Use a different email</button>
      </div>
      <p className="dim" style={{ margin: 0, fontSize: 12 }}>Can’t find it? Check spam or promotions, and make sure the email address is right.</p>
    </form>
  );
}
