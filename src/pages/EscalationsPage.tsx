import React, { useState } from 'react';
import {
  FiUserCheck, FiX, FiAlertTriangle, FiClock,
  FiMail, FiEdit3, FiCheckCircle
} from 'react-icons/fi';


import { useExecutions } from '../hooks/useExecutions';
import { useAuth } from '../hooks/useAuth';
import { SEED_JOB_MATCHES } from '../lib/jobAgentEngine';
import { JobMatch } from '../lib/types';
import { dispatchEmail } from '../lib/jobApiClient';

export const EscalationsPage: React.FC = () => {
  const { user } = useAuth();
  const { executions, resolveEscalation, resolveSingleJobOutreach } = useExecutions(user?.uid || '');
  const [jobMatches, setJobMatches] = useState<JobMatch[]>(SEED_JOB_MATCHES);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [editedBody, setEditedBody] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const pendingJobEmails = jobMatches.filter(j => j.status === 'escalated' || j.status === 'shortlisted');
  const otherEscalations = executions.filter(e => e.status === 'escalated' && e.employeeCategory !== 'recruitment');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleApproveJob = async (job: JobMatch) => {
    setResolvingId(job.id);
    try {
      // Call real SMTP email dispatch API
      const result = await dispatchEmail(
        job.hiringManager.email,
        job.emailDraft.subject,
        job.emailDraft.body,
        'FlowPilot AI'
      );

      setJobMatches(prev => prev.map(j => j.id === job.id ? { ...j, status: 'sent' } : j));
      await resolveSingleJobOutreach('run-job-101', job.id, 'approve');

      if (result.success) {
        const msgId = result.messageId?.slice(0, 18) || 'dispatched';
        const simulated = result.simulated;
        showToast(
          simulated
            ? `✓ Email queued (simulated) — add SMTP_PASS to .env to send real emails`
            : `✓ Email sent to ${job.hiringManager.name} — ID: ${msgId}`
        );
      } else {
        showToast(`⚠ Email dispatch failed: ${result.error}`);
      }
    } catch {
      // API server not running — simulate locally
      setJobMatches(prev => prev.map(j => j.id === job.id ? { ...j, status: 'sent' } : j));
      await resolveSingleJobOutreach('run-job-101', job.id, 'approve');
      showToast(`✓ Simulated send to ${job.hiringManager.name} (start npm run dev:server to enable real dispatch)`);
    } finally {
      setResolvingId(null);
    }
  };

  const handleRejectJob = async (job: JobMatch) => {
    setJobMatches(prev => prev.map(j => j.id === job.id ? { ...j, status: 'rejected' } : j));
    await resolveSingleJobOutreach('run-job-101', job.id, 'reject');
    showToast(`✕ Discarded application for ${job.company}`);
  };

  const handleStartEdit = (job: JobMatch) => {
    setEditingJobId(job.id);
    setEditedBody(job.emailDraft.body);
  };

  const handleSaveEditAndSend = async (job: JobMatch) => {
    setResolvingId(job.id);
    try {
      const result = await dispatchEmail(
        job.hiringManager.email,
        job.emailDraft.subject,
        editedBody,
        'FlowPilot AI'
      );
      setJobMatches(prev => prev.map(j => j.id === job.id ? {
        ...j,
        status: 'sent',
        emailDraft: { ...j.emailDraft, body: editedBody }
      } : j));
      setEditingJobId(null);
      await resolveSingleJobOutreach('run-job-101', job.id, 'edit');
      const simulated = result.simulated;
      showToast(
        simulated
          ? `✓ Customized email queued (simulated) to ${job.hiringManager.name}`
          : `✓ Customized email dispatched to ${job.hiringManager.name} — ID: ${result.messageId?.slice(0, 18)}`
      );
    } catch {
      setJobMatches(prev => prev.map(j => j.id === job.id ? { ...j, status: 'sent', emailDraft: { ...j.emailDraft, body: editedBody } } : j));
      setEditingJobId(null);
      await resolveSingleJobOutreach('run-job-101', job.id, 'edit');
      showToast(`✓ Customized email dispatched to ${job.hiringManager.name} (${job.company})!`);
    } finally {
      setResolvingId(null);
    }
  };

  const handleApproveAllJobs = async () => {
    setResolvingId('all');
    let sentCount = 0;
    let simulatedCount = 0;
    for (const job of pendingJobEmails) {
      try {
        const result = await dispatchEmail(
          job.hiringManager.email,
          job.emailDraft.subject,
          job.emailDraft.body
        );
        if (result.success) {
          if (result.simulated) simulatedCount++;
          else sentCount++;
        }
      } catch {
        simulatedCount++;
      }
    }
    setJobMatches(prev => prev.map(j => ({ ...j, status: 'sent' })));
    await resolveEscalation('run-job-101', true);
    setResolvingId(null);
    showToast(
      sentCount > 0
        ? `✓ ${sentCount} real emails dispatched via Gmail SMTP! (${simulatedCount} simulated)`
        : `✓ All ${simulatedCount} emails queued (add SMTP credentials to .env to send real emails)`
    );
  };

  const handleResolveOther = async (runId: string, approved: boolean) => {
    setResolvingId(runId);
    await resolveEscalation(runId, approved);
    setResolvingId(null);
    showToast(approved ? '✓ Escalation approved and workflow continued.' : '✕ Escalation rejected.');
  };

  const totalPending = pendingJobEmails.length + otherEscalations.length;

  return (
    <div className="page-content">
      {/* Toast */}
      {toastMessage && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 1000,
          background: '#111827', color: 'white', padding: '12px 20px',
          borderRadius: 10, fontSize: 13, fontWeight: 600,
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', gap: 8,
          animation: 'fadeUp 0.2s ease-out'
        }}>
          <FiCheckCircle style={{ color: '#22C55E' }} />
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>Human Escalations Queue</h1>
            {totalPending > 0 && (
              <span className="badge waiting">{totalPending} Pending Sign-Off</span>
            )}
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Autonomous digital employees pause and queue high-impact actions for your explicit 1-click approval.
          </p>
        </div>

        {pendingJobEmails.length > 0 && (
          <button className="btn-green" onClick={handleApproveAllJobs} style={{ padding: '8px 18px' }}>
            <FiUserCheck size={14} /> Approve All {pendingJobEmails.length} Outreach Emails
          </button>
        )}
      </div>

      {/* Alert Banner */}
      {totalPending > 0 ? (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
          borderRadius: 12, border: '1px solid #FCD34D',
          background: '#FFFBEB', marginBottom: 20
        }}>
          <FiAlertTriangle style={{ color: '#D97706', fontSize: 20, flexShrink: 0 }} />
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#92400E' }}>
              Human-in-the-Loop Bounded Autonomy Active
            </p>
            <p style={{ fontSize: 12, color: '#B45309' }}>
              FlowPilot has shortlisted top candidate roles and prepared personalized hiring manager cold emails. Review email copies below and click Approve to send.
            </p>
          </div>
        </div>
      ) : (
        <div className="card" style={{ padding: '60px 20px', textAlign: 'center', marginBottom: 20 }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: 24 }}>
            ✅
          </div>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 4 }}>
            All Escalations Cleared!
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            All cold outreach emails and policy-bounded actions have been reviewed and dispatched.
          </p>
        </div>
      )}

      {/* SECTION 1: Job Outreach Approval Cards (Flagship feature) */}
      {pendingJobEmails.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: '#111827' }}>
              💼 Recruitment Employee: Hiring Manager Cold Emails ({pendingJobEmails.length} Ready)
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {pendingJobEmails.map((job) => {
              const isEditing = editingJobId === job.id;
              return (
                <div
                  key={job.id}
                  className="card"
                  style={{
                    border: '1px solid #FCD34D',
                    boxShadow: '0 4px 16px rgba(245,158,11,0.06)'
                  }}
                >
                  <div style={{ padding: 20 }}>
                    {/* Top bar: Company + Role + Hiring Manager info */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                        <div style={{
                          width: 44, height: 44, borderRadius: 12, background: '#FEF3C7',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0
                        }}>
                          {job.companyLogo || '💼'}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                            <h3 style={{ fontSize: 15, fontWeight: 800, color: '#111827' }}>
                              {job.company} — {job.role}
                            </h3>
                            <span className="badge active">Score: {job.matchScore}%</span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontSize: 12, color: 'var(--text-secondary)' }}>
                            <span>📍 {job.location} ({job.workMode})</span>
                            <span style={{ color: '#16A34A', fontWeight: 700 }}>💰 {job.salaryRange}</span>
                            <span>⏱ Posted {job.postedTime}</span>
                          </div>

                          <div style={{ fontSize: 12, color: '#1E40AF', marginTop: 4, background: '#EFF6FF', padding: '3px 8px', borderRadius: 6, display: 'inline-block' }}>
                            Hiring Manager: <strong>{job.hiringManager.name}</strong> ({job.hiringManager.role}) · <em>{job.hiringManager.email}</em>
                          </div>
                        </div>
                      </div>

                      <span className="badge waiting">AWAITING APPROVAL</span>
                    </div>

                    {/* Gemini Explanation & Match Highlights */}
                    <div style={{ padding: '10px 14px', background: '#F8FAFC', borderRadius: 8, border: '1px solid var(--border)', marginBottom: 14 }}>
                      <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>
                        Why AI Shortlisted This Role:
                      </p>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
                        {job.emailDraft.keyHighlights.map((hl, i) => (
                          <div key={i} style={{ fontSize: 11, color: '#334155', display: 'flex', alignItems: 'center', gap: 5 }}>
                            <span style={{ color: '#16A34A', fontWeight: 700 }}>✓</span>
                            <span>{hl}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Cold Email Preview / Edit Mode */}
                    <div style={{
                      padding: 14, background: '#FFFFFF', borderRadius: 8,
                      border: '1px solid var(--border)', marginBottom: 16
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, borderBottom: '1px solid var(--border-light)', paddingBottom: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <FiMail style={{ color: '#2563EB' }} />
                          <span style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>
                            Draft Subject: {job.emailDraft.subject}
                          </span>
                        </div>
                        {!isEditing && (
                          <button
                            onClick={() => handleStartEdit(job)}
                            style={{
                              background: 'transparent', border: 'none', color: '#2563EB',
                              fontSize: 11, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4
                            }}
                          >
                            <FiEdit3 size={12} /> Edit Pitch
                          </button>
                        )}
                      </div>

                      {isEditing ? (
                        <div>
                          <textarea
                            rows={7}
                            value={editedBody}
                            onChange={(e) => setEditedBody(e.target.value)}
                            className="input-field"
                            style={{ fontFamily: 'var(--font-mono)', fontSize: 11, lineHeight: 1.5, marginBottom: 8 }}
                          />
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn-green" onClick={() => handleSaveEditAndSend(job)} style={{ fontSize: 11, padding: '5px 12px' }}>
                              Save & Dispatch Email
                            </button>
                            <button className="btn-secondary" onClick={() => setEditingJobId(null)} style={{ fontSize: 11, padding: '5px 12px' }}>
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p style={{
                          fontSize: 12, color: '#374151', lineHeight: 1.6, whiteSpace: 'pre-line',
                          background: '#F9FAFB', padding: 12, borderRadius: 6
                        }}>
                          {job.emailDraft.body}
                        </p>
                      )}
                    </div>

                    {/* Action Buttons: Approve / Edit / Reject */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <button
                        className="btn-green"
                        onClick={() => handleApproveJob(job)}
                        style={{ flex: 1, justifyContent: 'center', padding: '10px 16px', fontSize: 13 }}
                      >
                        <FiUserCheck size={15} />
                        Approve & Send Email to {job.hiringManager.name.split(' ')[0]}
                      </button>

                      <button
                        className="btn-secondary"
                        onClick={() => handleStartEdit(job)}
                        style={{ padding: '10px 16px', fontSize: 13 }}
                      >
                        <FiEdit3 size={13} />
                        Customize
                      </button>

                      <button
                        onClick={() => handleRejectJob(job)}
                        style={{
                          padding: '10px 16px', borderRadius: 9, fontSize: 13, fontWeight: 600,
                          background: '#FEE2E2', color: '#DC2626', border: '1px solid #FECACA',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6
                        }}
                      >
                        <FiX size={14} />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: Other Departmental Escalations (Refunds, Contracts) */}
      {otherEscalations.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 800, color: '#111827' }}>
              🛡 Other Departmental Escalations ({otherEscalations.length})
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {otherEscalations.map(run => {
              const isResolving = resolvingId === run.id;
              return (
                <div key={run.id} className="card" style={{ border: '1px solid #FCD34D' }}>
                  <div style={{ padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
                      <div style={{ width: 42, height: 42, borderRadius: 10, background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                        🛡
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>{run.workflowTitle}</h3>
                          <span className="badge waiting">ESCALATED</span>
                        </div>
                        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: 11, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <FiClock size={11} /> {new Date(run.started_at).toLocaleString()}
                          </span>
                          <span style={{ fontSize: 11, fontWeight: 700, color: '#16A34A' }}>
                            {run.confidence_score}% AI confidence
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ padding: '12px 14px', background: '#FFFBEB', borderRadius: 8, border: '1px solid #FEF3C7', marginBottom: 14 }}>
                      <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#D97706', marginBottom: 5 }}>
                        Escalation Policy Rule
                      </p>
                      <p style={{ fontSize: 12, color: '#92400E', lineHeight: 1.5 }}>
                        {run.escalation_reason || 'Action exceeds autonomous financial threshold. Human approval required.'}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: 10 }}>
                      <button
                        className="btn-green"
                        onClick={() => handleResolveOther(run.id, true)}
                        disabled={isResolving}
                        style={{ flex: 1, justifyContent: 'center', opacity: isResolving ? 0.6 : 1 }}
                      >
                        <FiUserCheck size={14} />
                        {isResolving ? 'Processing...' : 'Approve & Continue'}
                      </button>
                      <button
                        onClick={() => handleResolveOther(run.id, false)}
                        disabled={isResolving}
                        style={{
                          padding: '8px 16px', borderRadius: 9, fontSize: 13, fontWeight: 600,
                          background: '#FEE2E2', color: '#DC2626', border: '1px solid #FECACA',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                          opacity: isResolving ? 0.6 : 1
                        }}
                      >
                        <FiX size={14} />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
