import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { user, isAdmin, isConfigured, loading, signIn, sendPasswordReset } =
    useAuth();

  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    navigate('/admin', { replace: true });
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!email.trim()) {
      setError('Please enter your authorized admin email address.');
      return;
    }
    setSubmitting(true);
    const result = await sendPasswordReset(email);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setInfo(
      'If this email is registered as the admin account, a password reset link has been sent to your inbox.'
    );
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-cream-100 botanical-pattern px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white/90 px-4 py-2 text-xs font-semibold text-forest-900 shadow-sm transition hover:border-forest-700 hover:bg-leaf-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Website</span>
        </Link>
      </div>

      <div className="mx-auto my-8 w-full max-w-md rounded-3xl border border-cream-200 bg-white p-7 shadow-xl shadow-forest-950/8 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-900 text-leaf-200 shadow-md">
            <Sprout className="h-7 w-7" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold text-forest-950">
            Admin Portal
          </h1>
          <p className="mt-1 text-sm text-bark-500">
            Twinkal Mini Nursery • Authorized Access Only
          </p>
        </div>

        {/* Honest Supabase Not Configured Card */}
        {!isConfigured && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-xs leading-relaxed text-amber-950">
            <div className="flex items-start gap-2.5">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold">Supabase Free Plan not configured yet</p>
                <p className="mt-1 text-amber-900/90">
                  Admin authentication, database writes, and image uploads are
                  disabled until you connect your Supabase Free Plan project.
                </p>
                <ol className="mt-2 list-decimal space-y-1 pl-4 text-amber-900/90">
                  <li>Create a free project at supabase.com</li>
                  <li>Run <code>supabase/schema.sql</code> in SQL Editor</li>
                  <li>Create your admin user &amp; add it to <code>admin_users</code></li>
                  <li>
                    Copy <code>.env.example</code> to <code>.env.local</code> with
                    your <code>VITE_SUPABASE_URL</code> and{' '}
                    <code>VITE_SUPABASE_ANON_KEY</code>
                  </li>
                  <li>Restart the server. See <code>SUPABASE_SETUP.md</code>.</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-2xl border border-leaf-300 bg-leaf-50 p-3.5 text-xs font-medium text-forest-900"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" />
            <span>{info}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-semibold text-forest-950"
              >
                Admin Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bark-500" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isConfigured || submitting}
                  placeholder="admin@example.com"
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50 py-3 pl-10 pr-4 text-sm text-bark-900 transition focus:border-forest-700 focus:bg-white focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-semibold text-forest-950"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError(null);
                    setInfo(null);
                  }}
                  className="text-xs font-semibold text-forest-700 transition hover:text-forest-950"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bark-500" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={!isConfigured || submitting}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50 py-3 pl-10 pr-11 text-sm text-bark-900 transition focus:border-forest-700 focus:bg-white focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-bark-500 hover:text-forest-900"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={!isConfigured || submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-forest-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 text-leaf-300" />
                  <span>Sign In to Dashboard</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
            <p className="text-xs leading-relaxed text-bark-500">
              Enter your authorized admin email address. We will send you a
              secure password reset link through Supabase Auth.
            </p>
            <div>
              <label
                htmlFor="reset-email"
                className="block text-sm font-semibold text-forest-950"
              >
                Admin Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bark-500" />
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isConfigured || submitting}
                  placeholder="admin@example.com"
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50 py-3 pl-10 pr-4 text-sm text-bark-900 transition focus:border-forest-700 focus:bg-white focus:outline-none disabled:opacity-60"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!isConfigured || submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending reset link...</span>
                </>
              ) : (
                <span>Send Reset Link</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setInfo(null);
              }}
              className="w-full text-center text-xs font-semibold text-forest-700 transition hover:text-forest-950"
            >
              Back to Sign In
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-cream-200 pt-4 text-[11px] text-bark-500">
          <Lock className="h-3.5 w-3.5" />
          <span>Public signup is disabled. Protected by Supabase Auth &amp; RLS.</span>
        </div>
      </div>

      <p className="text-center text-xs text-bark-500">
        Twinkal Mini Nursery • Secure Admin Console
      </p>
    </div>
  );
}
