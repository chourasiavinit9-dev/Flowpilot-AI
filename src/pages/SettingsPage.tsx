import React, { useState, useEffect } from 'react';
import {
  FiUser, FiMail, FiBell, FiShield, FiZap, FiCheck,
  FiSave, FiRefreshCw, FiEye, FiEyeOff, FiExternalLink
} from 'react-icons/fi';
import { HiOutlineCpuChip } from 'react-icons/hi2';
import { useAuth } from '../hooks/useAuth';

// ─── Persisted settings shape ──────────────────────────────────────────────

interface Settings {
  // Job Agent
  jobRole: string;
  jobLocation: string;
  jobMinSalaryLPA: number;
  jobSkills: string;
  jobExperienceYears: number;
  jobWorkMode: string;
  jobAutoApproveThreshold: number;
  jobSchedule: string;

  // Email / SMTP
  smtpUser: string;
  smtpPass: string;
  emailFromName: string;

  // Notifications
  notifyOnAutoApprove: boolean;
  notifyOnDailySummary: boolean;
  notifyOnEscalation: boolean;

  // API Keys (display only — masked)
  geminiApiKeySet: boolean;
  jsearchApiKeySet: boolean;
  adzunaApiKeySet: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  jobRole: 'Backend Engineer',
  jobLocation: 'Bangalore',
  jobMinSalaryLPA: 18,
  jobSkills: 'Go, Node.js, PostgreSQL, AWS, Distributed Systems',
  jobExperienceYears: 4,
  jobWorkMode: 'Hybrid',
  jobAutoApproveThreshold: 90,
  jobSchedule: '0 8 * * *',

  smtpUser: '',
  smtpPass: '',
  emailFromName: 'FlowPilot AI',

  notifyOnAutoApprove: true,
  notifyOnDailySummary: true,
  notifyOnEscalation: true,

  geminiApiKeySet: false,
  jsearchApiKeySet: false,
  adzunaApiKeySet: false,
};

// ─── Helpers ────────────────────────────────────────────────────────────────

function loadSettings(): Settings {
  try {
    const saved = localStorage.getItem('flowpilot_settings');
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(s: Settings) {
  localStorage.setItem('flowpilot_settings', JSON.stringify(s));
}

// ─── Section component ───────────────────────────────────────────────────────

const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
  <div className="card" style={{ marginBottom: 16 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 20px', borderBottom: '1px solid var(--border-light)' }}>
      <span style={{ color: '#22C55E' }}>{icon}</span>
      <h2 style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{title}</h2>
    </div>
    <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {children}
    </div>
  </div>
);

// ─── Field component ──────────────────────────────────────────────────────

const Field: React.FC<{ label: string; hint?: string; children: React.ReactNode }> = ({ label, hint, children }) => (
  <div>
    <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: 4 }}>
      {label}
    </label>
    {children}
    {hint && <p style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 3 }}>{hint}</p>}
  </div>
);

// ─── Toggle component ─────────────────────────────────────────────────────

const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }> = ({ checked, onChange, label, description }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
    <div>
      <p style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>{label}</p>
      {description && <p style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 1 }}>{description}</p>}
    </div>
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: 40, height: 22, borderRadius: 11, border: 'none', cursor: 'pointer',
        background: checked ? '#22C55E' : '#D1D5DB',
        position: 'relative', transition: 'background 0.2s', flexShrink: 0
      }}
    >
      <span style={{
        position: 'absolute', top: 2, left: checked ? 20 : 2,
        width: 18, height: 18, borderRadius: '50%', background: 'white',
        transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
      }} />
    </button>
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [saved, setSaved] = useState(false);
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [autoMailActive, setAutoMailActive] = useState<boolean>(false);
  const [togglingAutoMail, setTogglingAutoMail] = useState<boolean>(false);
  const [apiStatus, setApiStatus] = useState<Record<string, boolean> | null>(null);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [smtpTestResult, setSmtpTestResult] = useState<'idle' | 'ok' | 'fail'>('idle');

  // Load live API health & automation status
  useEffect(() => {
    fetch('/api/health')
      .then(r => r.json())
      .then(d => setApiStatus(d.services))
      .catch(() => {});

    fetch('/api/automation/status')
      .then(r => r.json())
      .then(d => setAutoMailActive(!!d.schedulerActive))
      .catch(() => setAutoMailActive(false));
  }, []);

  const handleToggleAutoMail = async (enable: boolean) => {
    setTogglingAutoMail(true);
    try {
      const endpoint = enable ? '/api/automation/start' : '/api/automation/stop';
      const res = await fetch(endpoint, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setAutoMailActive(enable);
      }
    } catch {
      setAutoMailActive(enable);
    } finally {
      setTogglingAutoMail(false);
    }
  };

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    const fresh = { ...DEFAULT_SETTINGS };
    setSettings(fresh);
    saveSettings(fresh);
  };

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    setSmtpTestResult('idle');
    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: settings.smtpUser || user?.email || 'test@example.com',
          subject: 'FlowPilot SMTP Test',
          body: 'This is a test email from FlowPilot Settings. SMTP is working correctly!',
        }),
      });
      const data = await res.json();
      setSmtpTestResult(data.success ? 'ok' : 'fail');
    } catch {
      setSmtpTestResult('fail');
    } finally {
      setTestingSmtp(false);
    }
  };

  const scheduleLabels: Record<string, string> = {
    '0 8 * * *': 'Daily at 8:00 AM IST',
    '0 9 * * *': 'Daily at 9:00 AM IST',
    '0 7 * * 1-5': 'Weekdays at 7:00 AM IST',
    '0 */6 * * *': 'Every 6 hours',
    '0 */12 * * *': 'Every 12 hours',
  };

  return (
    <div className="page-content">
      <div style={{ maxWidth: 760, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', marginBottom: 2 }}>Settings</h1>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Configure your AI employees, integrations, and notification preferences.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-secondary" onClick={handleReset} style={{ fontSize: 12 }}>
              <FiRefreshCw size={12} /> Reset Defaults
            </button>
            <button
              className="btn-primary"
              onClick={handleSave}
              style={{ background: saved ? '#16A34A' : '', fontSize: 12 }}
            >
              {saved ? <FiCheck size={13} /> : <FiSave size={13} />}
              {saved ? 'Saved!' : 'Save Settings'}
            </button>
          </div>
        </div>

        {/* ── 1. Profile ─────────────────────────────────────────── */}
        <Section title="Profile" icon={<FiUser size={14} />}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 48, height: 48, borderRadius: '50%', overflow: 'hidden',
              background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, flexShrink: 0
            }}>
              {user?.photoURL
                ? <img src={user.photoURL} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : '👤'}
            </div>
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>{user?.displayName || 'Vinit Chaurasia'}</p>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{user?.email || 'chourasiavinit9@gmail.com'}</p>
              <span style={{ fontSize: 10, fontWeight: 700, background: '#DCFCE7', color: '#15803D', padding: '1px 7px', borderRadius: 99 }}>
                Pro Plan — Active
              </span>
            </div>
          </div>
        </Section>

        {/* ── Automatic Email Dispatch Control ─────────────────── */}
        <div className="card" style={{ marginBottom: 16, border: autoMailActive ? '1px solid #FCA5A5' : '1.5px solid #86EFAC', background: autoMailActive ? '#FEF2F2' : '#F0FDF4' }}>
          <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 18 }}>{autoMailActive ? '⚡' : '🛑'}</span>
                <h3 style={{ fontSize: 14, fontWeight: 800, color: autoMailActive ? '#991B1B' : '#166534' }}>
                  Automatic Mail Dispatch: {autoMailActive ? 'ACTIVE (Sending automated emails)' : 'STOPPED 🛑 (No automatic emails will send)'}
                </h3>
              </div>
              <p style={{ fontSize: 12, color: autoMailActive ? '#991B1B' : '#15803D', margin: 0 }}>
                {autoMailActive
                  ? 'Scheduled cold emails and automated responses are sending automatically via Gmail SMTP.'
                  : 'Automatic mail dispatch is completely stopped. No emails are sent without explicit human review.'}
              </p>
            </div>
            <button
              disabled={togglingAutoMail}
              onClick={() => handleToggleAutoMail(!autoMailActive)}
              style={{
                padding: '8px 16px', borderRadius: 8, fontWeight: 700, fontSize: 12, border: 'none', cursor: 'pointer',
                background: autoMailActive ? '#DC2626' : '#16A34A', color: 'white', transition: 'all 0.2s',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              {togglingAutoMail ? 'Updating...' : autoMailActive ? '🛑 Stop Automatic Mail' : '▶ Enable Automatic Mail'}
            </button>
          </div>
        </div>

        {/* ── 2. Autonomous Job Agent Config ─────────────────────── */}
        <Section title="AI Job Agent Configuration" icon={<HiOutlineCpuChip size={14} />}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="🎯 Target Role">
              <input className="input-field" value={settings.jobRole} onChange={e => update('jobRole', e.target.value)} placeholder="Backend Engineer" />
            </Field>
            <Field label="📍 Location">
              <input className="input-field" value={settings.jobLocation} onChange={e => update('jobLocation', e.target.value)} placeholder="Bangalore" />
            </Field>
            <Field label="💰 Min Salary (LPA ₹)">
              <input className="input-field" type="number" value={settings.jobMinSalaryLPA} onChange={e => update('jobMinSalaryLPA', Number(e.target.value))} />
            </Field>
            <Field label="🏢 Work Mode">
              <select className="input-field" style={{ background: 'white' }} value={settings.jobWorkMode} onChange={e => update('jobWorkMode', e.target.value)}>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
                <option value="Any">Any</option>
              </select>
            </Field>
          </div>
          <Field label="⚡ Required Skills (comma-separated)">
            <input className="input-field" value={settings.jobSkills} onChange={e => update('jobSkills', e.target.value)} placeholder="Go, Node.js, PostgreSQL, AWS" />
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="📅 Experience (years)">
              <input className="input-field" type="number" value={settings.jobExperienceYears} onChange={e => update('jobExperienceYears', Number(e.target.value))} />
            </Field>
            <Field label="⏰ Search Schedule" hint="Cron expression (IST timezone)">
              <select className="input-field" style={{ background: 'white' }} value={settings.jobSchedule} onChange={e => update('jobSchedule', e.target.value)}>
                {Object.entries(scheduleLabels).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label={`🤖 Auto-Approve Threshold — ${settings.jobAutoApproveThreshold}%`} hint="Jobs scoring above this are emailed automatically. Below this goes to Escalations Queue.">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input
                type="range" min={70} max={99} value={settings.jobAutoApproveThreshold}
                onChange={e => update('jobAutoApproveThreshold', Number(e.target.value))}
                style={{ flex: 1, accentColor: '#22C55E' }}
              />
              <span style={{ fontSize: 13, fontWeight: 700, color: '#22C55E', minWidth: 36 }}>{settings.jobAutoApproveThreshold}%</span>
            </div>
          </Field>
        </Section>

        {/* ── 3. Email / SMTP ─────────────────────────────────────── */}
        <Section title="Email Integration (Gmail SMTP)" icon={<FiMail size={14} />}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="📧 Gmail Address">
              <input className="input-field" type="email" value={settings.smtpUser} onChange={e => update('smtpUser', e.target.value)} placeholder="you@gmail.com" />
            </Field>
            <Field label="🔑 App Password" hint="Generate at myaccount.google.com/apppasswords">
              <div style={{ position: 'relative' }}>
                <input
                  className="input-field"
                  type={showSmtpPass ? 'text' : 'password'}
                  value={settings.smtpPass}
                  onChange={e => update('smtpPass', e.target.value)}
                  placeholder="xxxx xxxx xxxx xxxx"
                  style={{ paddingRight: 36 }}
                />
                <button
                  onClick={() => setShowSmtpPass(p => !p)}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                >
                  {showSmtpPass ? <FiEyeOff size={13} /> : <FiEye size={13} />}
                </button>
              </div>
            </Field>
          </div>
          <Field label="👤 From Name">
            <input className="input-field" value={settings.emailFromName} onChange={e => update('emailFromName', e.target.value)} placeholder="FlowPilot AI" />
          </Field>

          {/* SMTP Status + Test */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px',
              borderRadius: 8, fontSize: 11, fontWeight: 600, flexShrink: 0,
              background: apiStatus?.smtp ? '#DCFCE7' : '#FEE2E2',
              color: apiStatus?.smtp ? '#15803D' : '#DC2626',
            }}>
              <span>{apiStatus?.smtp ? '✓' : '✗'}</span>
              {apiStatus?.smtp ? 'SMTP Connected' : 'SMTP Not Configured'}
            </div>
            <button
              className="btn-secondary"
              onClick={handleTestSmtp}
              disabled={testingSmtp}
              style={{ fontSize: 11 }}
            >
              {testingSmtp ? 'Sending...' : 'Send Test Email'}
            </button>
            {smtpTestResult === 'ok' && <span style={{ fontSize: 11, color: '#16A34A', fontWeight: 600 }}>✓ Test email sent!</span>}
            {smtpTestResult === 'fail' && <span style={{ fontSize: 11, color: '#DC2626', fontWeight: 600 }}>✗ Failed — check credentials</span>}
          </div>
        </Section>

        {/* ── 4. Notifications ──────────────────────────────────────── */}
        <Section title="Notifications" icon={<FiBell size={14} />}>
          <Toggle
            checked={settings.notifyOnDailySummary}
            onChange={v => update('notifyOnDailySummary', v)}
            label="Daily Summary Email"
            description="Receive a digest of job search results every morning"
          />
          <Toggle
            checked={settings.notifyOnAutoApprove}
            onChange={v => update('notifyOnAutoApprove', v)}
            label="Auto-Approve Confirmation"
            description="Get notified when the AI auto-sends an email on your behalf"
          />
          <Toggle
            checked={settings.notifyOnEscalation}
            onChange={v => update('notifyOnEscalation', v)}
            label="Escalation Alerts"
            description="Notify me when a job requires human review in the Escalations Queue"
          />
        </Section>

        {/* ── 5. API Integrations ───────────────────────────────────── */}
        <Section title="API Integrations" icon={<FiShield size={14} />}>
          {[
            { key: 'gemini', label: 'Gemini 2.0 Flash (AI Engine)', link: 'https://aistudio.google.com', status: apiStatus?.gemini },
            { key: 'jsearch', label: 'JSearch API (Job Listings)', link: 'https://rapidapi.com/letscrape-6bfed1765261/api/jsearch', status: apiStatus?.jsearch },
            { key: 'adzuna', label: 'Adzuna API (Job Listings)', link: 'https://developer.adzuna.com', status: apiStatus?.adzuna },
            { key: 'smtp', label: 'Gmail SMTP (Email Dispatch)', link: 'https://myaccount.google.com/apppasswords', status: apiStatus?.smtp },
          ].map(item => (
            <div key={item.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                  background: item.status ? '#22C55E' : '#9CA3AF'
                }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>{item.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, color: item.status ? '#15803D' : 'var(--text-tertiary)', fontWeight: 600 }}>
                  {item.status === undefined ? 'Checking...' : item.status ? 'Connected' : 'Not configured'}
                </span>
                <a href={item.link} target="_blank" rel="noreferrer" style={{ color: 'var(--text-tertiary)', display: 'flex' }}>
                  <FiExternalLink size={12} />
                </a>
              </div>
            </div>
          ))}
          <p style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 4 }}>
            API keys are configured in <code style={{ background: '#F3F4F6', padding: '1px 5px', borderRadius: 4 }}>.env</code> on the server. Keys are never exposed to the browser.
          </p>
        </Section>

        {/* ── 6. Automation Quick-Actions ───────────────────────────── */}
        <Section title="Automation Control" icon={<FiZap size={14} />}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <a href="/workflows/new" style={{ textDecoration: 'none' }}>
              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}>
                <HiOutlineCpuChip size={13} /> Deploy New AI Employee
              </button>
            </a>
            <a href="/escalations" style={{ textDecoration: 'none' }}>
              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}>
                <FiBell size={13} /> View Escalations Queue
              </button>
            </a>
            <a href="/logs" style={{ textDecoration: 'none' }}>
              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}>
                <FiShield size={13} /> Audit Logs
              </button>
            </a>
            <a href="https://prompts-war-91841.web.app" target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}>
                <FiExternalLink size={13} /> Open Production App
              </button>
            </a>
          </div>
        </Section>

        {/* Save bar */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingBottom: 32 }}>
          <button className="btn-secondary" onClick={handleReset} style={{ fontSize: 12 }}>
            <FiRefreshCw size={12} /> Reset to Defaults
          </button>
          <button
            className="btn-primary"
            onClick={handleSave}
            style={{ background: saved ? '#16A34A' : '', fontSize: 12, minWidth: 120 }}
          >
            {saved ? <FiCheck size={13} /> : <FiSave size={13} />}
            {saved ? 'Saved!' : 'Save All Settings'}
          </button>
        </div>

      </div>
    </div>
  );
};
