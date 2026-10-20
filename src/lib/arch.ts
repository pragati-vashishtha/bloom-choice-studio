// Bloom Architecture Decision Studio — pure, browser-safe model, formulas, templates, demo data and import/export.
export type Direction = 'higher' | 'lower';
export type Criterion = { id: string; name: string; weight: number; direction: Direction };
export type Alternative = { id: string; name: string; description: string; pros: string; cons: string; ratings: Record<string, number | null> };
export type DecisionStatus = 'Draft' | 'Proposed' | 'Accepted' | 'Superseded';
export type Decision = { id: string; projectId: string; title: string; status: DecisionStatus; template?: string; problem: string; objectives: string; context: string; constraints: string; requirements: string; successCriteria: string; criteria: Criterion[]; alternatives: Alternative[]; assumptions: string; consequences: string; questions: string; preferredId: string; rationale: string; updatedAt: string; demo?: boolean };
export type Project = { id: string; name: string; description: string; owner: string; status: 'Active' | 'Archived'; updatedAt: string; demo?: boolean };
export type RiskStatus = 'Open' | 'Mitigating' | 'Accepted' | 'Closed';
export type Risk = { id: string; projectId: string; decisionId: string; title: string; likelihood: number; impact: number; mitigation: string; owner: string; status: RiskStatus; reviewDate: string; demo?: boolean };
export type ReadinessStatus = 'Not started' | 'Partial' | 'Complete' | 'Not applicable' | 'Unknown';
export type Assessment = { id: string; projectId: string; answers: Record<string, ReadinessStatus>; notes: Record<string, string>; updatedAt: string; demo?: boolean };
export type Activity = { id: string; at: string; text: string; demo?: boolean };
export type Workspace = { version: 1; projects: Project[]; decisions: Decision[]; risks: Risk[]; assessments: Assessment[]; activity: Activity[] };
export const SCHEMA_VERSION = 1;
export const emptyWorkspace = (): Workspace => ({ version: 1, projects: [], decisions: [], risks: [], assessments: [], activity: [] });
export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
const now = () => new Date().toISOString();

// ---------- Scoring ----------
/** Adjusted rating: higher-is-better keeps r; lower-is-better becomes 6 − r (scale 1–5). */
export const adjustRating = (r: number, d: Direction) => (d === 'lower' ? 6 - r : r);
const valid = (r: unknown): r is number => typeof r === 'number' && Number.isFinite(r) && r >= 1 && r <= 5;
/** Weighted score (0–100) = Σ(weight × adjusted) / (Σ weight of rated criteria × 5) × 100. Missing ratings are excluded. */
export function scoreAlternative(a: Alternative, criteria: Criterion[]) {
  let num = 0, den = 0, rated = 0; const active = criteria.filter(c => c.weight > 0);
  for (const c of active) { const r = a.ratings[c.id]; if (valid(r)) { num += c.weight * adjustRating(r, c.direction); den += c.weight; rated++; } }
  return { score: den ? Math.round((num / (den * 5)) * 1000) / 10 : null, rated, total: active.length, coverage: active.length ? Math.round((rated / active.length) * 100) : 0, complete: rated === active.length && active.length > 0 };
}
export function rankDecision(d: Decision) {
  const rows = d.alternatives.map((a, index) => ({ alt: a, index, ...scoreAlternative(a, d.criteria) }));
  const ranked = [...rows].sort((x, y) => (y.score ?? -1) - (x.score ?? -1) || x.index - y.index);
  const incomplete = rows.filter(r => !r.complete).map(r => r.alt.name || 'Unnamed alternative');
  const top = ranked[0]; const tied = top?.score != null && ranked.filter(r => r.score === top.score).length > 1;
  // Trade-offs: criteria where the top-ranked alternative is beaten by another by ≥2 adjusted points.
  const tradeoffs: string[] = [];
  if (top) for (const c of d.criteria) { const t = top.alt.ratings[c.id]; if (!valid(t)) continue; for (const o of ranked.slice(1)) { const r = o.alt.ratings[c.id]; if (valid(r) && adjustRating(r, c.direction) - adjustRating(t, c.direction) >= 2) tradeoffs.push(`${o.alt.name} outperforms ${top.alt.name} on “${c.name}”.`); } }
  const preferred = d.alternatives.find(a => a.id === d.preferredId);
  return { ranked, incomplete, tied, tradeoffs, preferred, preferredDiffers: !!preferred && !!top && preferred.id !== top.alt.id };
}

// ---------- Risks ----------
export const riskScore = (likelihood: number, impact: number) => likelihood * impact;
export type Severity = 'Low' | 'Moderate' | 'High' | 'Critical';
export function severity(score: number): Severity { return score >= 17 ? 'Critical' : score >= 10 ? 'High' : score >= 5 ? 'Moderate' : 'Low'; }

// ---------- Readiness ----------
export const READINESS_CATEGORIES = ['Requirements & scope', 'Architecture documentation', 'Security & access control', 'Data management & privacy', 'Scalability & performance', 'Reliability & recovery', 'Observability & monitoring', 'Deployment & operations', 'Testing & quality', 'Cost & ownership'] as const;
export const STATUS_POINTS: Record<ReadinessStatus, number | null> = { 'Complete': 100, 'Partial': 50, 'Not started': 0, 'Not applicable': null, 'Unknown': null };
export const NEXT_ACTIONS: Record<string, string> = {
  'Requirements & scope': 'Confirm functional and non-functional requirements with stakeholders.', 'Architecture documentation': 'Record key decisions and a current system context diagram.', 'Security & access control': 'Review authentication, authorization and secret handling with a qualified reviewer.', 'Data management & privacy': 'Document data classification, retention and privacy obligations.', 'Scalability & performance': 'Define expected load and run a representative performance test.', 'Reliability & recovery': 'Define backup, restore and failover procedures, then rehearse them.', 'Observability & monitoring': 'Add logging, metrics and alerting for critical paths.', 'Deployment & operations': 'Automate deployment and document rollback steps.', 'Testing & quality': 'Agree test coverage expectations for critical workflows.', 'Cost & ownership': 'Estimate running costs and name an owner for each component.' };
/** Score = mean points of assessed applicable categories (Complete 100, Partial 50, Not started 0). Coverage = assessed ÷ applicable. Unknown = missing; N/A excluded. */
export function readiness(a: Pick<Assessment, 'answers'>) {
  const statuses = READINESS_CATEGORIES.map(c => ({ category: c, status: a.answers[c] ?? 'Unknown' as ReadinessStatus }));
  const applicable = statuses.filter(s => s.status !== 'Not applicable');
  const assessed = applicable.filter(s => s.status !== 'Unknown');
  const score = assessed.length ? Math.round(assessed.reduce((s, x) => s + (STATUS_POINTS[x.status] ?? 0), 0) / assessed.length) : null;
  return { score, coverage: applicable.length ? Math.round((assessed.length / applicable.length) * 100) : 0, missing: applicable.filter(s => s.status === 'Unknown').map(s => s.category), actions: applicable.filter(s => s.status !== 'Complete').map(s => ({ category: s.category, action: NEXT_ACTIONS[s.category] })) };
}
export const READINESS_DISCLAIMER = 'This readiness assessment is a self-assessment based only on your answers. It is not a security audit, certification, compliance review, or proof of production readiness.';

// ---------- Templates ----------
type T = { name: string; problem: string; criteria: [string, number, Direction][]; alternatives: string[] };
export const TEMPLATES: T[] = [
  { name: 'Database selection', problem: 'Which database best fits our data model and workload?', criteria: [['Data model fit', 30, 'higher'], ['Scalability', 20, 'higher'], ['Operational complexity', 20, 'lower'], ['Cost', 15, 'lower'], ['Team familiarity', 15, 'higher']], alternatives: ['Relational (PostgreSQL)', 'Document store'] },
  { name: 'Cloud provider selection', problem: 'Which cloud provider should host the platform?', criteria: [['Service coverage', 25, 'higher'], ['Cost', 25, 'lower'], ['Regional availability', 20, 'higher'], ['Lock-in risk', 15, 'lower'], ['Support quality', 15, 'higher']], alternatives: ['Provider A', 'Provider B'] },
  { name: 'Monolith vs microservices', problem: 'Should the system be structured as a monolith or microservices?', criteria: [['Delivery speed', 25, 'higher'], ['Operational complexity', 25, 'lower'], ['Independent scalability', 20, 'higher'], ['Team autonomy', 15, 'higher'], ['Infrastructure cost', 15, 'lower']], alternatives: ['Modular monolith', 'Microservices'] },
  { name: 'Frontend framework', problem: 'Which frontend framework should we standardise on?', criteria: [['Developer productivity', 30, 'higher'], ['Performance', 20, 'higher'], ['Ecosystem maturity', 20, 'higher'], ['Learning curve', 15, 'lower'], ['Hiring availability', 15, 'higher']], alternatives: ['Framework A', 'Framework B'] },
  { name: 'API style', problem: 'Which API style should services expose?', criteria: [['Client flexibility', 25, 'higher'], ['Tooling', 20, 'higher'], ['Caching simplicity', 20, 'higher'], ['Implementation effort', 20, 'lower'], ['Performance', 15, 'higher']], alternatives: ['REST', 'GraphQL', 'gRPC'] },
  { name: 'Authentication approach', problem: 'How should users authenticate?', criteria: [['Security posture', 35, 'higher'], ['User experience', 20, 'higher'], ['Implementation effort', 20, 'lower'], ['Vendor cost', 15, 'lower'], ['Compliance fit', 10, 'higher']], alternatives: ['Managed identity provider', 'Self-hosted identity'] },
  { name: 'Message broker', problem: 'Which messaging system should handle asynchronous events?', criteria: [['Throughput', 25, 'higher'], ['Delivery guarantees', 25, 'higher'], ['Operational complexity', 20, 'lower'], ['Cost', 15, 'lower'], ['Ecosystem', 15, 'higher']], alternatives: ['Log-based broker', 'Queue-based broker'] },
  { name: 'Build vs buy', problem: 'Should we build this capability or buy a product?', criteria: [['Strategic differentiation', 25, 'higher'], ['Total cost of ownership', 25, 'lower'], ['Time to value', 20, 'higher'], ['Vendor risk', 15, 'lower'], ['Customisation', 15, 'higher']], alternatives: ['Build in-house', 'Buy commercial product'] },
  { name: 'Hosting & deployment model', problem: 'How should the application be deployed and hosted?', criteria: [['Operational overhead', 30, 'lower'], ['Scalability', 20, 'higher'], ['Cost', 20, 'lower'], ['Portability', 15, 'higher'], ['Cold-start / latency', 15, 'lower']], alternatives: ['Containers', 'Serverless', 'Virtual machines'] },
  { name: 'Caching strategy', problem: 'Which caching strategy should reduce latency and load?', criteria: [['Latency reduction', 30, 'higher'], ['Consistency risk', 25, 'lower'], ['Implementation effort', 20, 'lower'], ['Cost', 15, 'lower'], ['Observability', 10, 'higher']], alternatives: ['In-process cache', 'Distributed cache', 'CDN edge cache'] },
  { name: 'Observability stack', problem: 'Which tools should provide logging, metrics and tracing?', criteria: [['Coverage', 30, 'higher'], ['Cost at scale', 25, 'lower'], ['Ease of setup', 20, 'higher'], ['Query capability', 15, 'higher'], ['Lock-in risk', 10, 'lower']], alternatives: ['Managed SaaS', 'Open-source self-hosted'] },
  { name: 'Data migration approach', problem: 'How should data be migrated to the new system?', criteria: [['Downtime', 30, 'lower'], ['Data integrity risk', 30, 'lower'], ['Effort', 20, 'lower'], ['Rollback ability', 20, 'higher']], alternatives: ['Big-bang cutover', 'Phased migration', 'Dual-write with backfill'] },
];
export function blankDecision(projectId: string, title = 'Untitled decision'): Decision {
  return { id: uid('dec'), projectId, title, status: 'Draft', problem: '', objectives: '', context: '', constraints: '', requirements: '', successCriteria: '', criteria: [{ id: uid('c'), name: 'Fit to requirements', weight: 50, direction: 'higher' }, { id: uid('c'), name: 'Cost', weight: 50, direction: 'lower' }], alternatives: [newAlternative('Alternative A'), newAlternative('Alternative B')], assumptions: '', consequences: '', questions: '', preferredId: '', rationale: '', updatedAt: now() };
}
export const newAlternative = (name = ''): Alternative => ({ id: uid('alt'), name, description: '', pros: '', cons: '', ratings: {} });
/** Creates an independent editable copy (fresh IDs, no shared references). */
export function decisionFromTemplate(t: T, projectId: string): Decision {
  return { ...blankDecision(projectId, t.name), template: t.name, problem: t.problem, criteria: t.criteria.map(([name, weight, direction]) => ({ id: uid('c'), name, weight, direction })), alternatives: t.alternatives.map(n => newAlternative(n)) };
}

// ---------- Demo ----------
export const DEMO_LABEL = 'Illustrative Demo Data';
export function demoRecords(): Pick<Workspace, 'projects' | 'decisions' | 'risks' | 'assessments' | 'activity'> {
  const p: Project = { id: 'demo_project', name: 'Enterprise Operations Platform', description: 'Illustrative platform consolidating order, inventory and field-service operations.', owner: 'Platform team (example)', status: 'Active', updatedAt: now(), demo: true };
  const c = (id: string, name: string, weight: number, direction: Direction): Criterion => ({ id, name, weight, direction });
  const criteria = [c('dc1', 'Scalability', 25, 'higher'), c('dc2', 'Operational complexity', 20, 'lower'), c('dc3', 'Delivery speed', 20, 'higher'), c('dc4', 'Infrastructure cost', 20, 'lower'), c('dc5', 'Team familiarity', 15, 'higher')];
  const alt = (id: string, name: string, description: string, pros: string, cons: string, r: number[]): Alternative => ({ id, name, description, pros, cons, ratings: Object.fromEntries(criteria.map((x, i) => [x.id, r[i] ?? null])) });
  const d: Decision = { id: 'demo_decision', projectId: p.id, title: 'Core platform architecture', status: 'Accepted', template: 'Monolith vs microservices', problem: 'Choose the core architecture for the Enterprise Operations Platform.', objectives: 'Ship the first release within two quarters; support 3× growth in transactions.', context: 'Team of 8 engineers; existing PostgreSQL expertise; on-call shared across team.', constraints: 'Limited platform-engineering capacity; budget fixed for year one.', requirements: 'Order, inventory and service modules; audit trail; role-based access.', successCriteria: 'p95 latency under 300 ms; weekly deployments; no data loss incidents.',
    criteria, alternatives: [alt('da1', 'Modular monolith', 'Single deployable with strict module boundaries.', 'Simple operations; fast delivery', 'Shared scaling unit', [3, 2, 5, 2, 5]), alt('da2', 'Microservices', 'Independently deployed services per domain.', 'Independent scaling; team autonomy', 'High operational overhead', [5, 5, 2, 4, 2]), alt('da3', 'Serverless functions', 'Event-driven functions on managed infrastructure.', 'Elastic scaling; low idle cost', 'Cold starts; vendor coupling', [4, 3, 3, 2, 2])],
    assumptions: 'Transaction growth stays within 3× in 18 months.', consequences: 'Module boundaries must be enforced in code review; extraction to services remains possible later.', questions: 'Will the inventory module need independent scaling before year two?', preferredId: 'da1', rationale: 'Highest weighted score and best fit for the current team size.', updatedAt: now(), demo: true };
  const risks: Risk[] = [
    { id: 'demo_r1', projectId: p.id, decisionId: d.id, title: 'Module boundaries erode over time', likelihood: 3, impact: 4, mitigation: 'Automated dependency checks in CI.', owner: 'Tech lead (example)', status: 'Mitigating', reviewDate: '2026-12-01', demo: true },
    { id: 'demo_r2', projectId: p.id, decisionId: d.id, title: 'Single database becomes a bottleneck', likelihood: 2, impact: 4, mitigation: 'Read replicas and query budget reviews.', owner: 'DBA (example)', status: 'Open', reviewDate: '2027-01-15', demo: true },
    { id: 'demo_r3', projectId: p.id, decisionId: '', title: 'Key-person dependency on platform knowledge', likelihood: 4, impact: 5, mitigation: 'Pairing rotation and runbooks.', owner: 'Engineering manager (example)', status: 'Open', reviewDate: '2026-11-15', demo: true },
  ];
  const assessment: Assessment = { id: 'demo_assessment', projectId: p.id, answers: { 'Requirements & scope': 'Complete', 'Architecture documentation': 'Complete', 'Security & access control': 'Partial', 'Data management & privacy': 'Partial', 'Scalability & performance': 'Not started', 'Reliability & recovery': 'Partial', 'Observability & monitoring': 'Unknown', 'Deployment & operations': 'Complete', 'Testing & quality': 'Partial', 'Cost & ownership': 'Not applicable' }, notes: {}, updatedAt: now(), demo: true };
  return { projects: [p], decisions: [d], risks, assessments: [assessment], activity: [{ id: 'demo_act', at: now(), text: 'Demo workspace loaded', demo: true }] };
}
/** Replaces only demo records; user records are untouched. */
export function resetDemo(w: Workspace): Workspace {
  const demo = demoRecords(); const keep = <X extends { demo?: boolean }>(xs: X[]) => xs.filter(x => !x.demo);
  return { ...w, projects: [...demo.projects, ...keep(w.projects)], decisions: [...demo.decisions, ...keep(w.decisions)], risks: [...demo.risks, ...keep(w.risks)], assessments: [...demo.assessments, ...keep(w.assessments)], activity: [...keep(w.activity), ...demo.activity] };
}

// ---------- Import / export ----------
export const exportJson = (w: Workspace) => JSON.stringify({ app: 'bloom-architecture-decision-studio', schemaVersion: SCHEMA_VERSION, exportedAt: now(), data: w }, null, 2);
const arr = (x: unknown) => Array.isArray(x);
export function parseImport(text: string): { ok: true; data: Workspace } | { ok: false; error: string } {
  let raw: unknown; try { raw = JSON.parse(text); } catch { return { ok: false, error: 'The file is not valid JSON.' }; }
  const r = raw as { app?: string; schemaVersion?: number; data?: Partial<Workspace> };
  if (!r || r.app !== 'bloom-architecture-decision-studio') return { ok: false, error: 'This file was not exported from the Architecture Decision Studio.' };
  if (r.schemaVersion !== SCHEMA_VERSION) return { ok: false, error: `Unsupported file version (${String(r.schemaVersion)}).` };
  const d = r.data; if (!d || !arr(d.projects) || !arr(d.decisions) || !arr(d.risks) || !arr(d.assessments)) return { ok: false, error: 'The file is missing required sections.' };
  if (d.projects!.some(p => typeof p?.id !== 'string' || typeof p?.name !== 'string')) return { ok: false, error: 'A project record is malformed.' };
  if (d.decisions!.some(x => typeof x?.id !== 'string' || !arr(x?.criteria) || !arr(x?.alternatives))) return { ok: false, error: 'A decision record is malformed.' };
  if (d.risks!.some(x => typeof x?.id !== 'string' || !valid(x?.likelihood) || !valid(x?.impact))) return { ok: false, error: 'A risk record is malformed.' };
  return { ok: true, data: { version: 1, projects: d.projects!, decisions: d.decisions!, risks: d.risks!, assessments: d.assessments!, activity: arr(d.activity) ? d.activity! : [] } };
}
/** Merge: records whose IDs already exist get new IDs (references remapped), so nothing is overwritten. */
export function mergeImport(w: Workspace, inc: Workspace): Workspace {
  const used = new Set([...w.projects, ...w.decisions, ...w.risks, ...w.assessments].map(x => x.id)); const map = new Map<string, string>();
  const re = <X extends { id: string }>(x: X, p: string): X => { if (!used.has(x.id)) { used.add(x.id); return x; } const id = uid(p); map.set(x.id, id); used.add(id); return { ...x, id }; };
  const projects = inc.projects.map(x => re(x, 'prj')); const decisions = inc.decisions.map(x => re(x, 'dec'));
  const m = (id: string) => map.get(id) ?? id;
  return { ...w, projects: [...w.projects, ...projects], decisions: [...w.decisions, ...decisions.map(x => ({ ...x, projectId: m(x.projectId) }))], risks: [...w.risks, ...inc.risks.map(x => re(x, 'rsk')).map(x => ({ ...x, projectId: m(x.projectId), decisionId: x.decisionId ? m(x.decisionId) : '' }))], assessments: [...w.assessments, ...inc.assessments.map(x => re(x, 'asm')).map(x => ({ ...x, projectId: m(x.projectId) }))], activity: [...w.activity, ...inc.activity] };
}
export function decisionMarkdown(d: Decision, risks: Risk[] = []) {
  const r = rankDecision(d); const L: string[] = [`# ADR: ${d.title}`, '', `Status: ${d.status}${d.demo ? ` · ${DEMO_LABEL}` : ''}`, ''];
  const sec = (h: string, v: string) => { if (v.trim()) L.push(`## ${h}`, '', v, ''); };
  sec('Problem', d.problem); sec('Business objectives', d.objectives); sec('Technical context', d.context); sec('Constraints', d.constraints); sec('Requirements', d.requirements); sec('Success criteria', d.successCriteria);
  L.push('## Evaluation', '', `| Alternative | ${d.criteria.map(c => `${c.name} (${c.weight}, ${c.direction === 'lower' ? '↓' : '↑'})`).join(' | ')} | Score |`, `|---|${d.criteria.map(() => '---').join('|')}|---|`);
  for (const x of r.ranked) L.push(`| ${x.alt.name} | ${d.criteria.map(c => x.alt.ratings[c.id] ?? '—').join(' | ')} | ${x.score ?? '—'}${x.complete ? '' : ' (incomplete)'} |`);
  L.push('', 'Score = Σ(weight × adjusted rating) ÷ (Σ weight of rated criteria × 5) × 100; lower-is-better ratings are adjusted as 6 − rating; missing ratings are excluded.', '');
  if (r.tradeoffs.length) L.push('## Trade-offs', '', ...r.tradeoffs.map(t => `- ${t}`), '');
  L.push('## Decision', '', `Preferred alternative: ${r.preferred?.name ?? 'Not selected'}${r.preferredDiffers ? ' (differs from calculated ranking)' : ''}`, ''); sec('Rationale', d.rationale);
  sec('Assumptions', d.assumptions); sec('Consequences', d.consequences); sec('Unresolved questions', d.questions);
  if (risks.length) L.push('## Risks', '', ...risks.map(k => `- ${k.title} — ${riskScore(k.likelihood, k.impact)} (${severity(riskScore(k.likelihood, k.impact))}), ${k.status}. Mitigation: ${k.mitigation || '—'}`), '');
  return L.join('\n');
}
export function projectMarkdown(w: Workspace, projectId: string) {
  const p = w.projects.find(x => x.id === projectId); if (!p) return '';
  const a = w.assessments.find(x => x.projectId === projectId); const rd = a ? readiness(a) : null;
  const L = [`# Project report: ${p.name}`, '', p.demo ? `_${DEMO_LABEL}_\n` : '', p.description, '', `Owner: ${p.owner || '—'} · Status: ${p.status}`, ''];
  if (rd) L.push('## Readiness self-assessment', '', `Score: ${rd.score ?? '—'} · Coverage: ${rd.coverage}%`, '', `> ${READINESS_DISCLAIMER}`, '');
  for (const d of w.decisions.filter(x => x.projectId === projectId)) L.push(decisionMarkdown(d, w.risks.filter(k => k.decisionId === d.id)).replace(/^# /gm, '## ').replace(/^## (?!ADR)/gm, '### '), '');
  const pr = w.risks.filter(k => k.projectId === projectId); if (pr.length) L.push('## Risk register', '', ...pr.map(k => `- ${k.title} — L${k.likelihood}×I${k.impact} = ${riskScore(k.likelihood, k.impact)} (${severity(riskScore(k.likelihood, k.impact))}), ${k.status}`), '');
  return L.join('\n');
}
