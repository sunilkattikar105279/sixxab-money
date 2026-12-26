'use client';
import { useState } from 'react';
import { messageSigns, type Sign } from '@/lib/money-check';
import { ToolNext, ToolSwitches, useToolSetup } from './ToolParts';

const MAX = 4000;

export function MessageCheck() {
  const s = useToolSetup('message-check'), t = s.t.message;
  const [text, setText] = useState(''), [signs, setSigns] = useState<Sign[] | null>(null);
  return (
    <section className="tool" lang={s.lang} aria-label={t.title}>
      <header><h1>{t.title}</h1><p>{t.lede}</p></header>
      <ToolSwitches s={s} />
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { setSigns(messageSigns(text)); s.used(); } }}>
        <label className="tool-field"><span>{t.box}</span><textarea rows={6} maxLength={MAX} value={text} placeholder={t.hint} onChange={(e) => { setText(e.target.value); setSigns(null); }} /></label>
        <div className="tool-actions"><button className="btn btn-gold" type="submit" disabled={!text.trim()}>{t.check}</button>{text && <button className="btn btn-line" type="button" onClick={() => { setText(''); setSigns(null); }}>{s.t.clear}</button>}</div>
        <p className="tool-note">{s.t.private}</p>
      </form>
      <div role="status">
        {signs && (
          <div className={`tool-verdict${signs.length ? ' bad' : ''}`}>
            <h2>{signs.length ? t.found(signs.length) : t.none}</h2>
            <p>{signs.length ? t.foundMore : t.noneMore}</p>
            {signs.length > 0 && <ul className="signs">{signs.map((x) => <li key={x.id}><b>{t.signs[x.id][0]}</b><span>{t.signs[x.id][1]}</span><small>{t.saw}: “{x.words}”</small></li>)}</ul>}
          </div>
        )}
      </div>
      <ol className="tool-steps">{t.next[s.country].map((x) => <li key={x}>{x}</li>)}</ol>
      <ToolNext s={s} tool="message-check" text={t.shareText} />
    </section>
  );
}
