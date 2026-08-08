import React from 'react';
import clsx from 'clsx';
import { DecisionLog } from '../lib/types';

interface DecisionLogTableProps {
  logs: DecisionLog[];
  isDark?: boolean;
}

const PHASE_COLORS: Record<string, { text: string; bg: string }> = {
  trigger:    { text: 'text-violet-400', bg: 'bg-violet-500/10' },
  understand: { text: 'text-cyan-400',   bg: 'bg-cyan-400/10' },
  plan:       { text: 'text-purple-400', bg: 'bg-purple-400/10' },
  decide:     { text: 'text-pink-400',   bg: 'bg-pink-400/10' },
  execute:    { text: 'text-amber-400',  bg: 'bg-amber-400/10' },
  verify:     { text: 'text-emerald-400',bg: 'bg-emerald-400/10' },
  complete:   { text: 'text-emerald-400',bg: 'bg-emerald-400/10' },
  escalated:  { text: 'text-amber-400',  bg: 'bg-amber-400/10' },
};

export const DecisionLogTable: React.FC<DecisionLogTableProps> = ({ logs, isDark = true }) => {
  if (!logs || logs.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className={clsx('text-sm', isDark ? 'text-slate-500' : 'text-slate-400')}>
          No execution telemetry captured yet. Trigger a workflow run to stream real-time decision reasoning.
        </p>
      </div>
    );
  }

  return (
    <div className={clsx('rounded-xl border overflow-hidden', isDark ? 'border-white/[0.06]' : 'border-black/[0.06]')}>
      {/* Header */}
      <div className={clsx(
        'grid gap-3 px-4 py-3 border-b text-[10px] font-black uppercase tracking-widest',
        isDark ? 'bg-canvas-800/60 border-white/[0.06] text-slate-600' : 'bg-slate-50 border-black/[0.06] text-slate-400',
        'grid-cols-[90px_90px_100px_1fr_2fr_70px]'
      )}>
        <span>Time</span>
        <span>Phase</span>
        <span>Tool</span>
        <span>Action</span>
        <span>Reasoning</span>
        <span className="text-right">Confidence</span>
      </div>

      {/* Rows */}
      <div className={clsx('divide-y', isDark ? 'divide-white/[0.04]' : 'divide-black/[0.04]')}>
        {logs.map((log) => {
          const pc = PHASE_COLORS[log.phase] ?? PHASE_COLORS.trigger;
          return (
            <div
              key={log.id}
              className={clsx(
                'grid gap-3 items-start px-4 py-3 text-xs transition-colors',
                'grid-cols-[90px_90px_100px_1fr_2fr_70px]',
                isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50'
              )}
            >
              <span className={clsx('font-mono text-[11px]', isDark ? 'text-slate-600' : 'text-slate-400')}>
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>

              <span>
                <span className={clsx('text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md', pc.text, pc.bg)}>
                  {log.phase}
                </span>
              </span>

              <span className="text-violet-400 font-semibold truncate">{log.tool_used}</span>

              <span className={clsx('font-medium', isDark ? 'text-slate-200' : 'text-slate-800')}>{log.action}</span>

              <span className={clsx('truncate', isDark ? 'text-slate-500' : 'text-slate-400')} title={log.reasoning}>
                {log.reasoning}
              </span>

              <span className={clsx('text-right font-bold',
                log.confidence >= 95 ? 'text-emerald-400' : log.confidence >= 80 ? 'text-amber-400' : 'text-rose-400'
              )}>
                {log.confidence}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
