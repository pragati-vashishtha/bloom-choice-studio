export type Criterion = { name: string; weight: number };
export type DecisionOption = { name: string; cost: number; risk: 'Low' | 'Medium' | 'High'; pros: string; cons: string; scores: number[] };
export type Decision = { problem: string; goal: string; budget: number; constraints: string; deadline?: string; criteria: Criterion[]; options: DecisionOption[] };
export const REPORT_PRICE = 299;
export const sampleDecision: Decision = {
  problem: 'What is the best way to grow my business?', goal: 'Increase revenue sustainably over the next 6 months', budget: 150000,
  constraints: 'Small team; avoid long-term commitments.',
  criteria: [{ name: 'Growth potential', weight: 40 }, { name: 'Cost efficiency', weight: 25 }, { name: 'Ease of execution', weight: 20 }, { name: 'Speed to impact', weight: 15 }],
  options: [
    { name: 'Invest in digital marketing', cost: 80000, risk: 'Medium', pros: 'Measurable reach; quick experimentation', cons: 'Ad costs may fluctuate', scores: [9, 8, 8, 8] },
    { name: 'Hire a sales representative', cost: 150000, risk: 'Medium', pros: 'Personal customer relationships', cons: 'Hiring time; fixed salary commitment', scores: [8, 6, 7, 7] },
    { name: 'Launch a new product', cost: 180000, risk: 'High', pros: 'New revenue stream; differentiation', cons: 'Over budget; uncertain demand', scores: [9, 5, 5, 5] },
  ],
};
export function validateDecision(d: Decision): string[] {
  const errors: string[] = [];
  if (!d.problem.trim()) errors.push('Describe the decision you want to make.');
  if (!d.goal.trim()) errors.push('Add your main goal.');
  if (!Number.isFinite(d.budget) || d.budget < 0) errors.push('Budget must be zero or greater.');
  if (d.options.length < 2 || d.options.length > 5) errors.push('Add between 2 and 5 options.');
  if (d.options.some(o => !o.name.trim())) errors.push('Give every option a name.');
  if (new Set(d.options.map(o => o.name.trim().toLowerCase())).size !== d.options.length) errors.push('Use a different name for each option.');
  if (d.options.some(o => !Number.isFinite(o.cost) || o.cost < 0)) errors.push('Option costs must be zero or greater.');
  if (!d.criteria.length || d.criteria.some(c => !c.name.trim() || !Number.isFinite(c.weight) || c.weight < 0) || d.criteria.reduce((s, c) => s + c.weight, 0) <= 0) errors.push('Name each criterion and give at least one a positive weight.');
  if (d.options.some(o => o.scores.length !== d.criteria.length || o.scores.some(s => !Number.isFinite(s) || s < 1 || s > 10))) errors.push('Rate every option from 1 to 10 for each criterion.');
  return errors;
}
export function analyzeDecision(d: Decision) {
  const errors = validateDecision(d);
  if (errors.length) throw new Error(errors.join(' '));
  const total = d.criteria.reduce((s, c) => s + c.weight, 0);
  const ranked = d.options.map((option, index) => ({ ...option, index, score: Math.round(option.scores.reduce((s, rating, i) => s + rating * (d.criteria[i]?.weight ?? 0), 0) / total * 10), withinBudget: option.cost <= d.budget })).sort((a, b) => b.score - a.score || a.index - b.index);
  const recommendation = ranked.find(o => o.withinBudget);
  return { ranked, recommendation, totalWeight: total, tied: recommendation ? ranked.filter(o => o.withinBudget && o.score === recommendation.score).length > 1 : false };
}
export const freshDecision = (): Decision => ({ problem: '', goal: '', budget: 0, constraints: '', criteria: sampleDecision.criteria.map(c => ({ ...c })), options: [0, 1].map(() => ({ name: '', cost: 0, risk: 'Medium', pros: '', cons: '', scores: [5, 5, 5, 5] })) });
