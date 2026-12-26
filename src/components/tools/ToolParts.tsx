'use client';
// Shared parts of the free tools: country and language switches, number boxes, the join strip and WhatsApp sharing.
// The tools send nothing: only the name of the tool used is counted, never what was typed.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { TOOL_LANGS, TOOL_TEXT, type ToolLang } from '@/lib/tools-text';
import { SITE } from '@/lib/site';
import { track } from '@/lib/track';

export type ToolCountry = 'IN' | 'US';
export type ToolName = 'growth-plan' | 'loan-cost' | 'message-check';

/** Country and language, guessed from the browser after the first paint, or set by ?lang= in the link. */
export function useToolSetup(tool: ToolName, onCountry?: (c: ToolCountry) => void) {
  const [country, setC] = useState<ToolCountry>('IN');
  const [lang, setLang] = useState<ToolLang>('en');
  const counted = useRef(false);
  const setCountry = (c: ToolCountry) => { setC(c); onCountry?.(c); };
  useEffect(() => {
    const want = new URLSearchParams(location.search).get('lang');
    if (want && want in TOOL_LANGS) setLang(want as ToolLang);
    if (/^America\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) setCountry('US');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const used = () => { if (!counted.current) { counted.current = true; track('tool_used', { tool, lang, country }); } };
  const money = (n: number) => new Intl.NumberFormat(country === 'IN' ? 'en-IN' : 'en-US', { style: 'currency', currency: country === 'IN' ? 'INR' : 'USD', maximumFractionDigits: 0 }).format(n);
  return { country, setCountry, lang, setLang, t: TOOL_TEXT[lang], used, money };
}
export type ToolSetup = ReturnType<typeof useToolSetup>;

export function ToolSwitches({ s }: { s: ToolSetup }) {
  return (
    <div className="tool-switches">
      <div className="tool-seg" role="group" aria-label={s.t.country}>
        {(['IN', 'US'] as const).map((c) => <button key={c} type="button" aria-pressed={s.country === c} onClick={() => s.setCountry(c)}>{c === 'IN' ? s.t.india : s.t.us}</button>)}
      </div>
      <div className="tool-seg" role="group" aria-label="Language">
        {(Object.keys(TOOL_LANGS) as ToolLang[]).map((l) => <button key={l} type="button" lang={l} aria-pressed={s.lang === l} onClick={() => s.setLang(l)}>{TOOL_LANGS[l]}</button>)}
      </div>
    </div>
  );
}

export function NumberBox({ label, value, onChange, step, max }: { label: string; value: string; onChange: (v: string) => void; step?: string; max?: number }) {
  return <label className="tool-field"><span>{label}</span><input type="number" inputMode="decimal" min={0} max={max} step={step ?? 'any'} value={value} onChange={(e) => onChange(e.target.value)} /></label>;
}
export const num = (v: string) => (v.trim() === '' ? 0 : Number(v));

/** What comes next: join, or pass the tool on. The shared words never include what the person typed. */
export function ToolNext({ s, tool, text }: { s: ToolSetup; tool: ToolName; text: string }) {
  const url = `${SITE.url}/tools/${tool}?lang=${s.lang}&utm_source=whatsapp&utm_medium=share&utm_campaign=money_tools`;
  return (
    <div className="tool-next">
      <p>{s.t.joinWhy}</p>
      <div>
        <Link href="/join" className="btn btn-gold" onClick={() => track('join_click', { from: `tool_${tool}` })}>{s.t.join}</Link>
        <a className="btn btn-line" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noopener noreferrer" onClick={() => track('tool_shared', { tool })}>{s.t.share}</a>
      </div>
    </div>
  );
}
