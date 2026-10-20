import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useWorkspace, update, download } from '@/components/arch/store';
import { Head, confirmAction } from '@/components/arch/ui';
import { exportJson, mergeImport, parseImport, projectMarkdown, emptyWorkspace } from '@/lib/arch';
export const Route = createFileRoute('/architecture/reports')({ component: Reports });
function Reports() {
  const w = useWorkspace(); const [pid, setPid] = useState(''); const projectId = pid || w.projects[0]?.id || ''; const [msg, setMsg] = useState(''); const md = projectId ? projectMarkdown(w, projectId) : '';
  const onFile = async (f?: File) => { if (!f) return; if (f.size > 5_000_000) return setMsg('File is too large (max 5 MB).'); const r = parseImport(await f.text()); if (!r.ok) return setMsg(`Import failed: ${r.error}`); const replace = confirmAction('Replace all current data with this file? Press Cancel to merge instead (duplicate IDs get new IDs).'); update(x => replace ? r.data : mergeImport(x, r.data), `Imported ${r.data.projects.length} project(s)`); setMsg(`Imported ${r.data.projects.length} project(s) and ${r.data.decisions.length} decision(s).`); };
  return <><Head title="Reports & data" desc="Export project reports, back up your workspace, or move it to another browser."><Button variant="outline" onClick={() => download(`bloom-architecture-${new Date().toISOString().slice(0, 10)}.json`, exportJson(w), 'application/json')}>Export JSON</Button><label className="arch-file">Import JSON<input type="file" accept="application/json,.json" onChange={e => { onFile(e.target.files?.[0]); e.target.value = ''; }}/></label><Button variant="ghost" onClick={() => confirmAction('Delete ALL workspace data in this browser? Export first if you need a backup.') && update(() => emptyWorkspace(), 'Workspace cleared')}>Clear all</Button></Head>
    {msg && <p className="error-box" role="status">{msg}</p>}
    <p className="form-help">Data lives only in this browser’s local storage. It is not encrypted, not synchronised across devices and not a cloud backup.</p>
    {projectId ? <><div className="arch-filters no-print"><label>Project report<select value={projectId} onChange={e => setPid(e.target.value)}>{w.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><div className="arch-actions"><Button onClick={() => download('project-report.md', md, 'text/markdown')}>Export Markdown</Button><Button variant="outline" onClick={() => window.print()}>Print / Save as PDF</Button></div></div><pre className="arch-pre print-report">{md}</pre></> : <p className="form-help">No projects yet.</p>}</>;
}
