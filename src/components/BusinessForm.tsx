'use client';
// Business enquiry for the B2B plans. Saved as a join request of kind 'b2b' for the SIXXAB team to follow up.
// No payment and no account is created here.
import { useState } from 'react';
import { saveJoinRequest } from '@/lib/join-client';
import { B2B } from '@/lib/plans';
import { track } from '@/lib/track';

export function BusinessForm() {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [f, setF] = useState({ name: '', email: '', company: '', plan: 'cfo', country: 'US' as 'US' | 'IN' | 'OTHER', note: '' });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('busy');
    track('signup_submitted', { method: 'b2b_enquiry' });
    const ok = await saveJoinRequest(f.email, { kind: 'b2b', name: f.name, company: f.company, plan: f.plan, country: f.country, note: f.note, page: '/pricing' });
    setState(ok ? 'done' : 'error');
  }

  if (state === 'done') return <p role="status" style={{ margin: 0 }}><b>Thank you.</b> Your enquiry is saved, and the SIXXAB team will reply to {f.email} to set up a call.</p>;
  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
      <div><label htmlFor="b-name">Your name</label><input id="b-name" required autoComplete="name" value={f.name} onChange={set('name')} /></div>
      <div><label htmlFor="b-email">Work email</label><input id="b-email" type="email" required autoComplete="email" value={f.email} onChange={set('email')} /></div>
      <div><label htmlFor="b-company">Company</label><input id="b-company" required autoComplete="organization" value={f.company} onChange={set('company')} /></div>
      <div><label htmlFor="b-plan">Interested in</label>
        <select id="b-plan" value={f.plan} onChange={set('plan')}>{B2B.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
      </div>
      <div><label htmlFor="b-country">Country</label>
        <select id="b-country" value={f.country} onChange={set('country')}><option value="US">United States</option><option value="IN">India</option><option value="OTHER">Other</option></select>
      </div>
      <div style={{ gridColumn: '1 / -1' }}><label htmlFor="b-note">What would you like help with? <span className="dim">(optional)</span></label>
        <textarea id="b-note" rows={3} maxLength={1000} value={f.note} onChange={set('note')} />
      </div>
      <div style={{ gridColumn: '1 / -1', display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <button className="btn btn-gold" type="submit" disabled={state === 'busy'}>{state === 'busy' ? 'Sending…' : 'Send enquiry'}</button>
        {state === 'error' && <span role="status" className="muted">That didn’t go through. Please try again in a moment.</span>}
        <span className="dim" style={{ fontSize: 12 }}>We use your details only to reply. See our <a href="/legal/privacy">Privacy policy</a>.</span>
      </div>
    </form>
  );
}
