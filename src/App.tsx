import React, { Suspense, lazy, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { TopNav } from './components/TopNav';
import { LeftSidebar } from './components/LeftSidebar';
import { RightPanel } from './components/RightPanel';
import { PrivateRoute } from './components/PrivateRoute';
import { useAuth } from './hooks/useAuth';
import { useExecutions } from './hooks/useExecutions';


const LoginPage = lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })));
const WorkflowsPage = lazy(() => import('./pages/WorkflowsPage').then(m => ({ default: m.WorkflowsPage })));
const WorkflowGenPage = lazy(() => import('./pages/WorkflowGenPage').then(m => ({ default: m.WorkflowGenPage })));
const ExecutionsPage = lazy(() => import('./pages/ExecutionsPage').then(m => ({ default: m.ExecutionsPage })));
const EscalationsPage = lazy(() => import('./pages/EscalationsPage').then(m => ({ default: m.EscalationsPage })));
const AuditLogsPage = lazy(() => import('./pages/AuditLogsPage').then(m => ({ default: m.AuditLogsPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));

const PageLoader = () => (
  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 20
      }}>🤖</div>
      <p style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>Loading...</p>
    </div>
  </div>
);

// Wrapper that shows the full app shell (topnav + sidebar + right panel)
const AppShell: React.FC<{ children: React.ReactNode; showRightPanel?: boolean }> = ({ children, showRightPanel = true }) => {
  const { user } = useAuth();
  const { executions, metrics } = useExecutions(user?.uid || '');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const escalationCount = executions.filter(e => e.status === 'escalated').length;
  const automationScore = Math.round(metrics?.automation_rate ?? 98);

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-to-content">Skip to main content</a>
      <TopNav
        escalationCount={escalationCount}
        onMenuToggle={() => setSidebarOpen(o => !o)}
        isSidebarOpen={sidebarOpen}
      />
      <div className="app-body">
        <LeftSidebar
          automationScore={automationScore}
          escalationCount={escalationCount}
          isMobileOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <main className="app-main" id="main-content" tabIndex={-1}>
          <Suspense fallback={<PageLoader />}>
            {children}
          </Suspense>
        </main>
        {showRightPanel && (
          <RightPanel
            runs={executions}
            metrics={metrics ?? undefined}
          />
        )}
      </div>
    </div>
  );
};

// Pages that need the right panel
const DashboardRoute = () => (
  <PrivateRoute>
    <AppShell showRightPanel>
      <DashboardPage />
    </AppShell>
  </PrivateRoute>
);

// Pages without right panel (more content space)
const WideRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <PrivateRoute>
    <AppShell showRightPanel={false}>
      {children}
    </AppShell>
  </PrivateRoute>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Suspense fallback={null}><LoginPage /></Suspense>} />
        <Route path="/dashboard" element={<DashboardRoute />} />
        <Route path="/workflows" element={<WideRoute><WorkflowsPage /></WideRoute>} />
        <Route path="/workflows/new" element={<WideRoute><WorkflowGenPage /></WideRoute>} />
        <Route path="/executions" element={<WideRoute><ExecutionsPage /></WideRoute>} />
        <Route path="/escalations" element={<WideRoute><EscalationsPage /></WideRoute>} />
        <Route path="/logs" element={<WideRoute><AuditLogsPage /></WideRoute>} />
        <Route path="/settings" element={<WideRoute><SettingsPage /></WideRoute>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
