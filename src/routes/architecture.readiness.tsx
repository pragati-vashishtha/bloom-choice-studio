import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useWorkspace, update } from '@/components/arch/store';
import { Head, Stat, DemoBadge } from '@/components/arch/ui';
import { READINESS_CATEGORIES, READINESS_DISCLAIMER, readiness, uid, type Assessment, type ReadinessStatus } from '@/lib/arch';
export const Route = createFileRoute('/architecture/readiness')({ component: Readiness });
const STATUSES: ReadinessStatus[] = ['Unknown', 'Not started', 'Partial', 'Complete', 'Not applicable'];
function Readiness() {
  const w = useWorkspace(); const [pid, setPid] = useState(''); const projectId = pid || w.projects[0]?.id || '';
  const a: Assessment = w.assessments.find(x => x.projectId === projectId) ?? { id: '', projectId, answers: {}, notes: {}, updatedAt: '' }; const r = readiness(a);
  const set = (cat: string, patch: { status?: ReadinessStatus; note?: string }) => update(x => { const cur = x.assessments.find(o => o.projectId === projectId) ?? { ...a, id: uid('asm') }; const next = { ...cur, answers: patch.status ? { ...cur.answers, [cat]: patch.status } : cur.answers, notes: patch.note != null ? { ...cur.notes, [cat]: patch.note } : cur.notes, updatedAt: new Date().toISOString() }; return { ...x, assessments: [next, ...x.assessments.filter(o => o.id !== next.id)] }; });
  if (!projectId) return <p className="form-help">Create a project first.</p>;
  return <><Head title="Architecture readiness" desc="Complete = 100, Partial = 50, Not started = 0. Score averages assessed categories; Unknown counts as missing; Not applicable is excluded."><DemoBadge show={a.demo}/></Head>
    <p className="error-box" role="note">{READINESS_DISCLAIMER}</p>
    <div className="arch-filters"><label>Project<select value={projectId} onChange={e => setPid(e.target.value)}>{w.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div>
    <div className="arch-stats"><Stat label="Readiness score" value={r.score ?? '—'}/><Stat label="Coverage" value={`${r.coverage}%`}/><Stat label="Missing information" value={r.missing.length}/></div>
    <div className="table-wrap"><table className="arch-table"><thead><tr><th>Category</th><th>Status</th><th>Notes / evidence</th></tr></thead><tbody>{READINESS_CATEGORIES.map(c => <tr key={c}><td>{c}{(a.answers[c] ?? 'Unknown') === 'Unknown' && <small className="missing">Missing information</small>}</td><td><select aria-label={`${c} status`} value={a.answers[c] ?? 'Unknown'} onChange={e => set(c, { status: e.target.value as ReadinessStatus })}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></td><td><input aria-label={`${c} notes`} value={a.notes?.[c] ?? ''} onChange={e => set(c, { note: e.target.value })}/></td></tr>)}</tbody></table></div>
    {r.actions.length > 0 && <section className="arch-card"><h2>Suggested next actions</h2><ul className="arch-list">{r.actions.map(x => <li key={x.category}><strong>{x.category}:</strong> {x.action}</li>)}</ul></section>}</>;
}
