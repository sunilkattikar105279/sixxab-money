import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
import { allBriefs, datesWithStory } from '@/lib/briefs';

const PAGES: [string, MetadataRoute.Sitemap[number]['changeFrequency'], number][] = [
  ['/', 'weekly', 1], ['/tools', 'monthly', 0.9], ['/tools/growth-plan', 'monthly', 0.95], ['/tools/loan-cost', 'monthly', 0.95], ['/tools/message-check', 'monthly', 0.95], ['/markets', 'daily', 0.8], ['/join', 'weekly', 0.95], ['/platform', 'weekly', 0.9], ['/pricing', 'monthly', 0.8], ['/screener', 'daily', 0.8], ['/maps', 'daily', 0.8], ['/economy', 'daily', 0.8],
  ['/world', 'daily', 0.7], ['/learn', 'weekly', 0.8], ['/journey', 'weekly', 0.9], ['/sectors', 'daily', 0.8], ['/metrics', 'daily', 0.5], ['/agents', 'monthly', 0.6], ['/research', 'monthly', 0.7], ['/levels', 'daily', 0.6], ['/sentiment', 'daily', 0.8], ['/history', 'monthly', 0.8], ['/credit', 'daily', 0.8], ['/liquidity', 'daily', 0.8], ['/portfolios', 'weekly', 0.9], ['/ask', 'monthly', 0.6], ['/brief', 'daily', 0.8], ['/practice', 'weekly', 0.9], ['/practice/models', 'daily', 0.8], ['/practice/paper', 'monthly', 0.7], ['/practice/goals', 'monthly', 0.7],
  ['/legal/disclosures', 'yearly', 0.3], ['/legal/privacy', 'yearly', 0.3], ['/legal/terms', 'yearly', 0.3],
];

export const revalidate = 3600;

// Each daily brief with a story file gets its own dated page in the sitemap.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const briefs = datesWithStory(await allBriefs()).map((d) => ({ url: `${SITE.url}/brief/${d}`, changeFrequency: 'yearly' as const, priority: 0.6, lastModified: new Date(`${d}T12:00:00Z`) }));
  return [...PAGES.map(([path, changeFrequency, priority]) => ({ url: `${SITE.url}${path}`, changeFrequency, priority, lastModified: new Date() })), ...briefs];
}
