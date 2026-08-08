import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FiHome, FiCheckSquare, FiGitBranch, FiPlayCircle,
  FiCpu, FiFileText, FiBarChart2, FiCalendar, FiFolder, FiSliders
} from 'react-icons/fi';

const NAV_ITEMS = [
  { label: 'Overview', path: '/dashboard', icon: FiHome },
  { label: 'My Tasks', path: '/tasks', icon: FiCheckSquare },
  { label: 'Workflows', path: '/workflows', icon: FiGitBranch },
  { label: 'Executions', path: '/executions', icon: FiPlayCircle },
  { label: 'AI Brain', path: '/workflows/new', icon: FiCpu },
  { label: 'Logs', path: '/logs', icon: FiFileText },
  { label: 'Analytics', path: '/analytics', icon: FiBarChart2 },
  { label: 'Calendar', path: '/calendar', icon: FiCalendar },
  { label: 'Documents', path: '/documents', icon: FiFolder },
];

const BOTTOM_ITEMS = [
  { label: 'Settings', path: '/settings', icon: FiSliders },
];

interface LeftSidebarProps {
  automationScore?: number;
  escalationCount?: number;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  automationScore = 98,
  escalationCount = 0,
}) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isActive = (path: string) =>
    pathname === path || (path !== '/dashboard' && pathname.startsWith(path));

  return (
    <aside className="sidebar">
      {/* Main Nav */}
      <div className="sidebar-section" style={{ flex: 1 }}>
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`sidebar-nav-item ${active ? 'active' : ''}`}
            >
              <span className="nav-icon"><Icon /></span>
              {item.label}
              {item.label === 'Executions' && escalationCount > 0 && (
                <span style={{
                  marginLeft: 'auto', background: '#EF4444', color: 'white',
                  fontSize: 10, fontWeight: 700, borderRadius: 99, padding: '1px 5px',
                  minWidth: 16, textAlign: 'center'
                }}>{escalationCount}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Automation Score Card */}
      <div className="sidebar-score-card">
        <div className="sidebar-score-label">Automation Score</div>
        <div className="sidebar-score-ring">
          {/* Mini donut */}
          <div style={{ position: 'relative', width: 44, height: 44, flexShrink: 0 }}>
            <svg width="44" height="44" viewBox="0 0 44 44">
              <circle cx="22" cy="22" r="17" fill="none" stroke="#F3F4F6" strokeWidth="5" />
              <circle
                cx="22" cy="22" r="17" fill="none"
                stroke="#22C55E" strokeWidth="5"
                strokeDasharray={`${(automationScore / 100) * 107} 107`}
                strokeLinecap="round"
                transform="rotate(-90 22 22)"
              />
            </svg>
            <span style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 800, color: '#111827'
            }}>{automationScore}%</span>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#111827' }}>{automationScore}%</div>
            <div style={{ fontSize: 10, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 3, marginTop: 1 }}>
              <span style={{ color: '#22C55E', fontWeight: 700 }}>↑ 12%</span> vs last week
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Nav */}
      <div style={{ padding: '0 12px 12px' }}>
        {BOTTOM_ITEMS.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="sidebar-nav-item"
            >
              <span className="nav-icon"><Icon /></span>
              {item.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
};
