// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { TopNav } from '../../src/components/TopNav';
import { LeftSidebar } from '../../src/components/LeftSidebar';

// Mock useAuth hook
vi.mock('../../src/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { displayName: 'Alex Chaurasia', email: 'alex@flowpilot.ai', photoURL: null },
    logout: vi.fn(),
  }),
}));

describe('UI Accessibility & Rendering', () => {
  it('renders TopNav with banner header role and navigation landmark', () => {
    render(
      <BrowserRouter>
        <TopNav escalationCount={3} />
      </BrowserRouter>
    );

    const header = screen.getByRole('banner');
    expect(header).toBeInTheDocument();

    const mainNav = screen.getByRole('navigation', { name: /main navigation/i });
    expect(mainNav).toBeInTheDocument();

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Workflows')).toBeInTheDocument();
    expect(screen.getByText('Executions')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('renders LeftSidebar with aria progressbar and navigation landmarks', () => {
    render(
      <BrowserRouter>
        <LeftSidebar automationScore={97} escalationCount={2} />
      </BrowserRouter>
    );

    const sidebar = screen.getByRole('complementary', { name: /sidebar navigation/i });
    expect(sidebar).toBeInTheDocument();

    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toBeInTheDocument();
    expect(progressbar).toHaveAttribute('aria-valuenow', '97');

    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Workflows')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('displays escalation badges when escalationCount is greater than 0', () => {
    render(
      <BrowserRouter>
        <TopNav escalationCount={5} />
      </BrowserRouter>
    );

    const badge = screen.getByText('5');
    expect(badge).toBeInTheDocument();
  });
});
