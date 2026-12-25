// Upstox option data for Nifty: expiries and the option chain with greeks. Needs UPSTOX_ACCESS_TOKEN.
import type { ChainRow } from '../fo-agents';

const NIFTY = 'NSE_INDEX|Nifty 50';
const headers = () => ({ Accept: 'application/json', Authorization: `Bearer ${process.env.UPSTOX_ACCESS_TOKEN}` });

/** Nifty option expiries (YYYY-MM-DD), soonest first. */
export async function niftyExpiries(): Promise<string[]> {
  if (!process.env.UPSTOX_ACCESS_TOKEN) return [];
  const res = await fetch(`https://api.upstox.com/v2/option/contract?instrument_key=${encodeURIComponent(NIFTY)}`, { headers: headers(), cache: 'no-store', signal: AbortSignal.timeout(20_000) });
  if (!res.ok) return [];
  const j = (await res.json()) as { data?: { expiry: string }[] };
  return [...new Set((j.data ?? []).map((c) => c.expiry))].sort();
}

type Side = { market_data?: { ltp?: number; bid_price?: number; ask_price?: number; oi?: number; prev_oi?: number }; option_greeks?: { delta?: number; iv?: number } };
type Row = { strike_price: number; underlying_spot_price?: number; call_options?: Side; put_options?: Side };

const leg = (s: Side | undefined) => ({
  ltp: Number(s?.market_data?.ltp ?? 0), bid: Number(s?.market_data?.bid_price ?? 0), ask: Number(s?.market_data?.ask_price ?? 0),
  delta: Number(s?.option_greeks?.delta ?? 0), iv: Number(s?.option_greeks?.iv ?? 0),
  oi: Number(s?.market_data?.oi ?? 0), oiChange: Number(s?.market_data?.oi ?? 0) - Number(s?.market_data?.prev_oi ?? 0),
});

/** The Nifty option chain for one expiry, with the spot price. */
export async function niftyChain(expiry: string): Promise<{ spot: number | null; rows: ChainRow[] }> {
  if (!process.env.UPSTOX_ACCESS_TOKEN) return { spot: null, rows: [] };
  const res = await fetch(`https://api.upstox.com/v2/option/chain?instrument_key=${encodeURIComponent(NIFTY)}&expiry_date=${expiry}`, { headers: headers(), cache: 'no-store', signal: AbortSignal.timeout(20_000) });
  if (!res.ok) return { spot: null, rows: [] };
  const j = (await res.json()) as { data?: Row[] };
  const data = j.data ?? [];
  return { spot: data[0]?.underlying_spot_price ?? null, rows: data.map((r) => ({ strike: r.strike_price, ce: leg(r.call_options), pe: leg(r.put_options) })) };
}
