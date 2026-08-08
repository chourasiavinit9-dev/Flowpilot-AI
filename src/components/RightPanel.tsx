import { FiArrowRight, FiClock, FiSearch, FiMail, FiBriefcase } from 'react-icons/fi';

import { ExecutionRun } from '../lib/types';

interface RightPanelProps {
  runs?: ExecutionRun[];
  metrics?: {
    automation_rate: number;
    time_saved_hours: number;
    money_saved?: number;
    jobs_found?: number;
    jobs_shortlisted?: number;
  };
  automationGoal?: number;
}

const AI_STATUS_STEPS = [
  'Ranking Backend Engineer Candidates in Bangalore',
  'Drafting Tailored Cold Outreach for Razorpay',
  'Verifying ₹18 LPA+ Salary Floors on Adzuna',
  'Executing 6-Point Integrity Verification',
  'Routing Approved Pitches to Escalation Queue',
];

export const RightPanel: React.FC<RightPanelProps> = ({
  runs = [],
  metrics,
  automationGoal = 95,
}) => {
  const activeRun = runs.find(r => r.status === 'running') ?? runs[0];
  const currentStep = activeRun
    ? activeRun.steps[activeRun.current_step - 1]?.action_description ?? AI_STATUS_STEPS[0]
    : 'All autonomous workflows active';

  const recentActivity = [
    { icon: '💼', text: 'Razorpay: Core Payments match (98%)', time: '2m ago', color: '#2563EB' },
    { icon: '📧', text: 'Google SWE III cold email drafted', time: '5m ago', color: '#7C3AED' },
    { icon: '🛡️', text: 'Swiggy Lead: ₹28 LPA verified', time: '8m ago', color: '#16A34A' },
    { icon: '🔍', text: 'JSearch API: 134 postings parsed', time: '12m ago', color: '#0891B2' },
    { icon: '✅', text: 'Cred Platform: 6 checks passed', time: '25m ago', color: '#16A34A' },
  ];

  return (
    <aside className="right-panel">
      {/* AI Employee Card */}
      <div className="right-panel-section">
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 12 }}>
          Flagship AI Employee
        </div>

        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <div className="ai-robot">
            🤖
            <div className="ai-status-dot" />
          </div>
          <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#22C55E' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>Recruitment Agent Active</span>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3, lineHeight: 1.3 }}>
            {currentStep}
          </p>
        </div>

        {/* Today's Summary */}
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8, marginTop: 4 }}>
          Recruiting Telemetry
        </div>

        {[
          { icon: <FiSearch size={13} />, label: 'Jobs Ingested', value: '134', color: '#2563EB' },
          { icon: <FiBriefcase size={13} />, label: 'Shortlisted', value: '12', color: '#16A34A' },
          { icon: <FiMail size={13} />, label: 'Pitches Ready', value: '12', color: '#7C3AED' },
          { icon: <FiClock size={13} />, label: 'Time Saved', value: `${metrics?.time_saved_hours ?? 18.5}h`, color: '#0891B2' },
        ].map(item => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ color: item.color }}>{item.icon}</span>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.label}</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>{item.value}</span>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="right-panel-section">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Outreach Activity
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {recentActivity.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ width: 24, height: 24, borderRadius: 6, background: `${item.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0 }}>
                {item.icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 11, fontWeight: 500, color: '#374151', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.text}</p>
              </div>
              <span style={{ fontSize: 10, color: 'var(--text-tertiary)', flexShrink: 0 }}>{item.time}</span>
            </div>
          ))}
        </div>
        <button className="link-text" style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
          View all events <FiArrowRight size={11} />
        </button>
      </div>

      {/* Automation Goals — dark card */}
      <div style={{ padding: '12px', flexShrink: 0 }}>
        <div className="goals-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Autonomy Target
            </span>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>This Week ▾</span>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
            {/* Ring */}
            <div style={{ position: 'relative', width: 60, height: 60, flexShrink: 0 }}>
              <svg width="60" height="60" viewBox="0 0 60 60">
                <circle cx="30" cy="30" r="23" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="7" />
                <circle
                  cx="30" cy="30" r="23" fill="none"
                  stroke="#4ADE80" strokeWidth="7"
                  strokeDasharray={`${(automationGoal / 100) * 144} 144`}
                  strokeLinecap="round"
                  transform="rotate(-90 30 30)"
                />
              </svg>
              <span style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 800, color: 'white'
              }}>{automationGoal}%</span>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#4ADE80' }}>Outreach High Fidelity</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>12 of 12 candidate emails verified</div>
            </div>
          </div>

          <button style={{
            width: '100%', padding: '8px', borderRadius: 8, background: '#4ADE80', color: '#111827',
            fontSize: 12, fontWeight: 700, border: 'none', cursor: 'pointer', transition: 'opacity 0.15s'
          }}>
            Review Escalations
          </button>
        </div>
      </div>
    </aside>
  );
};
