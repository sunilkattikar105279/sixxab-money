'use client';
import { useState } from 'react';
import { loanCost } from '@/lib/money-check';
import { NumberBox, ToolNext, ToolSwitches, num, useToolSetup, type ToolCountry } from './ToolParts';

// A "10% flat" loan with a 3% fee: the kind of offer that costs more than twice what it says.
const EXAMPLE: Record<ToolCountry, string[]> = { IN: ['100000', '5000', '24', '3000', '10'], US: ['5000', '250', '24', '150', '10'] };

export function LoanCost() {
  const [v, setV] = useState(EXAMPLE.IN), [own, setOwn] = useState(false);
  const s = useToolSetup('loan-cost', (c) => { if (!own) setV(EXAMPLE[c]); });
  const t = s.t.loan, set = (i: number) => (x: string) => { setV(v.map((y, k) => (k === i ? x : y))); setOwn(true); s.used(); };
  const [amount, pay, months, fees, told] = v.map(num);
  const c = loanCost({ amount, pay, months, fees });
  const pct = 'error' in c ? '' : c.apr === Infinity ? t.over : `${c.apr.toFixed(1)}%`;
  return (
    <section className="tool" lang={s.lang} aria-label={t.title}>
      <header><h1>{t.title}</h1><p>{t.lede}</p></header>
      <ToolSwitches s={s} />
      <div className="tool-cols">
        <div>
          <div className="tool-fields">
            <NumberBox label={t.amount} value={v[0]} onChange={set(0)} /><NumberBox label={t.pay} value={v[1]} onChange={set(1)} /><NumberBox label={t.months} value={v[2]} onChange={set(2)} step="1" /><NumberBox label={t.fees} value={v[3]} onChange={set(3)} /><NumberBox label={t.told} value={v[4]} onChange={set(4)} />
          </div>
          {!own && <p className="tool-note">{t.example}</p>}
          <p className="tool-note">{s.t.private}</p>
        </div>
        <div className="tool-result" role="status">
          {'error' in c ? <p className="tool-problem">{t.errors[c.error]}</p> : (
            <>
              <p className="result-label">{t.result}</p>
              <p className="result-big">{pct} <small>{t.aYear}</small></p>
              {told > 0 && <p>{c.apr - told > 0.5 ? t.toldWas(`${told}%`, pct) : t.toldSame}</p>}
              <div className="hundred" role="img" aria-label={t.per100(Math.round(c.per100))}>{Array.from({ length: 100 }, (_, i) => <i key={i} className={i >= 100 - Math.round(c.per100) ? 'cost' : ''} />)}</div>
              <p>{t.per100(Math.round(c.per100))}</p>
              <dl className="result-rows"><div><dt>{t.hand}</dt><dd>{s.money(c.inHand)}</dd></div><div><dt>{t.back}</dt><dd>{s.money(c.back)}</dd></div><div><dt>{t.extra}</dt><dd>{s.money(c.extra)}</dd></div></dl>
            </>
          )}
        </div>
      </div>
      <p className="tool-tip">{t.ask[s.country]}</p>
      <p className="tool-note">{t.how}</p>
      <ToolNext s={s} tool="loan-cost" text={pct && own ? t.shareText(pct) : t.title} />
    </section>
  );
}
