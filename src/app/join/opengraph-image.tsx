import { ogCard, OG_SIZE } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'AI for your money. Free to join.';

export default function Image() {
  return ogCard('AI for your money. Free to join.', 'AI money coach, 6-stage journey and trainings for the US and India', 'Founding offer: 100 free spots');
}
