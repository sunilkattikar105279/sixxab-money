import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getMember } from '@/lib/member';
import { adminClient } from '@/lib/supabase/admin';
import { checkLimits, visitorKey, WRITE_RULE } from '@/lib/ratelimit';
import { checkSignal, dayIST, DEFAULT_ACCOUNTS, LOT, lotsFor, type FoOrder, type FoSignal } from '@/lib/fo';

// Owner-only controls for the F&O Trader: arm or disarm Zerodha, kill switch, pause, approve or skip a signal,
// log a Groww fill, request an exit, decide a rule proposal. Postgres triggers repeat every cap.

const Body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('arm') }),
  z.object({ action: z.literal('disarm') }),
  z.object({ action: z.literal('kill') }),
  z.object({ action: z.literal('release') }),
  z.object({ action: z.literal('pause') }),
  z.object({ action: z.literal('resume') }),
  z.object({ action: z.literal('approve'), signalId: z.number().int().positive() }),
  z.object({ action: z.literal('skip'), signalId: z.number().int().positive(), reason: z.string().trim().min(2).max(200) }),
  z.object({ action: z.literal('groww-fill'), signalId: z.number().int().positive(), price: z.number().positive().max(10_000) }),
  z.object({ action: z.literal('exit'), orderId: z.number().int().positive() }),
  z.object({ action: z.literal('journal'), orderId: z.number().int().positive(), note: z.string().trim().max(500), rulesFollowed: z.boolean() }),
  z.object({ action: z.literal('proposal'), id: z.number().int().positive(), decision: z.enum(['approved', 'rejected']) }),
]);
type Action = z.infer<typeof Body>['action'];
const NEEDS_2FA: Action[] = ['arm', 'release', 'approve'];
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

const sundayAfter = (today: string) => { const d = new Date(today + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7)); return d.toISOString().slice(0, 10); };

export async function POST(req: Request) {
  if (await checkLimits(visitorKey(req), [WRITE_RULE])) return fail('Too many requests. Please wait a minute.', 429);
  const m = await getMember();
  if (m?.member?.role !== 'admin') return fail('Not found.', 404);
  const db = adminClient();
  if (!db) return fail('Not configured.', 503);
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail('Check the request and try again.');
  const b = parsed.data;

  if (NEEDS_2FA.includes(b.action) && process.env.FO_REQUIRE_2FA !== 'false') {
    const { data } = await m.sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (data?.currentLevel !== 'aal2') return fail('Confirm with two-step sign-in first: open F&O Trader › Two-step sign-in.', 403);
  }
  const now = new Date(), today = dayIST(now);
  const audit = (event: string, detail: Record<string, unknown> = {}) => db.from('fo_audit').insert({ actor: 'owner', event, detail });

  switch (b.action) {
    case 'arm': case 'disarm': {
      const { data: st } = await db.from('fo_settings').select('kill_switch').eq('id', 1).single();
      if (b.action === 'arm' && st?.kill_switch) return fail('Release the kill switch before arming.');
      const { error } = await db.from('fo_accounts').update({ armed_on: b.action === 'arm' ? today : null }).eq('broker', 'kite');
      if (error) return fail(error.message);
      await audit(b.action === 'arm' ? `Armed Zerodha automatic mode for ${today}` : 'Disarmed Zerodha automatic mode');
      break;
    }
    case 'kill': case 'release': {
      await db.from('fo_settings').update({ kill_switch: b.action === 'kill', updated_at: now.toISOString() }).eq('id', 1);
      if (b.action === 'kill') {
        await db.from('fo_accounts').update({ armed_on: null }).eq('broker', 'kite');
        await db.from('fo_signals').update({ status: 'expired' }).eq('status', 'sent');
      }
      await audit(b.action === 'kill' ? 'Kill switch on: all trading stopped' : 'Kill switch released');
      break;
    }
    case 'pause': case 'resume': {
      await db.from('fo_settings').update({ paused_until: b.action === 'pause' ? sundayAfter(today) : null, updated_at: now.toISOString() }).eq('id', 1);
      await audit(b.action === 'pause' ? 'Signals paused for the rest of the week' : 'Signals resumed');
      break;
    }
    case 'approve': case 'skip': {
      const { data: s } = await db.from('fo_signals').select('*').eq('id', b.signalId).single();
      if (!s || s.status !== 'sent') return fail('This card is no longer open.');
      if (b.action === 'skip') {
        await db.from('fo_signals').update({ status: 'skipped', decided_at: now.toISOString(), skip_reason: b.reason }).eq('id', b.signalId);
        await audit(`Skipped signal ${b.signalId}`, { reason: b.reason });
        break;
      }
      const [{ data: st }, { data: orders }, { data: taken }] = await Promise.all([
        db.from('fo_settings').select('*').eq('id', 1).single(),
        db.from('fo_orders').select('signal_id, account, lots, lot, entry, stop, exit, status, opened_on').gte('opened_on', today.slice(0, 8) + '01'),
        db.from('fo_signals').select('created_at').eq('status', 'approved').gte('created_at', new Date(now.getTime() - 40 * 86_400_000).toISOString()),
      ]);
      const sig: FoSignal = { id: s.id, underlying: s.underlying ?? 'NIFTY', lot: s.lot ?? LOT, grade: s.grade, score: s.score, side: s.side, expiry: s.expiry, strike: s.strike, entry: Number(s.entry), stop: Number(s.stop), target: Number(s.target), createdAt: s.created_at, validUntil: s.valid_until, status: s.status };
      const ord: FoOrder[] = (orders ?? []).map((o) => ({ signalId: o.signal_id, account: o.account, lots: o.lots, lot: o.lot ?? LOT, entry: Number(o.entry), stop: Number(o.stop), exit: o.exit == null ? null : Number(o.exit), status: o.status, openedOn: o.opened_on }));
      const r = checkSignal({ signal: sig, accounts: DEFAULT_ACCOUNTS, orders: ord, approvedSignals: (taken ?? []).map((t) => ({ createdAt: t.created_at })), killSwitch: !!st?.kill_switch, pausedUntil: st?.paused_until ?? null, now });
      if (!r.allow) return fail(r.reasons.join('. '));
      await db.from('fo_signals').update({ status: 'approved', decided_at: now.toISOString() }).eq('id', b.signalId);
      await audit(`Approved signal ${b.signalId}`, { lots: r.lots, risk: r.risk });
      // The Zerodha order itself is placed by the order service on the static-IP server, which reads approved signals.
      break;
    }
    case 'groww-fill': {
      const { data: s } = await db.from('fo_signals').select('id, status, stop, lot').eq('id', b.signalId).single();
      if (!s || s.status !== 'approved') return fail('Approve the card before logging a Groww fill.');
      const lot = Number(s.lot ?? LOT);
      const lots = lotsFor(2000, b.price, Number(s.stop), 1, lot);
      if (lots < 1) return fail('At that price one lot would risk more than ₹2,000. Exit or log the real price.');
      const { error } = await db.from('fo_orders').insert({ signal_id: b.signalId, account: 'groww', lots: 1, lot, entry: b.price, stop: Number(s.stop), status: 'open', placed_by: 'owner' });
      if (error) return fail(error.message);
      await audit(`Logged Groww fill: 1 lot at ${b.price}`, { signalId: b.signalId });
      break;
    }
    case 'exit': {
      const { data: o } = await db.from('fo_orders').select('id, account, status').eq('id', b.orderId).single();
      if (!o || o.status !== 'open') return fail('That position is not open.');
      await audit(`Exit requested for order ${b.orderId} (${o.account})`, { orderId: b.orderId });
      // Zerodha exits go through the order service; Groww exits are done by hand in the Groww app, then logged.
      break;
    }
    case 'journal': {
      const { error } = await db.from('fo_orders').update({ note: b.note, rules_followed: b.rulesFollowed }).eq('id', b.orderId);
      if (error) return fail(error.message);
      break;
    }
    case 'proposal': {
      await db.from('fo_proposals').update({ status: b.decision === 'approved' ? 'testing' : 'rejected', decided_at: now.toISOString() }).eq('id', b.id).eq('status', 'proposed');
      await audit(`${b.decision === 'approved' ? 'Approved for testing' : 'Rejected'}: proposal ${b.id}`);
      break;
    }
  }
  return NextResponse.json({ ok: true });
}
