import React from 'react';
import { FiCheckCircle, FiLoader, FiCircle, FiShield } from 'react-icons/fi';
import { HiOutlineCpuChip } from 'react-icons/hi2';
import clsx from 'clsx';
import { WorkflowStep } from '../lib/types';

interface ExecutionStepperProps {
  steps: WorkflowStep[];
  currentStep: number;
  isCompleted?: boolean;
  isEscalated?: boolean;
  isDark: boolean;
}

const PHASE_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  trigger:    { label: 'TRIGGER',    color: '#6366F1', bg: 'rgba(99,102,241,0.12)' },
  understand: { label: 'UNDERSTAND', color: '#06B6D4', bg: 'rgba(6,182,212,0.12)' },
  plan:       { label: 'PLAN',       color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)' },
  decide:     { label: 'DECIDE',     color: '#EC4899', bg: 'rgba(236,72,153,0.12)' },
  execute:    { label: 'EXECUTE',    color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  verify:     { label: 'VERIFY',     color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
  retry:      { label: 'RETRY',      color: '#EF4444', bg: 'rgba(239,68,68,0.12)' },
  complete:   { label: 'COMPLETE',   color: '#10B981', bg: 'rgba(16,185,129,0.12)' },
  escalated:  { label: 'ESCALATED',  color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
};

export const ExecutionStepper: React.FC<ExecutionStepperProps> = ({
  steps,
  currentStep,
  isCompleted,
  isEscalated,
  isDark,
}) => {
  return (
    <div className="space-y-0">
      {steps.map((step, index) => {
        const isDone = isCompleted || step.status === 'success' || index < currentStep - 1;
        const isActive = !isCompleted && !isEscalated && (step.status === 'active' || index === currentStep - 1);
        const isEscaledStep = isEscalated && index === currentStep - 1;
        const isPending = !isDone && !isActive && !isEscaledStep;
        const isLast = index === steps.length - 1;

        const phaseConf = PHASE_CONFIG[step.phase] ?? PHASE_CONFIG['complete'];

        return (
          <div key={step.step_number} className="relative">
            {/* Vertical connector line */}
            {!isLast && (
              <div
                className="absolute left-[18px] top-[42px] w-0.5 bottom-0 z-0 transition-all duration-500"
                style={{
                  background: isDone
                    ? `linear-gradient(180deg, ${phaseConf.color}60 0%, ${phaseConf.color}20 100%)`
                    : 'rgba(255,255,255,0.05)',
                  height: 'calc(100% - 2px)',
                }}
              />
            )}

            <div className={clsx(
              'relative flex items-start gap-3.5 p-3.5 rounded-2xl border mb-1 z-10 transition-all duration-300',
              isActive && 'border-violet-500/40 shadow-[0_0_16px_rgba(99,102,241,0.15)]',
              isDone && !isActive && 'border-emerald-400/20',
              isEscaledStep && 'border-amber-400/40 shadow-[0_0_16px_rgba(245,158,11,0.15)]',
              isPending && (isDark ? 'border-white/[0.05]' : 'border-black/[0.05]'),
              isDark
                ? isActive ? 'bg-violet-500/[0.06]' : isDone ? 'bg-emerald-400/[0.04]' : 'bg-canvas-800/40'
                : isActive ? 'bg-violet-50' : isDone ? 'bg-emerald-50/50' : 'bg-slate-50/60'
            )}>
              {/* Step Icon */}
              <div className={clsx(
                'flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300',
                isDone && 'bg-emerald-400/15',
                isActive && 'bg-violet-500/20 shadow-neon-violet animate-glow-pulse',
                isEscaledStep && 'bg-amber-400/15',
                isPending && (isDark ? 'bg-white/5' : 'bg-slate-100')
              )}>
                {isDone ? (
                  <FiCheckCircle className="text-emerald-400 text-sm" />
                ) : isActive ? (
                  <HiOutlineCpuChip className="text-violet-400 text-sm animate-spin-slow" />
                ) : isEscaledStep ? (
                  <FiShield className="text-amber-400 text-sm" />
                ) : (
                  <FiCircle className={clsx('text-sm', isDark ? 'text-slate-600' : 'text-slate-300')} />
                )}
              </div>

              {/* Step Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  {/* Phase Badge */}
                  <span
                    className="text-[10px] font-black tracking-widest px-2 py-0.5 rounded-md"
                    style={{ color: phaseConf.color, background: phaseConf.bg }}
                  >
                    {phaseConf.label}
                  </span>
                  {/* Tool Name */}
                  <span className={clsx(
                    'text-[11px] font-bold px-2 py-0.5 rounded-md',
                    isDark ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500'
                  )}>
                    {step.tool_name}
                  </span>
                  {isActive && (
                    <span className="text-[10px] font-bold text-violet-400 animate-pulse">● PROCESSING</span>
                  )}
                </div>

                <p className={clsx(
                  'text-sm font-semibold mb-1',
                  isDark ? 'text-slate-200' : 'text-slate-700',
                  isPending && (isDark ? 'text-slate-500' : 'text-slate-400')
                )}>
                  {step.action_description}
                </p>

                {(isActive || isDone) && (
                  <p className={clsx('text-xs leading-relaxed', isDark ? 'text-slate-500' : 'text-slate-400')}>
                    <span className="font-semibold">AI Reasoning:</span> {step.decision_reasoning}
                  </p>
                )}

                {(isActive || isDone) && (
                  <div className={clsx(
                    'mt-2 flex items-center gap-1.5 text-[11px] font-medium',
                    isDone ? 'text-emerald-400' : 'text-slate-500'
                  )}>
                    {isDone ? <FiCheckCircle className="text-xs" /> : <FiLoader className="text-xs animate-spin" />}
                    <span>Verify: {step.verification_condition}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
