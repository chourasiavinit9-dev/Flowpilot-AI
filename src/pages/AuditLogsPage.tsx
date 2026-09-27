import React, { useState } from 'react';
import { FiSearch, FiFilter, FiDownload } from 'react-icons/fi';


import { useExecutions } from '../hooks/useExecutions';
import { useAuth } from '../hooks/useAuth';

const PHASES = ['all', 'trigger', 'understand', 'plan', 'decide', 'execute', 'verify', 'complete', 'escalated'];

const PHASE_COLORS: Record<string, { text: string; bg: string }> = {
  trigger:    { text: '#7C3AED', bg: '#EDE9FE' },
  understand: { text: '#0891B2', bg: '#CFFAFE' },
  plan:       { text: '#7C3AED', bg: '#F3E8FF' },
  decide:     { text: '#DB2777', bg: '#FCE7F3' },
  execute:    { text: '#D97706', bg: '#FEF3C7' },
  verify:     { text: '#16A34A', bg: '#DCFCE7' },
  complete:   { text: '#16A34A', bg: '#DCFCE7' },
  escalated:  { text: '#D97706', bg: '#FEF3C7' },
};

export const AuditLogsPage: React.FC = () => {
  const { user } = useAuth();
  const { executions } = useExecutions(user?.uid || '');
  const [search, setSearch] = useState('');
  const [filterPhase, setFilterPhase] = useState('all');

  const allLogs = executions.flatMap(e => e.logs);

  const filtered = allLogs.filter(log => {
    const matchPhase = filterPhase === 'all' || log.phase === filterPhase;
    const matchSearch = !search ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.tool_used.toLowerCase().includes(search.toLowerCase()) ||
      log.reasoning.toLowerCase().includes(search.toLowerCase());
    return matchPhase && matchSearch;
  });

  const handleExport = () => {
    const csv = [
      'ID,Timestamp,Phase,Action,Tool,Confidence,Status',
      ...filtered.map(l => `${l.id},${l.timestamp},${l.phase},"${l.action}",${l.tool_used},${l.confidence},${l.verification_status}`)
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `flowpilot_audit_${Date.now()}.csv`; a.click();
  };

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>System Audit Logs & Decision Ledger</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
            Immutable decision-level trace across all 5 AI Employee departments — every query, tool invocation, and verification outcome.
          </p>
        </div>
        <button className="btn-secondary" onClick={handleExport}>
          <FiDownload size={13} /> Export Audit CSV
        </button>
      </div>

      {/* Stats Bar */}
      <div className="grid-cols-4-lg" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Logged Actions', value: allLogs.length, color: '#7C3AED' },
          { label: 'Verified Decisions', value: allLogs.filter(l => l.verification_status === 'verified').length, color: '#16A34A' },
          { label: 'Escalations Logged', value: allLogs.filter(l => l.phase === 'escalated' || l.verification_status === 'escalated').length, color: '#D97706' },
          { label: 'Avg AI Confidence', value: `${Math.round(allLogs.reduce((s, l) => s + l.confidence, 0) / Math.max(allLogs.length, 1))}%`, color: '#2563EB' },
        ].map(item => (
          <div key={item.label} className="stat-card">
            <div>
              <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-tertiary)', marginBottom: 4 }}>
                {item.label}
              </p>
              <p style={{ fontSize: 24, fontWeight: 800, color: item.color }}>{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        {/* Search */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
          borderRadius: 9, border: '1px solid var(--border)', background: 'white',
          flex: 1, minWidth: 220
        }}>
          <FiSearch size={13} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search actions, tools, reasoning (e.g. Bangalore, Razorpay, Stripe)..."
            style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: 13, color: '#111827' }}
          />
        </div>

        {/* Phase chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <FiFilter size={12} style={{ color: 'var(--text-tertiary)' }} />
          {PHASES.map(p => {
            const pc = PHASE_COLORS[p];
            return (
              <button
                key={p}
                onClick={() => setFilterPhase(p)}
                style={{
                  padding: '4px 10px', borderRadius: 6, fontSize: 10, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.06em', cursor: 'pointer', transition: 'all 0.12s',
                  border: '1px solid',
                  background: filterPhase === p ? (pc?.bg ?? '#DCFCE7') : 'white',
                  borderColor: filterPhase === p ? (pc?.text ?? '#22C55E') : 'var(--border)',
                  color: filterPhase === p ? (pc?.text ?? '#16A34A') : 'var(--text-tertiary)',
                }}
              >
                {p}
              </button>
            );
          })}
        </div>
      </div>

      {/* Log Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="table-responsive">
          <div style={{ minWidth: 680 }}>
        {/* Table Header */}
        <div style={{
          display: 'grid', gridTemplateColumns: '90px 90px 110px 1.2fr 2fr 70px',
          gap: 12, padding: '10px 16px', borderBottom: '1px solid var(--border-light)',
          background: '#FAFBFC'
        }}>
          {['Time', 'Phase', 'Tool', 'Action', 'Reasoning & Evidence', 'Confidence'].map(h => (
            <span key={h} style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</span>
          ))}
        </div>

        {filtered.map((log) => {
          const pc = PHASE_COLORS[log.phase] ?? PHASE_COLORS.trigger;
          return (
            <div key={log.id} style={{
              display: 'grid', gridTemplateColumns: '90px 90px 110px 1.2fr 2fr 70px',
              gap: 12, alignItems: 'start', padding: '10px 16px',
              borderBottom: '1px solid var(--border-light)',
              transition: 'background 0.1s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = '#FAFBFC')}
              onMouseLeave={e => (e.currentTarget.style.background = 'white')}
            >
              <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: 'var(--text-tertiary)' }}>
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>

              <span>
                <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', padding: '2px 7px', borderRadius: 5, background: pc.bg, color: pc.text }}>
                  {log.phase}
                </span>
              </span>

              <span style={{ fontSize: 12, fontWeight: 600, color: '#7C3AED', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {log.tool_used}
              </span>

              <span style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>
                {log.action}
              </span>

              <span style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4 }} title={log.reasoning}>
                {log.reasoning}
              </span>

              <span style={{ fontSize: 12, fontWeight: 700, color: log.confidence >= 95 ? '#22C55E' : log.confidence >= 80 ? '#D97706' : '#DC2626', textAlign: 'right' }}>
                {log.confidence}%
              </span>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div style={{ padding: '48px 16px', textAlign: 'center', fontSize: 13, color: 'var(--text-tertiary)' }}>
            No logs match your search query or phase filter.
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  );
};
