import Link from 'next/link';
import { getMember } from '@/lib/member';
import { STAGES, stageOf } from '@/lib/sixs';
import { StageIcon } from '@/components/StageIcon';
import { TrainingCard } from '@/components/TrainingCard';
import { visibleTo } from '@/lib/trainings';
import { loadTrainings } from '@/lib/trainings-server';

export default async function Trainings() {
  const me = (await getMember())!.member!;
  const { list } = await loadTrainings();
  const mine = visibleTo(list, me.adult);
  const s = stageOf(me.stage);
  const now = mine.filter((t) => t.stage === me.stage);
  const earlier = STAGES.filter((x) => x.n < me.stage).map((x) => ({ x, items: mine.filter((t) => t.stage === x.n) })).filter((g) => g.items.length);
  const next = STAGES.find((x) => x.n === me.stage + 1);
  const nextItems = next ? mine.filter((t) => t.stage === next.n) : [];
  return (
    <main className="wrap" id="main">
      <section className="bar" aria-label="Your trainings">
        <StageIcon n={s.n} size={32} />
        <span className="tag gold">Stage {s.n} · {s.name}</span>
        <span style={{ flex: '1 1 420px' }}>Trainings for your stage, approved by SIXXAB. Each one links to the tools and agents that help you do it.</span>
      </section>
      <section aria-labelledby="now-h">
        <h2 id="now-h" style={{ margin: '4px 0 10px', fontSize: 20 }}>For your stage now</h2>
        {now.length ? <div className="uc-grid">{now.map((t) => <TrainingCard key={t.id} t={t} />)}</div>
          : <p className="muted">New trainings for this stage are on the way. Meanwhile, <Link href="/learn">browse the Basis lessons</Link> or <Link href="/ask">ask Mentor</Link>.</p>}
      </section>
      {next && nextItems.length > 0 && (
        <section className="card" aria-labelledby="next-h">
          <h2 id="next-h">Coming up at stage {next.n} · {next.name}</h2>
          <ul className="hero-points" style={{ marginTop: 6 }}>{nextItems.map((t) => <li key={t.id}>{t.title}</li>)}</ul>
        </section>
      )}
      {earlier.length > 0 && (
        <section aria-labelledby="earlier-h">
          <h2 id="earlier-h" style={{ margin: '4px 0 10px', fontSize: 18 }}>Earlier stages, for review</h2>
          {earlier.map(({ x, items }) => (
            <details key={x.n} className="card" style={{ marginBottom: 10 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 600, minHeight: 28 }}>Stage {x.n} · {x.name} ({items.length})</summary>
              <div className="uc-grid" style={{ marginTop: 10 }}>{items.map((t) => <TrainingCard key={t.id} t={t} compact />)}</div>
            </details>
          ))}
        </section>
      )}
    </main>
  );
}
