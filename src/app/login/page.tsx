'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { browserClient } from '@/lib/supabase/browser';
import { track } from '@/lib/track';
import { explainAuthError, saveJoinRequest } from '@/lib/join-client';
import { SxLogo } from '@/components/SxLogo';
import { CodeStep } from '@/components/CodeStep';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [next, setNext] = useState('/my-money');
  // After an email goes out, the page switches to the code step (link or code, whichever they use).
  const [sent, setSent] = useState<null | 'email' | 'signup'>(null);

  // ?join=1 opens sign-up; ?ref=CODE is kept until onboarding so the friend who invited them gets credit.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get('join') || q.get('ref')) setMode('up');
    const ref = q.get('ref');
    if (ref && /^[a-z0-9]{4,16}$/i.test(ref)) try { localStorage.setItem('sixxab_ref', ref.toLowerCase()); } catch { /* storage off */ }
    if (q.get('error') === 'link') setMsg('That sign-in link has expired, was already used, or was opened in a different browser. Enter your email to get a new code.');
    const n = q.get('next');
    if (n && n.startsWith('/') && !n.startsWith('//')) setNext(n);
  }, []);

  const redirect = () => `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const sb = browserClient();
    if (mode === 'up') {
      track('signup_submitted', { method: 'password' });
      await saveJoinRequest(email, { page: '/login' });
      const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: redirect() } });
      if (error) setMsg(explainAuthError(error.message).text);
      else if (data.session) { router.push(`/onboarding?next=${encodeURIComponent(next)}`); router.refresh(); }
      else setSent('signup');
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) setMsg(explainAuthError(error.message).text); else { router.push(`/onboarding?next=${encodeURIComponent(next)}`); router.refresh(); }
    }
    setBusy(false);
  }

  async function emailCode() {
    if (!email || !email.includes('@')) return setMsg('Enter your email first.');
    setBusy(true); setMsg(null);
    track('signup_submitted', { method: 'email_code' });
    if (mode === 'up') await saveJoinRequest(email, { page: '/login' });
    const { error } = await browserClient().auth.signInWithOtp({ email, options: { emailRedirectTo: redirect(), shouldCreateUser: true } });
    if (error) setMsg(explainAuthError(error.message).text); else setSent('email');
    setBusy(false);
  }

  async function resend() {
    const sb = browserClient();
    const { error } = sent === 'signup'
      ? await sb.auth.resend({ type: 'signup', email, options: { emailRedirectTo: redirect() } })
      : await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect(), shouldCreateUser: true } });
    if (error) setMsg(explainAuthError(error.message).text);
  }

  return (
    <main className="wrap" id="main" style={{ maxWidth: 460, paddingTop: 48 }}>
      <Link href="/" className="sx-logo" aria-label="SIXXAB Money home">
        <SxLogo unit="MONEY" height={44} />
      </Link>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 20 }}>
        {sent ? (
          <>
            <h1 style={{ fontSize: 24 }}>Check your email</h1>
            <CodeStep email={email} type={sent} next={next} onResend={resend} onBack={() => { setSent(null); setMsg(null); }} />
            {msg && <p role="status" className="muted" style={{ margin: 0 }}>{msg}</p>}
          </>
        ) : (
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mode === 'up' && <div className="tag gold">Founding members join free · <Link href="/join">see the offer</Link></div>}
            {mode === 'in' && next !== '/my-money' && <p className="muted" style={{ margin: 0 }}>Sign in to open your money dashboard.</p>}
            <h1 style={{ fontSize: 24 }}>{mode === 'in' ? 'Sign in' : 'Join SIXXAB Money free'}</h1>
            {mode === 'up' && <p className="muted" style={{ margin: 0 }}>Your AI money coach, plain-English market briefs, stage trainings and a 90-day plan for the US and India. Takes under a minute.</p>}
            <label htmlFor="email">Email</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <button type="button" className="btn btn-gold" disabled={busy} onClick={emailCode} style={{ justifyContent: 'center' }}>{busy ? 'Please wait…' : mode === 'up' ? 'Email me a code to join, no password' : 'Email me a sign-in code'}</button>
            <div className="dim" style={{ textAlign: 'center', fontSize: 12 }}>or use a password</div>
            <label htmlFor="password">Password {mode === 'up' && <span className="dim">(8+ characters)</span>}</label>
            <input id="password" type="password" minLength={8} required autoComplete={mode === 'in' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className="btn btn-line" type="submit" disabled={busy} style={{ justifyContent: 'center' }}>{mode === 'in' ? 'Sign in with password' : 'Create my free account'}</button>
            {msg && <p role="status" className="muted" style={{ margin: 0 }}>{msg}</p>}
            <button type="button" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(null); }} style={{ background: 'none', border: 0, color: 'var(--teal)', cursor: 'pointer', minHeight: 44, font: 'inherit' }}>
              {mode === 'in' ? 'New here? Join free' : 'Already a member? Sign in'}
            </button>
            <p className="dim" style={{ margin: 0, fontSize: 12 }}>
              Free, no card needed. Ages 11–17 join through a parent. Your data is private and never sold. By joining you agree to our <Link href="/legal/terms">Terms</Link> and <Link href="/legal/privacy">Privacy policy</Link>. Education only, not investment advice.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
