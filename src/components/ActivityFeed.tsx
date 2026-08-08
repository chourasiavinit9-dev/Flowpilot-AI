import React, { useEffect, useRef, useState } from 'react';
import { FiActivity, FiCheckCircle, FiAlertTriangle, FiInfo, FiZap } from 'react-icons/fi';
import { HiOutlineCpuChip } from 'react-icons/hi2';
import clsx from 'clsx';
import { DecisionLog } from '../lib/types';

interface ActivityFeedProps {
  logs: DecisionLog[];
  isDark: boolean;
  isLive?: boolean;
}

const PHASE_ICONS: Record<string, React.ReactNode> = {
  trigger:    <FiZap className="text-violet-400 text-xs" />,
  understand: <HiOutlineCpuChip className="text-cyan-neon text-xs" />,
  plan:       <FiActivity className="text-purple-400 text-xs" />,
  decide:     <FiInfo className="text-pink-400 text-xs" />,
  execute:    <FiZap className="text-amber-400 text-xs" />,
  verify:     <FiCheckCircle className="text-emerald-400 text-xs" />,
  complete:   <FiCheckCircle className="text-emerald-400 text-xs" />,
  escalated:  <FiAlertTriangle className="text-amber-400 text-xs" />,
};

const PHASE_COLORS: Record<string, string> = {
  trigger:    'text-violet-400',
  understand: 'text-cyan-400',
  plan:       'text-purple-400',
  decide:     'text-pink-400',
  execute:    'text-amber-400',
  verify:     'text-emerald-400',
  complete:   'text-emerald-400',
  escalated:  'text-amber-400',
};

const STATIC_LOGS = [
  { id: 'sl-1', time: '09:12:04', phase: 'trigger', action: 'Invoice email detected — invoice_#8892.pdf (144KB)', tool: 'Gmail API', confidence: 99 },
  { id: 'sl-2', time: '09:12:08', phase: 'understand', action: 'Gemini extracted $1,450.00 due from Acme Corp', tool: 'Gemini Flash', confidence: 98 },
  { id: 'sl-3', time: '09:12:11', phase: 'plan', action: 'Invoice appended to "Invoices" tab row #47', tool: 'Sheets API', confidence: 100 },
  { id: 'sl-4', time: '09:12:13', phase: 'decide', action: 'Stripe status: open — 8 days overdue → tier: firm', tool: 'Policy Engine', confidence: 97 },
  { id: 'sl-5', time: '09:12:15', phase: 'execute', action: 'Payment reminder dispatched to billing@acme.com', tool: 'Gmail API', confidence: 97 },
  { id: 'sl-6', time: '09:19:32', phase: 'verify', action: 'Stripe webhook: payment status changed to "paid"', tool: 'Stripe API', confidence: 100 },
  { id: 'sl-7', time: '09:19:35', phase: 'complete', action: 'Workflow completed. 45 min saved. Ledger closed.', tool: 'Firestore', confidence: 100 },
  { id: 'sl-8', time: '10:03:12', phase: 'trigger', action: 'New lead email from contactform@designco.com', tool: 'Gmail API', confidence: 96 },
  { id: 'sl-9', time: '10:03:16', phase: 'understand', action: 'Lead ICP Score: 8/10 — Budget $5,000 qualifies', tool: 'Gemini Flash', confidence: 94 },
  { id: 'sl-10', time: '10:03:19', phase: 'execute', action: 'Personalized pitch dispatched (score ≥ 6 threshold)', tool: 'Gmail API', confidence: 94 },
  { id: 'sl-11', time: '10:41:02', phase: 'trigger', action: 'Support email: "I want a full refund for order #901"', tool: 'Gmail API', confidence: 98 },
  { id: 'sl-12', time: '10:41:07', phase: 'decide', action: 'ESCALATED — Refund request exceeds $0 policy ceiling', tool: 'Policy Engine', confidence: 100 },
];

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ logs, isDark, isLive = true }) => {
  const feedRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(8);

  const displayLogs = logs.length > 0
    ? logs.map((l, _i) => ({
        id: l.id,
        time: new Date(l.timestamp).toLocaleTimeString('en-US', { hour12: false }),
        phase: l.phase,
        action: l.action,
        tool: l.tool_used,
        confidence: l.confidence,
      }))
    : STATIC_LOGS;

  const visible = displayLogs.slice(0, visibleCount);

  useEffect(() => {
    if (feedRef.current && isLive) {
      feedRef.current.scrollTop = 0;
    }
  }, [logs.length]);

  return (
    <div className={clsx(
      'rounded-2xl border flex flex-col overflow-hidden transition-all duration-300',
      isDark ? 'border-white/[0.07] bg-canvas-900/80' : 'border-black/[0.07] bg-white'
    )}>
      {/* Feed Header */}
      <div className={clsx(
        'flex items-center justify-between px-5 py-4 border-b flex-shrink-0',
        isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'
      )}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-400/12 flex items-center justify-center">
            <FiActivity className="text-emerald-400 text-sm" />
          </div>
          <div>
            <h3 className={clsx('text-sm font-bold', isDark ? 'text-slate-200' : 'text-slate-800')}>
              Live Activity Feed
            </h3>
            <p className={clsx('text-[11px]', isDark ? 'text-slate-500' : 'text-slate-400')}>
              Real-time execution telemetry
            </p>
          </div>
        </div>
        {isLive && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-bold text-emerald-400">LIVE</span>
          </div>
        )}
      </div>

      {/* Log Entries */}
      <div ref={feedRef} className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-1.5 max-h-[420px]">
        {visible.map((log, index) => (
          <div
            key={log.id}
            className={clsx(
              'flex items-start gap-3 p-3 rounded-xl border transition-all duration-200 group animate-fade-in',
              isDark
                ? 'bg-canvas-800/50 border-white/[0.04] hover:bg-canvas-750/80 hover:border-white/[0.08]'
                : 'bg-slate-50/60 border-black/[0.04] hover:bg-slate-50 hover:border-black/[0.08]'
            )}
            style={{ animationDelay: `${index * 40}ms` }}
          >
            {/* Phase Icon */}
            <div className={clsx(
              'flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center mt-0.5',
              isDark ? 'bg-white/[0.04]' : 'bg-slate-100'
            )}>
              {PHASE_ICONS[log.phase] ?? <FiActivity className="text-slate-400 text-xs" />}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className={clsx(
                  'text-[10px] font-black uppercase tracking-wider',
                  PHASE_COLORS[log.phase] ?? 'text-slate-400'
                )}>
                  {log.phase}
                </span>
                <span className={clsx('font-mono text-[10px]', isDark ? 'text-slate-600' : 'text-slate-400')}>
                  {log.time}
                </span>
              </div>
              <p className={clsx('text-xs font-medium leading-relaxed', isDark ? 'text-slate-300' : 'text-slate-700')}>
                {log.action}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className={clsx('text-[10px] px-1.5 py-0.5 rounded font-mono', isDark ? 'bg-white/[0.04] text-slate-500' : 'bg-slate-100 text-slate-400')}>
                  {log.tool}
                </span>
                {log.confidence && (
                  <span className={clsx(
                    'text-[10px] font-bold',
                    log.confidence >= 95 ? 'text-emerald-400' : log.confidence >= 80 ? 'text-amber-400' : 'text-rose-400'
                  )}>
                    {log.confidence}% conf.
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {displayLogs.length > visibleCount && (
          <button
            onClick={() => setVisibleCount(v => v + 8)}
            className={clsx(
              'w-full py-2.5 text-xs font-semibold rounded-xl border transition-all',
              isDark ? 'text-slate-400 border-white/[0.06] hover:bg-white/5 hover:text-slate-200' : 'text-slate-500 border-black/[0.06] hover:bg-slate-50'
            )}
          >
            Load {Math.min(8, displayLogs.length - visibleCount)} more entries
          </button>
        )}
      </div>
    </div>
  );
};
