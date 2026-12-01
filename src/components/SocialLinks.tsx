// SIXXAB Money's own social profiles. Only profiles that exist are shown (see SOCIAL in lib/share.ts).
import { liveProfiles } from '@/lib/share';
import { Icon } from './SocialIcons';

export function SocialLinks({ label = 'Follow SIXXAB Money', compact }: { label?: string; compact?: boolean }) {
  const list = liveProfiles();
  if (!list.length) return null;
  return (
    <div className="share" role="group" aria-label={label}>
      {!compact && <span className="tag dim">{label}</span>}
      <div className="share-row">
        {list.map((s) => (
          <a key={s.key} className="share-btn" href={s.url!} target="_blank" rel="noopener noreferrer" aria-label={`SIXXAB Money on ${s.label} (opens in a new tab)`}>
            <Icon name={s.key} /><span>{compact ? s.label : `${s.label} ${s.handle}`}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
