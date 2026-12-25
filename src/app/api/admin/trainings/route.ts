import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminClient } from '@/lib/supabase/admin';
import { adminUserId, loadTrainings } from '@/lib/trainings-server';

// Admin-only: approve, retire or return a training to draft, and add a produced video's link.
const Body = z.object({
  id: z.string().regex(/^[a-z0-9-]{3,60}$/),
  status: z.enum(['draft', 'approved', 'retired']).optional(),
  video_url: z.string().url().startsWith('https://').max(500).nullable().optional(),
  poster: z.string().url().startsWith('https://').max(500).nullable().optional(),
});

export async function POST(req: Request) {
  const adminId = await adminUserId();
  if (!adminId) return NextResponse.json({ error: 'Admins only.' }, { status: 403 });
  const b = Body.safeParse(await req.json().catch(() => ({})));
  if (!b.success) return NextResponse.json({ error: 'Check the link: it must start with https://.' }, { status: 400 });
  const db = adminClient()!;
  const { list, fromDb } = await loadTrainings();
  if (!fromDb) return NextResponse.json({ error: 'Run migration 0013 in Supabase first, then try again.' }, { status: 409 });
  const t = list.find((x) => x.id === b.data.id);
  if (!t) return NextResponse.json({ error: 'Training not found.' }, { status: 404 });

  const status = b.data.status ?? t.status;
  const videoUrl = b.data.video_url !== undefined ? b.data.video_url : t.videoUrl;
  if (status === 'approved' && t.format === 'video' && !videoUrl) return NextResponse.json({ error: 'Add the video link before approving a video.' }, { status: 400 });
  const now = new Date().toISOString();
  const row = {
    id: t.id, stage: t.stage, title: t.title, summary: t.summary, format: t.format, minutes: t.minutes,
    video_url: videoUrl, poster: b.data.poster !== undefined ? b.data.poster : t.poster,
    script: t.script.join('\n'), assets: t.assets, status, sort: t.sort, updated_at: now,
    ...(status === 'approved' && t.status !== 'approved' ? { approved_by: adminId, approved_at: now } : {}),
  };
  const { error } = await db.from('trainings').upsert(row, { onConflict: 'id' });
  if (error) return NextResponse.json({ error: 'Could not save. Try again.' }, { status: 500 });
  return NextResponse.json({ ok: true, status, video_url: videoUrl });
}
