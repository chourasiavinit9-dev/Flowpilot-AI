import React from 'react';
import { FiCheckCircle, FiLoader, FiXCircle, FiShield } from 'react-icons/fi';
import clsx from 'clsx';
import { ExecutionStatus } from '../lib/types';

interface StatusBadgeProps {
  status: ExecutionStatus;
  size?: 'sm' | 'md';
}

const STATUS_CONFIG: Record<ExecutionStatus, {
  icon: React.ReactNode;
  label: string;
  className: string;
}> = {
  pending: {
    icon: <FiLoader className="text-xs animate-spin" />,
    label: 'Pending',
    className: 'bg-slate-400/10 text-slate-400 border-slate-400/20',
  },
  running: {
    icon: <FiLoader className="text-xs animate-spin" />,
    label: 'Running',
    className: 'bg-violet-500/12 text-violet-400 border-violet-500/25',
  },
  completed: {
    icon: <FiCheckCircle className="text-xs" />,
    label: 'Completed',
    className: 'bg-emerald-400/12 text-emerald-400 border-emerald-400/25',
  },
  failed: {
    icon: <FiXCircle className="text-xs" />,
    label: 'Failed',
    className: 'bg-rose-400/12 text-rose-400 border-rose-400/25',
  },
  escalated: {
    icon: <FiShield className="text-xs" />,
    label: 'Escalated',
    className: 'bg-amber-400/12 text-amber-400 border-amber-400/25',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 rounded-full border font-bold capitalize',
      size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2.5 py-1',
      config.className
    )}>
      {config.icon}
      {config.label}
    </span>
  );
};
