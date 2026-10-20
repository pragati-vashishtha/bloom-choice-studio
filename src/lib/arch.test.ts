// @ts-nocheck -- test file uses known fixtures
import { describe, it, expect } from 'vitest';
import { scoreAlternative, severity, riskScore, readiness, resetDemo, emptyWorkspace, decisionFromTemplate, TEMPLATES, parseImport, exportJson, mergeImport, demoRecords, type Criterion } from './arch';

const crit: Criterion[] = [{ id: 'a', name: 'A', weight: 60, direction: 'higher' }, { id: 'b', name: 'B', weight: 40, direction: 'lower' }];
describe('architecture scoring', () => {
  it('weights and inverts lower-is-better', () => { expect(scoreAlternative({ id: 'x', name: 'x', description: '', pros: '', cons: '', ratings: { a: 5, b: 1 } }, crit).score).toBe(100); expect(scoreAlternative({ id: 'x', name: 'x', description: '', pros: '', cons: '', ratings: { a: 3, b: 5 } }, crit).score).toBe(44); });
  it('excludes missing ratings', () => { const s = scoreAlternative({ id: 'x', name: 'x', description: '', pros: '', cons: '', ratings: { a: 4 } }, crit); expect(s.score).toBe(80); expect(s.complete).toBe(false); expect(s.coverage).toBe(50); });
});
describe('risk severity', () => {
  it('uses thresholds 1–4/5–9/10–16/17–25', () => { expect(severity(4)).toBe('Low'); expect(severity(5)).toBe('Moderate'); expect(severity(9)).toBe('Moderate'); expect(severity(10)).toBe('High'); expect(severity(16)).toBe('High'); expect(severity(17)).toBe('Critical'); expect(riskScore(5, 5)).toBe(25); });
});
describe('readiness', () => {
  it('scores assessed items and reports coverage', () => { const r = readiness({ answers: { 'Requirements & scope': 'Complete', 'Architecture documentation': 'Partial', 'Security & access control': 'Not started', 'Cost & ownership': 'Not applicable' } }); expect(r.score).toBe(50); expect(r.coverage).toBe(33); expect(r.missing.length).toBe(6); });
});
describe('templates, demo and import', () => {
  it('has 12 templates producing independent copies', () => { expect(TEMPLATES.length).toBe(12); const a = decisionFromTemplate(TEMPLATES[0], 'p'); const b = decisionFromTemplate(TEMPLATES[0], 'p'); a.criteria[0].name = 'changed'; expect(b.criteria[0].name).not.toBe('changed'); expect(TEMPLATES[0].criteria[0][0]).not.toBe('changed'); });
  it('reset demo keeps user records', () => { const w = emptyWorkspace(); w.projects.push({ id: 'mine', name: 'Mine', description: '', owner: '', status: 'Active', updatedAt: '' }); const r = resetDemo(resetDemo(w)); expect(r.projects.filter(p => p.demo).length).toBe(1); expect(r.projects.some(p => p.id === 'mine')).toBe(true); });
  it('round-trips JSON, rejects malformed files and remaps duplicate IDs', () => { const w = { ...emptyWorkspace(), ...demoRecords() }; const p = parseImport(exportJson(w)); expect(p.ok).toBe(true); expect(parseImport('{bad').ok).toBe(false); if (p.ok) { const m = mergeImport(w, p.data); expect(new Set(m.projects.map(x => x.id)).size).toBe(2); expect(m.decisions[1].projectId).toBe(m.projects[1].id); } });
});
