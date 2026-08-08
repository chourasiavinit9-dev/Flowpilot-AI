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
    <nav className="topnav">
      {/* Logo */}
      <div className="topnav-logo" onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
        <div className="topnav-logo-icon">
          <HiOutlineCpuChip />
        </div>
        <div className="topnav-logo-text">
          <h1>FlowPilot AI</h1>
          <p>Autonomous Digital Employee</p>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="topnav-tabs">
        {NAV_TABS.map(tab => {
          const Icon = tab.icon;
          const active = pathname === tab.path || (tab.path !== '/dashboard' && pathname.startsWith(tab.path));
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`topnav-tab ${active ? 'active' : ''}`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Right */}
      <div className="topnav-right">
        <button className="btn-green" onClick={() => navigate('/workflows/new')}>
          <FiPlus size={13} />
          New Workflow
        </button>

        <div className="topnav-bell" onClick={() => navigate('/escalations')}>
          <FiBell size={16} />
          {escalationCount > 0 && (
            <span className="topnav-bell-badge">{escalationCount}</span>
          )}
        </div>

        <div className="topnav-user" onClick={() => setMenuOpen(o => !o)} style={{ position: 'relative' }}>
          <div className="topnav-user-info">
            <div className="topnav-user-name">{user?.displayName?.split(' ')[0] || 'Admin'} {user?.displayName?.split(' ').slice(1).join(' ')}</div>
            <div className="topnav-user-role">Admin</div>
          </div>
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" className="topnav-avatar" style={{ objectFit: 'cover' }} />
          ) : (
            <div className="topnav-avatar">{initials}</div>
          )}
          <FiChevronDown size={12} style={{ color: 'var(--text-tertiary)', marginRight: 4 }} />

          {menuOpen && (
            <div style={{
              position: 'absolute', top: '110%', right: 0, zIndex: 100,
              background: 'white', border: '1px solid var(--border)', borderRadius: 10,
              boxShadow: '0 8px 24px rgba(0,0,0,0.1)', minWidth: 140, overflow: 'hidden'
            }}>
              <button
                onClick={logout}
                style={{ width: '100%', padding: '10px 14px', textAlign: 'left', fontSize: 13, fontWeight: 500, color: '#EF4444', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
