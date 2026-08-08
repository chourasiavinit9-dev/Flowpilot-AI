import { describe, it, expect } from 'vitest';
import { runAutonomousJobAgent, SCHEDULED_JOB_PARAMS } from '../../server/automationEngine';

describe('Autonomous Workflow Engine', () => {
  it('should have valid default scheduled job parameters', () => {
    expect(SCHEDULED_JOB_PARAMS.role).toBe('Backend Engineer');
    expect(SCHEDULED_JOB_PARAMS.location).toBe('Bangalore');
    expect(SCHEDULED_JOB_PARAMS.minSalaryLPA).toBeGreaterThanOrEqual(18);
    expect(SCHEDULED_JOB_PARAMS.skills.length).toBeGreaterThan(0);
  });

  it('should execute autonomous job agent and return structured run results', async () => {
    const result = await runAutonomousJobAgent({
      ...SCHEDULED_JOB_PARAMS,
      minSalaryLPA: 18,
    });

    expect(result).toBeDefined();
    expect(result.runId).toContain('auto-run-');
    expect(result.totalJobsFound).toBeGreaterThan(0);
    expect(result.shortlisted).toBeGreaterThan(0);
    expect(typeof result.autoApproved).toBe('number');
    expect(typeof result.emailsSent).toBe('number');
    expect(result.completedAt).toBeDefined();
  }, 15000);

  it('should calculate auto-approval items correctly based on match score threshold', async () => {
    const result = await runAutonomousJobAgent(SCHEDULED_JOB_PARAMS);
    // Auto-approved count should be <= shortlisted count
    expect(result.autoApproved).toBeLessThanOrEqual(result.shortlisted);
  }, 15000);
});
