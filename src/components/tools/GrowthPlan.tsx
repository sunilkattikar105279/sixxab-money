'use client';
import { useState } from 'react';
import { growthPlan, type PlanStep } from '@/lib/growth-plan';
import { NumberBox, ToolNext, ToolSwitches, num, useToolSetup, type ToolCountry } from './ToolParts';

const EXAMPLE: Record<ToolCountry, string[]> = { IN: ['50000', '38000', '20000', '80000', '30'], US: ['4200', '3300', '1500', '6000', '22'] };
const ORDER: PlanStep[] = ['starter', 'debt', 'cushion', 'grow'];

/** Five numbers in, four steps out. `hero` is the short form on the home page. */
export function GrowthPlan({ hero = false }: { hero?: boolean }) {
  const [v, setV] = useState(EXAMPLE.IN), [own, setOwn] = useState(false);
  const s = useToolSetup('growth-plan', (c) => { if (!own) setV(EXAMPLE[c]); });
  const t = s.t.plan, set = (i: number) => (x: string) => { setV(v.map((y, k) => (k === i ? x : y))); setOwn(true); s.used(); };
  const [income, costs, saved, debt, rate] = v.map(num);
  const p = growthPlan({ income, costs, saved, debt, rate });
  const time = (m: number) => { const y = Math.floor(m / 12), r = m % 12; return m === 0 ? s.t.now : [y ? s.t.year(y) : '', r ? s.t.month(r) : ''].filter(Boolean).join(' '); };
  return (
    <section className={`tool plan-tool${hero ? ' plan-hero' : ''}`} lang={s.lang} aria-label={t.title}>
      {hero ? <h2>{t.title}</h2> : <header><h1>{t.title}</h1><p>{t.lede}</p></header>}
      <ToolSwitches s={s} />
      <div className="tool-fields">
        <NumberBox label={t.income} value={v[0]} onChange={set(0)} /><NumberBox label={t.costs} value={v[1]} onChange={set(1)} /><NumberBox label={t.saved} value={v[2]} onChange={set(2)} /><NumberBox label={t.debt} value={v[3]} onChange={set(3)} />
        {debt > 0 && <NumberBox label={t.rate} value={v[4]} onChange={set(4)} max={200} />}
      </div>
      <div role="status">
        {'problem' in p ? <p className="tool-problem">{t.problems[p.problem]}{p.gap ? <b> {s.money(p.gap)}</b> : null}</p> : (
          <>
            <p className="plan-left">{t.left} <b>{s.money(p.left)}</b></p>
            <ol className="stairs">
              {ORDER.map((k, i) => {
                const at = k === 'grow' ? p.at.cushion : p.at[k];
                return <li key={k} className={`stair s${i + 1}`}><span className="stair-when">{time(at)}</span><b>{t.steps[k][0]}</b><span className="stair-what">{t.steps[k][1]}</span></li>;
              })}
            </ol>
            <p className="plan-say">{t.growWith(s.money(p.left))}{p.sooner > 0 ? ` ${t.sooner(s.money(p.extra), time(p.sooner))}` : ''}</p>
          </>
        )}
      </div>
      {!own && <p className="tool-note">{s.t.loan.example}</p>}
      {!hero && <p className="tool-note">{t.order}</p>}
      <p className="tool-note">{s.t.private}</p>
      {!hero && <ToolNext s={s} tool="growth-plan" text={t.shareText} />}
    </section>
  );
}
