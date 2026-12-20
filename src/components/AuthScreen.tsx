import React, { useState } from 'react';
import { Eye, EyeOff, Moon, Sun } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const FigmaLogo: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg width={size * 1.2} height={size * 1.2} viewBox="0 0 40 40" fill="none" aria-label="App logo">
    <defs>
      <linearGradient id="brandGradAuth" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0D99FF" />
        <stop offset="100%" stopColor="#9747FF" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="34" height="34" rx="10" fill="url(#brandGradAuth)" />
    <rect x="11" y="11" width="9" height="9" rx="2.5" fill="#FFFFFF" />
    <rect x="22" y="11" width="7" height="18" rx="2.5" fill="#FFFFFF" fillOpacity="0.82" />
    <circle cx="15.5" cy="25.5" r="3.8" fill="#14AE5C" stroke="#FFFFFF" strokeWidth="1.5" />
  </svg>
);

export const AuthScreen: React.FC = () => {
  const { signIn, signUp, signInDemo, theme, toggleTheme } = useAppStore();
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('demo@draftloom.local');
  const [password, setPassword] = useState('password');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (authMode === 'forgot') {
      if (!email.includes('@')) {
        setError('Please enter a valid email address.');
        return;
      }
      setResetSent(true);
      return;
    }
    const res =
      authMode === 'login'
        ? signIn(email, password)
        : signUp(name, email, password);
    if (!res.ok) setError(res.error || 'Authentication failed.');
  };

  return (
    <div className="min-h-screen w-screen flex flex-col items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-primary)] px-4 relative">
      {/* Subtle grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            theme === 'dark'
              ? 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)'
              : 'radial-gradient(rgba(0,0,0,0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Top right theme switcher */}
      <button
        onClick={toggleTheme}
        className="figma-island fixed top-4 right-4 w-9 h-9 flex items-center justify-center z-10 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        title="Toggle theme"
      >
        {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
      </button>

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-[420px] rounded-[16px] bg-[var(--bg-panel)] border border-[var(--border-panel)] shadow-2xl p-8">
        <div className="flex flex-col items-center mb-6">
          <FigmaLogo size={26} />
          <h1 className="text-[22px] font-semibold tracking-tight mt-4">
            {authMode === 'login'
              ? 'Log in to DraftLoom'
              : authMode === 'signup'
              ? 'Get started with DraftLoom'
              : 'Reset your password'}
          </h1>
          <p className="text-[12.5px] text-[var(--text-secondary)] mt-1 text-center">
            {authMode === 'login'
              ? 'Welcome back! Please enter your details.'
              : authMode === 'signup'
              ? 'Create a free local workspace to design & prototype.'
              : 'Enter your email and we’ll send a reset link.'}
          </p>
        </div>

        {authMode !== 'forgot' && (
          <>
            <button
              type="button"
              onClick={signInDemo}
              className="w-full h-10 rounded-[8px] border border-[var(--border-panel)] hover:bg-[var(--bg-surface-hover)] flex items-center justify-center gap-2.5 text-[13px] font-medium transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px bg-[var(--border-subtle)]" />
              <span className="text-[11px] text-[var(--text-tertiary)] uppercase tracking-wider">
                or
              </span>
              <div className="flex-1 h-px bg-[var(--border-subtle)]" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {authMode === 'signup' && (
            <div>
              <label className="block text-[11.5px] font-medium mb-1">Full name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full h-10 px-3 rounded-[8px] border border-[var(--border-panel)] bg-[var(--bg-input)] text-[13px] outline-none focus:border-[#0D99FF] focus:bg-[var(--bg-panel)] transition-colors"
              />
            </div>
          )}

          <div>
            <label className="block text-[11.5px] font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full h-10 px-3 rounded-[8px] border border-[var(--border-panel)] bg-[var(--bg-input)] text-[13px] outline-none focus:border-[#0D99FF] focus:bg-[var(--bg-panel)] transition-colors"
            />
          </div>

          {authMode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11.5px] font-medium">Password</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('forgot');
                      setError('');
                      setResetSent(false);
                    }}
                    className="text-[11px] text-[#0D99FF] hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 pl-3 pr-10 rounded-[8px] border border-[var(--border-panel)] bg-[var(--bg-input)] text-[13px] outline-none focus:border-[#0D99FF] focus:bg-[var(--bg-panel)] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="text-[12px] text-[#F24822] bg-[#F24822]/10 border border-[#F24822]/25 rounded-[8px] px-3 py-2">
              {error}
            </div>
          )}

          {resetSent && (
            <div className="text-[12px] text-[#14AE5C] bg-[#14AE5C]/10 border border-[#14AE5C]/25 rounded-[8px] px-3 py-2">
              Password reset link simulated for <strong>{email}</strong>. You can sign back in with your password.
            </div>
          )}

          <button
            type="submit"
            className="w-full h-10 rounded-[8px] bg-[#1E1E1E] dark:bg-[#0D99FF] hover:opacity-90 text-white text-[13px] font-semibold transition-opacity mt-1"
          >
            {authMode === 'login'
              ? 'Log in'
              : authMode === 'signup'
              ? 'Create account'
              : 'Send reset link'}
          </button>
        </form>

        <div className="text-center text-[12px] text-[var(--text-secondary)] mt-5">
          {authMode === 'login' ? (
            <>
              No account?{' '}
              <button
                onClick={() => {
                  setAuthMode('signup');
                  setError('');
                }}
                className="text-[#0D99FF] font-medium hover:underline"
              >
                Create one
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                onClick={() => {
                  setAuthMode('login');
                  setError('');
                  setResetSent(false);
                }}
                className="text-[#0D99FF] font-medium hover:underline"
              >
                Log in
              </button>
            </>
          )}
        </div>

        <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] text-center text-[11px] text-[var(--text-tertiary)]">
          Demo credentials: <code className="px-1 py-0.5 rounded bg-[var(--bg-input)]">demo@draftloom.local</code> / <code className="px-1 py-0.5 rounded bg-[var(--bg-input)]">password</code>
        </div>
      </div>
    </div>
  );
};
