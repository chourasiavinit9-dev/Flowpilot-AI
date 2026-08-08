export type ExecutionPhase = 
  | 'trigger'
  | 'understand'
  | 'plan'
  | 'decide'
  | 'execute'
  | 'verify'
  | 'retry'
  | 'complete'
  | 'failed'
  | 'escalated';

export interface JobSearchParams {
  role: string;
  location: string;
  minSalaryLPA: number;
  skills: string[];
  experienceYears: number;
  remotePreference: 'Hybrid' | 'Remote' | 'On-site' | 'Any';
}



export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'escalated';

export type AIEmployeeCategory = 'recruitment' | 'finance' | 'support' | 'operations' | 'analytics';

export interface WorkflowStep {
  step_number: number;
  phase: ExecutionPhase;
  tool_name: string;
  action_description: string;
  decision_reasoning: string;
  verification_condition: string;
  escalation_threshold?: string;
  status?: 'pending' | 'active' | 'success' | 'failed' | 'skipped';
}

export interface JobMatch {
  id: string;
  company: string;
  companyLogo?: string;
  role: string;
  location: string;
  workMode: 'Hybrid' | 'Remote' | 'On-site';
  salaryRange: string;
  salaryMinLPA: number;
  skillsMatched: string[];
  matchScore: number;
  postedTime: string;
  hiringManager: {
    name: string;
    role: string;
    email: string;
  };
  emailDraft: {
    subject: string;
    body: string;
    keyHighlights: string[];
  };
  verification: {
    duplicateCheck: boolean;
    salaryValidated: boolean;
    locationVerified: boolean;
    companyActive: boolean;
    jobLive: boolean;
    emailGenerated: boolean;
  };
  status: 'shortlisted' | 'escalated' | 'approved' | 'sent' | 'rejected';
}

export interface Workflow {
  id: string;
  ownerId: string;
  title: string;
  natural_prompt: string;
  intent_summary: string;
  confidence_score: number;
  status: 'active' | 'paused' | 'archived';
  employeeCategory?: AIEmployeeCategory;
  steps: WorkflowStep[];
  created_at: string;
  updated_at: string;
  trigger_type: 'email' | 'schedule' | 'webhook' | 'manual';
  execution_count: number;
  success_rate: number;
}

export interface ExecutionRun {
  id: string;
  workflowId: string;
  workflowTitle: string;
  ownerId: string;
  employeeCategory?: AIEmployeeCategory;
  started_at: string;
  completed_at?: string;
  status: ExecutionStatus;
  current_step: number;
  total_steps: number;
  current_phase: ExecutionPhase;
  confidence_score: number;
  time_saved_minutes: number;
  steps: WorkflowStep[];
  logs: DecisionLog[];
  escalation_reason?: string;
  jobMatches?: JobMatch[];
  input_payload?: Record<string, unknown>;
}

export interface DecisionLog {
  id: string;
  executionId: string;
  ownerId: string;
  timestamp: string;
  phase: ExecutionPhase;
  step_number: number;
  action: string;
  reasoning: string;
  confidence: number;
  verification_status: 'verified' | 'failed' | 'pending' | 'escalated';
  tool_used: string;
  raw_output?: string;
}

export interface AutomationMetrics {
  total_workflows: number;
  active_workflows: number;
  today_runs: number;
  total_executions: number;
  automation_rate: number;
  time_saved_hours: number;
  human_interventions: number;
  confidence_avg: number;
  money_saved?: number;
  // Job Agent specific metrics
  jobs_found?: number;
  jobs_shortlisted?: number;
  emails_ready?: number;
  pending_approvals?: number;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  avatar?: string;
  organization: string;
  createdAt: string;
}
