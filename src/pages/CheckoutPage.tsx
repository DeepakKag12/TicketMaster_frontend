import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { PricingBreakdownPanel } from '@/features/demand/components/PricingBreakdownPanel';
import { ordersApi } from '@/features/orders/api/orders-api';
import { seatmapApi } from '@/features/seatmap/api/seatmap-api';
import { HoldCountdownBanner } from '@/features/seatmap/components/HoldCountdownBanner';
import { ApiError } from '@/lib/api-client';
import { usePageMeta } from '@/lib/use-page-meta';
import { formatInr } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';

export function CheckoutPage() {
  const { holdToken = '' } = useParams<{ holdToken: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const pushToast = useToastStore((s) => s.push);

  usePageMeta({ title: 'Checkout — ShowPass' });

  const holdQuery = useQuery({
    queryKey: ['hold', holdToken],
    queryFn: () => seatmapApi.getHold(holdToken),
    enabled: Boolean(holdToken),
  });

  const [contactEmail, setContactEmail] = useState(user?.email ?? '');
  const [contactPhone, setContactPhone] = useState('9876543210');
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [simulatedOutcome, setSimulatedOutcome] = useState<'SUCCEEDED' | 'FAILED'>('SUCCEEDED');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.email && !contactEmail) {
      setContactEmail(user.email);
    }
  }, [user, contactEmail]);

  const payMutation = useMutation({
    mutationFn: async () => {
      let targetOrderId = orderId;
      if (!targetOrderId) {
        const created = await ordersApi.createOrder(crypto.randomUUID(), {
          holdToken,
          contactEmail,
          contactPhone,
          acceptTerms,
        });
        targetOrderId = created.id;
        setOrderId(created.id);
      }
      return ordersApi.payOrder(targetOrderId, simulatedOutcome);
    },
    onSuccess: (confirmed) => {
      setPayError(null);
      try {
        sessionStorage.removeItem(`showpass-hold-${confirmed.showtimeId}`);
      } catch {
        // ignore
      }
      pushToast({ variant: 'success', title: `Order ${confirmed.orderNumber} confirmed!` });
      navigate(`/orders/${confirmed.id}/confirmation`, { replace: true });
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : 'Payment failed. Please retry.';
      setPayError(msg);
      pushToast({ variant: 'error', title: 'Payment failed', description: msg });
    },
  });

  if (holdQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
        <Skeleton className="h-20 w-full rounded-card" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-80 rounded-card" />
          <Skeleton className="h-80 rounded-card" />
        </div>
      </div>
    );
  }

  if (holdQuery.isError || !holdQuery.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState
          title="Seat hold not found or expired"
          description="Your reserved seats may have expired. Return to the event to pick seats again."
          onRetry={() => navigate('/explore')}
        />
      </div>
    );
  }

  const hold = holdQuery.data;
  const totalPayable = hold.priceQuote?.grandTotalMinorUnits ?? hold.subtotalMinorUnits;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <Link
        to={`/showtimes/${hold.showtimeId}/seats`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Seat Map
      </Link>

      <HoldCountdownBanner
        holdToken={hold.holdToken}
        expiresAt={hold.expiresAt}
        subtotalMinorUnits={totalPayable}
        seatSummary={hold.items
          .map((i) =>
            i.rowLabel
              ? `${i.sectionName} (${i.rowLabel}-${i.seatNumber})`
              : `${i.sectionName} × ${i.quantity}`,
          )
          .join(', ')}
        isReleasing={false}
        onRelease={() => navigate(`/showtimes/${hold.showtimeId}/seats`)}
        onExpired={() => navigate(`/showtimes/${hold.showtimeId}/seats`)}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPayError(null);
            payMutation.mutate();
          }}
          className="space-y-6 rounded-card border bg-surface p-6 shadow-card"
        >
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Complete Your Order</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your seats are locked in PostgreSQL while you complete payment.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="checkout-email"
                className="block text-xs font-semibold text-foreground"
              >
                Ticket Delivery Email
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-phone"
                className="block text-xs font-semibold text-foreground"
              >
                Mobile Number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="bg-surface-muted/40 space-y-3 rounded-xl border p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                <CreditCard className="h-4 w-4 text-primary" />
                ShowPass Mock Payment Gateway
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <Lock className="h-3.5 w-3.5" />
                Idempotent Checkout
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSimulatedOutcome('SUCCEEDED')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  simulatedOutcome === 'SUCCEEDED'
                    ? 'bg-primary/10 border-primary text-primary'
                    : 'bg-surface text-muted-foreground'
                }`}
              >
                Visa •••• 4242 (Succeeds)
              </button>
              <button
                type="button"
                onClick={() => setSimulatedOutcome('FAILED')}
                data-testid="simulate-decline-btn"
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  simulatedOutcome === 'FAILED'
                    ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                    : 'bg-surface text-muted-foreground'
                }`}
              >
                Test Card Decline (Retry Demo)
              </button>
            </div>
          </div>

          {payError && (
            <div
              role="alert"
              data-testid="checkout-pay-error"
              className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
            >
              {payError} Switch back to <strong>Visa •••• 4242 (Succeeds)</strong> and retry while
              your hold timer is active.
            </div>
          )}

          <label className="flex items-start gap-2.5 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border"
            />
            <span>
              I accept the ShowPass terms of sale, event refund policy, and rotating QR
              anti-scalping guidelines.
            </span>
          </label>

          <Button
            type="submit"
            size="lg"
            disabled={!acceptTerms || payMutation.isPending}
            isLoading={payMutation.isPending}
            data-testid="pay-now-btn"
            className="w-full"
          >
            <ShieldCheck className="h-4 w-4" />
            Pay {formatInr(totalPayable)} & Confirm Tickets
          </Button>
        </form>

        <aside className="space-y-4">
          <PricingBreakdownPanel quote={hold.priceQuote ?? null} />
        </aside>
      </div>
    </div>
  );
}
