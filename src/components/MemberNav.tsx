'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ITEMS = [
  { href: '/my-money', label: 'Dashboard', hint: 'Today' },
  { href: '/my-money/journey', label: 'Journey', hint: 'Your 6 stages' },
  { href: '/my-money/trainings', label: 'Trainings', hint: 'For your stage' },
  { href: '/my-money/portfolio', label: 'Portfolio', hint: 'Everything, risk first' },
  { href: '/my-money/manage', label: 'Manage money', hint: 'Budget, debts, net worth' },
  { href: '/my-money/grow', label: 'Grow money', hint: 'Signals and auto-trades' },
];

const OWNER_ITEMS = [{ href: '/my-money/fo', label: 'F&O Trader', hint: 'Owner only' }];

export function MemberNav({ owner = false }: { owner?: boolean }) {
  const path = usePathname();
  return (
    <nav className="member-nav" aria-label="My Money">
      {[...ITEMS, ...(owner ? OWNER_ITEMS : [])].map((i) => {
        const on = i.href === '/my-money' ? path === i.href : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} aria-current={on ? 'page' : undefined}>
            <span className="member-nav-label">{i.label}</span>
            <span className="member-nav-hint">{i.hint}</span>
          </Link>
        );
      })}
    </nav>
  );
}
