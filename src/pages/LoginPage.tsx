import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { FiAlertCircle } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { HiOutlineCpuChip } from 'react-icons/hi2';
import { useAuth } from '../hooks/useAuth';

export const LoginPage: React.FC = () => {
  const { user, loginWithGoogle, loading } = useAuth();

  const [error, setError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleGoogleLogin = async () => {
    setError(null);
    setSigningIn(true);
    try {
    await loginWithGoogle();

    } catch {
      setError('Authentication failed. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#F0F2F5',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-sans)', padding: 20
    }}>
      {/* Background decoration */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,197,94,0.08) 0%, transparent 70%)' }} />
        <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.06) 0%, transparent 70%)' }} />
      </div>

      <div style={{ width: '100%', maxWidth: 420, position: 'relative' }}>
        {/* Card */}
        <div style={{ background: 'white', borderRadius: 20, border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
          {/* Top brand strip */}
          <div style={{ height: 4, background: 'linear-gradient(90deg, #22C55E, #7C3AED)' }} />

          <div style={{ padding: 40 }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#22C55E', fontSize: 22 }}>
                <HiOutlineCpuChip />
              </div>
              <div>
                <h1 style={{ fontSize: 18, fontWeight: 800, color: '#111827' }}>FlowPilot AI</h1>
                <p style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 400 }}>Autonomous Digital Employee</p>
              </div>
            </div>

            {/* Tagline */}
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: '#111827', marginBottom: 6 }}>
                Welcome back 👋
              </h2>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Your AI employee is ready to work. Sign in to access your autonomous workflows and operations dashboard.
              </p>
            </div>

            {/* Stats pills */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
              {[
                { value: '97%', label: 'Automation Rate', color: '#22C55E' },
                { value: '12.6h', label: 'Time Saved', color: '#7C3AED' },
                { value: '₹3.2L', label: 'Cost Saved', color: '#2563EB' },
              ].map(item => (
                <div key={item.label} style={{ flex: 1, textAlign: 'center', padding: '8px 6px', background: 'var(--bg-base)', borderRadius: 9 }}>
                  <p style={{ fontSize: 14, fontWeight: 800, color: item.color }}>{item.value}</p>
                  <p style={{ fontSize: 9, fontWeight: 600, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: 2 }}>{item.label}</p>
                </div>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 9, background: '#FEE2E2', border: '1px solid #FECACA', marginBottom: 16 }}>
                <FiAlertCircle style={{ color: '#DC2626' }} />
                <p style={{ fontSize: 12, color: '#DC2626' }}>{error}</p>
              </div>
            )}

            {/* Google Sign In */}
            <button
              id="google-signin-btn"
              onClick={handleGoogleLogin}
              disabled={signingIn || loading}
              style={{
                width: '100%', padding: '12px 20px', borderRadius: 12,
                border: '1px solid var(--border)', background: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                fontSize: 14, fontWeight: 600, color: '#111827', cursor: 'pointer',
                transition: 'all 0.15s', boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                opacity: (signingIn || loading) ? 0.7 : 1
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'; }}
            >
              <FcGoogle size={20} />
              {signingIn ? 'Signing in...' : 'Continue with Google'}
            </button>

            <p style={{ fontSize: 11, color: 'var(--text-tertiary)', textAlign: 'center', marginTop: 16, lineHeight: 1.5 }}>
              By signing in, you agree to our Terms of Service and Privacy Policy.
              All AI actions are bounded by your policy guardrails.
            </p>
          </div>
        </div>

        {/* Feature list below card */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 20 }}>
          {['🤖 AI-Powered', '🛡 Guardrails Active', '⚡ Real-time'].map(feature => (
            <span key={feature} style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>{feature}</span>
          ))}
        </div>
      </div>
    </div>
  );
};
