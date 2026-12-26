'use client';
// The free founding-member sign-up on /join: email only, no password. We save the request first, then email a
// one-time code and link. If the email can't go out yet, the request is still saved and the visitor is told so.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { browserClient } from '@/lib/supabase/browser';
import { track } from '@/lib/track';
import { explainAuthError, saveJoinRequest } from '@/lib/join-client';
import { CodeStep } from './CodeStep';

export function JoinForm({ cta = 'Claim my free spot' }: { cta?: string }) {
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState<'US' | 'IN' | 'OTHER'>('US');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [sent, setSent] = useState(false);
  const [next, setNext] = useState('/my-money');

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const ref = q.get('ref');
    if (ref && /^[a-z0-9]{4,16}$/i.test(ref)) try { localStorage.setItem('sixxab_ref', ref.toLowerCase()); } catch { /* storage off */ }
    const n = q.get('next');
    if (n && n.startsWith('/') && !n.startsWith('//')) setNext(n);
    if (/^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) setCountry('IN');
  }, []);

  const redirect = () => `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const send = () => browserClient().auth.signInWithOtp({ email, options: { emailRedirectTo: redirect(), shouldCreateUser: true } });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    track('join_click', { from: 'join_page' });
    track('signup_submitted', { method: 'email_code' });
    await saveJoinRequest(email, { country, page: '/join' });
    const { error } = await send();
    if (error) {
      const why = explainAuthError(error.message);
      if (why.kind === 'not_authorized') setSaved(true);
      setMsg(why.text);
    } else setSent(true);
    setBusy(false);
  }

  if (sent) return <CodeStep email={email} type="email" next={next} onResend={async () => { const { error } = await send(); if (error) setMsg(explainAuthError(error.message).text); }} onBack={() => { setSent(false); setMsg(null); }} />;

  if (saved) {
    return (
      <div role="status" className="inset" style={{ border: '1px solid var(--gold)' }}>
        <b className="gold">Your free founding spot is saved.</b>
        <p style={{ margin: '6px 0 0' }}>{msg}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 10 }} aria-label="Join SIXXAB Money free">
      <label htmlFor="join-email">Your email</label>
      <input id="join-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      <label htmlFor="join-country">Where do you manage money?</label>
      <select id="join-country" value={country} onChange={(e) => setCountry(e.target.value as 'US' | 'IN' | 'OTHER')}>
        <option value="US">United States</option>
        <option value="IN">India</option>
        <option value="OTHER">Somewhere else</option>
      </select>
      <button className="btn btn-gold" type="submit" disabled={busy} style={{ justifyContent: 'center' }}>{busy ? 'Saving your spot…' : cta}</button>
      {msg && <p role="status" className="muted" style={{ margin: 0 }}>{msg}</p>}
      <p className="dim" style={{ margin: 0, fontSize: 12 }}>
        No password, no card. We email you a code and a link. Ages 11–17 join through a parent. By joining you agree to our <Link href="/legal/terms">Terms</Link> and <Link href="/legal/privacy">Privacy policy</Link>. Education only, not investment advice.
      </p>
    </form>
  );
}
