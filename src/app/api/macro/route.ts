import { NextResponse } from 'next/server';
import { loadResearchFacts } from '@/lib/data/research-facts';

export const revalidate = 3600;

// Public US macro and rupee readings from FRED, each with its date and series. SIXXAB Capital's macro desk reads this.
export async function GET() {
  const facts = await loadResearchFacts();
  if (!facts.length) return NextResponse.json({ error: 'Macro data unavailable' }, { status: 503 });
  return NextResponse.json({ facts, source: 'FRED, Federal Reserve Bank of St. Louis' }, { headers: { 'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400' } });
}
