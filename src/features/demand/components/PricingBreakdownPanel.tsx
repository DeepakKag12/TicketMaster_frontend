import { useState } from 'react';
import { Tag, TrendingUp, X } from 'lucide-react';
import type { PriceQuoteResponse } from '@/features/demand/api/demand-api';
import { formatInr } from '@/lib/utils';

interface PricingBreakdownPanelProps {
  quote: PriceQuoteResponse | null;
  loading?: boolean;
  canApplyPromo?: boolean;
  promoBusy?: boolean;
  promoError?: string | null;
  onApplyPromo?: (code: string) => void;
  onRemovePromo?: () => void;
}

export function PricingBreakdownPanel({
  quote,
  loading = false,
  canApplyPromo = false,
  promoBusy = false,
  promoError = null,
  onApplyPromo,
  onRemovePromo,
}: PricingBreakdownPanelProps) {
  const [promoInput, setPromoInput] = useState('');

  if (loading && !quote) {
    return (
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="h-3 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-3 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    );
  }

  if (!quote || quote.ticketCount <= 0) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = promoInput.trim();
    if (!trimmed || !onApplyPromo) return;
    onApplyPromo(trimmed);
  };

  return (
    <div
      data-testid="pricing-breakdown"
      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-sm dark:border-slate-800 dark:bg-slate-900/60"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Price Breakdown
        </span>
        {quote.surgeApplied && (
          <span
            data-testid="surge-badge"
            className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200"
          >
            <TrendingUp className="h-3 w-3" />
            High Demand ({quote.surgeMultiplier.toFixed(2)}x)
          </span>
        )}
      </div>

      <dl className="space-y-1.5 text-xs">
        {quote.lines.map((line) => {
          const isDiscount = line.kind === 'DISCOUNT';
          return (
            <div key={line.code} className="flex items-center justify-between gap-2">
              <dt
                className={
                  isDiscount
                    ? 'font-medium text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-600 dark:text-slate-300'
                }
              >
                {line.label}
              </dt>
              <dd
                className={
                  isDiscount
                    ? 'font-semibold tabular-nums text-emerald-700 dark:text-emerald-300'
                    : 'font-medium tabular-nums text-slate-900 dark:text-slate-100'
                }
              >
                {line.amountMinorUnits < 0
                  ? `−${formatInr(Math.abs(line.amountMinorUnits))}`
                  : formatInr(line.amountMinorUnits)}
              </dd>
            </div>
          );
        })}
      </dl>

      {canApplyPromo && (
        <div className="border-t border-slate-200 pt-2.5 dark:border-slate-800">
          {quote.promoCode ? (
            <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs dark:border-emerald-800 dark:bg-emerald-950/40">
              <div className="min-w-0">
                <p className="font-semibold text-emerald-800 dark:text-emerald-200">
                  {quote.promoCode} applied
                </p>
                {quote.promoDescription && (
                  <p className="truncate text-[11px] text-emerald-700 dark:text-emerald-300">
                    {quote.promoDescription}
                  </p>
                )}
              </div>
              {onRemovePromo && (
                <button
                  type="button"
                  onClick={onRemovePromo}
                  disabled={promoBusy}
                  aria-label="Remove promo code"
                  className="ml-2 rounded p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-1.5">
              <label htmlFor="promo-code-input" className="sr-only">
                Promo code
              </label>
              <div className="flex gap-1.5">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="promo-code-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder="Promo code (e.g. WELCOME10)"
                    className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-2 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <button
                  type="submit"
                  disabled={promoBusy || !promoInput.trim()}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-45 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                >
                  {promoBusy ? '...' : 'Apply'}
                </button>
              </div>
              {promoError && (
                <p
                  role="alert"
                  data-testid="promo-error"
                  className="text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {promoError}
                </p>
              )}
            </form>
          )}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 dark:border-slate-800">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          All-in Total
        </span>
        <span
          data-testid="grand-total"
          className="text-base font-bold tabular-nums text-slate-950 dark:text-white"
        >
          {formatInr(quote.grandTotalMinorUnits)}
        </span>
      </div>
    </div>
  );
}
