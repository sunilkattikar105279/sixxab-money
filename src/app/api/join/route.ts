import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminClient } from '@/lib/supabase/admin';
import { checkLimits, visitorKey, WRITE_RULE } from '@/lib/ratelimit';

// Saves a free-join request (retail) or a business enquiry (b2b) before any sign-in email is sent, so a person is
// never lost if the email fails. Always answers ok to the visitor; never reveals whether an email is already known.
const clip = (n: number) => z.string().trim().max(n).optional().transform((v) => (v ? v : undefined));
const Body = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  kind: z.enum(['retail', 'b2b']).default('retail'),
  name: clip(120),
  company: clip(160),
  plan: clip(40),
  note: clip(1000),
  country: z.enum(['US', 'IN', 'OTHER']).optional(),
  ref: z.string().regex(/^[a-z0-9]{4,16}$/i).optional(),
  utm: z.object({ source: clip(40), medium: clip(40), campaign: clip(40), page: clip(80) }).optional(),
  page: clip(80),
});

export async function POST(req: Request) {
  const b = Body.safeParse(await req.json().catch(() => ({})));
  if (!b.success) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  if (await checkLimits(visitorKey(req), [WRITE_RULE])) return NextResponse.json({ error: 'Too many tries. Please wait a minute.' }, { status: 429 });

  const db = adminClient();
  if (!db) return NextResponse.json({ ok: true, saved: false });
  const d = b.data;
  const row = {
    email: d.email, kind: d.kind, name: d.name ?? null, company: d.company ?? null, plan: d.plan ?? null, note: d.note ?? null,
    country: d.country ?? null, ref_code: d.ref?.toLowerCase() ?? null,
    utm_source: d.utm?.source ?? null, utm_medium: d.utm?.medium ?? null, utm_campaign: d.utm?.campaign ?? null,
    page: d.page ?? d.utm?.page ?? null, updated_at: new Date().toISOString(),
  };
  // One row per email and kind: a repeat request refreshes the details and the channel it came from.
  const { error } = await db.from('join_requests').upsert(row, { onConflict: 'email,kind', ignoreDuplicates: false });
  // If the table isn't there yet (migration 0013 not run), still answer ok so sign-up carries on.
  return NextResponse.json({ ok: true, saved: !error });
}
