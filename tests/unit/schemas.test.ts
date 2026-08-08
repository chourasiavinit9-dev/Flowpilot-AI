import { describe, it, expect } from 'vitest';
import { GeneratedPlanSchema, NaturalPromptInputSchema } from '../../src/lib/schemas';

describe('Zod Validation Schemas', () => {
  it('validates natural language prompt input correctly', () => {
    const validPrompt = { prompt: 'Whenever an invoice email arrives, log to Sheets and check Stripe.' };
    const result = NaturalPromptInputSchema.safeParse(validPrompt);
    expect(result.success).toBe(true);

    const invalidPrompt = { prompt: 'Too short' };
    const invalidResult = NaturalPromptInputSchema.safeParse(invalidPrompt);
    expect(invalidResult.success).toBe(false);
  });

  it('validates AI generated workflow plan JSON schema', () => {
    const mockPlan = {
      workflow_title: 'Invoice Processor',
      intent_summary: 'Extract invoice and check payment in Stripe',
      confidence_score: 95,
      trigger_type: 'email',
      steps: [
        {
          step_number: 1,
          phase: 'trigger',
          tool_name: 'Gmail API',
          action_description: 'Read invoice email',
          decision_reasoning: 'Inbound attachment detected',
          verification_condition: 'Bytes > 0',
        },
        {
          step_number: 2,
          phase: 'understand',
          tool_name: 'Gemini Engine',
          action_description: 'Extract amount',
          decision_reasoning: 'Zero-shot schema match',
          verification_condition: 'Amount > 0',
        },
        {
          step_number: 3,
          phase: 'complete',
          tool_name: 'Firestore',
          action_description: 'Update ledger',
          decision_reasoning: 'Done',
          verification_condition: 'Updated',
        },
      ],
    };

    const result = GeneratedPlanSchema.safeParse(mockPlan);
    expect(result.success).toBe(true);
  });
});
