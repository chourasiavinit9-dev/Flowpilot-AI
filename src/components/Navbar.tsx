import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiBell, FiUser, FiSettings, FiSearch,
  FiSun, FiMoon, FiChevronDown, FiPlus
} from 'react-icons/fi';
import { HiOutlineCpuChip } from 'react-icons/hi2';
import clsx from 'clsx';

interface NavbarProps {
  isDark: boolean;
  onThemeToggle: () => void;
  userName?: string;
  userAvatar?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  isDark,
  onThemeToggle,
  userName = 'Alex Chaurasia',
  userAvatar,
}) => {
  const navigate = useNavigate();
  const [notifications] = useState(3);
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className={clsx(
      'sticky top-0 z-50 flex items-center justify-between px-5 py-3 border-b',
      'backdrop-blur-xl transition-all duration-300',
      isDark
        ? 'bg-canvas-950/90 border-white/[0.06]'
        : 'bg-white/90 border-black/[0.06]'
    )}>
      {/* Brand */}
      <div
        className="flex items-center gap-3 cursor-pointer group no-select"
        onClick={() => navigate('/dashboard')}
      >
        <div className={clsx(
          'w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300',
          'bg-gradient-to-br from-violet-500 to-violet-neon',
          'shadow-neon-violet group-hover:shadow-[0_0_30px_rgba(99,102,241,0.6)]'
        )}>
          <HiOutlineCpuChip className="text-white text-lg" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-sm font-black tracking-wider text-gradient-brand">
            FLOWPILOT
          </span>
          <span className="text-[10px] font-bold tracking-[0.15em] text-violet-400/70">
            AUTONOMOUS AI
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <div className={clsx(
        'hidden md:flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-200 w-72',
        searchFocused
          ? 'border-violet-500/50 shadow-[0_0_0_3px_rgba(99,102,241,0.1)]'
          : isDark
            ? 'bg-canvas-800/60 border-white/[0.06]'
            : 'bg-slate-100 border-black/[0.08]'
      )}>
        <FiSearch className={clsx('text-base flex-shrink-0', isDark ? 'text-slate-500' : 'text-slate-400')} />
        <input
          type="text"
          placeholder="Search workflows, logs..."
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className={clsx(
            'flex-1 bg-transparent text-sm outline-none',
            isDark ? 'text-slate-200 placeholder-slate-600' : 'text-slate-700 placeholder-slate-400'
          )}
        />
        <kbd className={clsx('text-[10px] px-1.5 py-0.5 rounded font-mono hidden lg:block', isDark ? 'bg-canvas-700 text-slate-500' : 'bg-slate-200 text-slate-400')}>
          ⌘K
        </kbd>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1.5">
        {/* Create Quick Action */}
        <button
          onClick={() => navigate('/workflows/new')}
          className="btn-primary text-xs px-4 py-2 hidden sm:inline-flex"
        >
          <FiPlus className="text-sm" />
          New Workflow
        </button>

        {/* Theme Toggle */}
        <button
          onClick={onThemeToggle}
          className={clsx(
            'p-2.5 rounded-xl transition-all duration-200',
            isDark
              ? 'text-slate-400 hover:text-amber-400 hover:bg-amber-400/10'
              : 'text-slate-500 hover:text-violet-600 hover:bg-violet-50'
          )}
          aria-label="Toggle theme"
        >
          {isDark ? <FiSun className="text-base" /> : <FiMoon className="text-base" />}
        </button>

        {/* Notifications */}
        <button className={clsx(
          'relative p-2.5 rounded-xl transition-all duration-200',
          isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-white/5' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
        )}>
          <FiBell className="text-base" />
          {notifications > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-neon-rose">
              {notifications}
            </span>
          )}
        </button>

        {/* Settings */}
        <button className={clsx(
          'p-2.5 rounded-xl transition-all duration-200',
          isDark ? 'text-slate-400 hover:text-slate-200 hover:bg-white/5' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
        )}>
          <FiSettings className="text-base" />
        </button>

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className={clsx(
              'flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border transition-all duration-200',
              isDark
                ? 'border-white/[0.08] hover:border-violet-500/30 hover:bg-white/5'
                : 'border-black/[0.08] hover:border-violet-500/30 hover:bg-slate-50'
            )}
          >
            {userAvatar ? (
              <img src={userAvatar} alt={userName} className="w-7 h-7 rounded-lg object-cover ring-2 ring-violet-500/30" />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-neon flex items-center justify-center">
                <FiUser className="text-white text-xs" />
              </div>
            )}
            <div className="hidden lg:flex flex-col leading-none items-start">
              <span className={clsx('text-xs font-semibold', isDark ? 'text-slate-200' : 'text-slate-700')}>
                {userName.split(' ')[0]}
              </span>
              <span className="text-[10px] text-violet-400 font-medium">Ops Manager</span>
            </div>
            <FiChevronDown className={clsx('text-xs transition-transform', isDark ? 'text-slate-500' : 'text-slate-400', profileOpen && 'rotate-180')} />
          </button>

          {profileOpen && (
            <div className={clsx(
              'absolute right-0 top-12 w-52 rounded-2xl border shadow-glass py-2 z-50 animate-slide-up',
              isDark ? 'bg-canvas-800 border-white/[0.08]' : 'bg-white border-black/[0.06]'
            )}>
              <div className={clsx('px-4 py-3 border-b', isDark ? 'border-white/[0.06]' : 'border-black/[0.06]')}>
                <p className={clsx('text-sm font-semibold', isDark ? 'text-slate-200' : 'text-slate-800')}>{userName}</p>
                <p className="text-xs text-slate-500">FlowPilot Ops Manager</p>
              </div>
              {['Profile Settings', 'API Keys', 'Billing'].map((item) => (
                <button key={item} className={clsx(
                  'w-full text-left px-4 py-2.5 text-sm transition-colors',
                  isDark ? 'text-slate-300 hover:bg-white/5 hover:text-slate-100' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}>
                  {item}
                </button>
              ))}
              <div className={clsx('border-t mt-1 pt-1', isDark ? 'border-white/[0.06]' : 'border-black/[0.06]')}>
                <button className="w-full text-left px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors rounded-b-xl">
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
