import { z } from 'zod';

export const WorkflowStepSchema = z.object({
  step_number: z.number().int().min(1),
  phase: z.enum(['trigger', 'understand', 'plan', 'decide', 'execute', 'verify', 'retry', 'complete']),
  tool_name: z.string().min(1),
  action_description: z.string().min(1),
  decision_reasoning: z.string().min(1),
  verification_condition: z.string().min(1),
  escalation_threshold: z.string().optional(),
});

export const GeneratedPlanSchema = z.object({
  workflow_title: z.string().min(3).max(120),
  intent_summary: z.string().min(10),
  confidence_score: z.number().min(0).max(100),
  trigger_type: z.enum(['email', 'schedule', 'webhook', 'manual']).default('email'),
  steps: z.array(WorkflowStepSchema).min(3),
});

export const NaturalPromptInputSchema = z.object({
  prompt: z.string().min(10, "Please describe the workflow in at least 10 characters.").max(1000),
});

export type GeneratedPlanOutput = z.infer<typeof GeneratedPlanSchema>;
