import { adminClient } from './supabase/admin';
import { memberClient } from './supabase/server';
import { mergeTrainings, type Training, type TrainingRow } from './trainings';

/** The full catalog: seed items with database rows laid over them. Read with the service role so a retired row
 *  always hides its seed item. Falls back to the seed when the database or table isn't there yet. */
export async function loadTrainings(): Promise<{ list: Training[]; fromDb: boolean }> {
  const db = adminClient();
  if (!db) return { list: mergeTrainings(null), fromDb: false };
  const { data, error } = await db.from('trainings').select('id, stage, title, summary, format, minutes, video_url, poster, script, assets, status, sort');
  return { list: mergeTrainings(error ? null : (data as TrainingRow[])), fromDb: !error };
}

/** The signed-in user's id when they are an admin, else null. */
export async function adminUserId(): Promise<string | null> {
  const sb = await memberClient();
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  const db = adminClient();
  if (!user || !db) return null;
  const { data } = await db.from('profiles').select('role').eq('id', user.id).single();
  return data?.role === 'admin' ? user.id : null;
}
