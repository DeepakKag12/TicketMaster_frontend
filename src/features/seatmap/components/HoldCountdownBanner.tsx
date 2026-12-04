import { useEffect } from 'react';
import { Clock, LogOut, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSeatCountdown } from '@/features/seatmap/hooks/use-seat-countdown';
import { cn, formatInr } from '@/lib/utils';

interface HoldCountdownBannerProps {
  holdToken: string;
  expiresAt: string;
  subtotalMinorUnits: number;
  seatSummary: string;
  isReleasing: boolean;
  onRelease: () => void;
  onExpired: () => void;
}

/**
 * Persistent top countdown banner synced to server expiresAt, pulsing in the final 60 seconds.
 */
export function HoldCountdownBanner({
  expiresAt,
  subtotalMinorUnits,
  seatSummary,
  isReleasing,
  onRelease,
  onExpired,
}: HoldCountdownBannerProps) {
  const { formatted, isFinalMinute, isExpired } = useSeatCountdown(expiresAt);

  useEffect(() => {
    if (isExpired) {
      onExpired();
    }
  }, [isExpired, onExpired]);

  if (isExpired) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 rounded-card border px-4 py-3 text-sm shadow-sm transition-colors',
        isFinalMinute
          ? 'border-danger/50 bg-danger/10 animate-pulse text-red-900 dark:text-red-200'
          : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100',
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className={cn(
            'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
            isFinalMinute ? 'bg-danger text-white' : 'bg-emerald-600 text-white',
          )}
        >
          {isFinalMinute ? (
            <Clock className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
        <div>
          <p className="font-display font-bold">
            Seats reserved for <span className="tabular-nums">{formatted}</span>
          </p>
          <p className="text-xs opacity-85">
            {seatSummary} • Subtotal {formatInr(subtotalMinorUnits)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          isLoading={isReleasing}
          onClick={onRelease}
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Release Seats
        </Button>
      </div>
    </div>
  );
}
