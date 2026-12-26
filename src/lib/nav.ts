// The menu: five tabs. Related pages sit in a second row inside their tab, so no old address changes.
export interface SubPage { key: string; href: string; label: string; more?: boolean }
export interface Tab { key: string; href: string; label: string; pages: SubPage[] }

export const MENU: Tab[] = [
  { key: 'Home', href: '/', label: 'Home', pages: [] },
  { key: 'Tools', href: '/tools', label: 'Free tools', pages: [
    { key: 'Growth plan', href: '/tools/growth-plan', label: 'Growth plan' }, { key: 'Loan cost', href: '/tools/loan-cost', label: 'Real loan cost' }, { key: 'Message check', href: '/tools/message-check', label: 'Scam check' }, { key: 'Practice', href: '/practice', label: 'Practice investing' },
  ] },
  { key: 'Markets', href: '/markets', label: 'Markets', pages: [
    { key: 'Markets', href: '/markets', label: 'Today' }, { key: 'Screener', href: '/screener', label: 'Stocks' }, { key: 'Sectors', href: '/sectors', label: 'Sectors' }, { key: 'Economy', href: '/economy', label: 'Economy' }, { key: 'World & Policy', href: '/world', label: 'World' }, { key: 'Portfolios', href: '/portfolios', label: 'Portfolios' },
    { key: 'Sentiment', href: '/sentiment', label: 'Market mood', more: true }, { key: 'Levels', href: '/levels', label: 'Price levels', more: true }, { key: 'Liquidity', href: '/liquidity', label: 'Money supply', more: true }, { key: 'Credit', href: '/credit', label: 'Credit and profits', more: true }, { key: 'Maps', href: '/maps', label: 'Maps', more: true },
  ] },
  { key: 'Learn', href: '/learn', label: 'Learn', pages: [
    { key: 'Learn', href: '/learn', label: 'Lessons' }, { key: 'Journey', href: '/journey', label: 'Six stages' }, { key: 'History', href: '/history', label: 'Money history' },
  ] },
  { key: 'Ask', href: '/ask', label: 'Coach', pages: [
    { key: 'Ask', href: '/ask', label: 'Ask' }, { key: 'Agents', href: '/agents', label: 'Meet the agents' }, { key: 'Platform', href: '/platform', label: 'How it works' },
  ] },
];

/** The tab a page belongs to, from the key it passes to the header. */
export const tabOf = (active: string): Tab | undefined => MENU.find((t) => t.key === active || t.pages.some((p) => p.key === active));
