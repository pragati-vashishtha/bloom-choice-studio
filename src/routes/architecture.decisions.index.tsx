import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useWorkspace, update } from '@/components/arch/store';
import { Head, DemoBadge, confirmAction } from '@/components/arch/ui';
import { blankDecision, rankDecision } from '@/lib/arch';
export const Route = createFileRoute('/architecture/decisions/')({ validateSearch: (s: Record<string, unknown>): { project?: string } => (typeof s['project'] === 'string' ? { project: s['project'] as string } : {}), component: Decisions });
function Decisions() {
  const w = useWorkspace(); const { project } = Route.useSearch(); const nav = useNavigate();
  const list = w.decisions.filter(d => !project || d.projectId === project); const pName = (id: string) => w.projects.find(p => p.id === id)?.name ?? 'Unassigned';
  const create = () => { const pid = project ?? w.projects.find(p => p.status === 'Active')?.id; if (!pid) { nav({ to: '/architecture/projects' }); return; } const d = blankDecision(pid); update(x => ({ ...x, decisions: [d, ...x.decisions] }), `Created decision “${d.title}”`); nav({ to: '/architecture/decisions/$id', params: { id: d.id } }); };
  return <><Head title={project ? `Decisions · ${pName(project)}` : 'Decisions'} desc="Compare technical alternatives and record the reasoning."><Button onClick={create}>Blank decision</Button><Button variant="outline" asChild><Link to="/architecture/templates">From template</Link></Button>{project && <Button variant="ghost" asChild><Link to="/architecture/decisions">All projects</Link></Button>}</Head>
    <div className="table-wrap"><table className="arch-table"><thead><tr><th>Decision</th><th>Project</th><th>Status</th><th>Top ranked</th><th>Preferred</th><th>Complete</th><th/></tr></thead><tbody>{list.map(d => { const r = rankDecision(d); return <tr key={d.id}><td><Link to="/architecture/decisions/$id" params={{ id: d.id }}>{d.title}</Link> <DemoBadge show={d.demo}/></td><td>{pName(d.projectId)}</td><td>{d.status}</td><td>{r.ranked[0]?.alt.name ?? '—'} ({r.ranked[0]?.score ?? '—'})</td><td>{r.preferred?.name ?? '—'}</td><td>{r.incomplete.length ? 'No' : 'Yes'}</td><td><Button size="sm" variant="ghost" onClick={() => confirmAction(`Delete “${d.title}”?`) && update(x => ({ ...x, decisions: x.decisions.filter(o => o.id !== d.id), risks: x.risks.map(k => k.decisionId === d.id ? { ...k, decisionId: '' } : k) }), `Deleted decision “${d.title}”`)}>Delete</Button></td></tr>; })}</tbody></table></div>{!list.length && <p className="form-help">No decisions yet.</p>}</>;
}
