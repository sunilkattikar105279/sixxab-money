'use client';
// Remembers which channel (utm tags or a social referrer) brought this visit, so a join request can record it.
// Also catches Supabase auth errors that arrive in the address bar's #fragment (an expired email link), which the
// server never sees, and sends the visitor to sign-in with a clear message instead of a blank home page.
import { useEffect } from 'react';
import { rememberVisit } from '@/lib/share';

export function VisitTracker() {
  useEffect(() => {
    rememberVisit();
    const h = location.hash;
    if (h.includes('error_code=') || h.includes('error_description=')) location.replace('/login?error=link');
  }, []);
  return null;
}
