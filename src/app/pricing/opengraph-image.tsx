import { ogCard, OG_SIZE } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Plans for people and companies';

export default function Image() {
  return ogCard('Plans for people and companies', 'Free for people. Team, CFO and fund desks for companies.', 'SIXXAB Money plans');
}
