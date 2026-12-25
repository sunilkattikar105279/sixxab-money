// Upstox option data for Nifty and stock options: expiries, lot size and the option chain with greeks.
// Needs UPSTOX_ACCESS_TOKEN. `underlying` is 'NIFTY' or an NSE stock symbol such as RELIANCE.
import type { ChainRow } from '../fo-agents';
import { instrumentKey } from './upstox';

const NIFTY = 'NSE_INDEX|Nifty 50';
const headers = () => ({ Accept: 'application/json', Authorization: `Bearer ${process.env.UPSTOX_ACCESS_TOKEN}` });
const keyOf = async (underlying: string) => (underlying === 'NIFTY' ? NIFTY : await instrumentKey(underlying));

/** Option expiries (YYYY-MM-DD, soonest first) and the contract lot size. */
export async function optionContracts(underlying: string): Promise<{ expiries: string[]; lot: number | null }> {
  if (!process.env.UPSTOX_ACCESS_TOKEN) return { expiries: [], lot: null };
  const key = await keyOf(underlying); if (!key) return { expiries: [], lot: null };
  const res = await fetch(`https://api.upstox.com/v2/option/contract?instrument_key=${encodeURIComponent(key)}`, { headers: headers(), cache: 'no-store', signal: AbortSignal.timeout(20_000) });
  if (!res.ok) return { expiries: [], lot: null };
  const j = (await res.json()) as { data?: { expiry: string; lot_size?: number }[] };
  const data = j.data ?? [];
  return { expiries: [...new Set(data.map((c) => c.expiry))].sort(), lot: data[0]?.lot_size ?? null };
}

type Side = { market_data?: { ltp?: number; bid_price?: number; ask_price?: number; oi?: number; prev_oi?: number }; option_greeks?: { delta?: number; iv?: number } };
type Row = { strike_price: number; underlying_spot_price?: number; call_options?: Side; put_options?: Side };

const leg = (s: Side | undefined) => ({
  ltp: Number(s?.market_data?.ltp ?? 0), bid: Number(s?.market_data?.bid_price ?? 0), ask: Number(s?.market_data?.ask_price ?? 0),
  delta: Number(s?.option_greeks?.delta ?? 0), iv: Number(s?.option_greeks?.iv ?? 0),
  oi: Number(s?.market_data?.oi ?? 0), oiChange: Number(s?.market_data?.oi ?? 0) - Number(s?.market_data?.prev_oi ?? 0),
});

/** The option chain for one underlying and expiry, with the spot price. */
export async function optionChain(underlying: string, expiry: string): Promise<{ spot: number | null; rows: ChainRow[] }> {
  if (!process.env.UPSTOX_ACCESS_TOKEN) return { spot: null, rows: [] };
  const key = await keyOf(underlying); if (!key) return { spot: null, rows: [] };
  const res = await fetch(`https://api.upstox.com/v2/option/chain?instrument_key=${encodeURIComponent(key)}&expiry_date=${expiry}`, { headers: headers(), cache: 'no-store', signal: AbortSignal.timeout(20_000) });
  if (!res.ok) return { spot: null, rows: [] };
  const j = (await res.json()) as { data?: Row[] };
  const data = j.data ?? [];
  return { spot: data[0]?.underlying_spot_price ?? null, rows: data.map((r) => ({ strike: r.strike_price, ce: leg(r.call_options), pe: leg(r.put_options) })) };
}

/** NSE F&O ban list (stocks where no new positions may be opened). Null when the file can't be read. */
export async function fnoBanList(): Promise<string[] | null> {
  const res = await fetch('https://nsearchives.nseindia.com/content/fo/fo_secban.csv', { headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'text/csv' }, cache: 'no-store', signal: AbortSignal.timeout(15_000) }).catch(() => null);
  if (!res?.ok) return null;
  return (await res.text()).split(/\r?\n/).slice(1).map((l) => l.split(',').at(-1)?.trim().toUpperCase() ?? '').filter((s) => /^[A-Z0-9&-]+$/.test(s));
}
