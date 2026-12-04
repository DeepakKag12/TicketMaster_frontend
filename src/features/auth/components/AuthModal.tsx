import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { ApiError } from '@/lib/api-client';
import { env } from '@/lib/env';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';
import { authApi } from '../api/auth-api';
import { useAuthActions } from '../hooks/use-auth';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  keepMeSignedIn: z.boolean().default(true),
});

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  phone: z.string().optional(),
});

const forgotSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;
type ForgotValues = z.infer<typeof forgotSchema>;

function passwordStrength(pw: string): { label: string; score: number; color: string } {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score += 1;

  if (score <= 1) return { label: 'Weak', score, color: 'bg-danger' };
  if (score === 2) return { label: 'Fair', score, color: 'bg-amber-500' };
  if (score === 3) return { label: 'Good', score, color: 'bg-sky-500' };
  return { label: 'Strong', score, color: 'bg-emerald-600' };
}

export function AuthModal() {
  const { authModalOpen, authModalMode, pendingActionLabel, openAuthModal, closeAuthModal } =
    useAuthStore();
  const { loginMutation, registerMutation } = useAuthActions();
  const pushToast = useToastStore((s) => s.push);

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [forgotMessage, setForgotMessage] = useState<string | null>(null);
  const [forgotPending, setForgotPending] = useState(false);

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', keepMeSignedIn: true },
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: { fullName: '', email: '', password: '', phone: '' },
  });

  const forgotForm = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    mode: 'onTouched',
    defaultValues: { email: '' },
  });

  const regPassword = registerForm.watch('password') ?? '';
  const strength = passwordStrength(regPassword);
  const googleConfigured =
    Boolean(env.VITE_GOOGLE_CLIENT_ID) && !env.VITE_GOOGLE_CLIENT_ID?.startsWith('replace_with');

  const switchMode = (mode: 'login' | 'register' | 'forgot') => {
    setServerError(null);
    setForgotMessage(null);
    openAuthModal(mode, pendingActionLabel ?? undefined);
  };

  const handleLogin = loginForm.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await loginMutation.mutateAsync(values);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Unable to sign in right now.');
    }
  });

  const handleRegister = registerForm.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await registerMutation.mutateAsync({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        phone: values.phone || null,
      });
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Unable to create account right now.');
    }
  });

  const handleForgot = forgotForm.handleSubmit(async (values) => {
    setServerError(null);
    setForgotPending(true);
    try {
      const res = await authApi.forgotPassword(values);
      setForgotMessage(res.message);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : 'Could not send reset link.');
    } finally {
      setForgotPending(false);
    }
  });

  const fillDemo = (email: string) => {
    switchMode('login');
    loginForm.setValue('email', email, { shouldValidate: true });
    loginForm.setValue('password', 'Demo@12345', { shouldValidate: true });
  };

  const modalTitle =
    authModalMode === 'register'
      ? 'Create your ShowPass account'
      : authModalMode === 'forgot'
        ? 'Reset your password'
        : 'Sign in to ShowPass';

  return (
    <Modal
      open={authModalOpen}
      onClose={closeAuthModal}
      title={modalTitle}
      description={pendingActionLabel ?? 'Book concerts, sports, comedy & theatre across India'}
    >
      <div className="space-y-4">
        <div className="flex rounded-lg border bg-surface-muted p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`flex-1 rounded-md py-2 transition-colors ${
              authModalMode === 'login'
                ? 'bg-surface text-foreground shadow-sm'
                : 'text-muted-foreground'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`flex-1 rounded-md py-2 transition-colors ${
              authModalMode === 'register'
                ? 'bg-surface text-foreground shadow-sm'
                : 'text-muted-foreground'
            }`}
          >
            Create Account
          </button>
        </div>

        {serverError && (
          <div
            role="alert"
            className="border-danger/40 bg-danger/10 rounded-md border px-3 py-2 text-xs font-medium text-danger"
          >
            {serverError}
          </div>
        )}

        {authModalMode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold">
                Email address
              </label>
              <Input
                id="login-email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                placeholder="you@example.com"
                hasError={Boolean(loginForm.formState.errors.email)}
                {...loginForm.register('email')}
              />
              {loginForm.formState.errors.email && (
                <p className="mt-1 text-xs text-danger">
                  {loginForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="login-password" className="text-xs font-semibold">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="pr-11"
                  hasError={Boolean(loginForm.formState.errors.password)}
                  {...loginForm.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {loginForm.formState.errors.password && (
                <p className="mt-1 text-xs text-danger">
                  {loginForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border"
                {...loginForm.register('keepMeSignedIn')}
              />
              Keep me signed in on this device
            </label>

            <Button type="submit" className="w-full" isLoading={loginMutation.isPending}>
              Sign In
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                if (!googleConfigured) {
                  pushToast({
                    variant: 'info',
                    title: 'Google OAuth disabled locally',
                    description:
                      'Configure VITE_GOOGLE_CLIENT_ID and backend Google keys to enable.',
                  });
                }
              }}
            >
              <ShieldCheck className="mr-2 h-4 w-4" aria-hidden="true" />
              Continue with Google {!googleConfigured && '(Unconfigured)'}
            </Button>

            <div className="bg-surface-muted/60 rounded-lg border p-3">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Demo Accounts Quick-Fill
              </p>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => fillDemo('user@showpass.dev')}
                >
                  Fan (USER)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => fillDemo('organizer@showpass.dev')}
                >
                  Organizer
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => fillDemo('admin@showpass.dev')}
                >
                  Admin
                </Button>
              </div>
            </div>
          </form>
        )}

        {authModalMode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-4" noValidate>
            <div>
              <label htmlFor="reg-name" className="mb-1.5 block text-xs font-semibold">
                Full name
              </label>
              <Input
                id="reg-name"
                autoComplete="name"
                placeholder="Aarav Sharma"
                hasError={Boolean(registerForm.formState.errors.fullName)}
                {...registerForm.register('fullName')}
              />
              {registerForm.formState.errors.fullName && (
                <p className="mt-1 text-xs text-danger">
                  {registerForm.formState.errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1.5 block text-xs font-semibold">
                Email address
              </label>
              <Input
                id="reg-email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                placeholder="you@example.com"
                hasError={Boolean(registerForm.formState.errors.email)}
                {...registerForm.register('email')}
              />
              {registerForm.formState.errors.email && (
                <p className="mt-1 text-xs text-danger">
                  {registerForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-password" className="mb-1.5 block text-xs font-semibold">
                Password
              </label>
              <div className="relative">
                <Input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="pr-11"
                  aria-describedby="reg-pw-strength"
                  hasError={Boolean(registerForm.formState.errors.password)}
                  {...registerForm.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <div id="reg-pw-strength" className="mt-2 space-y-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={`h-1.5 flex-1 rounded-full ${
                        strength.score >= step ? strength.color : 'bg-surface-muted'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Strength: <strong>{strength.label}</strong> • At least 8 chars, 1 uppercase, 1
                  number.
                </p>
              </div>
              {registerForm.formState.errors.password && (
                <p className="mt-1 text-xs text-danger">
                  {registerForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-phone" className="mb-1.5 block text-xs font-semibold">
                Phone number <span className="text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                {...registerForm.register('phone')}
              />
            </div>

            <Button type="submit" className="w-full" isLoading={registerMutation.isPending}>
              Create Account
            </Button>
          </form>
        )}

        {authModalMode === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4" noValidate>
            {forgotMessage ? (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-900 dark:text-emerald-200">
                <p className="font-semibold">Check your inbox</p>
                <p className="mt-1 text-xs">{forgotMessage}</p>
              </div>
            ) : (
              <>
                <div>
                  <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-semibold">
                    Account email address
                  </label>
                  <Input
                    id="forgot-email"
                    type="email"
                    autoComplete="username"
                    spellCheck={false}
                    placeholder="you@example.com"
                    hasError={Boolean(forgotForm.formState.errors.email)}
                    {...forgotForm.register('email')}
                  />
                  {forgotForm.formState.errors.email && (
                    <p className="mt-1 text-xs text-danger">
                      {forgotForm.formState.errors.email.message}
                    </p>
                  )}
                </div>
                <Button type="submit" className="w-full" isLoading={forgotPending}>
                  <KeyRound className="mr-2 h-4 w-4" aria-hidden="true" />
                  Send Reset Instructions
                </Button>
              </>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => switchMode('login')}
            >
              Back to Sign In
            </Button>
          </form>
        )}
      </div>
    </Modal>
  );
}
