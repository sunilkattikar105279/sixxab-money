'use client';
// One training on the admin page: approve, retire or send back to draft, and paste a produced video's link.
import { useState } from 'react';
import type { TrainingStatus } from '@/lib/trainings';

export function TrainingAdminRow({ id, status: initial, isVideo, videoUrl: initialUrl }: { id: string; status: TrainingStatus; isVideo: boolean; videoUrl: string | null }) {
  const [status, setStatus] = useState(initial);
  const [url, setUrl] = useState(initialUrl ?? '');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(next: TrainingStatus | undefined) {
    setBusy(true); setMsg(null);
    const res = await fetch('/api/admin/trainings', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id, ...(next ? { status: next } : {}), ...(isVideo ? { video_url: url.trim() || null } : {}) }),
    }).catch(() => null);
    const j = res ? await res.json().catch(() => ({})) : { error: 'Network error. Try again.' };
    if (res?.ok) { setStatus(j.status); setMsg('Saved'); } else setMsg(j.error ?? 'Could not save.');
    setBusy(false);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {isVideo && (
        <div style={{ display: 'flex', gap: 6 }}>
          <label className="sr" htmlFor={`v-${id}`}>Video link</label>
          <input id={`v-${id}`} placeholder="https://… .mp4" value={url} onChange={(e) => setUrl(e.target.value)} style={{ minHeight: 38 }} />
          <button type="button" className="btn btn-line" disabled={busy} onClick={() => void save(undefined)} style={{ minHeight: 38 }}>Save link</button>
        </div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
        <span className={`badge ${status === 'approved' ? 'live' : status === 'draft' ? 'next' : 'concept'}`}>{status}</span>
        {status !== 'approved' && <button type="button" className="btn btn-gold" disabled={busy} onClick={() => void save('approved')} style={{ minHeight: 36 }}>Approve</button>}
        {status !== 'draft' && <button type="button" className="btn btn-line" disabled={busy} onClick={() => void save('draft')} style={{ minHeight: 36 }}>Back to draft</button>}
        {status !== 'retired' && <button type="button" className="link-btn" disabled={busy} onClick={() => void save('retired')}>Retire</button>}
        {msg && <span role="status" className="dim" style={{ fontSize: 12 }}>{msg}</span>}
      </div>
    </div>
  );
}
