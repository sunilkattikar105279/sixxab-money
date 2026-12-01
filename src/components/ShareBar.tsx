'use client';
// Share buttons for SIXXAB Money's public pages: plain links to each platform's own share page (opened only when
// clicked), a copy-link button and, on phones, the system share sheet. No third-party scripts or tracking pixels.
import { useEffect, useState } from 'react';
import { PLATFORMS, PLATFORM_LABEL, SHARE_PAGES, shareUrl, taggedUrl, type SharePage } from '@/lib/share';
import { Icon } from './SocialIcons';

export function ShareBar({ page, label = 'Share this page' }: { page: SharePage; label?: string }) {
  const [copied, setCopied] = useState(false);
  const [native, setNative] = useState(false);
  useEffect(() => setNative(typeof navigator !== 'undefined' && typeof navigator.share === 'function'), []);
  const info = SHARE_PAGES[page];

  async function copy() {
    const url = taggedUrl(page, 'copy', 'share');
    try { await navigator.clipboard.writeText(url); } catch { window.prompt('Copy this link', url); }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="share" role="group" aria-label={label}>
      <span className="tag dim">{label}</span>
      <div className="share-row">
        {native && (
          <button type="button" className="share-btn" onClick={() => void navigator.share({ title: info.title, text: info.text, url: taggedUrl(page, 'native', 'share') }).catch(() => undefined)}>
            <Icon name="share" /><span>Share</span>
          </button>
        )}
        {PLATFORMS.map((p) => (
          <a key={p} className="share-btn" href={shareUrl(p, page)} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${PLATFORM_LABEL[p]} (opens in a new tab)`}>
            <Icon name={p} /><span>{PLATFORM_LABEL[p]}</span>
          </a>
        ))}
        <button type="button" className="share-btn" onClick={() => void copy()} aria-live="polite">
          <Icon name="copy" /><span>{copied ? 'Link copied' : 'Copy link'}</span>
        </button>
      </div>
    </div>
  );
}
