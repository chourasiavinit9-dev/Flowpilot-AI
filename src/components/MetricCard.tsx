import React from 'react';
import clsx from 'clsx';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  accentColor: 'violet' | 'cyan' | 'emerald' | 'amber' | 'rose';
  trend?: string;
  trendUp?: boolean;
  isDark: boolean;
}

const ACCENT_MAP = {
  violet: {
    bg: 'rgba(99,102,241,0.12)',
    border: 'rgba(99,102,241,0.25)',
    icon: 'bg-violet-500/15 text-violet-400',
    text: 'text-violet-400',
    glow: 'hover:shadow-neon-violet',
    orb: 'from-violet-600/20 to-violet-500/5',
    trend: 'bg-violet-500/15 text-violet-400',
  },
  cyan: {
    bg: 'rgba(6,182,212,0.08)',
    border: 'rgba(6,182,212,0.2)',
    icon: 'bg-cyan-400/15 text-cyan-neon',
    text: 'text-cyan-neon',
    glow: 'hover:shadow-neon-cyan',
    orb: 'from-cyan-500/20 to-cyan-400/5',
    trend: 'bg-cyan-400/15 text-cyan-400',
  },
  emerald: {
    bg: 'rgba(16,185,129,0.08)',
    border: 'rgba(16,185,129,0.2)',
    icon: 'bg-emerald-400/15 text-emerald-neon',
    text: 'text-emerald-neon',
    glow: 'hover:shadow-neon-emerald',
    orb: 'from-emerald-500/20 to-emerald-400/5',
    trend: 'bg-emerald-400/15 text-emerald-400',
  },
  amber: {
    bg: 'rgba(245,158,11,0.08)',
    border: 'rgba(245,158,11,0.2)',
    icon: 'bg-amber-400/15 text-amber-neon',
    text: 'text-amber-neon',
    glow: 'hover:shadow-neon-amber',
    orb: 'from-amber-500/20 to-amber-400/5',
    trend: 'bg-amber-400/15 text-amber-400',
  },
  rose: {
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(239,68,68,0.2)',
    icon: 'bg-rose-400/15 text-rose-400',
    text: 'text-rose-400',
    glow: '',
    orb: 'from-rose-500/20 to-rose-400/5',
    trend: 'bg-rose-400/15 text-rose-400',
  },
};

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  accentColor,
  trend,
  trendUp = true,
  isDark,
}) => {
  const accent = ACCENT_MAP[accentColor];

  return (
    <div
      className={clsx(
        'relative overflow-hidden rounded-2xl border transition-all duration-300 cursor-default p-5 group',
        isDark ? 'border-white/[0.07]' : 'border-black/[0.07]',
        accent.glow
      )}
      style={{
        background: isDark
          ? `linear-gradient(135deg, rgba(14,14,34,0.9) 0%, rgba(10,10,26,0.95) 100%)`
          : `rgba(255,255,255,0.95)`,
        boxShadow: isDark
          ? '0 4px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
          : '0 4px 24px rgba(0,0,0,0.06)',
      }}
    >
      {/* Background Orb Glow */}
      <div className={clsx(
        'absolute -top-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-radial',
        accent.orb
      )} />

      {/* Header: title + icon */}
      <div className="relative flex items-start justify-between mb-4">
        <p className={clsx(
          'text-xs font-bold uppercase tracking-widest',
          isDark ? 'text-slate-500' : 'text-slate-400'
        )}>
          {title}
        </p>
        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center text-base', accent.icon)}>
          {icon}
        </div>
      </div>

      {/* Value */}
      <div className="relative">
        <p className={clsx(
          'text-3xl font-black tracking-tight mb-1',
          isDark ? 'text-slate-100' : 'text-slate-800'
        )}>
          {value}
        </p>

        <div className="flex items-center gap-2 flex-wrap">
          {trend && (
            <span className={clsx('text-[11px] font-semibold px-2 py-0.5 rounded-full', accent.trend)}>
              {trendUp ? '↑' : '↓'} {trend}
            </span>
          )}
          <span className={clsx('text-xs', isDark ? 'text-slate-500' : 'text-slate-400')}>
            {subtitle}
          </span>
        </div>
      </div>
    </div>
  );
};
