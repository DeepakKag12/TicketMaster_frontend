import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, QrCode, RefreshCw, Send, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ordersApi, type TicketResponse } from '@/features/orders/api/orders-api';
import { RotatingQrModal } from '@/features/orders/components/RotatingQrModal';
import { ApiError } from '@/lib/api-client';
import { usePageMeta } from '@/lib/use-page-meta';
import { formatInr, formatShowDate, formatShowTime } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useToastStore } from '@/stores/toast-store';

export function MyTicketsPage() {
  usePageMeta({ title: 'My Tickets — ShowPass' });
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const pushToast = useToastStore((s) => s.push);

  const ticketsQuery = useQuery({
    queryKey: ['my-tickets'],
    queryFn: () => ordersApi.listMyTickets(),
  });
  const ordersQuery = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => ordersApi.listOrders(),
  });

  const [qrTicket, setQrTicket] = useState<TicketResponse | null>(null);
  const [transferTicket, setTransferTicket] = useState<TicketResponse | null>(null);
  const [transferEmail, setTransferEmail] = useState('');
  const [resaleTicket, setResaleTicket] = useState<TicketResponse | null>(null);
  const [askingRupees, setAskingRupees] = useState('');

  const transferMutation = useMutation({
    mutationFn: ({ ticketId, email }: { ticketId: string; email: string }) =>
      ordersApi.initiateTransfer(ticketId, email),
    onSuccess: (res) => {
      pushToast({
        variant: 'success',
        title: 'Transfer invite sent',
        description: `Share token ${res.transferToken} or link /transfers/${res.transferToken}`,
      });
      setTransferTicket(null);
      setTransferEmail('');
      void queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Transfer failed',
        description: err instanceof ApiError ? err.message : 'Unable to send transfer.',
      });
    },
  });

  const cancelTransferMutation = useMutation({
    mutationFn: (transferId: string) => ordersApi.cancelTransfer(transferId),
    onSuccess: () => {
      pushToast({ variant: 'info', title: 'Pending transfer cancelled' });
      void queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
    },
  });

  const listResaleMutation = useMutation({
    mutationFn: ({ ticketId, minor }: { ticketId: string; minor: number }) =>
      ordersApi.createResaleListing(ticketId, minor),
    onSuccess: () => {
      pushToast({ variant: 'success', title: 'Ticket listed on verified resale marketplace!' });
      setResaleTicket(null);
      setAskingRupees('');
      void queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
      void queryClient.invalidateQueries({ queryKey: ['resale-listings'] });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Could not list ticket',
        description: err instanceof ApiError ? err.message : 'Check 110% face-value cap.',
      });
    },
  });

  const cancelResaleMutation = useMutation({
    mutationFn: (listingId: string) => ordersApi.cancelResaleListing(listingId),
    onSuccess: () => {
      pushToast({ variant: 'info', title: 'Resale listing removed' });
      void queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
    },
  });

  const refundOrderMutation = useMutation({
    mutationFn: (orderId: string) => ordersApi.refundOrder(orderId),
    onSuccess: () => {
      pushToast({ variant: 'success', title: 'Refund processed successfully' });
      void queryClient.invalidateQueries({ queryKey: ['my-orders'] });
      void queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
    },
    onError: (err) => {
      pushToast({
        variant: 'error',
        title: 'Refund not eligible',
        description: err instanceof ApiError ? err.message : 'Refund window closed.',
      });
    },
  });

  const handleDownloadPdf = async (ticket: TicketResponse) => {
    const res = await fetch(ordersApi.getTicketPdfUrl(ticket.id), {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    });
    if (!res.ok) {
      pushToast({ variant: 'error', title: 'PDF download failed' });
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `showpass-${ticket.ticketCode}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (ticketsQuery.isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-44 w-full rounded-card" />
        <Skeleton className="h-44 w-full rounded-card" />
      </div>
    );
  }

  if (ticketsQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState title="Could not load tickets" onRetry={() => ticketsQuery.refetch()} />
      </div>
    );
  }

  const tickets = ticketsQuery.data ?? [];
  const upcoming = tickets.filter((t) => t.isUpcoming);
  const past = tickets.filter((t) => !t.isUpcoming);
  const orders = ordersQuery.data ?? [];

  const renderTicketCard = (t: TicketResponse) => (
    <div
      key={t.id}
      data-testid="ticket-card"
      className="flex flex-col justify-between gap-4 rounded-card border bg-surface p-5 shadow-card sm:flex-row sm:items-center"
    >
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={t.status === 'ACTIVE' ? 'success' : 'default'}>{t.status}</Badge>
          <span className="font-mono text-xs text-muted-foreground">{t.ticketCode}</span>
        </div>
        <h3 className="font-display text-lg font-bold text-foreground">{t.eventTitle}</h3>
        <p className="text-sm text-muted-foreground">
          {t.venueName}, {t.cityName} • {formatShowDate(t.showtimeStart)} at{' '}
          {formatShowTime(t.showtimeStart)}
        </p>
        <p className="text-sm font-semibold text-foreground">
          {t.rowLabel
            ? `${t.sectionName} — Row ${t.rowLabel}, Seat ${t.seatNumber}`
            : `${t.sectionName} • GA × ${t.quantity}`}{' '}
          <span className="font-normal text-muted-foreground">
            ({formatInr(t.faceValueMinorUnits)})
          </span>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {t.status === 'ACTIVE' && (
          <>
            <Button size="sm" onClick={() => setQrTicket(t)} data-testid="show-qr-btn">
              <QrCode className="h-4 w-4" />
              Live QR
            </Button>
            <Button size="sm" variant="outline" onClick={() => void handleDownloadPdf(t)}>
              <Download className="h-4 w-4" />
              PDF
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setTransferTicket(t);
                setTransferEmail('');
              }}
            >
              <Send className="h-4 w-4" />
              Transfer
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setResaleTicket(t);
                setAskingRupees(String(Math.round(t.faceValueMinorUnits / 100)));
              }}
            >
              <Tag className="h-4 w-4" />
              Sell
            </Button>
          </>
        )}
        {t.status === 'TRANSFER_PENDING' && t.pendingTransferId && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => cancelTransferMutation.mutate(t.pendingTransferId!)}
          >
            Cancel Transfer
          </Button>
        )}
        {t.status === 'RESALE_LISTED' && t.activeResaleListingId && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => cancelResaleMutation.mutate(t.activeResaleListingId!)}
          >
            Remove Listing
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">My Tickets & Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Access rotating SafeTix QR passes, transfer tickets to friends, or list within face-value
          caps.
        </p>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past & Refunded ({past.length})</TabsTrigger>
          <TabsTrigger value="orders">Orders ({orders.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-4 space-y-4">
          {upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming tickets"
              description="Book seats for an upcoming concert, match, or show to see your passes here."
            />
          ) : (
            upcoming.map(renderTicketCard)
          )}
        </TabsContent>

        <TabsContent value="past" className="mt-4 space-y-4">
          {past.length === 0 ? (
            <EmptyState
              title="No past or refunded tickets"
              description="Completed or refunded tickets appear here."
            />
          ) : (
            past.map(renderTicketCard)
          )}
        </TabsContent>

        <TabsContent value="orders" className="mt-4 space-y-4">
          {orders.map((o) => (
            <div
              key={o.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-card border bg-surface p-5 shadow-card"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={o.status === 'CONFIRMED' ? 'success' : 'default'}>
                    {o.status}
                  </Badge>
                  <span className="font-mono text-xs text-muted-foreground">{o.orderNumber}</span>
                </div>
                <p className="mt-1 font-display font-bold text-foreground">{o.eventTitle}</p>
                <p className="text-xs text-muted-foreground">
                  {o.venueName} • {o.itemCount} ticket(s) • Total{' '}
                  {formatInr(o.grandTotalMinorUnits)}
                </p>
              </div>
              {o.status === 'CONFIRMED' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => refundOrderMutation.mutate(o.id)}
                  disabled={refundOrderMutation.isPending}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Request Refund
                </Button>
              )}
            </div>
          ))}
        </TabsContent>
      </Tabs>

      {/* Transfer Modal */}
      {transferTicket && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              transferMutation.mutate({ ticketId: transferTicket.id, email: transferEmail });
            }}
            className="w-full max-w-md space-y-4 rounded-2xl border bg-surface p-6 shadow-elevated"
          >
            <h2 className="font-display text-lg font-bold">Transfer Ticket</h2>
            <p className="text-xs text-muted-foreground">
              Enter the recipient&apos;s ShowPass email. Once accepted, your current QR code is
              invalidated immediately.
            </p>
            <input
              type="email"
              required
              value={transferEmail}
              onChange={(e) => setTransferEmail(e.target.value)}
              placeholder="friend@example.com"
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setTransferTicket(null)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={transferMutation.isPending}>
                Send Transfer
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Capped Resale Modal */}
      {resaleTicket && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const minor = Math.round(Number(askingRupees) * 100);
              listResaleMutation.mutate({ ticketId: resaleTicket.id, minor });
            }}
            className="w-full max-w-md space-y-4 rounded-2xl border bg-surface p-6 shadow-elevated"
          >
            <h2 className="font-display text-lg font-bold">List on Fan Resale</h2>
            <p className="text-xs text-muted-foreground">
              Face value: {formatInr(resaleTicket.faceValueMinorUnits)}. Anti-scalping cap: max{' '}
              {formatInr(Math.round(resaleTicket.faceValueMinorUnits * 1.1))} (110%).
            </p>
            <input
              type="number"
              required
              min={100}
              value={askingRupees}
              onChange={(e) => setAskingRupees(e.target.value)}
              placeholder="Asking price in INR"
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setResaleTicket(null)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={listResaleMutation.isPending}>
                List Ticket
              </Button>
            </div>
          </form>
        </div>
      )}

      <RotatingQrModal ticket={qrTicket} onClose={() => setQrTicket(null)} />
    </div>
  );
}
