import Link from 'next/link';
import { suggestions } from '@/lib/search';
import { memberClient } from '@/lib/supabase/server';
import { SxLogo } from '@/components/SxLogo';
import { SocialLinks } from '@/components/SocialLinks';
import { MENU, tabOf } from '@/lib/nav';

export async function Header({ active, market }: { active: string; market?: 'US' | 'IN' | 'GLOBAL' }) {
  const sb = await memberClient();
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  const tab = tabOf(active);
  return (
    <header className="top">
      <div className="wrap row">
        <Link href="/" className="logo sx-logo" aria-label="SIXXAB Money home">
          <SxLogo unit="MONEY" />
        </Link>
        {active !== 'Home' && <form action="/ask" className="top-search">
          <label className="sr" htmlFor="q">Search a ticker, company, country or policy, or ask a question</label>
          <input id="q" name="q" type="search" list="search-suggest" autoComplete="off" enterKeyHint="search" placeholder="Search NVDA, Reliance, tariffs, Fed… or ask Mentor a question" />
          <datalist id="search-suggest">{suggestions().map((x) => <option key={x} value={x} />)}</datalist>
        </form>}
        {market && (
          <nav className="seg" aria-label="Market">
            {(['US', 'IN', 'GLOBAL'] as const).map((m) => (
              <Link key={m} href={`/markets?m=${m}`} aria-current={m === market ? 'true' : undefined}>{m === 'IN' ? 'India' : m === 'GLOBAL' ? 'Global' : 'US'}</Link>
            ))}
          </nav>
        )}
        {user ? (
          <form action="/auth/signout" method="post" className="top-acts">
            <Link href="/my-money" className="btn btn-gold">My Money</Link>
            <button className="btn" type="submit" style={{ background: 'transparent', color: 'var(--muted)', border: '1px solid var(--line2)' }}>Sign out</button>
          </form>
        ) : (
          <div className="top-acts">
            <Link href="/login" className="btn btn-line">Sign in</Link>
            <Link href="/join" className="btn btn-gold">Join free</Link>
          </div>
        )}
      </div>
      <nav className="wrap nav" aria-label="Main">
        {MENU.map((t) => <Link key={t.key} href={t.href} aria-current={t === tab ? 'page' : undefined}>{t.label}</Link>)}
        {user && <Link href="/my-money" aria-current={active === 'My Money' ? 'page' : undefined} className="nav-member">My Money</Link>}
      </nav>
      {tab && tab.pages.length > 0 && (
        <nav className="wrap subnav" aria-label={tab.label}>
          {tab.pages.filter((p) => !p.more || p.key === active).map((p) => <Link key={p.key} href={p.href} aria-current={p.key === active ? 'page' : undefined}>{p.label}</Link>)}
          {tab.pages.some((p) => p.more) && (
            <details className="subnav-more"><summary>More</summary><div>{tab.pages.filter((p) => p.more).map((p) => <Link key={p.key} href={p.href}>{p.label}</Link>)}</div></details>
          )}
        </nav>
      )}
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
          <Link href="/brief">Daily briefs</Link>
        </nav>
      </div>
      <nav aria-label="The SIXXAB family" className="foot-links">
        <a href="https://sixxab.ai/">SIXXAB AI</a>
        <a href="https://algo.sixxab.com/">SIXXAB Money Algo</a>
        <a href="https://capital.sixxab.com/">SIXXAB Capital</a>
        <a href="https://school.sixxab.com/">SIXXAB School</a>
        <a href="https://library.sixxab.com/">SIXXAB Library</a>
        <a href="https://brands.sixxab.ai/brands">SIXXAB Brands</a>
        <a href="https://sunilkattikar.com/">Founder: Sunil Kattikar</a>
      </nav>
      <SocialLinks compact label="SIXXAB Money on social media" />
      <p className="foot-legal">
        SIXXAB Money provides financial education only. It is not a registered investment adviser or broker-dealer, and not a SEBI-registered adviser or research analyst. Scores, setups and levels are educational scenarios, not recommendations. Investing involves risk, including loss of principal. Market data may be delayed. <Link href="/legal/disclosures">Read the full disclosures</Link>.
      </p>
    </footer>
  );
}
