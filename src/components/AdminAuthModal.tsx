import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, X } from 'lucide-react';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, email: string) => void;
}

interface AuthStatusResponse {
  configured: boolean;
  setupRequired: boolean;
  authenticated: boolean;
  suggestedEmail?: string;
}

export function AdminAuthModal({
  isOpen,
  onClose,
  onAuthenticated,
}: AdminAuthModalProps) {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setLoadingStatus(true);
    setError(null);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);

    fetch('/api/admin/status')
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to reach server.');
        return (await res.json()) as AuthStatusResponse;
      })
      .then((data) => {
        if (cancelled) return;
        setSetupRequired(Boolean(data.setupRequired));
        if (data.suggestedEmail) {
          setEmail(data.suggestedEmail);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setError('Could not connect to the backend authentication service.');
      })
      .finally(() => {
        if (!cancelled) setLoadingStatus(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid admin email address.');
      return;
    }

    if (setupRequired) {
      if (password.length < 8) {
        setError('Choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (!password) {
      setError('Please enter your admin password.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = setupRequired ? '/api/admin/setup' : '/api/admin/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const payload = (await response.json()) as {
        token?: string;
        email?: string;
        error?: string;
      };

      if (!response.ok || !payload.token || !payload.email) {
        setError(payload.error || 'Authentication failed. Please try again.');
        return;
      }

      setPassword('');
      setConfirmPassword('');
      onAuthenticated(payload.token, payload.email);
    } catch {
      setError('Network error while contacting the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-auth-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08191C]/70 backdrop-blur-xs p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-md bg-[#0E6B62]/10 text-[#0E6B62] inline-flex items-center justify-center shrink-0 mt-0.5">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="admin-auth-title"
                className="font-display text-2xl font-medium text-[#0D2428] leading-tight"
              >
                {setupRequired ? 'Set Up Admin Login' : 'Admin Login'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {setupRequired
                  ? 'First-time setup — your password is hashed and encrypted on the server.'
                  : 'Sign in to add, edit, or delete live tour packages.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin login"
            className="w-9 h-9 rounded-md inline-flex items-center justify-center text-slate-500 hover:text-[#0D2428] hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {loadingStatus ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Checking admin sign-in status...
            </p>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-md bg-red-50 border border-red-200 text-xs text-red-800"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email-input"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email-input"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password-input"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  {setupRequired ? 'Create Admin Password' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    id="admin-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      setupRequired ? 'new-password' : 'current-password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      setupRequired
                        ? 'Minimum 8 characters'
                        : 'Enter your password'
                    }
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-[#0D2428] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {setupRequired && (
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-password-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E6B62]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 py-2.5 px-4 text-sm font-medium text-white bg-[#0E6B62] hover:bg-[#0A534C] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {submitting
                  ? setupRequired
                    ? 'Saving Encrypted Login...'
                    : 'Signing In...'
                  : setupRequired
                  ? 'Save Password & Sign In'
                  : 'Sign In to Admin Panel'}
              </button>

              <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                {setupRequired
                  ? 'Once claimed, this setup form locks permanently. You can also set ADMIN_EMAIL and ADMIN_PASSWORD in Settings → Secrets to override it anytime.'
                  : 'Credentials are verified securely on the backend using salted scrypt hashing. Sessions stay in memory only.'}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
