// F&O Trader scan: npx tsx scripts/fo-scan.ts [brief|scan]
// brief: 8:30 IST pre-market read. scan: every 15 minutes, 9:45–14:30 IST. Writes agent runs and signal cards;
// never places an order. Needs NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY; UPSTOX_ACCESS_TOKEN for live
// candles and the option chain (Yahoo is used for candles without it, but no chain means no signal).
import { createClient } from '@supabase/supabase-js';
import { runScan } from '../src/lib/fo-scan';

const mode = process.argv[2] === 'brief' ? 'brief' : 'scan';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error('Supabase URL and service-role key are required.'); process.exit(1); }
const db = createClient(url, key, { auth: { persistSession: false } });

async function main() {
  const r = await runScan(db, new Date(), mode);
  for (const run of r.runs) console.log(`${run.agent.padEnd(11)} ${run.status.padEnd(8)} ${run.note}`);
  for (const l of r.log) console.log(l);
  console.log(r.signal ? `Signal: ${r.signal.underlying} ${r.signal.side} ${r.signal.strike} · ${r.signal.grade} ${r.signal.score} · ${r.signal.status}` : 'No signal this run');
}

main().catch((e) => { console.error(e); process.exit(1); });
