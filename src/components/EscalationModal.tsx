import React from 'react';
import { FiShield, FiUserCheck, FiX, FiAlertTriangle } from 'react-icons/fi';
import clsx from 'clsx';
import { ExecutionRun } from '../lib/types';

interface EscalationModalProps {
  open: boolean;
  onClose: () => void;
  execution: ExecutionRun | null;
  onApprove: (runId: string) => void;
  onReject: (runId: string) => void;
  isDark?: boolean;
}

export const EscalationModal: React.FC<EscalationModalProps> = ({
  open,
  onClose,
  execution,
  onApprove,
  onReject,
  isDark = true,
}) => {
  if (!open || !execution) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      >
        {/* Modal */}
        <div
          onClick={e => e.stopPropagation()}
          className={clsx(
            'relative w-full max-w-lg rounded-3xl border shadow-glass animate-slide-up',
            isDark ? 'bg-canvas-800 border-white/[0.1]' : 'bg-white border-black/[0.08]'
          )}
        >
          {/* Top Amber Strip */}
          <div className="h-1 bg-gradient-to-r from-amber-500 via-amber-400 to-orange-400 rounded-t-3xl" />

          {/* Header */}
          <div className={clsx('flex items-center justify-between px-6 py-5 border-b', isDark ? 'border-white/[0.07]' : 'border-black/[0.07]')}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 flex items-center justify-center">
                <FiShield className="text-amber-400 text-lg" />
              </div>
              <div>
                <h2 className={clsx('text-base font-bold', isDark ? 'text-slate-100' : 'text-slate-900')}>
                  Escalation — Human Review Required
                </h2>
                <p className={clsx('text-xs', isDark ? 'text-slate-500' : 'text-slate-400')}>
                  FlowPilot is waiting for your decision
                </p>
              </div>
            </div>
            <button onClick={onClose} className={clsx('p-2 rounded-xl transition-colors', isDark ? 'hover:bg-white/8 text-slate-500' : 'hover:bg-slate-100 text-slate-400')}>
              <FiX className="text-base" />
            </button>
          </div>

          {/* Content */}
          <div className="px-6 py-5 space-y-4">
            <div className={clsx('flex items-start gap-3 px-4 py-4 rounded-xl border', 'border-amber-400/25 bg-amber-400/[0.06]')}>
              <FiAlertTriangle className="text-amber-400 flex-shrink-0 mt-0.5" />
              <p className={clsx('text-sm leading-relaxed', isDark ? 'text-slate-300' : 'text-slate-700')}>
                <span className="font-bold text-amber-400">Workflow: </span>
                {execution.workflowTitle}
                <br />
                <span className="font-bold text-amber-400">Reason: </span>
                {execution.escalation_reason || 'Action exceeds autonomous authority threshold. Human approval is required.'}
              </p>
            </div>

            <div className={clsx('rounded-xl border p-4', isDark ? 'bg-canvas-700/50 border-white/[0.06]' : 'bg-slate-50 border-black/[0.06]')}>
              <p className={clsx('text-[10px] font-bold uppercase tracking-widest mb-2', isDark ? 'text-slate-500' : 'text-slate-400')}>
                Pending Step
              </p>
              <p className={clsx('text-sm font-semibold', isDark ? 'text-slate-200' : 'text-slate-700')}>
                Step {execution.current_step} of {execution.total_steps}
              </p>
              <p className={clsx('text-xs mt-1', isDark ? 'text-slate-500' : 'text-slate-400')}>
                AI Confidence: <span className={clsx('font-bold', execution.confidence_score >= 95 ? 'text-emerald-400' : 'text-amber-400')}>
                  {execution.confidence_score}%
                </span>
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className={clsx('flex gap-3 px-6 py-5 border-t', isDark ? 'border-white/[0.07]' : 'border-black/[0.07]')}>
            <button
              onClick={() => { onApprove(execution.id); onClose(); }}
              className="btn-primary flex-1 justify-center py-3"
            >
              <FiUserCheck /> Approve & Continue
            </button>
            <button
              onClick={() => { onReject(execution.id); onClose(); }}
              className="btn-danger px-5 py-3"
            >
              <FiX /> Reject
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
