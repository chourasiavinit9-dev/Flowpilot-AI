/**
 * FlowPilot Job API Client
 * Wraps all calls to the Express backend API (/api/*)
 */

import { JobMatch, JobSearchParams } from './types';


const API_BASE = '/api';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SearchJobsResponse {
  success: boolean;
  jobs: JobMatch[];
  telemetry: {
    totalFound: number;
    duplicatesRemoved: number;
    salaryFiltered: number;
    sources: string[];
    geminiScored: boolean;
    emailsGenerated: boolean;
  };
  error?: string;
}

export interface SynthesizeEmailResponse {
  success: boolean;
  subject: string;
  body: string;
  error?: string;
}

export interface SendEmailResponse {
  success: boolean;
  messageId?: string;
  simulated?: boolean;
  timestamp?: string;
  error?: string;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
  services: {
    server: boolean;
    smtp: boolean;
    jsearch: boolean;
    adzuna: boolean;
    gemini: boolean;
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function apiPost<T>(endpoint: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    let errorMsg = `API error ${response.status}`;
    try {
      const json = JSON.parse(text);
      errorMsg = json.error || errorMsg;
    } catch { /* ignore */ }
    throw new Error(errorMsg);
  }

  return response.json() as Promise<T>;
}

async function apiGet<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`);
  if (!response.ok) throw new Error(`API error ${response.status}`);
  return response.json() as Promise<T>;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Run a full autonomous job search:
 * JSearch → Adzuna → Gemini scoring → Cold email synthesis
 */
export async function searchJobs(params: JobSearchParams): Promise<SearchJobsResponse> {
  return apiPost<SearchJobsResponse>('/jobs/search', {
    role: params.role,
    location: params.location,
    minSalaryLPA: params.minSalaryLPA,
    skills: params.skills,
    experienceYears: params.experienceYears,
    remotePreference: params.remotePreference,
  });
}

/**
 * Synthesize a personalized cold email for a single job via Gemini
 */
export async function synthesizeEmail(job: JobMatch): Promise<SynthesizeEmailResponse> {
  return apiPost<SynthesizeEmailResponse>('/gemini/email', { job });
}

/**
 * Dispatch an approved cold email via SMTP (Gmail App Password)
 */
export async function dispatchEmail(
  to: string,
  subject: string,
  body: string,
  fromName?: string
): Promise<SendEmailResponse> {
  return apiPost<SendEmailResponse>('/email/send', { to, subject, body, fromName });
}

/**
 * Check API server health + service connectivity
 */
export async function checkApiHealth(): Promise<HealthResponse> {
  return apiGet<HealthResponse>('/health');
}

/**
 * Check if the backend API server is reachable
 */
export async function isApiServerReachable(): Promise<boolean> {
  try {
    const health = await checkApiHealth();
    return health.status === 'ok';
  } catch {
    return false;
  }
}
