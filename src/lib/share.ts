// Share links and social profiles for SIXXAB Money's public pages. Plain share URLs only: no third-party scripts,
// pixels or trackers. Every link carries utm_source / utm_medium / utm_campaign so a join request can record which
// channel brought it. Sunil's own posts use medium "social"; visitors' share buttons use medium "share".
import { SITE } from './site';

export const CAMPAIGN = 'money_founding';

export type SharePage = 'join' | 'platform' | 'pricing' | 'home';

export interface SharePageInfo { path: string; label: string; title: string; text: string }

export const SHARE_PAGES: Record<SharePage, SharePageInfo> = {
  join: {
    path: '/join', label: 'Free founding offer',
    title: 'Join SIXXAB Money free: AI for your money',
    text: 'SIXXAB Money is free to join: an AI money coach, a 6-stage money journey and plain-English market briefs for the US and India. The first 100 founding members keep it free for good.',
  },
  platform: {
    path: '/platform', label: 'The platform',
    title: 'SIXXAB Money: AI for money, finance and funds',
    text: 'SIXXAB Money: AI agents that teach money, from your first budget to corporate treasury, funds, cross-border money, gold and oil. Free to start.',
  },
  pricing: {
    path: '/pricing', label: 'Plans for people and companies',
    title: 'SIXXAB Money plans for people and companies',
    text: 'SIXXAB Money plans: free for people, with team, CFO and fund desks for companies.',
  },
  home: {
    path: '/', label: 'Home page',
    title: 'SIXXAB Money: your money coach for the US and India',
    text: 'Free money tools and a money coach for the US and India: plan your next pay, check a loan, spot a scam.',
  },
};

export const PLATFORMS = ['linkedin', 'whatsapp', 'x', 'facebook'] as const;
export type Platform = (typeof PLATFORMS)[number];
export const PLATFORM_LABEL: Record<Platform | 'copy', string> = { linkedin: 'LinkedIn', whatsapp: 'WhatsApp', x: 'X', facebook: 'Facebook', copy: 'Copy link' };

/** The page's link with its channel tags, e.g. https://money.sixxab.com/join?utm_source=linkedin&utm_medium=social&utm_campaign=money_founding */
export function taggedUrl(page: SharePage, source: string, medium: 'social' | 'share' = 'social', site = SITE.url): string {
  const q = new URLSearchParams({ utm_source: source, utm_medium: medium, utm_campaign: CAMPAIGN });
  return `${site}${SHARE_PAGES[page].path}?${q.toString()}`;
}

/** The platform's own "share this link" address, opened in a new tab. Nothing loads from the platform until it's clicked. */
export function shareUrl(platform: Platform, page: SharePage, medium: 'social' | 'share' = 'share', site = SITE.url): string {
  const url = taggedUrl(page, platform, medium, site);
  const text = SHARE_PAGES[page].text;
  const e = encodeURIComponent;
  switch (platform) {
    case 'linkedin': return `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}`;
    case 'whatsapp': return `https://wa.me/?text=${e(`${text} ${url}`)}`;
    case 'x': return `https://twitter.com/intent/tweet?text=${e(text)}&url=${e(url)}`;
    case 'facebook': return `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`;
  }
}

/**
 * SIXXAB Money's own profiles. A profile with no url isn't shown on the site; it's listed on the admin page as
 * "to create". Once a page exists, set its NEXT_PUBLIC_*_URL on Vercel and it appears everywhere without a code change.
 */
export type SocialKey = 'instagram' | 'youtube' | 'linkedin' | 'whatsapp' | 'facebook' | 'x';
export interface SocialProfile { key: SocialKey; label: string; handle: string; url: string | null }

export const SOCIAL: SocialProfile[] = [
  { key: 'instagram', label: 'Instagram', handle: '@sixxab_money', url: process.env.NEXT_PUBLIC_INSTAGRAM_URL || 'https://www.instagram.com/sixxab_money/' },
  { key: 'youtube', label: 'YouTube', handle: '@sixxab-money', url: process.env.NEXT_PUBLIC_YOUTUBE_URL || 'https://www.youtube.com/@sixxab-money' },
  { key: 'linkedin', label: 'LinkedIn', handle: 'SIXXAB Money', url: process.env.NEXT_PUBLIC_LINKEDIN_URL || null },
  { key: 'whatsapp', label: 'WhatsApp channel', handle: 'SIXXAB Money', url: process.env.NEXT_PUBLIC_WHATSAPP_URL || null },
  { key: 'facebook', label: 'Facebook', handle: 'SIXXAB Money', url: process.env.NEXT_PUBLIC_FACEBOOK_URL || null },
  { key: 'x', label: 'X', handle: '@sixxab_money', url: process.env.NEXT_PUBLIC_X_URL || null },
];

export const liveProfiles = () => SOCIAL.filter((s) => s.url);
export const profilesToCreate = () => SOCIAL.filter((s) => !s.url);

export interface Visit { source: string; medium: string; campaign: string; page: string }

const REFERRERS: [RegExp, string][] = [
  [/(^|\.)linkedin\.com$|(^|\.)lnkd\.in$/, 'linkedin'],
  [/(^|\.)facebook\.com$|(^|\.)fb\.com$|(^|\.)fb\.me$/, 'facebook'],
  [/(^|\.)t\.co$|(^|\.)x\.com$|(^|\.)twitter\.com$/, 'x'],
  [/(^|\.)whatsapp\.com$|(^|\.)wa\.me$/, 'whatsapp'],
  [/(^|\.)instagram\.com$/, 'instagram'],
  [/(^|\.)youtube\.com$|(^|\.)youtu\.be$/, 'youtube'],
  [/(^|\.)google\.[a-z.]+$/, 'google'],
];

const clip = (v: string | null | undefined) => String(v ?? '').trim().toLowerCase().replace(/[^a-z0-9_.-]+/g, '_').slice(0, 40);

/** The channel a visit came from: the link's utm tags, or else a known social site in the referrer. Null for a direct visit. */
export function visitFrom(search: string, referrer: string, pathname: string): Visit | null {
  const q = new URLSearchParams(search);
  const page = clip(pathname) || '/';
  const source = clip(q.get('utm_source'));
  if (source) return { source, medium: clip(q.get('utm_medium')), campaign: clip(q.get('utm_campaign')), page };
  let host = '';
  try { host = referrer ? new URL(referrer).hostname.toLowerCase() : ''; } catch { host = ''; }
  const hit = host ? REFERRERS.find(([re]) => re.test(host)) : undefined;
  return hit ? { source: hit[1], medium: 'referral', campaign: '', page } : null;
}

const VISIT_KEY = 'sixxab_visit';
const safe = <T,>(fn: () => T, dflt: T): T => { try { return fn(); } catch { return dflt; } };

/** Keeps the newest tagged visit in this browser so a join request can say which channel brought it. */
export function rememberVisit(): void {
  if (typeof window === 'undefined') return;
  const v = visitFrom(location.search, document.referrer, location.pathname);
  if (v) safe(() => localStorage.setItem(VISIT_KEY, JSON.stringify(v)), undefined);
}

export function storedVisit(): Visit | null {
  if (typeof window === 'undefined') return null;
  return safe(() => {
    const v = JSON.parse(localStorage.getItem(VISIT_KEY) ?? 'null');
    return v && typeof v.source === 'string' ? { source: clip(v.source), medium: clip(v.medium), campaign: clip(v.campaign), page: clip(v.page) } : null;
  }, null);
}
