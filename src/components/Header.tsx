import Link from 'next/link';
import { suggestions } from '@/lib/search';
import { memberClient } from '@/lib/supabase/server';
import { SxLogo } from '@/components/SxLogo';
import { SocialLinks } from '@/components/SocialLinks';

// [page key used by `active`, link, agent name, what it does]; agent names come from the team registry
const PUBLIC_TABS = [
  ['Home', '/', 'Home', ''], ['Platform', '/platform', 'Platform', 'AI for money'], ['Screener', '/screener', 'Quant', 'Screener'], ['Sectors', '/sectors', 'Delta', 'Sectors'], ['Levels', '/levels', 'Pivot', 'Levels'], ['Sentiment', '/sentiment', 'Pulse', 'Sentiment'],
  ['Economy', '/economy', 'Macro', 'Economy'], ['Liquidity', '/liquidity', 'Tide', 'Liquidity & M2'], ['Portfolios', '/portfolios', 'Portfolios', ''], ['Credit', '/credit', 'Spread', 'Credit & profits'], ['World & Policy', '/world', 'Geo', 'World & policy'], ['History', '/history', 'Epoch', 'Money history'], ['Maps', '/maps', 'Maps', ''], ['Practice', '/practice', 'Practice', ''], ['Journey', '/journey', 'Journey', ''], ['Learn', '/learn', 'Basis', 'Learn'], ['Agents', '/agents', 'Agents', ''], ['Pricing', '/pricing', 'Plans', ''],
] as const;

export async function Header({ active, market }: { active: string; market?: 'US' | 'IN' | 'GLOBAL' }) {
  const sb = await memberClient();
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  return (
    <header className="top">
      <div className="wrap row">
        <Link href="/" className="logo sx-logo" aria-label="SIXXAB Money home">
          <SxLogo unit="MONEY" />
        </Link>
        <form action="/ask" style={{ flex: '1 1 320px' }}>
          <label className="sr" htmlFor="q">Search a ticker, company, country or policy, or ask a question</label>
          <input id="q" name="q" type="search" list="search-suggest" autoComplete="off" enterKeyHint="search" placeholder="Search NVDA, Reliance, tariffs, Fed… or ask Mentor a question" />
          <datalist id="search-suggest">{suggestions().map((x) => <option key={x} value={x} />)}</datalist>
        </form>
        {market && (
          <nav className="seg" aria-label="Market">
            {(['US', 'IN', 'GLOBAL'] as const).map((m) => (
              <Link key={m} href={`/?m=${m}`} aria-current={m === market ? 'true' : undefined}>{m === 'IN' ? 'India' : m === 'GLOBAL' ? 'Global' : 'US'}</Link>
            ))}
          </nav>
        )}
        {user ? (
          <form action="/auth/signout" method="post" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Link href="/my-money" className="btn btn-gold">My Money</Link>
            <button className="btn" type="submit" style={{ background: 'transparent', color: 'var(--muted)', border: '1px solid var(--line2)' }}>Sign out</button>
          </form>
        ) : (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Link href="/login" className="btn btn-line">Sign in</Link>
            <Link href="/join" className="btn btn-gold">Join free</Link>
          </div>
        )}
      </div>
      <nav className="wrap nav" aria-label="Main">
        {PUBLIC_TABS.map(([key, href, name, role]) => (
          <Link key={href} href={href} aria-current={key === active ? 'page' : undefined} aria-label={role ? `${name}: ${role}` : undefined} title={role || undefined}>
            {name}{role && <span className="nav-role">{role}</span>}
          </Link>
        ))}
        {user && <Link href="/my-money" aria-current={active === 'My Money' ? 'page' : undefined} className="nav-member">My Money</Link>}
      </nav>
    </header>
  );
}

export function Footer({ note }: { note: string }) {
  return (
    <footer className="foot">
      <div className="foot-row">
        <span>{note}</span>
        <nav aria-label="Legal and status" className="foot-links">
          <Link href="/legal/disclosures">Disclosures</Link>
          <Link href="/legal/privacy">Privacy</Link>
          <Link href="/legal/terms">Terms</Link>
          <Link href="/platform">Platform</Link>
          <Link href="/pricing">Plans</Link>
          <Link href="/join">Join free</Link>
          <Link href="/agents">Meet the agents</Link>
          <Link href="/brand">Brand kit</Link>
          <Link href="/metrics">Open metrics</Link>
          <Link href="/status">Status</Link>
        </nav>
      </div>
      <SocialLinks compact label="SIXXAB Money on social media" />
      <p className="foot-legal">
        SIXXAB Money provides financial education only. It is not a registered investment adviser or broker-dealer, and not a SEBI-registered adviser or research analyst. Scores, setups and levels are educational scenarios, not recommendations. Investing involves risk, including loss of principal. Market data may be delayed. <Link href="/legal/disclosures">Read the full disclosures</Link>.
      </p>
    </footer>
  );
}
