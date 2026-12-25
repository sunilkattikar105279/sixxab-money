'use client';
// Client helpers shared by the sign-in page and the free-join form.
import { storedVisit } from './share';

/** Saves the join request on our side first (best effort), so the person is never lost if the email fails. */
export async function saveJoinRequest(email: string, extra: { kind?: 'retail' | 'b2b'; name?: string; company?: string; plan?: string; note?: string; country?: 'US' | 'IN' | 'OTHER'; page?: string } = {}): Promise<boolean> {
  let ref: string | undefined;
  try { ref = localStorage.getItem('sixxab_ref') ?? undefined; } catch { /* storage off */ }
  const v = storedVisit();
  try {
    const res = await fetch('/api/join', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, ...extra, ref, page: extra.page ?? location.pathname, utm: v ? { source: v.source, medium: v.medium, campaign: v.campaign, page: v.page } : undefined }),
    });
    return res.ok;
  } catch { return false; }
}

export type AuthProblem = 'not_authorized' | 'rate_limited' | 'exists' | 'bad_login' | 'unconfirmed' | 'bad_code' | 'other';

/** Turns a Supabase auth error into a plain message a visitor can act on. */
export function explainAuthError(message: string): { kind: AuthProblem; text: string } {
  const m = message.toLowerCase();
  if (m.includes('not authorized') || m.includes('not allowed') || m.includes('error sending') || m.includes('smtp'))
    return { kind: 'not_authorized', text: 'Your free spot is saved. Our sign-in email isn’t reaching new addresses yet, so we’ll email you the moment it’s switched on. Nothing else to do for now.' };
  if (m.includes('rate limit') || m.includes('too many') || m.includes('security purposes') || m.includes('only request this after'))
    return { kind: 'rate_limited', text: 'We just sent you an email. Use the code or link in it, or wait a minute and ask for a new one.' };
  if (m.includes('already registered') || m.includes('already been registered') || m.includes('user already exists'))
    return { kind: 'exists', text: 'That email already has an account. Sign in, or get a sign-in code by email below.' };
  if (m.includes('invalid login credentials'))
    return { kind: 'bad_login', text: 'That email and password don’t match. Try again, or get a sign-in code by email below.' };
  if (m.includes('email not confirmed'))
    return { kind: 'unconfirmed', text: 'Please confirm your email first: use the code or link in the email we sent, or get a new sign-in code below.' };
  if (m.includes('token') || m.includes('otp') || m.includes('expired') || m.includes('invalid'))
    return { kind: 'bad_code', text: 'That code didn’t work or has expired. Check the latest email, or get a new code.' };
  return { kind: 'other', text: 'Something went wrong on our side. Please try again in a moment.' };
}
