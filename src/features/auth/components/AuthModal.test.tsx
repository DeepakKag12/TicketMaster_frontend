import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authApi } from '@/features/auth/api/auth-api';
import { useAuthStore } from '@/stores/auth-store';
import { AuthModal } from './AuthModal';

function renderAuthModal() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthModal />
    </QueryClientProvider>,
  );
}

describe('AuthModal', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      user: null,
      isHydrating: false,
      authModalOpen: true,
      authModalMode: 'login',
      pendingActionLabel: null,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('switches cleanly between Sign In, Create Account, and Forgot Password modes', async () => {
    renderAuthModal();
    expect(screen.getByRole('heading', { name: 'Sign in to ShowPass' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));
    expect(
      screen.getByRole('heading', { name: 'Create your ShowPass account' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    fireEvent.click(screen.getByRole('button', { name: 'Forgot password?' }));
    expect(screen.getByRole('heading', { name: 'Reset your password' })).toBeInTheDocument();
  });

  it('toggles password visibility with aria-pressed state and calls login API', async () => {
    const loginSpy = vi.spyOn(authApi, 'login').mockResolvedValue({
      accessToken: 'tok-123',
      tokenType: 'Bearer',
      expiresInSeconds: 900,
      user: {
        id: '11111111-1111-1111-1111-111111111111',
        fullName: 'Aarav Mehta',
        email: 'user@showpass.dev',
        role: 'USER',
        createdAt: '2026-01-01T00:00:00Z',
      },
    });

    renderAuthModal();

    const pwdInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(pwdInput.type).toBe('password');

    const toggleBtn = screen.getByRole('button', { name: 'Show password' });
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggleBtn);
    expect(pwdInput.type).toBe('text');

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'user@showpass.dev' },
    });
    fireEvent.change(pwdInput, { target: { value: 'Demo@12345' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Sign In' })[1]!);

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledWith({
        email: 'user@showpass.dev',
        password: 'Demo@12345',
        keepMeSignedIn: true,
      });
    });
  });
});
