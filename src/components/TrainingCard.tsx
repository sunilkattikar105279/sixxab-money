import Link from 'next/link';
import { FORMAT_LABEL, playable, type Training } from '@/lib/trainings';

/** One approved training in the member console: the video (if made), the steps, and the tools and agents to use. */
export function TrainingCard({ t, compact }: { t: Training; compact?: boolean }) {
  return (
    <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div className="hub-head"><span className="tag gold">{FORMAT_LABEL[t.format]} · {t.minutes} min</span></div>
      <h3 style={{ fontSize: 17 }}>{t.title}</h3>
      <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>{t.summary}</p>
      {t.videoUrl && (playable(t.videoUrl)
        ? <video controls preload="none" playsInline poster={t.poster ?? undefined} src={t.videoUrl} style={{ width: '100%', maxHeight: 420, borderRadius: 10, background: '#000' }} aria-label={t.title} />
        : <a href={t.videoUrl} target="_blank" rel="noopener noreferrer">Watch the video (opens in a new tab)</a>)}
      {!compact && t.format !== 'video' && t.script.length > 0 && <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, display: 'grid', gap: 3 }}>{t.script.map((x) => <li key={x}>{x}</li>)}</ol>}
      {t.assets.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 'auto' }}>
          {t.assets.map((a) => <Link key={a.href} href={a.href} className="share-btn" style={{ minHeight: 36, fontSize: 12.5 }}>{a.label}</Link>)}
        </div>
      )}
    </article>
  );
}
