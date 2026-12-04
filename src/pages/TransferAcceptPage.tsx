import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, Ticket } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ordersApi } from '@/features/orders/api/orders-api';
import { ApiError } from '@/lib/api-client';
import { usePageMeta } from '@/lib/use-page-meta';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';

export function TransferAcceptPage() {
  const { token = '' } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const pushToast = useToastStore((s) => s.push);
  const [error, setError] = useState<string | null>(null);

  usePageMeta({ title: 'Accept Ticket Transfer — ShowPass' });

  const acceptMutation = useMutation({
    mutationFn: () => ordersApi.acceptTransfer(token),
    onSuccess: () => {
      pushToast({ variant: 'success', title: 'Ticket added to your ShowPass wallet!' });
      navigate('/my-tickets', { replace: true });
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : 'Unable to accept transfer.');
    },
  });

  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <div className="rounded-card border bg-surface p-8 text-center shadow-card">
        <div className="bg-primary/10 mx-auto flex h-12 w-12 items-center justify-center rounded-full text-primary">
          <Ticket className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-foreground">
          Accept Ticket Transfer
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Accepting rotates the SafeTix QR secret and moves ownership into your ShowPass account.
        </p>

        {error && (
          <p role="alert" className="mt-4 text-sm font-medium text-rose-600 dark:text-rose-400">
            {error}
          </p>
        )}

        <div className="mt-6">
          {!user ? (
            <Button onClick={() => openAuthModal('login', 'Sign in to accept your ticket')}>
              Sign In to Accept
            </Button>
          ) : (
            <Button
              size="lg"
              isLoading={acceptMutation.isPending}
              onClick={() => acceptMutation.mutate()}
            >
              <CheckCircle2 className="h-4 w-4" />
              Accept & Add to My Tickets
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
