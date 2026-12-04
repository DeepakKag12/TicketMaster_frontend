import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, Ticket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { ordersApi } from '@/features/orders/api/orders-api';
import { ApiError } from '@/lib/api-client';
import { usePageMeta } from '@/lib/use-page-meta';
import { formatInr, formatShowDate, formatShowTime } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';

export function ResaleMarketplacePage() {
  usePageMeta({ title: 'Verified Fan Resale — ShowPass' });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const pushToast = useToastStore((s) => s.push);

  const listingsQuery = useQuery({
    queryKey: ['resale-listings'],
    queryFn: () => ordersApi.listResaleListings(),
  });

  const buyMutation = useMutation({
    mutationFn: (listingId: string) =>
      ordersApi.purchaseResaleListing(listingId, crypto.randomUUID()),
    onSuccess: () => {
      pushToast({ variant: 'success', title: 'Resale ticket purchased & QR rotated!' });
      void queryClient.invalidateQueries({ queryKey: ['resale-listings'] });
      void queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
      navigate('/my-tickets');
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Purchase failed',
        description: err instanceof ApiError ? err.message : 'Listing may have sold out.',
      });
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Capped at 110% of Face Value
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-foreground">
            Verified Fan-to-Fan Resale
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every resale ticket issues a brand-new SafeTix QR secret upon purchase so scalpers
            cannot duplicate barcodes.
          </p>
        </div>
      </div>

      {listingsQuery.isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-card" />
          <Skeleton className="h-32 w-full rounded-card" />
        </div>
      ) : listingsQuery.isError ? (
        <ErrorState
          title="Could not load resale listings"
          onRetry={() => listingsQuery.refetch()}
        />
      ) : (listingsQuery.data ?? []).length === 0 ? (
        <EmptyState
          title="No active resale listings right now"
          description="Fans can list their active tickets from My Tickets within the 110% face-value cap."
        />
      ) : (
        <div className="space-y-4">
          {(listingsQuery.data ?? []).map((item) => (
            <div
              key={item.id}
              data-testid="resale-card"
              className="flex flex-col justify-between gap-4 rounded-card border bg-surface p-5 shadow-card sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="success">Verified Pass</Badge>
                  <span className="text-xs text-muted-foreground">
                    Face value {formatInr(item.originalFaceValueMinorUnits)}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  {item.eventTitle}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {item.venueName} • {formatShowDate(item.showtimeStart)} at{' '}
                  {formatShowTime(item.showtimeStart)}
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {item.rowLabel
                    ? `${item.sectionName} — Row ${item.rowLabel}, Seat ${item.seatNumber}`
                    : item.sectionName}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    {formatInr(item.askingPriceMinorUnits)} +{' '}
                    {formatInr(item.platformFeeMinorUnits)} fee
                  </p>
                  <p className="font-display text-xl font-extrabold tabular-nums text-foreground">
                    {formatInr(item.buyerTotalMinorUnits)}
                  </p>
                </div>
                <Button
                  disabled={item.isMine || buyMutation.isPending}
                  onClick={() => {
                    if (!user) {
                      openAuthModal('login', 'Sign in to buy a verified resale ticket');
                      return;
                    }
                    buyMutation.mutate(item.id);
                  }}
                >
                  <Ticket className="h-4 w-4" />
                  {item.isMine ? 'Your Listing' : 'Buy Ticket'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
