import React, { useState } from 'react';
import { FiEye, FiFilter, FiBriefcase } from 'react-icons/fi';


import { HiOutlineCpuChip } from 'react-icons/hi2';
import { useExecutions } from '../hooks/useExecutions';
import { useAuth } from '../hooks/useAuth';

const STATUS_CONFIG: Record<string, { dot: string; label: string; badge: string }> = {
  completed: { dot: '#22C55E', label: 'Completed', badge: 'completed' },
  running:   { dot: '#8B5CF6', label: 'Running',   badge: 'running' },
  escalated: { dot: '#F59E0B', label: 'Escalated', badge: 'waiting' },
  failed:    { dot: '#EF4444', label: 'Failed',    badge: 'failed' },
  pending:   { dot: '#9CA3AF', label: 'Pending',   badge: 'completed' },
};

export const ExecutionsPage: React.FC = () => {
  const { user } = useAuth();
  const { executions } = useExecutions(user?.uid || '');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filtered = filterStatus === 'all' ? executions : executions.filter(e => e.status === filterStatus);
  const selected = executions.find(e => e.id === selectedId) ?? executions[0];

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>Live Autonomous Executions</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
            {executions.length} autonomous pipelines tracked in real-time across AI Employee departments
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FiFilter size={13} style={{ color: 'var(--text-tertiary)' }} />
          {['all', 'running', 'completed', 'escalated', 'failed'].map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              style={{
                padding: '5px 12px', borderRadius: 7, fontSize: 12, fontWeight: 600,
                border: '1px solid', cursor: 'pointer', transition: 'all 0.12s', textTransform: 'capitalize',
                background: filterStatus === s ? '#DCFCE7' : 'white',
                borderColor: filterStatus === s ? '#22C55E' : 'var(--border)',
                color: filterStatus === s ? '#15803D' : 'var(--text-secondary)',
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 16 }}>
        {/* Table */}
        <div className="card">
          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 80px 60px', gap: 12, padding: '10px 16px', borderBottom: '1px solid var(--border-light)', background: '#FAFBFC' }}>
            {['AI Employee & Workflow', 'Status', 'Confidence', ''].map(h => (
              <span key={h} style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</span>
            ))}
          </div>

          {filtered.map(run => {
            const sc = STATUS_CONFIG[run.status] ?? STATUS_CONFIG.pending;
            const isSelected = run.id === selected?.id;
            return (
              <div
                key={run.id}
                onClick={() => setSelectedId(run.id)}
                style={{
                  display: 'grid', gridTemplateColumns: '1fr 90px 80px 60px',
                  gap: 12, alignItems: 'center', padding: '12px 16px',
                  borderBottom: '1px solid var(--border-light)', cursor: 'pointer',
                  background: isSelected ? '#F0FDF4' : 'white',
                  transition: 'background 0.12s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 9, flexShrink: 0,
                    background: `${sc.dot}18`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16
                  }}>
                    {run.employeeCategory === 'recruitment' ? '💼' : run.status === 'completed' ? '✅' : run.status === 'running' ? '⚡' : run.status === 'escalated' ? '🛡' : '❌'}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {run.workflowTitle}
                      </p>
                    </div>
                    <p style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>
                      {new Date(run.started_at).toLocaleTimeString()} · {run.steps.length} Steps
                    </p>
                  </div>
                </div>

                <span className={`badge ${sc.badge}`}>{sc.label}</span>

                <div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: run.confidence_score >= 95 ? '#22C55E' : '#F59E0B' }}>
                    {run.confidence_score}%
                  </span>
                  <div className="progress-bar" style={{ marginTop: 3 }}>
                    <div className="progress-fill" style={{ width: `${run.confidence_score}%`, background: run.confidence_score >= 95 ? '#22C55E' : '#F59E0B' }} />
                  </div>
                </div>

                <button className="btn-icon" onClick={e => { e.stopPropagation(); setSelectedId(run.id); }}>
                  <FiEye size={13} />
                </button>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 13 }}>
              No executions match this filter.
            </div>
          )}
        </div>

        {/* Detail Panel */}
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Step Stepper */}
            <div className="card">
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{selected.workflowTitle}</p>
                  <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                    7-Phase Lifecycle: Step {selected.current_step}/{selected.total_steps}
                  </p>
                </div>
                <span className={`badge ${STATUS_CONFIG[selected.status]?.badge}`}>
                  {STATUS_CONFIG[selected.status]?.label}
                </span>
              </div>

              <div style={{ padding: 16, maxHeight: 340, overflowY: 'auto' }}>
                {selected.steps.map((step, idx) => {
                  const isDone = idx < selected.current_step - 1 || selected.status === 'completed';
                  const isCurrent = idx === selected.current_step - 1 && selected.status !== 'completed';
                  return (
                    <div key={idx} style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 12, fontWeight: 700,
                          background: isDone ? '#DCFCE7' : isCurrent ? '#111827' : '#F3F4F6',
                          color: isDone ? '#16A34A' : isCurrent ? 'white' : '#9CA3AF',
                          border: isCurrent ? '2px solid #22C55E' : '2px solid transparent',
                        }}>
                          {isDone ? '✓' : isCurrent ? <HiOutlineCpuChip /> : idx + 1}
                        </div>
                        {idx < selected.steps.length - 1 && (
                          <div style={{ width: 2, flex: 1, minHeight: 16, background: isDone ? '#DCFCE7' : '#F3F4F6', marginTop: 2 }} />
                        )}
                      </div>

                      <div style={{ flex: 1, paddingBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                          <span style={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase', padding: '1px 5px', borderRadius: 4, background: '#EDE9FE', color: '#7C3AED' }}>
                            {step.phase}
                          </span>
                          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>{step.tool_name}</span>
                        </div>
                        <p style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>{step.action_description}</p>
                        {step.verification_condition && (
                          <p style={{ fontSize: 10, color: isDone ? '#16A34A' : 'var(--text-tertiary)', marginTop: 2 }}>
                            {isDone ? '✓ ' : ''}{step.verification_condition}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* If Recruitment Run: Show Candidate Matches Shortlist */}
            {selected.jobMatches && selected.jobMatches.length > 0 && (
              <div className="card">
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FiBriefcase style={{ color: '#2563EB' }} />
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>
                      Candidate Target Matches ({selected.jobMatches.length} Shortlisted)
                    </p>
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#15803D', background: '#DCFCE7', padding: '2px 6px', borderRadius: 4 }}>
                    ₹18 LPA+ Floor
                  </span>
                </div>

                <div style={{ padding: '8px 16px', maxHeight: 220, overflowY: 'auto' }}>
                  {selected.jobMatches.map((job) => (
                    <div key={job.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border-light)' }}>
                      <div>
                        <p style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>
                          {job.company} · <span style={{ fontWeight: 500, color: 'var(--text-secondary)' }}>{job.role}</span>
                        </p>
                        <p style={{ fontSize: 10, color: '#16A34A', fontWeight: 600 }}>
                          {job.salaryRange} · {job.hiringManager.name} ({job.hiringManager.role.split(',')[0]})
                        </p>
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#2563EB' }}>
                        {job.matchScore}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Reasoning Trace */}
            {selected.logs[0] && (
              <div className="card">
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-light)' }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>Gemini Reasoning Chain Trace</p>
                </div>
                <div style={{ padding: 14 }}>
                  <div style={{ padding: '10px 12px', background: '#F9FAFB', borderRadius: 8, border: '1px solid var(--border)', marginBottom: 10 }}>
                    <p style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: 4 }}>{selected.logs[0].action}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{selected.logs[0].reasoning}</p>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Tool: <strong>{selected.logs[0].tool_used}</strong></span>
                    <span style={{ color: '#22C55E', fontWeight: 700 }}>{selected.logs[0].confidence}% confidence</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
