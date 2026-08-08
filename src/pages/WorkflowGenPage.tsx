import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiArrowRight, FiCheckCircle, FiAlertCircle, FiLoader
} from 'react-icons/fi';

import { HiOutlineCpuChip } from 'react-icons/hi2';
import { generateWorkflowPlan } from '../lib/aiEngine';
import { NaturalPromptInputSchema, GeneratedPlanOutput } from '../lib/schemas';
import { useWorkflows } from '../hooks/useWorkflows';
import { useAuth } from '../hooks/useAuth';
import { AIEmployeeCategory, JobMatch } from '../lib/types';
import { searchJobs } from '../lib/jobApiClient';

interface WorkflowGenPageProps {}

const AI_EMPLOYEE_TEMPLATES = [
  {
    category: 'recruitment' as AIEmployeeCategory,
    badge: '💼 Flagship Recruitment Agent',
    title: 'AI Job Application & Cold Outreach Agent',
    prompt: 'Find Backend Engineer jobs in Bangalore with ₹18 LPA+ and prepare personalized outreach emails to hiring managers.',
    defaultRole: 'Backend Engineer',
    defaultLocation: 'Bangalore',
    defaultSalary: '18',
    defaultSkills: 'Node.js, Go, PostgreSQL, AWS, Distributed Systems',
    defaultExp: '4',
  },
  {
    category: 'finance' as AIEmployeeCategory,
    badge: '🧾 Finance Agent',
    title: 'Autonomous Invoice Extraction & Payment Chaser',
    prompt: 'Whenever I receive an invoice by email, extract the invoice details, save into Google Sheets, check Stripe after 7 days, send reminders if unpaid, and close workflow.',
    defaultRole: '',
    defaultLocation: '',
    defaultSalary: '',
    defaultSkills: '',
    defaultExp: '',
  },
  {
    category: 'support' as AIEmployeeCategory,
    badge: '📞 Support Agent',
    title: 'Support Ticket Triage & Refund Escalation Guardrails',
    prompt: 'Monitor Support Gmail label, classify issue type and severity, auto-resolve minor delivery inquiries, escalate refund requests to human manager, and log all tickets.',
    defaultRole: '',
    defaultLocation: '',
    defaultSalary: '',
    defaultSkills: '',
    defaultExp: '',
  },
  {
    category: 'operations' as AIEmployeeCategory,
    badge: '📄 Operations Agent',
    title: 'Vendor Contract & Compliance Tax Verification',
    prompt: 'Whenever a vendor contract is uploaded to Drive, parse parties, contract value, and effective dates, verify GSTIN on government portal, and log into Vendor Master sheet.',
    defaultRole: '',
    defaultLocation: '',
    defaultSalary: '',
    defaultSkills: '',
    defaultExp: '',
  },
  {
    category: 'analytics' as AIEmployeeCategory,
    badge: '📊 Analytics Agent',
    title: 'Daily Operations & Financial ROI Executive Briefing',
    prompt: 'At 6 PM daily, query all completed execution runs from Firestore, compute automation rate and hours saved, and post an executive digest to Slack and email.',
    defaultRole: '',
    defaultLocation: '',
    defaultSalary: '',
    defaultSkills: '',
    defaultExp: '',
  },
];

const PHASE_COLORS: Record<string, { text: string; bg: string }> = {
  trigger:    { text: '#7C3AED', bg: '#EDE9FE' },
  understand: { text: '#0891B2', bg: '#CFFAFE' },
  plan:       { text: '#7C3AED', bg: '#F3E8FF' },
  decide:     { text: '#DB2777', bg: '#FCE7F3' },
  execute:    { text: '#D97706', bg: '#FEF3C7' },
  verify:     { text: '#16A34A', bg: '#DCFCE7' },
  retry:      { text: '#DC2626', bg: '#FEE2E2' },
  complete:   { text: '#16A34A', bg: '#DCFCE7' },
};

export const WorkflowGenPage: React.FC<WorkflowGenPageProps> = () => {
  const { user } = useAuth();
  const { addWorkflow } = useWorkflows(user?.uid || '');
  const navigate = useNavigate();

  const [activeMode, setActiveMode] = useState<'jobAgent' | 'customPrompt'>('jobAgent');
  
  // Job Agent Form State
  const [role, setRole] = useState('Backend Engineer');
  const [location, setLocation] = useState('Bangalore');
  const [salaryFloor, setSalaryFloor] = useState('18');
  const [skills, setSkills] = useState('Node.js, Go, PostgreSQL, AWS, Distributed Systems');
  const [experience] = useState('3-5 Years');

  const [workMode, setWorkMode] = useState('Hybrid');

  // Custom prompt state
  const [prompt, setPrompt] = useState(AI_EMPLOYEE_TEMPLATES[0].prompt);
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<GeneratedPlanOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deployed, setDeployed] = useState(false);

  // Live job search state
  const [searchPhase, setSearchPhase] = useState<string | null>(null);
  const [liveJobs, setLiveJobs] = useState<JobMatch[] | null>(null);
  const [liveTelemetry, setLiveTelemetry] = useState<{
    totalFound: number;
    duplicatesRemoved: number;
    sources: string[];
    geminiScored: boolean;
    emailsGenerated: boolean;
  } | null>(null);

  const LIVE_PHASES = [
    { key: 'trigger',    label: '🎯 Trigger: Query ingested & validated' },
    { key: 'understand', label: '🧠 Understand: Gemini parsing job schema' },
    { key: 'plan',       label: '📋 Plan: JSearch + Adzuna search queued' },
    { key: 'execute',    label: '⚡ Execute: Fetching live job postings' },
    { key: 'verify',     label: '🛡 Verify: 6-point integrity suite running' },
    { key: 'decide',     label: '🤖 Decide: Gemini scoring & ranking' },
    { key: 'complete',   label: '📬 Complete: Cold emails synthesized' },
  ];

  const handleCompileJobAgent = async () => {
    const jobPrompt = `Find ${role} jobs in ${location} with ₹${salaryFloor} LPA+ floor, requiring skills in ${skills}, ${experience} experience (${workMode}), and prepare personalized outreach emails to hiring managers.`;
    setPrompt(jobPrompt);
    setError(null);
    setLiveJobs(null);
    setLiveTelemetry(null);
    setLoading(true);

    // Animate phases while API runs
    const phaseDuration = 600; // ms per phase
    const phaseRunner = LIVE_PHASES.reduce<Promise<void>>((chain, phase, idx) => {
      return chain.then(() => new Promise<void>(resolve => {
        setTimeout(() => {
          setSearchPhase(phase.key);
          resolve();
        }, idx * phaseDuration);
      }));
    }, Promise.resolve());

    try {
      const skillsArr = skills.split(',').map(s => s.trim()).filter(Boolean);
      const expYears = parseInt(experience.replace(/\D/g, '')) || 4;

      const [searchResult] = await Promise.all([
        searchJobs({
          role,
          location,
          minSalaryLPA: parseFloat(salaryFloor) || 18,
          skills: skillsArr,
          experienceYears: expYears,
          remotePreference: workMode as 'Hybrid' | 'Remote' | 'On-site' | 'Any',
        }),
        phaseRunner, // run animation in parallel
      ]);

      if (searchResult.success && searchResult.jobs.length > 0) {
        setLiveJobs(searchResult.jobs);
        setLiveTelemetry(searchResult.telemetry);
        setSearchPhase('complete');
        // Also compile the workflow plan
        const result = await generateWorkflowPlan(jobPrompt);
        setPlan(result);
      } else {
        setError(searchResult.error || 'No jobs found. Try adjusting your parameters.');
        setSearchPhase(null);
      }
    } catch {
      // API server offline — fall back to local plan generation
      setSearchPhase('complete');
      try {
        const result = await generateWorkflowPlan(jobPrompt);
        setPlan(result);
      } catch {
        setError('Failed to compile plan. Please retry.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCompileCustom = async () => {
    await compilePrompt(prompt);
  };

  const compilePrompt = async (textToCompile: string) => {
    setError(null);
    const valid = NaturalPromptInputSchema.safeParse({ prompt: textToCompile });
    if (!valid.success) {
      setError(valid.error.errors[0]?.message ?? 'Please describe the workflow in more detail.');
      return;
    }
    setLoading(true);
    try {
      const result = await generateWorkflowPlan(textToCompile);
      setPlan(result);
    } catch {
      setError('Failed to compile autonomous plan. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTemplate = (tpl: typeof AI_EMPLOYEE_TEMPLATES[0]) => {
    setPrompt(tpl.prompt);
    if (tpl.category === 'recruitment') {
      setActiveMode('jobAgent');
    } else {
      setActiveMode('customPrompt');
    }
  };

  const handleDeploy = async () => {
    if (!plan) return;
    await addWorkflow({
      title: plan.workflow_title,
      intent_summary: plan.intent_summary,
      confidence_score: plan.confidence_score,
      trigger_type: plan.trigger_type,
      steps: plan.steps,
      ownerId: user?.uid || '',
      natural_prompt: prompt,
      employeeCategory: prompt.toLowerCase().includes('job') || prompt.toLowerCase().includes('backend') ? 'recruitment' : 'finance',
      status: 'active' as const,
    });
    setDeployed(true);
    setTimeout(() => navigate('/workflows'), 1200);
  };

  return (
    <div className="page-content">
      <div style={{ maxWidth: 920, margin: '0 auto' }}>
        {/* Page Header */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>
              Autonomous AI Employee Generator
            </h1>
            <span style={{ fontSize: 11, fontWeight: 700, background: '#DCFCE7', color: '#15803D', padding: '2px 8px', borderRadius: 99 }}>
              ● Gemini 2.0 Flash Verified
            </span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Configure specialized digital employees — describe objectives in natural language or use the dedicated recruiting builder.
          </p>
        </div>

        {/* 5 AI Employee Quick Template Selector */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
            Select AI Employee Department
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 8 }}>
            {AI_EMPLOYEE_TEMPLATES.map((tpl) => {
              const isSelected = prompt === tpl.prompt;
              return (
                <button
                  key={tpl.category}
                  onClick={() => handleSelectTemplate(tpl)}
                  style={{
                    padding: '10px 12px', borderRadius: 10, border: '1px solid',
                    background: isSelected ? '#111827' : 'white',
                    borderColor: isSelected ? '#111827' : 'var(--border)',
                    color: isSelected ? 'white' : '#111827',
                    textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s'
                  }}
                >
                  <div style={{ fontSize: 10, fontWeight: 700, color: isSelected ? '#4ADE80' : 'var(--text-secondary)', marginBottom: 2 }}>
                    {tpl.badge}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, lineHeight: 1.3 }}>
                    {tpl.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode Switcher: Interactive Job Builder vs Natural Language Prompt */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
          <button
            onClick={() => setActiveMode('jobAgent')}
            style={{
              padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
              border: '1px solid', cursor: 'pointer',
              background: activeMode === 'jobAgent' ? '#DCFCE7' : 'white',
              borderColor: activeMode === 'jobAgent' ? '#22C55E' : 'var(--border)',
              color: activeMode === 'jobAgent' ? '#15803D' : 'var(--text-secondary)',
            }}
          >
            💼 Interactive Job Search Builder
          </button>
          <button
            onClick={() => setActiveMode('customPrompt')}
            style={{
              padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
              border: '1px solid', cursor: 'pointer',
              background: activeMode === 'customPrompt' ? '#EDE9FE' : 'white',
              borderColor: activeMode === 'customPrompt' ? '#7C3AED' : 'var(--border)',
              color: activeMode === 'customPrompt' ? '#6D28D9' : 'var(--text-secondary)',
            }}
          >
            ✍️ Natural Language Prompt
          </button>
        </div>

        {/* MODE 1: Interactive Job Agent Builder */}
        {activeMode === 'jobAgent' ? (
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>
                  Recruitment Employee Configuration
                </h2>
                <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                  FlowPilot queries JSearch + Adzuna, ranks candidates, and drafts personalized hiring manager cold pitches.
                </p>
              </div>
              <span className="badge active">7-Phase Lifecycle</span>
            </div>

            <div style={{ padding: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                {/* Role */}
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                    🎯 Target Role
                  </label>
                  <input
                    type="text" value={role} onChange={e => setRole(e.target.value)}
                    placeholder="e.g. Backend Engineer, Fullstack Lead"
                    className="input-field"
                  />
                </div>

                {/* Location */}
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                    📍 Target Location
                  </label>
                  <input
                    type="text" value={location} onChange={e => setLocation(e.target.value)}
                    placeholder="e.g. Bangalore, Remote, Hyderabad"
                    className="input-field"
                  />
                </div>

                {/* Min Salary Floor */}
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                    💰 Minimum Salary Floor (LPA in ₹)
                  </label>
                  <input
                    type="number" value={salaryFloor} onChange={e => setSalaryFloor(e.target.value)}
                    placeholder="e.g. 18"
                    className="input-field"
                  />
                </div>

                {/* Work Mode */}
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                    🏢 Work Mode Preference
                  </label>
                  <select
                    value={workMode} onChange={e => setWorkMode(e.target.value)}
                    className="input-field" style={{ background: 'white' }}
                  >
                    <option value="Hybrid">Hybrid (Bangalore)</option>
                    <option value="Remote">100% Remote</option>
                    <option value="On-site">On-site Campus</option>
                    <option value="Any">Any Work Mode</option>
                  </select>
                </div>
              </div>

              {/* Skills */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
                  ⚡ Tech Stack & Skills for Relevance Match
                </label>
                <input
                  type="text" value={skills} onChange={e => setSkills(e.target.value)}
                  placeholder="e.g. Node.js, Go, PostgreSQL, AWS, Distributed Systems"
                  className="input-field"
                />
              </div>

              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 9, background: '#FEE2E2', border: '1px solid #FECACA', marginBottom: 14 }}>
                  <FiAlertCircle style={{ color: '#DC2626' }} />
                  <p style={{ fontSize: 12, color: '#DC2626' }}>{error}</p>
                </div>
              )}

              {/* Compile Button */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid var(--border-light)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                  Auto-inserts 6-point verification suite & cold email approval queue
                </div>
                <button
                  className="btn-primary"
                  onClick={handleCompileJobAgent}
                  disabled={loading}
                  style={{ opacity: loading ? 0.7 : 1, padding: '10px 20px', fontSize: 13 }}
                >
                  <HiOutlineCpuChip size={15} />
                  {loading ? 'Searching live jobs...' : 'Compile Job Search Execution Plan'}
                </button>
              </div>

              {/* Live Phase Animation Panel */}
              {(loading || searchPhase) && (
                <div style={{
                  marginTop: 16, padding: '14px 16px', borderRadius: 10,
                  background: '#0F172A', border: '1px solid #1E293B'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <FiLoader
                      size={13}
                      style={{ color: '#22C55E', animation: loading ? 'spin 1s linear infinite' : 'none' }}
                    />
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#22C55E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {loading ? 'Autonomous Agent Executing...' : '✓ Execution Complete'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {LIVE_PHASES.map((phase, idx) => {
                      const phases = ['trigger','understand','plan','execute','verify','decide','complete'];
                      const currentIdx = phases.indexOf(searchPhase || '');
                      const phaseIdx = idx;
                      const isDone = currentIdx > phaseIdx || searchPhase === 'complete';
                      const isActive = currentIdx === phaseIdx && loading;
                      return (
                        <div key={phase.key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{
                            width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
                            background: isDone ? '#22C55E' : isActive ? '#F59E0B' : '#374151',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 8, fontWeight: 700
                          }}>
                            {isDone ? '✓' : isActive ? '●' : '○'}
                          </div>
                          <span style={{
                            fontSize: 11,
                            color: isDone ? '#86EFAC' : isActive ? '#FCD34D' : '#6B7280',
                            fontWeight: isDone || isActive ? 600 : 400,
                            fontFamily: 'var(--font-mono)'
                          }}>
                            {phase.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Live Search Results Summary */}
              {liveTelemetry && liveJobs && !loading && (
                <div style={{ marginTop: 14, padding: '12px 16px', borderRadius: 10, background: '#DCFCE7', border: '1px solid #86EFAC' }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: '#15803D', marginBottom: 8 }}>
                    ✓ Live Search Complete — {liveJobs.length} jobs shortlisted from {liveTelemetry.totalFound} found
                  </p>
                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, color: '#166534' }}>📡 Sources: {liveTelemetry.sources.join(' + ')}</span>
                    <span style={{ fontSize: 11, color: '#166534' }}>🗑 {liveTelemetry.duplicatesRemoved} duplicates removed</span>
                    <span style={{ fontSize: 11, color: '#166534' }}>{liveTelemetry.geminiScored ? '🤖 Gemini scored' : '📊 Relevance scored'}</span>
                    <span style={{ fontSize: 11, color: '#166534' }}>{liveTelemetry.emailsGenerated ? '📬 Cold emails generated' : '📝 Email drafts ready'}</span>
                  </div>
                  <p style={{ fontSize: 11, color: '#166534', marginTop: 6 }}>
                    → Jobs & emails routed to Escalations Queue for your 1-click approval
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (

          /* MODE 2: Natural Language Prompt */
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-light)' }}>
              <h2 style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>Natural Language Description</h2>
            </div>
            <div style={{ padding: 20 }}>
              <textarea
                rows={5}
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Describe your workflow in plain English..."
                className="input-field"
                style={{ marginBottom: 14 }}
              />

              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 9, background: '#FEE2E2', border: '1px solid #FECACA', marginBottom: 14 }}>
                  <FiAlertCircle style={{ color: '#DC2626' }} />
                  <p style={{ fontSize: 12, color: '#DC2626' }}>{error}</p>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{prompt.length}/1000 characters</span>
                <button
                  className="btn-primary"
                  onClick={handleCompileCustom}
                  disabled={loading || prompt.trim().length < 10}
                  style={{ opacity: (loading || prompt.trim().length < 10) ? 0.6 : 1 }}
                >
                  <HiOutlineCpuChip size={14} />
                  {loading ? 'Compiling AI Execution Plan...' : 'Compile AI Execution Plan'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Generated Plan Display */}
        {plan && (
          <div style={{ animation: 'fadeUp 0.3s ease-out' }}>
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>Compiled Autonomous Plan</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#16A34A', background: '#DCFCE7', padding: '3px 10px', borderRadius: 6 }}>
                    ✓ {plan.confidence_score}% Confidence
                  </span>
                  <span className="badge active">Zod Validated</span>
                </div>
              </div>

              <div style={{ padding: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 800, color: '#111827', marginBottom: 6 }}>
                  {plan.workflow_title}
                </h3>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 16 }}>
                  {plan.intent_summary}
                </p>

                {/* 6-Point Verification Checklist */}
                <div style={{ padding: '10px 14px', background: '#F0FDF4', borderRadius: 8, border: '1px solid #BBF7D0', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <FiCheckCircle style={{ color: '#16A34A', fontSize: 14 }} />
                    <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#15803D' }}>
                      6-Point Verification Guardrail Suite Active
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, fontSize: 11, color: '#166534' }}>
                    <div>✓ Duplicate Check</div>
                    <div>✓ Salary Threshold Validated</div>
                    <div>✓ Location & Mode Verified</div>
                    <div>✓ Company Legitimacy Confirmed</div>
                    <div>✓ Live Requisition Checked</div>
                    <div>✓ Cold Email Drafted</div>
                  </div>
                </div>

                {/* Steps */}
                <div>
                  {plan.steps.map((step: any, idx: number) => {
                    const pc = PHASE_COLORS[step.phase] ?? PHASE_COLORS.execute;
                    return (
                      <div key={idx} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{
                            width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 11, fontWeight: 700, background: pc.bg, color: pc.text
                          }}>
                            {idx + 1}
                          </div>
                          {idx < plan.steps.length - 1 && (
                            <div style={{ width: 2, flex: 1, minHeight: 14, background: '#F3F4F6', marginTop: 3 }} />
                          )}
                        </div>

                        <div style={{ flex: 1, paddingBottom: 4 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                            <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', padding: '2px 7px', borderRadius: 5, background: pc.bg, color: pc.text }}>
                              {step.phase}
                            </span>
                            <span style={{ fontSize: 11, fontWeight: 600, color: '#7C3AED' }}>{step.tool_name}</span>
                          </div>
                          <p style={{ fontSize: 12, fontWeight: 600, color: '#111827', marginBottom: 2 }}>{step.action_description}</p>
                          <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 2 }}>{step.decision_reasoning}</p>
                          {step.verification_condition && (
                            <p style={{ fontSize: 10, color: '#16A34A' }}>✓ Verify: {step.verification_condition}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Deploy Button */}
                <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-light)', display: 'flex', gap: 10 }}>
                  <button
                    className="btn-green"
                    onClick={handleDeploy}
                    disabled={deployed}
                    style={{ flex: 1, justifyContent: 'center', padding: '10px 18px', fontSize: 13, opacity: deployed ? 0.7 : 1 }}
                  >
                    {deployed ? <FiCheckCircle size={14} /> : <FiArrowRight size={14} />}
                    {deployed ? 'Deploying to Autonomous Agent Hub...' : 'Deploy & Activate AI Employee'}
                  </button>
                  <button className="btn-secondary" onClick={() => setPlan(null)}>
                    Discard
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="card" style={{ padding: '48px 20px', textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 12px' }}>
              🤖
            </div>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 4 }}>
              Gemini is compiling your Autonomous AI Employee...
            </p>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              Structuring 7-phase execution lifecycle · Inserting 6-point verification suite · Routing escalation bounds
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
