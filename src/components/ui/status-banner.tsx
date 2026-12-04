import { useEffect, useState } from 'react';
import { AlertTriangle, Ban, CalendarClock, CheckCircle2, Clock, TicketX } from 'lucide-react';
import type { components } from '@/lib/api-types.generated';
import { cn } from '@/lib/utils';

type EventStatus = components['schemas']['EventStatus'];

function formatCountdown(
  targetIso: string,
  nowMs: number,
): { text: string; finalMinute: boolean } | null {
  const diff = new Date(targetIso).getTime() - nowMs;
  if (diff <= 0) return null;
  const totalSecs = Math.floor(diff / 1000);
  const days = Math.floor(totalSecs / 86400);
  const hours = Math.floor((totalSecs % 86400) / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  parts.push(`${String(hours).padStart(2, '0')}h`);
  parts.push(`${String(mins).padStart(2, '0')}m`);
  parts.push(`${String(secs).padStart(2, '0')}s`);
  return { text: parts.join(' '), finalMinute: totalSecs <= 60 };
}

export function StatusBanner({
  status,
  onSaleAt,
}: {
  status: EventStatus;
  onSaleAt?: string | null;
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const countdown = status === 'OFF_SALE' && onSaleAt ? formatCountdown(onSaleAt, nowMs) : null;

  useEffect(() => {
    if (status !== 'OFF_SALE' || !onSaleAt) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [status, onSaleAt]);

  const config = {
    ON_SALE: {
      icon: CheckCircle2,
      tone: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
      title: 'Tickets On Sale Now',
      detail: 'Select a venue and showtime below to pick your seats.',
    },
    OFF_SALE: {
      icon: Clock,
      tone: 'border-primary/30 bg-primary/10 text-foreground',
      title: countdown ? 'General Sale Starts Soon' : 'Currently Off Sale',
      detail: countdown
        ? `Sales open in ${countdown.text}`
        : 'Ticket sales are paused. Check back for updated release times.',
    },
    SOLD_OUT: {
      icon: TicketX,
      tone: 'border-slate-400/40 bg-surface-muted text-foreground',
      title: 'Sold Out',
      detail: 'All primary tickets are claimed. Verified fan resale opens in Phase 4.',
    },
    CANCELLED: {
      icon: Ban,
      tone: 'border-danger/40 bg-danger/10 text-red-800 dark:text-red-200',
      title: 'Event Cancelled',
      detail: 'This event has been cancelled by the organizer.',
    },
    POSTPONED: {
      icon: CalendarClock,
      tone: 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200',
      title: 'Event Postponed',
      detail: 'New dates will be announced soon; existing tickets remain valid.',
    },
    RESCHEDULED: {
      icon: AlertTriangle,
      tone: 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200',
      title: 'Event Rescheduled',
      detail: 'Showtime schedule has been updated. Review updated timings below.',
    },
  }[status];

  const Icon = config.icon;

  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm',
        config.tone,
        countdown?.finalMinute && 'animate-pulse',
      )}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{config.title}</p>
        <p className="mt-0.5 text-xs opacity-90">{config.detail}</p>
      </div>
    </div>
  );
}
