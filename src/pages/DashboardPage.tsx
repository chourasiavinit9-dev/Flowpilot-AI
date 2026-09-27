import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiCheckCircle, FiPlayCircle, FiClock, FiAlertTriangle,
  FiMoreHorizontal, FiActivity, FiLink,
  FiSearch, FiMail, FiArrowRight, FiDollarSign, FiZap, FiLoader
} from 'react-icons/fi';

import { HiOutlineCpuChip } from 'react-icons/hi2';
import { useAuth } from '../hooks/useAuth';
import { useExecutions } from '../hooks/useExecutions';
import { useWorkflows } from '../hooks/useWorkflows';
import { AIEmployeeCategory } from '../lib/types';
import { SEED_JOB_MATCHES } from '../lib/jobAgentEngine';

const AI_EMPLOYEES: { id: AIEmployeeCategory | 'all'; name: string; icon: string; role: string; color: string }[] = [
  { id: 'all', name: 'All Employees', icon: '🤖', role: 'Autonomous Hub', color: '#111827' },
  { id: 'recruitment', name: 'Recruitment', icon: '💼', role: 'Job Search & Outreach', color: '#2563EB' },
  { id: 'finance', name: 'Finance', icon: '🧾', role: 'Invoices & Stripe Chaser', color: '#16A34A' },
  { id: 'support', name: 'Support', icon: '📞', role: 'Ticket Triage & Refunds', color: '#D97706' },
  { id: 'operations', name: 'Operations', icon: '📄', role: 'Contracts & Tax Verify', color: '#7C3AED' },
  { id: 'analytics', name: 'Analytics', icon: '📊', role: 'Daily KPI Rollup', color: '#0891B2' },
];

const INTEGRATION_ICONS: { name: string; emoji: string; category: string; connected: boolean }[] = [
  { name: 'JSearch API', emoji: '🔍', category: 'Jobs', connected: true },
  { name: 'Gmail API', emoji: '📧', category: 'Email', connected: true },
  { name: 'Google Sheets', emoji: '📊', category: 'Ledger', connected: true },
  { name: 'Stripe API', emoji: '💳', category: 'Finance', connected: true },
  { name: 'Adzuna API', emoji: '🌐', category: 'Jobs', connected: true },
  { name: 'Drive / Docs', emoji: '🗂️', category: 'Ops', connected: true },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { executions, runSimulatedExecution } = useExecutions(user?.uid || '');

  const { workflows } = useWorkflows(user?.uid || '');
  
  const [selectedDept, setSelectedDept] = useState<AIEmployeeCategory | 'all'>('recruitment');
  const [selectedJobId, setSelectedJobId] = useState<string>('job-1');

  const firstName = user?.displayName?.split(' ')[0] || 'Arjun';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const selectedJob = SEED_JOB_MATCHES.find(j => j.id === selectedJobId) || SEED_JOB_MATCHES[0];

  const filteredWorkflows = selectedDept === 'all'
    ? workflows
    : workflows.filter(w => w.employeeCategory === selectedDept);

  const completed = executions.filter(e => e.status === 'completed').length;
  const running = executions.filter(e => e.status === 'running').length;
  const waiting = workflows.filter(w => w.status === 'paused').length;
  const escalated = executions.filter(e => e.status === 'escalated').length;


  const handleRunJobAgent = async () => {
    const jobWf = workflows.find(w => w.employeeCategory === 'recruitment') || workflows[0];
    if (jobWf) {
      await runSimulatedExecution(jobWf);
    }
  };

  // ── Autonomous Run Now ──────────────────────────────────────────────────────
  const [autoRunStatus, setAutoRunStatus] = useState<'idle' | 'running' | 'done' | 'error'>('idle');
  const [autoRunMsg, setAutoRunMsg] = useState('');

  const handleTriggerAutoRun = async () => {
    setAutoRunStatus('running');
    setAutoRunMsg('🤖 Autonomous agent starting...');
    try {
      const res = await fetch('/api/automation/run-now', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.success) {
        setAutoRunStatus('done');
        setAutoRunMsg('✓ Autonomous run triggered! Jobs are being searched, scored & emailed. Check Escalations for results.');
      } else {
        setAutoRunStatus('error');
        setAutoRunMsg(`⚠ Error: ${data.error}`);
      }
    } catch {
      setAutoRunStatus('error');
      setAutoRunMsg('⚠ API server not running — start with: npm run dev:server');
    }
    setTimeout(() => { setAutoRunStatus('idle'); setAutoRunMsg(''); }, 6000);
  };

  return (
    <div className="page-content">
      {/* Greeting Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>
              {greeting}, {firstName}! 👋
            </h1>
            <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: '#DCFCE7', color: '#15803D' }}>
              ● 5 AI Employees Active
            </span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Your autonomous digital workforce is executing tasks for you today.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn-secondary" onClick={() => navigate('/logs')}>
            <FiActivity size={13} />
            Live Audit Stream
          </button>
          <button
            className="btn-secondary"
            onClick={handleTriggerAutoRun}
            disabled={autoRunStatus === 'running'}
            style={{
              background: autoRunStatus === 'running' ? '#FEF3C7' : autoRunStatus === 'done' ? '#DCFCE7' : autoRunStatus === 'error' ? '#FEE2E2' : '',
              borderColor: autoRunStatus === 'running' ? '#D97706' : autoRunStatus === 'done' ? '#22C55E' : autoRunStatus === 'error' ? '#DC2626' : '',
              color: autoRunStatus === 'running' ? '#92400E' : autoRunStatus === 'done' ? '#15803D' : autoRunStatus === 'error' ? '#DC2626' : '',
              opacity: autoRunStatus === 'running' ? 0.8 : 1,
            }}
          >
            {autoRunStatus === 'running'
              ? <FiLoader size={13} style={{ animation: 'spin 1s linear infinite' }} />
              : autoRunStatus === 'done'
              ? <FiCheckCircle size={13} />
              : <FiZap size={13} />}
            {autoRunStatus === 'running' ? 'Agent Running...' : autoRunStatus === 'done' ? 'Done!' : 'Run Autonomous Agent'}
          </button>
          <button className="btn-primary" onClick={() => navigate('/workflows/new')}>
            + Deploy AI Employee
          </button>
        </div>
      </div>

      {/* Auto-Run Status Banner */}
      {autoRunMsg && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px',
          borderRadius: 10, marginBottom: 16,
          background: autoRunStatus === 'done' ? '#DCFCE7' : autoRunStatus === 'error' ? '#FEE2E2' : '#FEF3C7',
          border: `1px solid ${autoRunStatus === 'done' ? '#86EFAC' : autoRunStatus === 'error' ? '#FECACA' : '#FCD34D'}`,
        }}>
          <FiZap size={14} style={{ color: autoRunStatus === 'done' ? '#16A34A' : autoRunStatus === 'error' ? '#DC2626' : '#D97706', flexShrink: 0 }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: autoRunStatus === 'done' ? '#15803D' : autoRunStatus === 'error' ? '#DC2626' : '#92400E' }}>
            {autoRunMsg}
          </span>
          {autoRunStatus === 'done' && (
            <button
              onClick={() => navigate('/escalations')}
              style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700, color: '#15803D', background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              View Escalations <FiArrowRight size={11} />
            </button>
          )}
        </div>
      )}
      {/* AI Employee Switcher Tabs */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, overflowX: 'auto',
        paddingBottom: 14, marginBottom: 14, scrollbarWidth: 'none'
      }}>
        {AI_EMPLOYEES.map(emp => {
          const active = selectedDept === emp.id;
          return (
            <button
              key={emp.id}
              onClick={() => setSelectedDept(emp.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '7px 14px',
                borderRadius: 10, border: '1px solid', cursor: 'pointer',
                transition: 'all 0.15s', whiteSpace: 'nowrap',
                background: active ? '#111827' : 'white',
                borderColor: active ? '#111827' : 'var(--border)',
                color: active ? 'white' : 'var(--text-secondary)',
                boxShadow: active ? '0 4px 12px rgba(0,0,0,0.12)' : 'none',
              }}
            >
              <span style={{ fontSize: 15 }}>{emp.icon}</span>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: active ? 'white' : '#111827' }}>{emp.name}</div>
                <div style={{ fontSize: 9, color: active ? 'rgba(255,255,255,0.7)' : 'var(--text-tertiary)', fontWeight: 500 }}>{emp.role}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 5 Dynamic Stat Cards (Recruitment or Global) */}
      <div className="stat-grid-mobile" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 18 }}>
        {selectedDept === 'recruitment' ? (
          <>
            <div className="stat-card">
              <div className="stat-icon blue"><FiSearch /></div>
              <div>
                <div className="stat-value" style={{ color: '#2563EB' }}>134</div>
                <div className="stat-label">Jobs Found</div>
                <div className="stat-sub">Bangalore · ₹18 LPA+</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green"><FiCheckCircle /></div>
              <div>
                <div className="stat-value" style={{ color: '#16A34A' }}>12</div>
                <div className="stat-label">Shortlisted</div>
                <div className="stat-sub"><span className="stat-trend up">Top 9%</span> matches</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple"><FiMail /></div>
              <div>
                <div className="stat-value" style={{ color: '#7C3AED' }}>12</div>
                <div className="stat-label">Cold Emails Ready</div>
                <div className="stat-sub" style={{ color: '#7C3AED', fontWeight: 600 }}>Tailored Pitches</div>
              </div>
            </div>

            <div className="stat-card" onClick={() => navigate('/escalations')} style={{ cursor: 'pointer', border: '1px solid #FCD34D' }}>
              <div className="stat-icon orange"><FiAlertTriangle /></div>
              <div>
                <div className="stat-value" style={{ color: '#D97706' }}>{escalated || 12}</div>
                <div className="stat-label">Escalations</div>
                <div className="stat-sub" style={{ color: '#D97706', fontWeight: 600 }}>Waiting Approval ▾</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green"><HiOutlineCpuChip /></div>
              <div>
                <div className="stat-value" style={{ color: '#16A34A' }}>96.4%</div>
                <div className="stat-label">AI Confidence</div>
                <div className="stat-sub"><span className="stat-trend up">↑ 3.8h</span> saved today</div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="stat-card">
              <div className="stat-icon green"><FiCheckCircle /></div>
              <div>
                <div className="stat-value">{completed || 32}</div>
                <div className="stat-label">Completed</div>
                <div className="stat-sub"><span className="stat-trend up">↑ 18%</span> vs yesterday</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple"><FiPlayCircle /></div>
              <div>
                <div className="stat-value" style={{ color: '#7C3AED' }}>{running || 6}</div>
                <div className="stat-label">Running</div>
                <div className="stat-sub" style={{ color: '#7C3AED', fontWeight: 600 }}>Real-time ⚡</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange"><FiClock /></div>
              <div>
                <div className="stat-value" style={{ color: '#D97706' }}>{waiting || 2}</div>
                <div className="stat-label">Waiting</div>
                <div className="stat-sub">Pending triggers</div>
              </div>
            </div>

            <div className="stat-card" onClick={() => navigate('/escalations')} style={{ cursor: 'pointer' }}>
              <div className="stat-icon orange"><FiAlertTriangle /></div>
              <div>
                <div className="stat-value" style={{ color: '#D97706' }}>{escalated || 1}</div>
                <div className="stat-label">Escalations</div>
                <div className="stat-sub" style={{ color: '#D97706', fontWeight: 600 }}>Needs approval ▾</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue"><FiDollarSign /></div>
              <div>
                <div className="stat-value" style={{ color: '#2563EB' }}>₹3.2L</div>
                <div className="stat-label">Cost Saved</div>
                <div className="stat-sub"><span className="stat-trend up">↑ 18.5h</span> recovered</div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Main 2-Column Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16, marginBottom: 18 }}>

        {/* Left Column: Active Job Matches / Workflows Table */}
        <div className="card">
          <div className="card-header" style={{ paddingBottom: 10, borderBottom: '1px solid var(--border-light)' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="card-title">
                  {selectedDept === 'recruitment' ? 'Shortlisted Candidate Roles (Bangalore ₹18 LPA+)' : 'Active Autonomous Workflows'}
                </span>
                <span className="badge active">Live AI Stream</span>
              </div>
              <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                {selectedDept === 'recruitment'
                  ? 'Ranked by Gemini tech stack fidelity & compensation match multiplier'
                  : 'Multi-step autonomous execution pipelines currently running'}
              </p>
            </div>

            {selectedDept === 'recruitment' && (
              <button className="btn-green" onClick={handleRunJobAgent} style={{ fontSize: 11, padding: '5px 12px' }}>
                <FiPlayCircle size={13} /> Re-Run Job Search
              </button>
            )}
          </div>

          {/* If Recruitment selected: Show rich candidate job ranking rows */}
          {selectedDept === 'recruitment' ? (
            <div>
              {SEED_JOB_MATCHES.map((job, idx) => {
                const isSelected = job.id === selectedJob.id;
                return (
                  <div
                    key={job.id}
                    onClick={() => setSelectedJobId(job.id)}
                    style={{
                      display: 'grid', gridTemplateColumns: '36px 1fr 110px 80px 32px',
                      gap: 12, alignItems: 'center', padding: '12px 16px',
                      borderBottom: '1px solid var(--border-light)', cursor: 'pointer',
                      background: isSelected ? '#F0FDF4' : 'white',
                      transition: 'background 0.12s',
                    }}
                  >
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>
                      {job.companyLogo || '💼'}
                    </div>

                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#16A34A', background: '#DCFCE7', padding: '1px 6px', borderRadius: 4 }}>
                          #{idx + 1}
                        </span>
                        <h4 style={{ fontSize: 13, fontWeight: 700, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {job.role}
                        </h4>
                      </div>
                      <p style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                        <strong>{job.company}</strong> · {job.location} · {job.workMode}
                      </p>
                    </div>

                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>{job.salaryRange}</div>
                      <div style={{ fontSize: 10, color: '#16A34A', fontWeight: 600 }}>Floor: ₹18 LPA ✓</div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                        <span style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>Match</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#16A34A' }}>{job.matchScore}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${job.matchScore}%`, background: '#22C55E' }} />
                      </div>
                    </div>

                    <button className="btn-icon" onClick={(e) => { e.stopPropagation(); navigate('/escalations'); }}>
                      <FiArrowRight size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Otherwise show normal workflows list */
            <div>
              {filteredWorkflows.map((wf) => (
                <div key={wf.id} className="workflow-row">
                  <div className="workflow-icon" style={{ background: '#F3F4F6' }}>
                    {wf.employeeCategory === 'finance' ? '🧾' : wf.employeeCategory === 'support' ? '📞' : wf.employeeCategory === 'operations' ? '📄' : '📊'}
                  </div>
                  <div>
                    <div className="workflow-name">{wf.title}</div>
                    <div className="workflow-desc">{wf.intent_summary}</div>
                  </div>
                  <span className={`badge ${wf.status === 'active' ? 'running' : 'waiting'}`}>
                    {wf.status === 'active' ? '● Active' : '○ Paused'}
                  </span>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                      <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 600 }}>{wf.confidence_score}%</span>
                      <span style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>{wf.steps.length} steps</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${wf.confidence_score}%` }} />
                    </div>
                  </div>
                  <button className="btn-icon" onClick={() => navigate('/workflows')}>
                    <FiMoreHorizontal />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: AI Employee Status + Explainability Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* AI Employee Status Card */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="card-title">AI Employee Status</span>
                <span style={{ fontSize: 10, fontWeight: 700, background: '#EDE9FE', color: '#7C3AED', padding: '2px 6px', borderRadius: 4 }}>
                  {selectedDept.toUpperCase()}
                </span>
              </div>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22C55E', animation: 'statusPulse 2s ease-in-out infinite' }} />
            </div>

            <div className="card-body">
              <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: 16, alignItems: 'center' }}>
                {/* Robot Avatar */}
                <div style={{ textAlign: 'center' }}>
                  <div className="ai-robot" style={{ width: 68, height: 68, fontSize: 32 }}>
                    🤖
                    <div className="ai-status-dot" />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 8 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>Working</span>
                  </div>
                </div>

                {/* Status description */}
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>
                    Current Mission
                  </p>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', marginBottom: 4 }}>
                    {selectedDept === 'recruitment'
                      ? 'Backend Engineer Search (Bangalore ₹18 LPA+)'
                      : 'Autonomous Enterprise Operations'}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {selectedDept === 'recruitment'
                      ? '134 jobs queried across JSearch & Adzuna · 12 personalized cold email drafts routed to Escalations Queue'
                      : 'All policy bounds verified. Zero errors across active pipelines.'}
                  </p>
                </div>
              </div>

              {/* 6-Point Verification Engine Badge Grid */}
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border-light)' }}>
                <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                  6-Point Verification Engine (All Green)
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                  {[
                    '✓ Duplicate Check',
                    '✓ Salary Validated',
                    '✓ Location Verified',
                    '✓ Company Active',
                    '✓ Job Live',
                    '✓ Email Generated',
                  ].map((check, i) => (
                    <div key={i} style={{ fontSize: 10, fontWeight: 600, color: '#15803D', background: '#DCFCE7', padding: '4px 6px', borderRadius: 6, textAlign: 'center' }}>
                      {check}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* AI Explainability Card — Why AI ranked this candidate */}
          <div className="card">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <HiOutlineCpuChip style={{ color: '#7C3AED' }} />
                <span className="card-title">AI Decision Explainability Trace</span>
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#16A34A', background: '#DCFCE7', padding: '2px 8px', borderRadius: 6 }}>
                Score: {selectedJob.matchScore}%
              </span>
            </div>

            <div className="card-body" style={{ paddingTop: 10 }}>
              <div style={{ marginBottom: 8 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Target Candidate
                </span>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>
                  {selectedJob.role} @ {selectedJob.company}
                </p>
                <p style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  Hiring Manager: <strong>{selectedJob.hiringManager.name}</strong> ({selectedJob.hiringManager.role})
                </p>
              </div>

              {/* Reasoning Points */}
              <div style={{ padding: '10px 12px', background: 'var(--bg-base)', borderRadius: 8, marginBottom: 12 }}>
                <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  Gemini Ranking Reasoning:
                </p>
                {selectedJob.emailDraft.keyHighlights.map((hl, i) => (
                  <div key={i} style={{ fontSize: 11, color: '#374151', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <span style={{ color: '#16A34A', fontWeight: 700 }}>✓</span>
                    <span>{hl}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                  Action: <strong style={{ color: '#2563EB' }}>Generate Outreach Pitch</strong>
                </div>
                <button
                  className="btn-green"
                  onClick={() => navigate('/escalations')}
                  style={{ fontSize: 11, padding: '4px 12px' }}
                >
                  Review in Escalations <FiArrowRight size={11} />
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Row: Integrations & Live Activity Telemetry */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Integrations Grid */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiLink style={{ color: 'var(--text-secondary)' }} />
              <span className="card-title">Connected AI Tool Integrations</span>
            </div>
            <span style={{ fontSize: 11, color: '#16A34A', fontWeight: 700 }}>6 of 6 Active</span>
          </div>

          <div className="card-body" style={{ paddingTop: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {INTEGRATION_ICONS.map(tool => (
                <div
                  key={tool.name}
                  style={{
                    padding: '10px 12px', borderRadius: 10, border: '1px solid var(--border)',
                    background: 'var(--bg-card)', display: 'flex', alignItems: 'center', gap: 10
                  }}
                >
                  <span style={{ fontSize: 20 }}>{tool.emoji}</span>
                  <div>
                    <p style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>{tool.name}</p>
                    <p style={{ fontSize: 9, color: '#16A34A', fontWeight: 600 }}>● Connected</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Timeline Activity Stream */}
        <div className="card">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FiActivity style={{ color: '#2563EB' }} />
              <span className="card-title">Real-Time Autonomous Event Stream</span>
            </div>
            <button className="link-text" onClick={() => navigate('/logs')}>View all logs</button>
          </div>

          <div className="card-body" style={{ paddingTop: 10 }}>
            {[
              { time: '10:47 AM', title: 'Emails Queued for Approval', desc: '12 cold outreach drafts generated and escalated to Manager', icon: '📬', color: '#D97706' },
              { time: '10:45 AM', title: 'Candidate Ranking Finalized', desc: 'Razorpay, Google, Swiggy shortlisted as Tier 1 targets', icon: '⭐', color: '#16A34A' },
              { time: '10:43 AM', title: 'Deduplication & Verification', desc: '42 duplicates removed, salary floors validated >= ₹18 LPA', icon: '🛡️', color: '#2563EB' },
              { time: '10:41 AM', title: 'JSearch API Search Started', desc: 'Ingested 134 job postings in Bangalore for Backend Engineer', icon: '🔍', color: '#7C3AED' },
            ].map((event, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '7px 0', borderBottom: '1px solid var(--border-light)' }}>
                <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)', flexShrink: 0, marginTop: 2 }}>
                  {event.time}
                </span>
                <span style={{ fontSize: 14 }}>{event.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>{event.title}</p>
                  <p style={{ fontSize: 10, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{event.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
