import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getMember } from '@/lib/member';
import { checkLimits, visitorKey, WRITE_RULE } from '@/lib/ratelimit';
import { ASSET_CLASSES, riskReport, type Holding } from '@/lib/portfolio-risk';

// Whole-portfolio holdings for the signed-in member (row-level security keeps them private) and their risk check-up.

const HoldingIn = z.object({
  label: z.string().trim().min(1).max(80),
  account: z.string().trim().max(40).default('Main'),
  asset_class: z.enum(ASSET_CLASSES),
  sector: z.string().trim().max(40).nullish(),
  country: z.string().trim().toUpperCase().length(2).default('IN'),
  currency: z.string().trim().toUpperCase().length(3).default('INR'),
  value: z.coerce.number().min(0).max(1e12),
  cost: z.coerce.number().min(0).max(1e12).nullish(),
  beta: z.coerce.number().min(-3).max(5).nullish(),
});

type Row = { id: string; label: string; account: string; asset_class: Holding['assetClass']; sector: string | null; country: string; currency: string; value: number; cost: number | null; beta: number | null };

const toHolding = (r: Row): Holding => ({ label: r.label, assetClass: r.asset_class, value: Number(r.value), sector: r.sector, country: r.country, currency: r.currency, cost: r.cost == null ? null : Number(r.cost), beta: r.beta == null ? null : Number(r.beta) });

async function load(m: NonNullable<Awaited<ReturnType<typeof getMember>>>) {
  const id = m.member?.id as string;
  const [h, f] = await Promise.all([
    m.sb.from('wp_holdings').select('id, label, account, asset_class, sector, country, currency, value, cost, beta').eq('member_id', id).order('value', { ascending: false }),
    m.sb.from('wp_cash_flows').select('day, amount').eq('member_id', id).order('day'),
  ]);
  if (h.error) return { missing: true as const };
  const rows = (h.data ?? []) as Row[];
  const flows = (f.data ?? []).map((x) => ({ date: x.day as string, amount: Number(x.amount) }));
  return { missing: false as const, holdings: rows, report: riskReport(rows.map(toHolding), flows) };
}

export async function GET() {
  const m = await getMember();
  if (!m?.member) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  return NextResponse.json(await load(m), { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(req: Request) {
  if (await checkLimits(visitorKey(req), [WRITE_RULE])) return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
  const m = await getMember();
  if (!m?.member) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  const parsed = HoldingIn.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'Please check the holding: name, type and value are needed.' }, { status: 400 });
  const { error } = await m.sb.from('wp_holdings').insert({ ...parsed.data, member_id: m.member.id, updated_at: new Date().toISOString() });
  if (error) return NextResponse.json({ error: 'Could not save. Please try again.' }, { status: 400 });
  return NextResponse.json(await load(m));
}

export async function DELETE(req: Request) {
  if (await checkLimits(visitorKey(req), [WRITE_RULE])) return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
  const m = await getMember();
  if (!m?.member) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  const id = new URL(req.url).searchParams.get('id') ?? '';
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: 'Unknown holding.' }, { status: 400 });
  const { error } = await m.sb.from('wp_holdings').delete().eq('id', id).eq('member_id', m.member.id);
  if (error) return NextResponse.json({ error: 'Could not remove. Please try again.' }, { status: 400 });
  return NextResponse.json(await load(m));
}
