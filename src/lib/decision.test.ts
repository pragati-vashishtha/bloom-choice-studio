import { describe, it, expect } from 'vitest';
import { sampleDecision, freshDecision, analyzeDecision, validateDecision, REPORT_PRICE } from './decision';
describe('decision rules', () => {
 it('offers a proposed one-time full report for ₹299', () => expect(REPORT_PRICE).toBe(299));
 it('requires at least 2 options', () => expect(validateDecision({ ...sampleDecision, options: sampleDecision.options.slice(0, 1) })).toContain('Add between 2 and 5 options.'));
 it('rejects more than 5 options', () => expect(validateDecision({ ...sampleDecision, options: Array(6).fill(sampleDecision.options[0]) })).toContain('Add between 2 and 5 options.'));
 it('calculates a normalized weighted score of 84', () => expect(analyzeDecision(sampleDecision).ranked[0]?.score).toBe(84));
 it('does not recommend an unaffordable option', () => expect(analyzeDecision({ ...sampleDecision, budget: 0 }).recommendation).toBeUndefined());
 it('detects ties instead of implying certainty', () => { const a = structuredClone(sampleDecision); const first = a.options[0]; const second = a.options[1]; if (!first || !second) throw new Error('Sample requires two options'); second.scores = [...first.scores]; expect(analyzeDecision(a).tied).toBe(true); });
 it('rejects missing problem and goals', () => expect(validateDecision(freshDecision())).toContain('Describe the decision you want to make.'));
 it('rejects scores outside 1–10', () => { const d = structuredClone(sampleDecision); const first = d.options[0]; if (!first) throw new Error('Sample requires an option'); first.scores[0] = 11; expect(validateDecision(d)).toContain('Rate every option from 1 to 10 for each criterion.'); });
 it('rejects all zero weights', () => expect(validateDecision({ ...sampleDecision, criteria: sampleDecision.criteria.map(c => ({ ...c, weight: 0 })) })).toContain('Name each criterion and give at least one a positive weight.'));
});
