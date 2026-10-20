import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useWorkspace, update } from '@/components/arch/store';
import { Head } from '@/components/arch/ui';
import { TEMPLATES, decisionFromTemplate } from '@/lib/arch';
export const Route = createFileRoute('/architecture/templates')({ component: Templates });
function Templates() {
  const w = useWorkspace(); const nav = useNavigate(); const [pid, setPid] = useState(''); const projectId = pid || w.projects.find(p => p.status === 'Active')?.id || '';
  return <><Head title="Decision templates" desc="Twelve editable starting points. Each use creates an independent copy you can change freely."/>
    {projectId ? <div className="arch-filters"><label>Create in project<select value={projectId} onChange={e => setPid(e.target.value)}>{w.projects.filter(p => p.status === 'Active').map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div> : <p className="error-box">Create a project first.</p>}
    <div className="arch-grid">{TEMPLATES.map(t => <article className="arch-card" key={t.name}><h3>{t.name}</h3><p className="form-help">{t.problem}<br/>Criteria: {t.criteria.map(c => c[0]).join(', ')}<br/>Alternatives: {t.alternatives.join(', ')}</p><Button size="sm" disabled={!projectId} onClick={() => { const d = decisionFromTemplate(t, projectId); update(x => ({ ...x, decisions: [d, ...x.decisions] }), `Created “${t.name}” from template`); nav({ to: '/architecture/decisions/$id', params: { id: d.id } }); }}>Use template</Button></article>)}</div></>;
}
