'use client';
import { useEffect, useState } from 'react';
import { browserClient } from '@/lib/supabase/browser';

/** Two-step sign-in (authenticator app). Arming Zerodha, releasing the kill switch and approving signals need it. */
export function FoTwoFactor() {
  const [sb] = useState(() => browserClient());
  const [state, setState] = useState<'loading' | 'enroll' | 'verify' | 'done'>('loading');
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.currentLevel === 'aal2') { setState('done'); return; }
      const { data } = await sb.auth.mfa.listFactors();
      const f = data?.totp?.find((x) => x.status === 'verified');
      if (f) { setFactorId(f.id); setState('verify'); return; }
      setState('enroll');
    })();
  }, [sb]);

  const start = async () => {
    setMsg(null);
    const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'SIXXAB F&O' });
    if (error || !data) { setMsg(error?.message ?? 'Could not start set-up.'); return; }
    setFactorId(data.id); setQr(data.totp.qr_code); setSecret(data.totp.secret); setState('verify');
  };
  const verify = async (e: React.FormEvent) => {
    e.preventDefault(); setMsg(null);
    if (!factorId) return;
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId, code: code.trim() });
    if (error) { setMsg('That code did not match. Check the time on your phone and try the newest code.'); return; }
    setState('done');
  };

  if (state === 'loading') return <p className="muted">Checking…</p>;
  if (state === 'done') return <p className="green" style={{ margin: 0 }}>Two-step sign-in confirmed for this session. <a href="/admin/fo">Back to the admin console</a> · <a href="/my-money/fo">Trader view</a></p>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 520 }}>
      {state === 'enroll' && <>
        <p style={{ margin: 0 }}>Add SIXXAB F&amp;O to an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password or similar). You will enter a 6-digit code from it before arming automatic mode or approving a trade.</p>
        <button type="button" className="btn btn-gold" onClick={start} style={{ alignSelf: 'flex-start' }}>Set up two-step sign-in</button>
      </>}
      {state === 'verify' && <>
        {qr && <img src={qr} alt="QR code to add SIXXAB F&O to your authenticator app" width={180} height={180} style={{ background: '#fff', padding: 8, borderRadius: 8 }} />}
        {secret && <p className="dim" style={{ margin: 0, fontSize: 13 }}>Or enter this key by hand: <code>{secret}</code></p>}
        <form onSubmit={verify} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <span style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '0 1 200px' }}>
            <label htmlFor="fo-code" className="dim" style={{ fontSize: 13 }}>6-digit code</label>
            <input id="fo-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} required />
          </span>
          <button type="submit" className="btn btn-gold">Confirm</button>
        </form>
      </>}
      {msg && <p role="alert" className="red" style={{ margin: 0 }}>{msg}</p>}
    </div>
  );
}
