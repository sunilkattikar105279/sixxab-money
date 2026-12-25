import { ogCard, OG_SIZE } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'AI for money, finance and funds';

export default function Image() {
  return ogCard('AI for money, finance and funds', 'People, companies, funds, cross-border money, gold and oil: one agent platform', 'The SIXXAB Money platform');
}
