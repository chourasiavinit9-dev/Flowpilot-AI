import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiPlus, FiPlay, FiTrash2, FiToggleLeft, FiToggleRight,
  FiGitBranch
} from 'react-icons/fi';


import { HiOutlineCpuChip } from 'react-icons/hi2';
import { useWorkflows } from '../hooks/useWorkflows';
import { useExecutions } from '../hooks/useExecutions';
import { useAuth } from '../hooks/useAuth';
import { WorkflowBuilder } from '../components/WorkflowBuilder';
import { AIEmployeeCategory } from '../lib/types';

const CATEGORY_TABS: { id: AIEmployeeCategory | 'all'; label: string; icon: string }[] = [
  { id: 'all', label: 'All AI Employees', icon: '🤖' },
  { id: 'recruitment', label: 'Recruitment', icon: '💼' },
  { id: 'finance', label: 'Finance', icon: '🧾' },
  { id: 'support', label: 'Support', icon: '📞' },
  { id: 'operations', label: 'Operations', icon: '📄' },
  { id: 'analytics', label: 'Analytics', icon: '📊' },
];

const TRIGGER_ICON: Record<string, string> = {
  gmail_email: '📧', email: '📧',
  scheduled: '⏰', schedule: '⏰',
  webhook: '🔗',
  manual: '▶️',
};

const TRIGGER_COLOR: Record<string, string> = {
  gmail_email: '#EA4335', email: '#EA4335',
  scheduled: '#7C3AED', schedule: '#7C3AED',
  webhook: '#2563EB',
  manual: '#D97706',
};

export const WorkflowsPage: React.FC = () => {
  const { user } = useAuth();
  const { workflows, toggleWorkflowStatus, deleteWorkflow } = useWorkflows(user?.uid || '');
  const { runSimulatedExecution } = useExecutions(user?.uid || '');
  const navigate = useNavigate();
  const [showBuilder, setShowBuilder] = useState(false);
  const [runningId, setRunningId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AIEmployeeCategory | 'all'>('all');

  const [autoMailActive, setAutoMailActive] = useState<boolean>(false);

  React.useEffect(() => {
    fetch('/api/automation/status')
      .then(r => r.json())
      .then(d => setAutoMailActive(!!d.schedulerActive))
      .catch(() => setAutoMailActive(false));
  }, []);

  const handleStopAutoMail = async () => {
    try {
      await fetch('/api/automation/stop', { method: 'POST' });
      setAutoMailActive(false);
    } catch {
      setAutoMailActive(false);
    }
  };

  const filteredWorkflows = activeTab === 'all'
    ? workflows
    : workflows.filter(w => w.employeeCategory === activeTab);

  const handleRun = async (wf: typeof workflows[number]) => {
    setRunningId(wf.id);
    await runSimulatedExecution(wf);
    setRunningId(null);
    navigate('/dashboard');
  };

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>
              Autonomous Digital Employees
            </h1>
            <span style={{ fontSize: 11, fontWeight: 700, background: '#DCFCE7', color: '#15803D', padding: '2px 8px', borderRadius: 99 }}>
              ● {workflows.length} Pipelines Deployed
            </span>
            <span
              onClick={handleStopAutoMail}
              style={{
                fontSize: 11, fontWeight: 700,
                background: autoMailActive ? '#FEE2E2' : '#FEF3C7',
                color: autoMailActive ? '#DC2626' : '#D97706',
                padding: '2px 8px', borderRadius: 99, cursor: 'pointer'
              }}
              title="Click to stop automatic mail dispatch"
            >
              {autoMailActive ? '⚡ Auto-Mail: ACTIVE (Click to STOP)' : '🛑 Auto-Mail: STOPPED'}
            </span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            Configure and run your autonomous digital workforce across recruitment, finance, support, operations, and analytics.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn-secondary" onClick={() => setShowBuilder(!showBuilder)}>
            <FiGitBranch size={13} /> {showBuilder ? 'Hide Builder' : 'Visual Builder'}
          </button>
          <button className="btn-primary" onClick={() => navigate('/workflows/new')}>
            <FiPlus size={13} /> Deploy AI Employee
          </button>
        </div>
      </div>

      {/* Department Filter Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflowX: 'auto', paddingBottom: 14, marginBottom: 16 }}>
        {CATEGORY_TABS.map(tab => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
                borderRadius: 9, border: '1px solid', cursor: 'pointer',
                transition: 'all 0.15s', whiteSpace: 'nowrap',
                background: isSelected ? '#111827' : 'white',
                borderColor: isSelected ? '#111827' : 'var(--border)',
                color: isSelected ? 'white' : 'var(--text-secondary)',
                fontSize: 12, fontWeight: 600,
              }}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Visual Builder Panel */}
      {showBuilder && (
        <div style={{ marginBottom: 20 }}>
          <WorkflowBuilder isDark={false} />
        </div>
      )}

      {/* Workflow Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
        {filteredWorkflows.map(wf => {
          const isRunning = runningId === wf.id;
          const icon = TRIGGER_ICON[wf.trigger_type] ?? '🔗';
          const color = TRIGGER_COLOR[wf.trigger_type] ?? '#6B7280';
          const isRecruitment = wf.employeeCategory === 'recruitment';

          return (
            <div
              key={wf.id}
              className="card"
              style={{
                border: isRecruitment ? '1.5px solid #BBF7D0' : '1px solid var(--border)',
                transition: 'box-shadow 0.15s, transform 0.15s'
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = ''; (e.currentTarget as HTMLDivElement).style.transform = ''; }}
            >
              {/* Top stripe */}
              <div style={{
                height: 3,
                background: wf.status === 'active'
                  ? isRecruitment ? 'linear-gradient(90deg, #2563EB, #22C55E)' : `linear-gradient(90deg, ${color}, #22C55E)`
                  : '#F3F4F6'
              }} />

              <div style={{ padding: '16px' }}>
                {/* Department badge + status toggle */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 10,
                      background: isRecruitment ? '#EFF6FF' : `${color}15`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0
                    }}>
                      {isRecruitment ? '💼' : icon}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                        <span style={{
                          fontSize: 9, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em',
                          padding: '1px 6px', borderRadius: 4,
                          background: isRecruitment ? '#DBEAFE' : '#F3F4F6',
                          color: isRecruitment ? '#1E40AF' : 'var(--text-tertiary)'
                        }}>
                          {wf.employeeCategory || 'General'}
                        </span>
                      </div>
                      <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {wf.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleWorkflowStatus(wf.id)}
                    title={wf.status === 'active' ? 'Pause' : 'Activate'}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 20, color: wf.status === 'active' ? '#22C55E' : '#D1D5DB', padding: 2 }}
                  >
                    {wf.status === 'active' ? <FiToggleRight /> : <FiToggleLeft />}
                  </button>
                </div>

                {/* Description */}
                <p style={{
                  fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 12,
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
                }}>
                  {wf.intent_summary}
                </p>

                {/* Stats */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 6, background: wf.confidence_score >= 95 ? '#DCFCE7' : '#FEF3C7', color: wf.confidence_score >= 95 ? '#16A34A' : '#D97706', fontSize: 11, fontWeight: 700 }}>
                    <HiOutlineCpuChip size={11} /> {wf.confidence_score}%
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>
                    {wf.steps?.length ?? 7} steps · {wf.execution_count ?? 0} runs
                  </span>
                  <span style={{ marginLeft: 'auto', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', padding: '2px 8px', borderRadius: 99, background: wf.status === 'active' ? '#DCFCE7' : '#F3F4F6', color: wf.status === 'active' ? '#16A34A' : '#6B7280' }}>
                    {wf.status}
                  </span>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    className="btn-green"
                    onClick={() => handleRun(wf)}
                    disabled={isRunning}
                    style={{ flex: 1, justifyContent: 'center', opacity: isRunning ? 0.7 : 1 }}
                  >
                    <FiPlay size={12} />
                    {isRunning ? 'Executing...' : isRecruitment ? 'Run Job Search Now' : 'Run Now'}
                  </button>
                  <button
                    onClick={() => deleteWorkflow(wf.id)}
                    title="Delete workflow"
                    style={{ padding: '8px 10px', borderRadius: 9, background: '#FEE2E2', color: '#DC2626', border: '1px solid #FECACA', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize: 14 }}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
