import { describe, it, expect } from 'vitest';
import { generateWorkflowPlan } from '../../src/lib/aiEngine';

describe('Gemini AI Engine & Fallback Plan Generator', () => {
  it('compiles invoice extraction prompt into 7-phase execution plan', async () => {
    const prompt = 'Whenever I receive an invoice by email, extract details, write to Sheets, and check Stripe in 7 days.';
    const plan = await generateWorkflowPlan(prompt);

    expect(plan.workflow_title).toContain('Invoice');
    expect(plan.confidence_score).toBeGreaterThanOrEqual(85);
    expect(plan.steps.length).toBeGreaterThanOrEqual(4);
    expect(plan.steps[0].phase).toBe('trigger');
  });

  it('compiles lead qualification prompt into autonomous outreach plan', async () => {
    const prompt = 'Qualify inbound emails against ICP criteria and respond to high-fit prospects.';
    const plan = await generateWorkflowPlan(prompt);

    expect(plan.workflow_title).toContain('Lead');
    expect(plan.steps.some((s) => s.phase === 'decide')).toBe(true);
  });
});
