import { AlertCircle, Lock } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { SeoHead } from '../../components/SeoHead';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/fields';
import { signInAdmin } from '../../lib/data-service';
import { isSupabaseConfigured } from '../../lib/supabase';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as { from?: string; authError?: string } | null) || null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(state?.authError || null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInAdmin(email.trim(), password);
      toast.success('Signed in to Olat Realtors Admin.');
      navigate(state?.from && state.from.startsWith('/admin') ? state.from : '/admin', {
        replace: true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Staff Sign In | Olat Realtors Admin"
        description="Restricted administrative access for Olat Realtors and Construction."
        noIndex
      />

      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F2] px-4 py-12">
        <div className="w-full max-w-md rounded-[12px] border border-[#E2DACC] bg-white p-7 sm:p-9">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#0F3D2E] text-[#FAF7F2]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[#1C2420]">Olat Realtors Admin</h1>
              <p className="text-xs text-[#5E6B64]">Authorized staff &amp; editors only</p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-[10px] border border-red-200 bg-red-50 p-3 text-sm text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-[#1C2420]">
                Email Address
              </label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@olatrealtors.com"
                required
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-[#1C2420]">
                Password
              </label>
              <Input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>

            <Button type="submit" disabled={submitting} className="w-full" size="lg">
              {submitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {!isSupabaseConfigured && (
            <div className="mt-6 rounded-[10px] border border-[#E2DACC] bg-[#EDE3D1]/60 p-4 text-xs text-[#1C2420]">
              <p className="font-semibold text-[#0F3D2E]">Preview Mode (Supabase env not connected)</p>
              <p className="mt-1 text-[#5E6B64]">
                Use demo credentials: <span className="font-medium text-[#1C2420]">admin@olatrealtors.com</span> /{' '}
                <span className="font-medium text-[#1C2420]">OlatAdmin2026!</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@olatrealtors.com');
                  setPassword('OlatAdmin2026!');
                }}
                className="mt-2 font-semibold text-[#0F3D2E] underline cursor-pointer"
              >
                Fill preview credentials
              </button>
            </div>
          )}

          <div className="mt-6 border-t border-[#E2DACC] pt-4 text-center">
            <Link to="/" className="text-xs font-medium text-[#5E6B64] hover:text-[#0F3D2E]">
              &larr; Return to public website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
