import type { Metadata } from 'next';
import { Header, Footer } from '@/components/Header';
import { TrainingAdminRow } from '@/components/TrainingAdminRow';
import { LIBRARY } from '@/lib/media';
import { STAGES } from '@/lib/sixs';
import { CLONE_PLAN, FORMAT_LABEL } from '@/lib/trainings';
import { adminUserId, loadTrainings } from '@/lib/trainings-server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Trainings admin', robots: { index: false, follow: false } };

const sourceLabel = (s: string) => LIBRARY.find((v) => v.id === s)?.title ?? s;

export default async function TrainingsAdmin() {
  const isAdmin = !!(await adminUserId());
  const { list, fromDb } = isAdmin ? await loadTrainings() : { list: [], fromDb: false };
  const counts = { approved: list.filter((t) => t.status === 'approved').length, draft: list.filter((t) => t.status === 'draft').length };
  return (
    <>
      <Header active="" />
      <main className="wrap" id="main">
        <section className="bar"><span className="tag gold">Trainings</span><span style={{ flex: '1 1 480px' }}>Members see only the trainings you approve, matched to their money stage. AI-clone videos stay drafts until the video is made and you approve it.</span></section>
        {!isAdmin ? <section className="card"><p className="muted" style={{ margin: 0 }}>Admins only. Sign in with an admin account.</p></section> : (
          <>
            {!fromDb && <p className="note">Approvals save to the trainings table, which isn’t there yet. Run migration 0013 in the Supabase SQL editor, then reload this page. Until then members see the starter lessons only.</p>}
            <section className="card lp-section" aria-labelledby="plan-h">
              <h2 id="plan-h">Making an AI-clone video</h2>
              <ol className="ladder">{CLONE_PLAN.map(([t, d], i) => <li key={t} className="now"><span className="ladder-n">{i + 1}</span><span><b>{t}.</b> {d}</span></li>)}</ol>
              <p className="dim" style={{ margin: 0 }}>{counts.approved} approved · {counts.draft} drafts</p>
            </section>
            {STAGES.map((s) => (
              <section key={s.n} className="card" aria-labelledby={`st-${s.n}`}>
                <h2 id={`st-${s.n}`} style={{ marginBottom: 8 }}>Stage {s.n} · {s.name}</h2>
                <div className="scroll">
                  <table>
                    <thead><tr><th scope="col">Training</th><th scope="col">Built from</th><th scope="col" style={{ minWidth: 300 }}>Status</th></tr></thead>
                    <tbody>
                      {list.filter((t) => t.stage === s.n).map((t) => (
                        <tr key={t.id}>
                          <td style={{ verticalAlign: 'top' }}>
                            <b>{t.title}</b> <span className="dim">· {FORMAT_LABEL[t.format]}, {t.minutes} min{t.adultOnly ? ', 18+' : ''}</span>
                            <div className="muted" style={{ fontSize: 13 }}>{t.summary}</div>
                            {t.format === 'video' && t.script.length > 0 && (
                              <details style={{ marginTop: 4 }}><summary style={{ cursor: 'pointer', fontSize: 13 }}>Script outline</summary><ol style={{ margin: '4px 0 0', paddingLeft: 18, fontSize: 13 }}>{t.script.map((x) => <li key={x}>{x}</li>)}</ol></details>
                            )}
                          </td>
                          <td style={{ verticalAlign: 'top', fontSize: 13 }}>{t.sources.length ? t.sources.map(sourceLabel).join('; ') : <span className="dim">Stage curriculum</span>}</td>
                          <td style={{ verticalAlign: 'top' }}><TrainingAdminRow id={t.id} status={t.status} isVideo={t.format === 'video'} videoUrl={t.videoUrl} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </>
        )}
        <Footer note="Trainings are education, not advice · Paid video credits are used only with your yes" />
      </main>
    </>
  );
}
