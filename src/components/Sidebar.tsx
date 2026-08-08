import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FiHome, FiGitBranch, FiPlayCircle, FiShield,
  FiFileText, FiBarChart2, FiSliders,
  FiChevronLeft, FiChevronRight
} from 'react-icons/fi';
import clsx from 'clsx';

interface SidebarProps {
  isDark: boolean;
  escalationCount?: number;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const NAV_ITEMS = [
  { label: 'Dashboard',          path: '/dashboard',    icon: FiHome },
  { label: 'AI Workflows',       path: '/workflows',    icon: FiGitBranch },
  { label: 'Live Executions',    path: '/executions',   icon: FiPlayCircle },
  { label: 'Escalations',        path: '/escalations',  icon: FiShield,  badge: true },
  { label: 'Audit Logs',         path: '/audit-logs',   icon: FiFileText },
  { label: 'Analytics',          path: '/analytics',    icon: FiBarChart2 },
];

const BOTTOM_ITEMS = [
  { label: 'Settings', path: '/settings', icon: FiSliders },
];

export const Sidebar: React.FC<SidebarProps> = ({
  isDark,
  escalationCount = 0,
  collapsed = false,
  onToggleCollapse,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className={clsx(
      'flex flex-col h-full border-r transition-all duration-300 ease-in-out',
      collapsed ? 'w-[68px]' : 'w-[220px]',
      isDark ? 'bg-canvas-900 border-white/[0.06]' : 'bg-white border-black/[0.06]',
      'sticky top-0 min-h-[calc(100vh-60px)]'
    )}>

      {/* Collapse Toggle */}
      <button
        onClick={onToggleCollapse}
        className={clsx(
          'absolute -right-3.5 top-8 z-10 w-7 h-7 rounded-full border flex items-center justify-center',
          'transition-all duration-200 shadow-card',
          isDark ? 'bg-canvas-800 border-white/[0.1] text-slate-400 hover:text-slate-200' : 'bg-white border-black/[0.1] text-slate-400 hover:text-slate-700'
        )}
      >
        {collapsed ? <FiChevronRight className="text-xs" /> : <FiChevronLeft className="text-xs" />}
      </button>

      {/* Main Navigation */}
      <nav className="flex-1 p-3 pt-5 space-y-1 overflow-y-auto scrollbar-none">
        {!collapsed && (
          <p className="section-label px-3 mb-3">Main Menu</p>
        )}

        {NAV_ITEMS.map(({ label, path, icon: Icon, badge }) => {
          const isActive = location.pathname === path;
          const showBadge = badge && escalationCount > 0;

          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              title={collapsed ? label : undefined}
              className={clsx(
                'sidebar-item w-full',
                isActive && 'active',
                collapsed && 'justify-center px-2'
              )}
            >
              <div className="relative flex-shrink-0">
                <Icon className={clsx('text-base', isActive ? 'text-violet-400' : '')} />
                {showBadge && collapsed && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-neon text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                    {escalationCount}
                  </span>
                )}
              </div>

              {!collapsed && (
                <>
                  <span className="flex-1 text-left">{label}</span>
                  {showBadge && (
                    <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400/15 text-amber-400">
                      {escalationCount}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bounded Autonomy Status Card */}
      {!collapsed && (
        <div className="px-3 py-3">
          <div className={clsx(
            'rounded-2xl p-3 border',
            isDark ? 'bg-canvas-800/60 border-white/[0.06]' : 'bg-slate-50 border-black/[0.06]'
          )}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-400/15 flex items-center justify-center">
                <FiShield className="text-emerald-400 text-xs" />
              </div>
              <span className="text-[11px] font-bold text-emerald-400 tracking-wider">GUARDRAILS</span>
            </div>
            <p className={clsx('text-[10px] leading-relaxed', isDark ? 'text-slate-500' : 'text-slate-400')}>
              Gemini controls language. Financial caps &amp; policy rules govern autonomy.
            </p>
            <div className="mt-2.5 flex items-center gap-1.5">
              <div className="neon-dot bg-emerald-400" style={{ width: '8px', height: '8px' }} />
              <span className="text-[10px] text-emerald-400 font-semibold">All Guardrails Active</span>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Settings */}
      <div className={clsx('p-3 pt-0 border-t space-y-1', isDark ? 'border-white/[0.05]' : 'border-black/[0.05]')}>
        {BOTTOM_ITEMS.map(({ label, path, icon: Icon }) => (
          <button
            key={path}
            onClick={() => navigate(path)}
            title={collapsed ? label : undefined}
            className={clsx(
              'sidebar-item w-full',
              location.pathname === path && 'active',
              collapsed && 'justify-center px-2'
            )}
          >
            <Icon className="text-base flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}
      </div>
    </aside>
  );
};
