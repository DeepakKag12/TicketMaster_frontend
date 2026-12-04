import { useId, useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { authApi } from '@/features/auth/api/auth-api';
import { ApiError } from '@/lib/api-client';
import { usePageMeta } from '@/lib/use-page-meta';
import { useAuthStore } from '@/stores/auth-store';

export function ResetPasswordPage() {
  usePageMeta({ title: 'Reset Password' });

  const [params] = useSearchParams();
  const initialToken = params.get('token') ?? '';
  const openAuthModal = useAuthStore((s) => s.openAuthModal);

  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const tokenId = useId();
  const pwdId = useId();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token.trim() || newPassword.length < 8) {
      setError('Provide your reset token and a new password of at least 8 characters.');
      return;
    }
    setPending(true);
    try {
      await authApi.resetPassword({ token: token.trim(), newPassword });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Reset token invalid or expired.');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-primary">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
            <h1 className="font-display text-xl font-bold text-foreground">Reset Your Password</h1>
          </div>
        </CardHeader>
        <CardContent>
          {done ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Your password has been updated. All old sessions were signed out.</span>
              </div>
              <div className="flex gap-2">
                <Button type="button" onClick={() => openAuthModal('login')}>
                  Sign In Now
                </Button>
                <Button asChild variant="outline">
                  <Link to="/">Home</Link>
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="border-danger/40 bg-danger/10 rounded-lg border px-3 py-2 text-sm text-red-700 dark:text-red-300"
                >
                  {error}
                </div>
              )}
              <div>
                <label htmlFor={tokenId} className="mb-1 block text-xs font-semibold">
                  Reset Token
                </label>
                <Input
                  id={tokenId}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste the token from Mailpit email"
                  required
                />
              </div>
              <div>
                <label htmlFor={pwdId} className="mb-1 block text-xs font-semibold">
                  New Password
                </label>
                <div className="relative">
                  <Input
                    id={pwdId}
                    type={showPwd ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                    aria-pressed={showPwd}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground hover:text-foreground"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" isLoading={pending} className="w-full">
                Update Password
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
