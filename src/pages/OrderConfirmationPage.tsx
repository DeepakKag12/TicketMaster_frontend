import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, QrCode, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { ordersApi } from '@/features/orders/api/orders-api';
import { usePageMeta } from '@/lib/use-page-meta';
import { formatInr, formatShowDate, formatShowTime } from '@/lib/utils';

export function OrderConfirmationPage() {
  const { orderId = '' } = useParams<{ orderId: string }>();
  usePageMeta({ title: 'Order Confirmed — ShowPass' });

  const orderQuery = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersApi.getOrder(orderId),
    enabled: Boolean(orderId),
  });

  if (orderQuery.isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10">
        <Skeleton className="h-40 w-full rounded-card" />
        <Skeleton className="h-56 w-full rounded-card" />
      </div>
    );
  }

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState title="Could not load order" onRetry={() => orderQuery.refetch()} />
      </div>
    );
  }

  const order = orderQuery.data;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div className="rounded-card border border-emerald-200 bg-emerald-50/70 p-6 dark:border-emerald-900 dark:bg-emerald-950/30">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
              Booking Confirmed • {order.orderNumber}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-foreground">
              {order.eventTitle}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {order.venueName} • {formatShowDate(order.showtimeStart)} at{' '}
              {formatShowTime(order.showtimeStart)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-card border bg-surface p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              Issued Digital Tickets ({order.tickets.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Confirmation email queued for {order.contactEmail}
            </p>
          </div>
          <Link to="/my-tickets">
            <Button data-testid="open-my-tickets-btn">
              <QrCode className="h-4 w-4" />
              Open My Tickets & Live QR
            </Button>
          </Link>
        </div>

        <ul className="mt-4 divide-y">
          {order.tickets.map((t) => (
            <li
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
            >
              <div className="flex items-center gap-2.5">
                <Ticket className="h-4 w-4 text-primary" />
                <div>
                  <p className="font-semibold text-foreground">
                    {t.rowLabel
                      ? `${t.sectionName} — Row ${t.rowLabel}, Seat ${t.seatNumber}`
                      : `${t.sectionName} × ${t.quantity}`}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">{t.ticketCode}</p>
                </div>
              </div>
              <span className="font-semibold tabular-nums text-foreground">
                {formatInr(t.faceValueMinorUnits)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between border-t pt-4 text-base font-bold text-foreground">
          <span>Total Paid</span>
          <span className="tabular-nums">{formatInr(order.grandTotalMinorUnits)}</span>
        </div>
      </div>
    </div>
  );
}
