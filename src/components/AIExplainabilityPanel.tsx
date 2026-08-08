import React from 'react';
import { FiCpu, FiX, FiCheckCircle, FiAlertTriangle, FiInfo } from 'react-icons/fi';
import { HiOutlineCpuChip } from 'react-icons/hi2';
import clsx from 'clsx';
import { DecisionLog } from '../lib/types';

interface AIExplainabilityPanelProps {
  log: DecisionLog | null;
  isDark: boolean;
  onClose?: () => void;
}

const VERIFICATION_ICON = {
  verified: <FiCheckCircle className="text-emerald-400" />,
  failed: <FiAlertTriangle className="text-rose-400" />,
  pending: <FiInfo className="text-amber-400" />,
  escalated: <FiAlertTriangle className="text-amber-400" />,
};

const DEMO_LOG: DecisionLog = {
  id: 'demo-ai',
  executionId: 'run-101',
  ownerId: 'demo-user-123',
  timestamp: new Date().toISOString(),
  phase: 'decide',
  step_number: 4,
  action: 'Evaluate Overdue Invoice Payment Status & Select Escalation Tier',
  reasoning: 'Stripe API returned status "open" for invoice #8892. Calculated days_overdue = 8. Policy rule: overdue ≥ 3 days → gentle reminder; ≥ 10 days → firm notice; ≥ 20 days → final notice with late fee. Days overdue = 8 → tier selected = "gentle". Amount $1,450.00 is within autonomous ceiling. Dispatching reminder without human intervention.',
  confidence: 97,
  verification_status: 'verified',
  tool_used: 'Policy Engine + Stripe API',
  raw_output: JSON.stringify({ tier: 'gentle', days_overdue: 8, amount: 1450.00, action: 'send_reminder', late_fee: false }, null, 2),
};

export const AIExplainabilityPanel: React.FC<AIExplainabilityPanelProps> = ({
  log,
  isDark,
  onClose,
}) => {
  const display = log ?? DEMO_LOG;

  const confColor = display.confidence >= 95 ? 'text-emerald-400' : display.confidence >= 80 ? 'text-amber-400' : 'text-rose-400';
  const confBg = display.confidence >= 95 ? 'bg-emerald-400/10 border-emerald-400/20' : display.confidence >= 80 ? 'bg-amber-400/10 border-amber-400/20' : 'bg-rose-400/10 border-rose-400/20';

  return (
    <div className={clsx(
      'rounded-2xl border flex flex-col overflow-hidden transition-all duration-300',
      isDark ? 'border-white/[0.07] bg-canvas-900/80' : 'border-black/[0.07] bg-white'
    )}>
      {/* Panel Header */}
      <div className={clsx(
        'flex items-center justify-between px-5 py-4 border-b flex-shrink-0',
        isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'
      )}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-500/12 flex items-center justify-center">
            <FiCpu className="text-violet-400 text-sm" />
          </div>
          <div>
            <h3 className={clsx('text-sm font-bold', isDark ? 'text-slate-200' : 'text-slate-800')}>
              AI Explainability
            </h3>
            <p className={clsx('text-[11px]', isDark ? 'text-slate-500' : 'text-slate-400')}>
              Decision reasoning trace
            </p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className={clsx('p-2 rounded-lg transition-colors', isDark ? 'hover:bg-white/8 text-slate-500' : 'hover:bg-slate-100 text-slate-400')}>
            <FiX className="text-sm" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4">
        {/* Confidence Score */}
        <div className={clsx('rounded-xl border p-4', confBg)}>
          <div className="flex items-center justify-between mb-2">
            <span className={clsx('text-xs font-bold uppercase tracking-widest', confColor)}>
              AI Confidence Score
            </span>
            <span className={clsx('text-2xl font-black', confColor)}>
              {display.confidence}%
            </span>
          </div>
          {/* Progress Bar */}
          <div className={clsx('h-2 rounded-full overflow-hidden', isDark ? 'bg-white/5' : 'bg-slate-100')}>
            <div
              className={clsx('h-full rounded-full transition-all duration-700', 
                display.confidence >= 95 ? 'bg-emerald-400' : display.confidence >= 80 ? 'bg-amber-400' : 'bg-rose-400'
              )}
              style={{ width: `${display.confidence}%` }}
            />
          </div>
        </div>

        {/* Decision Action */}
        <div className={clsx('rounded-xl p-4 border', isDark ? 'bg-canvas-800/50 border-white/[0.06]' : 'bg-slate-50 border-black/[0.06]')}>
          <p className={clsx('text-[10px] font-bold uppercase tracking-widest mb-1.5', isDark ? 'text-slate-500' : 'text-slate-400')}>
            Action Taken
          </p>
          <p className={clsx('text-sm font-semibold', isDark ? 'text-slate-200' : 'text-slate-800')}>
            {display.action}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className={clsx('text-[10px] px-2 py-0.5 rounded-md font-mono', isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500')}>
              {display.tool_used}
            </span>
            <span className={clsx('text-[10px] uppercase font-bold',
              display.phase === 'trigger' ? 'text-violet-400' :
              display.phase === 'decide' ? 'text-pink-400' :
              display.phase === 'execute' ? 'text-amber-400' :
              display.phase === 'verify' ? 'text-emerald-400' : 'text-cyan-400'
            )}>
              {display.phase}
            </span>
          </div>
        </div>

        {/* Reasoning Chain */}
        <div className={clsx('rounded-xl p-4 border', isDark ? 'bg-canvas-800/50 border-violet-500/15' : 'bg-violet-50/50 border-violet-200/50')}>
          <div className="flex items-center gap-2 mb-2.5">
            <HiOutlineCpuChip className="text-violet-400 text-sm flex-shrink-0" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-violet-400">
              Gemini Reasoning Chain
            </p>
          </div>
          <p className={clsx('text-xs leading-relaxed', isDark ? 'text-slate-300' : 'text-slate-600')}>
            {display.reasoning}
          </p>
        </div>

        {/* Verification Status */}
        <div className={clsx('rounded-xl p-4 border', isDark ? 'bg-canvas-800/50 border-white/[0.06]' : 'bg-slate-50 border-black/[0.06]')}>
          <p className={clsx('text-[10px] font-bold uppercase tracking-widest mb-2', isDark ? 'text-slate-500' : 'text-slate-400')}>
            Verification Result
          </p>
          <div className="flex items-center gap-2">
            {VERIFICATION_ICON[display.verification_status]}
            <span className={clsx(
              'text-sm font-semibold capitalize',
              display.verification_status === 'verified' ? 'text-emerald-400' :
              display.verification_status === 'escalated' ? 'text-amber-400' : 'text-rose-400'
            )}>
              {display.verification_status === 'verified' ? 'Verification Passed' :
               display.verification_status === 'escalated' ? 'Escalated to Human' : 'Verification Failed'}
            </span>
          </div>
        </div>

        {/* Raw AI Output */}
        {display.raw_output && (
          <div className={clsx('rounded-xl p-4 border', isDark ? 'bg-canvas-950 border-white/[0.05]' : 'bg-slate-900 border-white/[0.05]')}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
              Structured JSON Output (Zod Validated)
            </p>
            <pre className="text-xs font-mono text-emerald-400 whitespace-pre-wrap leading-relaxed overflow-x-auto">
              {display.raw_output}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
