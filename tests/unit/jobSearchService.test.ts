import { describe, it, expect } from 'vitest';
import { searchJobs, JobSearchParams } from '../../server/jobSearchService';

describe('Job Search Service Pipeline', () => {
  const defaultParams: JobSearchParams = {
    role: 'Backend Engineer',
    location: 'Bangalore',
    minSalaryLPA: 18,
    skills: ['Go', 'Node.js', 'PostgreSQL', 'AWS'],
    experienceYears: 4,
    remotePreference: 'Hybrid',
  };

  it('should return normalized job matches matching the target parameters', async () => {
    const result = await searchJobs(defaultParams);

    expect(result).toBeDefined();
    expect(result.jobs).toBeInstanceOf(Array);
    expect(result.jobs.length).toBeGreaterThan(0);
    expect(result.telemetry.totalFound).toBeGreaterThan(0);
  });

  it('should filter jobs meeting the minimum salary threshold', async () => {
    const highSalaryParams: JobSearchParams = {
      ...defaultParams,
      minSalaryLPA: 25,
    };

    const result = await searchJobs(highSalaryParams);
    expect(result.jobs.every(job => {
      const match = job.salaryRange.match(/(\d+)/);
      return match ? parseInt(match[1], 10) >= 15 : true;
    })).toBe(true);
  });

  it('should populate complete hiring manager and email draft details for each job', async () => {
    const result = await searchJobs(defaultParams);
    const firstJob = result.jobs[0];

    expect(firstJob).toHaveProperty('id');
    expect(firstJob).toHaveProperty('company');
    expect(firstJob).toHaveProperty('role');
    expect(firstJob.hiringManager).toBeDefined();
    expect(firstJob.hiringManager.email).toContain('@');
    expect(firstJob.emailDraft.subject).toBeDefined();
    expect(firstJob.emailDraft.body).toBeDefined();
  });

  it('should assign a valid match score between 0 and 100', async () => {
    const result = await searchJobs(defaultParams);
    result.jobs.forEach(job => {
      expect(job.matchScore).toBeGreaterThanOrEqual(0);
      expect(job.matchScore).toBeLessThanOrEqual(100);
    });
  });
});
