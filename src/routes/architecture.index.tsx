import { createFileRoute, Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useWorkspace, update } from '@/components/arch/store';
import { Head, Stat, DemoBadge, confirmAction } from '@/components/arch/ui';
import { rankDecision, readiness, riskScore, resetDemo } from '@/lib/arch';
export const Route = createFileRoute('/architecture/')({ component: Overview });
function Overview() {
  const w = useWorkspace(); const active = w.projects.filter(p => p.status === 'Active');
  const highRisks = w.risks.filter(r => r.status !== 'Closed' && riskScore(r.likelihood, r.impact) >= 10).length;
  const incomplete = w.decisions.filter(d => rankDecision(d).incomplete.length).length;
  const scores = w.assessments.map(a => readiness(a).score).filter((s): s is number => s != null);
  return <><Head title="Architecture Decision Studio" desc="Make better technical decisions. Document the reasoning. Reduce future complexity."><Button asChild><Link to="/architecture/templates">New decision</Link></Button><Button variant="outline" onClick={() => confirmAction('Reset the illustrative demo? Only demo records are replaced; your own records stay.') && update(resetDemo, 'Demo reset')}>Reset demo</Button></Head>
    <div className="arch-stats"><Stat label="Active projects" value={active.length}/><Stat label="Decisions" value={w.decisions.length}/><Stat label="Accepted" value={w.decisions.filter(d => d.status === 'Accepted').length}/><Stat label="Incomplete comparisons" value={incomplete}/><Stat label="Open high/critical risks" value={highRisks}/><Stat label="Avg. readiness" value={scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : '—'}/></div>
    <section className="arch-card"><h2>Getting started</h2><ol className="arch-steps"><li>Create a <Link to="/architecture/projects">project</Link>.</li><li>Start a decision from one of 12 <Link to="/architecture/templates">templates</Link>.</li><li>Rate alternatives 1–5, log <Link to="/architecture/risks">risks</Link> and complete a <Link to="/architecture/readiness">readiness</Link> self-assessment.</li><li>Export an ADR or project report from <Link to="/architecture/reports">Reports</Link>.</li></ol><p className="form-help">Data is saved only in this browser. It does not sync between devices and is not a cloud backup — export JSON regularly.</p></section>
    <section className="arch-card"><h2>Recent decisions</h2>{w.decisions.length ? <ul className="arch-list">{w.decisions.slice(0, 6).map(d => { const r = rankDecision(d); return <li key={d.id}><Link to="/architecture/decisions/$id" params={{ id: d.id }}>{d.title}</Link> <DemoBadge show={d.demo}/><span>{d.status} · Top: {r.ranked[0]?.alt.name ?? '—'} ({r.ranked[0]?.score ?? '—'})</span></li>; })}</ul> : <p className="form-help">No decisions yet.</p>}</section>
    <section className="arch-card"><h2>Activity</h2><ul className="arch-list">{w.activity.slice(0, 8).map(a => <li key={a.id}><span>{new Date(a.at).toLocaleString()}</span> {a.text}</li>)}</ul></section></>;
}
