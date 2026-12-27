import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Lock, Sprout } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function AdminResetPasswordPage() {
  const navigate = useNavigate();
  const { updatePassword, isConfigured, user } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await updatePassword(password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    setDone(true);
    window.setTimeout(() => navigate('/admin', { replace: true }), 1800);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-100 botanical-pattern px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-cream-200 bg-white p-7 shadow-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-900 text-leaf-200">
            <Sprout className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold text-forest-950">
            Set New Password
          </h1>
          <p className="mt-1 text-sm text-bark-500">
            Choose a strong new password for your admin account.
          </p>
        </div>

        {!isConfigured || !user ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            Open this page directly from the password reset link sent to your
            admin email address.
            <div className="mt-3">
              <Link
                to="/admin/login"
                className="font-semibold text-forest-800 underline"
              >
                Return to Admin Login
              </Link>
            </div>
          </div>
        ) : done ? (
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-leaf-300 bg-leaf-50 p-5 text-center text-sm text-forest-900">
            <CheckCircle2 className="h-8 w-8 text-forest-700" />
            <p className="mt-2 font-semibold">Password updated successfully!</p>
            <p className="mt-1 text-xs text-bark-700">
              Redirecting to Admin Dashboard...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="new-password"
                className="block text-sm font-semibold text-forest-950"
              >
                New Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bark-500" />
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50 py-3 pl-10 pr-4 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block text-sm font-semibold text-forest-950"
              >
                Confirm New Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bark-500" />
                <input
                  id="confirm-password"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-2xl border border-cream-300 bg-cream-50 py-3 pl-10 pr-4 text-sm focus:border-forest-700 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-forest-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <span>Update Password</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
