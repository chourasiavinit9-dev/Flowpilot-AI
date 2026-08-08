import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FiGrid, FiGitBranch, FiPlayCircle, FiLink,
  FiFileText, FiSettings, FiBell, FiChevronDown, FiPlus
} from 'react-icons/fi';
import { HiOutlineCpuChip } from 'react-icons/hi2';
import { useAuth } from '../hooks/useAuth';

const NAV_TABS = [
  { label: 'Dashboard', path: '/dashboard', icon: FiGrid },
  { label: 'Workflows', path: '/workflows', icon: FiGitBranch },
  { label: 'Executions', path: '/executions', icon: FiPlayCircle },
  { label: 'Integrations', path: '/integrations', icon: FiLink },
  { label: 'Reports', path: '/logs', icon: FiFileText },
  { label: 'Settings', path: '/settings', icon: FiSettings },
];

interface TopNavProps {
  escalationCount?: number;
}

export const TopNav: React.FC<TopNavProps> = ({ escalationCount = 0 }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);

  const initials = user?.displayName?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U';

  return (
    <header className="topnav" role="banner">
      {/* Logo */}
      <div
        className="topnav-logo"
        onClick={() => navigate('/dashboard')}
        onKeyDown={(e) => e.key === 'Enter' && navigate('/dashboard')}
        role="button"
        tabIndex={0}
        aria-label="FlowPilot AI Home"
        style={{ cursor: 'pointer' }}
      >
        <div className="topnav-logo-icon" aria-hidden="true">
          <HiOutlineCpuChip />
        </div>
        <div className="topnav-logo-text">
          <h1>FlowPilot AI</h1>
          <p>Autonomous Digital Employee</p>
        </div>
      </div>

      {/* Nav Tabs */}
      <nav className="topnav-tabs" aria-label="Main navigation">
        {NAV_TABS.map(tab => {
          const Icon = tab.icon;
          const active = pathname === tab.path || (tab.path !== '/dashboard' && pathname.startsWith(tab.path));
          return (
            <button
              key={tab.path}
              type="button"
              onClick={() => navigate(tab.path)}
              className={`topnav-tab ${active ? 'active' : ''}`}
              aria-current={active ? 'page' : undefined}
              aria-label={tab.label}
            >
              <Icon size={14} aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Right */}
      <div className="topnav-right">
        <button
          type="button"
          className="btn-green"
          onClick={() => navigate('/workflows/new')}
          aria-label="Create new workflow"
        >
          <FiPlus size={13} aria-hidden="true" />
          New Workflow
        </button>

        <button
          type="button"
          className="topnav-bell"
          onClick={() => navigate('/escalations')}
          aria-label={`Escalations queue, ${escalationCount} items waiting approval`}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <FiBell size={16} aria-hidden="true" />
          {escalationCount > 0 && (
            <span className="topnav-bell-badge" aria-label={`${escalationCount} escalations`}>{escalationCount}</span>
          )}
        </button>

        <div
          className="topnav-user"
          onClick={() => setMenuOpen(o => !o)}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setMenuOpen(o => !o)}
          role="button"
          tabIndex={0}
          aria-haspopup="true"
          aria-expanded={menuOpen}
          aria-label="User Account Menu"
          style={{ position: 'relative' }}
        >
          <div className="topnav-user-info">
            <div className="topnav-user-name">{user?.displayName?.split(' ')[0] || 'Admin'} {user?.displayName?.split(' ').slice(1).join(' ')}</div>
            <div className="topnav-user-role" style={{ color: '#4B5563', fontWeight: 600 }}>Admin</div>
          </div>
          {user?.photoURL ? (
            <img src={user.photoURL} alt={user?.displayName || "User avatar"} className="topnav-avatar" style={{ objectFit: 'cover' }} />
          ) : (
            <div className="topnav-avatar" aria-hidden="true">{initials}</div>
          )}
          <FiChevronDown size={12} style={{ color: 'var(--text-secondary)', marginRight: 4 }} aria-hidden="true" />

          {menuOpen && (
            <div
              role="menu"
              aria-label="User actions"
              style={{
                position: 'absolute', top: '110%', right: 0, zIndex: 100,
                background: 'white', border: '1px solid var(--border)', borderRadius: 10,
                boxShadow: '0 8px 24px rgba(0,0,0,0.1)', minWidth: 140, overflow: 'hidden'
              }}
            >
              <button
                type="button"
                role="menuitem"
                onClick={logout}
                style={{ width: '100%', padding: '10px 14px', textAlign: 'left', fontSize: 13, fontWeight: 500, color: '#EF4444', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
