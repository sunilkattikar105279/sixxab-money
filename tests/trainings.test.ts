import { describe, expect, it } from 'vitest';
import { mergeTrainings, playable, SEED_TRAININGS, visibleTo, type TrainingRow } from '@/lib/trainings';

describe('stage trainings', () => {
  it('has unique ids and trainings for all six stages', () => {
    expect(new Set(SEED_TRAININGS.map((t) => t.id)).size).toBe(SEED_TRAININGS.length);
    for (let n = 1; n <= 6; n++) expect(SEED_TRAININGS.some((t) => t.stage === n && t.status === 'approved')).toBe(true);
  });
  it('keeps AI-clone videos as drafts until a video exists and an admin approves it', () => {
    SEED_TRAININGS.filter((t) => t.format === 'video').forEach((t) => { expect(t.status).toBe('draft'); expect(t.videoUrl).toBeNull(); });
    expect(visibleTo(SEED_TRAININGS, true).some((t) => t.format === 'video')).toBe(false);
  });
  it('never sends members under 18 to paper trading', () => {
    visibleTo(SEED_TRAININGS, false).forEach((t) => expect(t.assets.some((a) => a.href.startsWith('/my-money/grow'))).toBe(false));
  });
  it('lets a database row approve, retire or add new trainings', () => {
    const rows: TrainingRow[] = [
      { id: 's1-video-24-hour', stage: 1, title: 'The 24-hour rule', summary: null, format: 'video', minutes: 2, video_url: 'https://media.viewmax.io/x/y.mp4', poster: null, script: null, assets: null, status: 'approved', sort: 4 },
      { id: 's1-needs-wants', stage: 1, title: 'Needs vs wants', summary: null, format: 'lesson', minutes: 5, video_url: null, poster: null, script: null, assets: null, status: 'retired', sort: 1 },
    ];
    const list = visibleTo(mergeTrainings(rows), false);
    expect(list.find((t) => t.id === 's1-video-24-hour')?.videoUrl).toContain('.mp4');
    expect(list.find((t) => t.id === 's1-needs-wants')).toBeUndefined();
    expect(list.find((t) => t.id === 's1-video-24-hour')?.assets.length).toBeGreaterThan(0);
  });
  it('plays videos only from allowed hosts', () => {
    expect(playable('https://media.viewmax.io/a/b.mp4')).toBe(true);
    expect(playable('https://abc.supabase.co/storage/v1/object/public/v/b.mp4')).toBe(true);
    expect(playable('https://example.com/b.mp4')).toBe(false);
    expect(playable('https://www.youtube.com/watch?v=x')).toBe(false);
  });
});
